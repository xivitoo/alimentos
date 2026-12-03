import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const OPEN_FOOD_FACTS_FIELDS = [
  'code',
  'product_name',
  'product_name_es',
  'brands',
  'quantity',
  'image_front_small_url',
  'image_front_url',
  'nutriscore_grade',
  'nova_group',
  'ecoscore_grade',
  'ingredients_text_es',
  'ingredients_text',
  'allergens_tags',
  'traces_tags',
  'allergens_from_ingredients',
  'nutriments',
].join(',');

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/food/product/:code', async (req, res) => {
    const rawCode = typeof req.params.code === 'string' ? req.params.code.trim() : '';

    if (!/^\d{4,18}$/.test(rawCode)) {
      res.status(400).json({
        status: 0,
        error: 'El código de barras debe contener entre 4 y 18 dígitos numéricos.',
      });
      return;
    }

    const upstreamUrl = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(
      rawCode,
    )}.json?fields=${OPEN_FOOD_FACTS_FIELDS}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const upstreamRes = await fetch(upstreamUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Alimentos-XivIoT/1.0 (+https://xiviot.github.io/alimentos/)',
        },
        signal: controller.signal,
      });

      if (upstreamRes.status === 404) {
        res.setHeader('Cache-Control', 'public, max-age=300');
        res.status(200).json({status: 0, code: rawCode});
        return;
      }

      if (!upstreamRes.ok) {
        res.status(502).json({
          status: 0,
          error: 'No se pudo obtener respuesta válida del catálogo alimentario.',
        });
        return;
      }

      const data = await upstreamRes.json();
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.status(200).json(data);
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'AbortError';
      res.status(isTimeout ? 504 : 502).json({
        status: 0,
        error: isTimeout
          ? 'Tiempo de espera agotado al consultar el producto.'
          : 'Error de red al consultar el producto.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  if (!IS_PRODUCTION) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, {index: false}));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Aplicación no compilada. Ejecuta npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Alimentos by XivIoT escuchando en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error iniciando el servidor:', err);
  process.exit(1);
});
