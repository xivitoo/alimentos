import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function normalizeBasePath(rawBase?: string): string {
  if (!rawBase || rawBase.trim() === '') return '/';
  let normalized = rawBase.trim();
  if (!normalized.startsWith('/')) normalized = `/${normalized}`;
  if (!normalized.endsWith('/')) normalized = `${normalized}/`;
  return normalized;
}

function buildManifestJson(basePath: string) {
  return JSON.stringify(
    {
      id: basePath,
      name: 'Alimentos by XivIoT',
      short_name: 'Alimentos by XivIoT',
      description:
        'Escáner de códigos de barras para supermercado con alertas de alérgenos, Nutri-Score, NOVA e historial 100% offline.',
      lang: 'es-ES',
      dir: 'ltr',
      start_url: basePath,
      scope: basePath,
      display: 'standalone',
      orientation: 'portrait-primary',
      theme_color: '#000000',
      background_color: '#000000',
      categories: ['food', 'health', 'shopping', 'utilities'],
      icons: [
        {
          src: `${basePath}icons/icon-192.png`,
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: `${basePath}icons/icon-512.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: `${basePath}icons/icon-maskable-512.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    null,
    2,
  );
}

function collectFilesRecursively(dir: string, baseDir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, {withFileTypes: true});
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursively(fullPath, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
      results.push(rel);
    }
  }
  return results;
}

function xiviotPwaPlugin(basePath: string): Plugin {
  const buildVersion = `v-${Date.now()}`;

  return {
    name: 'xiviot-pwa-manifest-and-sw',
    transformIndexHtml(html) {
      return html.replace(/%BASE_PATH%/g, basePath);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        if (reqPath === `${basePath}manifest.webmanifest` || reqPath === '/manifest.webmanifest') {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          res.end(buildManifestJson(basePath));
          return;
        }
        if (reqPath === `${basePath}sw.js` || reqPath === '/sw.js') {
          const swTemplatePath = path.resolve(__dirname, 'public/sw.js');
          if (fs.existsSync(swTemplatePath)) {
            const rawSw = fs.readFileSync(swTemplatePath, 'utf-8');
            const devPrecache = [
              basePath,
              `${basePath}index.html`,
              `${basePath}manifest.webmanifest`,
              `${basePath}icons/icon-192.png`,
              `${basePath}icons/icon-512.png`,
              `${basePath}icons/icon-maskable-512.png`,
              `${basePath}icons/apple-touch-icon.png`,
              `${basePath}assets/aistudio/Gemini_Generated_Image_8c4hj98c4hj98c4h_a855001f.jpg`,
            ];
            const rendered = rawSw
              .replace(/__BASE_PATH__/g, basePath)
              .replace(/__BUILD_VERSION__/g, 'dev')
              .replace(/__PRECACHE_URLS__/g, JSON.stringify(devPrecache));
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
            res.end(rendered);
            return;
          }
        }
        next();
      });
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;

      // 1. Write manifest.webmanifest
      fs.writeFileSync(
        path.join(distDir, 'manifest.webmanifest'),
        buildManifestJson(basePath),
        'utf-8',
      );

      // 2. Collect precacheable files from dist/
      const allDistFiles = collectFilesRecursively(distDir, distDir).filter(
        (rel) =>
          rel !== 'sw.js' &&
          !rel.endsWith('.map') &&
          rel !== 'robots.txt' &&
          rel !== 'sitemap.xml',
      );
      const precacheUrls = Array.from(
        new Set([basePath, ...allDistFiles.map((rel) => `${basePath}${rel}`)]),
      );

      // 3. Transform public/sw.js into dist/sw.js
      const swSourcePath = path.resolve(__dirname, 'public/sw.js');
      if (fs.existsSync(swSourcePath)) {
        const rawSw = fs.readFileSync(swSourcePath, 'utf-8');
        const compiledSw = rawSw
          .replace(/__BASE_PATH__/g, basePath)
          .replace(/__BUILD_VERSION__/g, buildVersion)
          .replace(/__PRECACHE_URLS__/g, JSON.stringify(precacheUrls));
        fs.writeFileSync(path.join(distDir, 'sw.js'), compiledSw, 'utf-8');
      }
    },
  };
}

export default defineConfig(() => {
  const basePath = normalizeBasePath(process.env.VITE_BASE_PATH);

  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      xiviotPwaPlugin(basePath),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
