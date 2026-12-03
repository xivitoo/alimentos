import React, {useCallback, useEffect, useRef, useState} from 'react';
import {BrowserMultiFormatReader, type IScannerControls} from '@zxing/browser';
import {BarcodeFormat, DecodeHintType} from '@zxing/library';
import {Camera, CameraOff, Flashlight, Pause, Play, RefreshCw} from 'lucide-react';

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<Array<{rawValue?: string}>>;
}

interface BarcodeDetectorConstructorLike {
  new (options?: {formats?: string[]}): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
}

interface BarcodeScannerProps {
  active: boolean;
  onDetected: (code: string) => void;
}

const TARGET_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'];

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({active, onDetected}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const zxingControlsRef = useRef<IScannerControls | null>(null);
  const detectorIntervalRef = useRef<number | null>(null);
  const lastDetectedRef = useRef<{code: string; at: number}>({code: '', at: 0});
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const [cameraState, setCameraState] = useState<'idle' | 'starting' | 'running' | 'paused' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState<string>('');

  const stopCameraResources = useCallback(() => {
    if (detectorIntervalRef.current !== null) {
      window.clearInterval(detectorIntervalRef.current);
      detectorIntervalRef.current = null;
    }
    if (zxingControlsRef.current) {
      try {
        zxingControlsRef.current.stop();
      } catch {
        // ignore
      }
      zxingControlsRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchOn(false);
    setTorchSupported(false);
  }, []);

  const emitBarcode = useCallback((rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '').trim();
    if (!/^\d{4,18}$/.test(cleaned)) return;

    const now = Date.now();
    if (
      lastDetectedRef.current.code === cleaned &&
      now - lastDetectedRef.current.at < 2600
    ) {
      return;
    }

    lastDetectedRef.current = {code: cleaned, at: now};
    setLastScannedCode(cleaned);

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([50]);
      } catch {
        // ignore
      }
    }

    onDetectedRef.current(cleaned);
  }, []);

  const startScanner = useCallback(async () => {
    stopCameraResources();
    setErrorMessage('');
    setCameraState('starting');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraState('error');
      setErrorMessage(
        'Este navegador no permite acceso directo a la cámara. Introduce el código manualmente.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: {ideal: 'environment'},
          width: {ideal: 1280},
          height: {ideal: 720},
        },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        stopCameraResources();
        return;
      }

      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      await video.play();

      // Check torch capability
      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
        const capabilities = videoTrack.getCapabilities() as MediaTrackCapabilities & {
          torch?: boolean;
        };
        setTorchSupported(Boolean(capabilities?.torch));
      }

      setCameraState('running');

      // Prefer native BarcodeDetector when available & supports EAN/UPC/Code128
      const win = window as unknown as {BarcodeDetector?: BarcodeDetectorConstructorLike};
      let useNative = false;
      let detector: BarcodeDetectorLike | null = null;

      if (win.BarcodeDetector) {
        try {
          const supported = win.BarcodeDetector.getSupportedFormats
            ? await win.BarcodeDetector.getSupportedFormats()
            : TARGET_FORMATS;
          const validFormats = TARGET_FORMATS.filter((f) => supported.includes(f));
          if (validFormats.length > 0) {
            detector = new win.BarcodeDetector({formats: validFormats});
            useNative = true;
          }
        } catch {
          useNative = false;
        }
      }

      if (useNative && detector) {
        let detecting = false;
        detectorIntervalRef.current = window.setInterval(async () => {
          if (detecting || !videoRef.current || videoRef.current.readyState < 2) return;
          detecting = true;
          try {
            const results = await detector!.detect(videoRef.current);
            if (results && results.length > 0 && results[0].rawValue) {
              emitBarcode(results[0].rawValue);
            }
          } catch {
            // ignore transient frame read errors
          } finally {
            detecting = false;
          }
        }, 160);
      } else {
        // Fallback universal con @zxing/browser para iOS Safari, Firefox y escritorio
        const hints = new Map<DecodeHintType, unknown>();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
          BarcodeFormat.UPC_A,
          BarcodeFormat.UPC_E,
          BarcodeFormat.CODE_128,
        ]);
        const reader = new BrowserMultiFormatReader(hints, {
          delayBetweenScanAttempts: 180,
        });
        const controls = await reader.decodeFromStream(stream, video, (result) => {
          if (result) {
            emitBarcode(result.getText());
          }
        });
        zxingControlsRef.current = controls;
      }
    } catch (err) {
      stopCameraResources();
      setCameraState('error');
      const errorName = err instanceof Error ? err.name : '';
      if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
        setErrorMessage(
          'Permiso de cámara denegado. Actívalo en los ajustes del navegador o escribe el código abajo.',
        );
      } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
        setErrorMessage(
          'No se detectó cámara en este dispositivo. Usa el buscador numérico para consultar productos.',
        );
      } else {
        setErrorMessage(
          'No fue posible iniciar la cámara en este momento. Puedes introducir el código manualmente.',
        );
      }
    }
  }, [emitBarcode, stopCameraResources]);

  useEffect(() => {
    if (active && !isPaused) {
      void startScanner();
    } else {
      stopCameraResources();
      if (isPaused) {
        setCameraState('paused');
      } else {
        setCameraState('idle');
      }
    }

    return () => {
      stopCameraResources();
    };
  }, [active, isPaused, startScanner, stopCameraResources]);

  const toggleTorch = async () => {
    const stream = streamRef.current;
    if (!stream) return;
    const [track] = stream.getVideoTracks();
    if (!track) return;
    const nextState = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{torch: nextState} as MediaTrackConstraintSet],
      });
      setTorchOn(nextState);
    } catch {
      setTorchSupported(false);
    }
  };

  const togglePause = () => {
    setIsPaused((prev) => !prev);
  };

  return (
    <section
      aria-label="Escáner de códigos de barras con cámara"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#171717] overflow-hidden"
    >
      <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-neutral-950 flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className={`w-full h-full object-cover ${
            cameraState === 'running' ? 'opacity-100' : 'opacity-0'
          } transition-opacity duration-200`}
        />

        {cameraState === 'running' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="relative w-full max-w-[280px] h-[136px] rounded-2xl border border-white/25 bg-black/10">
              <span className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-3 border-l-3 border-white rounded-tl-xl" />
              <span className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-3 border-r-3 border-white rounded-tr-xl" />
              <span className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-3 border-l-3 border-white rounded-bl-xl" />
              <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-3 border-r-3 border-white rounded-br-xl" />
              <div className="absolute inset-x-3 top-2 bottom-2 overflow-hidden">
                <div className="scan-beam h-0.5 w-full bg-white/80 shadow-[0_0_8px_rgba(255,255,255,0.85)]" />
              </div>
            </div>
          </div>
        )}

        {cameraState === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center">
            <Camera className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-sm font-medium">Activando cámara trasera…</p>
          </div>
        )}

        {cameraState === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center bg-neutral-950/90">
            <Pause className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-sm font-semibold">Cámara en pausa</p>
            <p className="mt-1 text-xs text-neutral-400">
              Pulsa Reanudar cuando quieras escanear otro envase.
            </p>
          </div>
        )}

        {cameraState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center bg-neutral-950">
            <CameraOff className="w-8 h-8 mb-2.5 text-neutral-300" />
            <p className="text-sm font-semibold max-w-sm leading-snug">{errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                setIsPaused(false);
                void startScanner();
              }}
              className="mt-4 min-h-[44px] px-4 rounded-xl bg-white text-neutral-950 text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reintentar cámara</span>
            </button>
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="px-4 py-3 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400 truncate">
            {lastScannedCode
              ? `Último código leído: ${lastScannedCode}`
              : 'Apunta al código EAN / UPC del producto'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {torchSupported && cameraState === 'running' && (
            <button
              type="button"
              onClick={toggleTorch}
              aria-pressed={torchOn}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors whitespace-nowrap ${
                torchOn
                  ? 'bg-amber-400 text-neutral-950 border-amber-500'
                  : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <Flashlight className="w-4 h-4 shrink-0" />
              <span>{torchOn ? 'Linterna activa' : 'Linterna'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={togglePause}
            className="min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
          >
            {isPaused ? (
              <>
                <Play className="w-4 h-4 shrink-0" />
                <span>Reanudar</span>
              </>
            ) : (
              <>
                <Pause className="w-4 h-4 shrink-0" />
                <span>Pausar cámara</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
