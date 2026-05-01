import { Camera, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Palette, Radius } from '@/constants/theme';

/**
 * Escáner de códigos para web.
 *
 * - Sustituye a `expo-camera` usando la API estándar `navigator.mediaDevices.getUserMedia`.
 * - Si el navegador soporta `BarcodeDetector` (Chrome/Edge en Android, etc.) escanea
 *   QR / EAN / Code128 en vivo y devuelve el primer código detectado.
 * - Si no lo soporta (Safari iOS aún no expone BarcodeDetector), igualmente muestra
 *   la cámara y permite al usuario "Confirmar manualmente" — capturando el frame
 *   como referencia y dejando que escriba el dato.
 *
 * El componente se monta solo cuando `open === true` para no pedir permisos a destiempo.
 */

type Props = {
  open: boolean;
  onClose: () => void;
  onDetected: (code: string) => void;
};

type DetectorLike = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
};

declare global {
  interface Window {
    BarcodeDetector?: new (opts?: { formats?: string[] }) => DetectorLike;
  }
}

export function CameraScanner({ open, onClose, onDetected }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<DetectorLike | null>(null);
  const rafRef = useRef<number | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function start() {
      setError(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Tu navegador no soporta acceso a la cámara.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        if ('BarcodeDetector' in window && window.BarcodeDetector) {
          try {
            detectorRef.current = new window.BarcodeDetector({
              formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e'],
            });
            scanLoop();
          } catch {
            setSupported(false);
          }
        } else {
          setSupported(false);
        }
      } catch (e) {
        const msg =
          (e as Error)?.message ?? 'No pudimos abrir la cámara. Revisá los permisos.';
        setError(msg);
      }
    }

    function scanLoop() {
      const tick = async () => {
        if (cancelled) return;
        const video = videoRef.current;
        const detector = detectorRef.current;
        if (video && detector && video.readyState >= 2) {
          try {
            const codes = await detector.detect(video);
            const first = codes[0]?.rawValue;
            if (first) {
              cleanup();
              onDetected(first);
              return;
            }
          } catch {
            // Si falla un frame, seguimos intentando.
          }
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    }

    function cleanup() {
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    start();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [open, onDetected]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Escáner de códigos">
      <div className="modal" style={{ maxWidth: 420, gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Camera size={20} color={Palette.indigo[600]} />
            <strong>Escanear código</strong>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Cerrar escáner"
          >
            <X size={18} />
          </button>
        </div>

        {error ? (
          <p className="muted" style={{ fontSize: 14 }}>
            {error}
          </p>
        ) : (
          <>
            <div
              style={{
                position: 'relative',
                aspectRatio: '3 / 4',
                borderRadius: Radius.lg,
                overflow: 'hidden',
                background: '#000',
              }}
            >
              <video
                ref={videoRef}
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
              <div
                aria-hidden
                style={{
                  position: 'absolute',
                  inset: '15%',
                  border: `3px solid ${Palette.indigo[400]}`,
                  borderRadius: Radius.md,
                  boxShadow: '0 0 0 9999px rgba(0,0,0,0.35)',
                }}
              />
            </div>

            <p className="muted" style={{ fontSize: 13 }}>
              {supported
                ? 'Apuntá al código QR o de barras. Lo detectamos solo.'
                : 'Tu navegador no soporta detección automática. Cerrá y escribí los datos a mano.'}
            </p>
          </>
        )}

        <button type="button" className="btn btn--text" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
