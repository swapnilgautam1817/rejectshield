import { useEffect, useRef, useState } from 'react';
import { Camera, X, RotateCcw } from 'lucide-react';

export default function CameraCaptureModal({ isOpen, docTitle, onCapture, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;

    let cancelled = false;
    setError('');

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Live camera preview is not available here. Please upload a photo instead.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setError('Could not open camera. Check permission or upload a photo file instead.');
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const fileName = `${docTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-camera.jpg`;
        const file = new File([blob], fileName, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);
        onCapture({ file, fileName, previewUrl });
        onClose();
      },
      'image/jpeg',
      0.85
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--rs-ink)]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream)] p-5 text-[var(--rs-ink)] shadow-[var(--rs-shadow-glass)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 id="camera-modal-title" className="font-serif-display text-xl font-semibold">
            Snap photo — {docTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 text-sm text-[var(--rs-text-on-cream-muted)]">
          Photos stay in memory for this check and are not stored by default.
        </p>

        <div className="mt-4 overflow-hidden rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-ink)]">
          {error ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center p-6 text-center text-sm text-[var(--rs-danger-on-dark)]">
              <p className="font-semibold">{error}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-5 py-2 font-bold text-[var(--rs-on-saffron)] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Back to upload</span>
              </button>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-64 w-full object-cover"
            />
          )}
        </div>

        {!error && (
          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-5 py-2 text-sm font-bold text-[var(--rs-ink)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSnap}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-5 py-2 text-sm font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Take photo</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
