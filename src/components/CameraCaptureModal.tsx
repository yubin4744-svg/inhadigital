import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, RefreshCw, X } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  title?: string;
  onClose: () => void;
  onCapture: (blob: Blob) => void;
  onFallbackFilePick?: () => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  title = '실시간 카메라 촬영',
  onClose,
  onCapture,
  onFallbackFilePick,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      setIsStarting(true);
      setCameraError(null);
      stopStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('이 브라우저에서는 실시간 웹캠 미리보기를 지원하지 않습니다. 아래 버튼으로 기기 카메라나 파일을 선택해 주세요.');
        setIsStarting(false);
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            '카메라 접근 권한이 거부되었거나 연결된 카메라가 없습니다. 기기 카메라 호출 또는 파일 업로드를 이용해 주세요.'
          );
        }
      } finally {
        if (!cancelled) setIsStarting(false);
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isOpen, facingMode]);

  if (!isOpen) return null;

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          onCapture(blob);
          onClose();
        }
      },
      'image/jpeg',
      0.88
    );
  };

  const handleNativeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onCapture(file);
      onClose();
    }
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-[400px] rounded-3xl bg-[#111218] text-white overflow-hidden shadow-2xl border border-white/10">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#F2542D]" />
            <span className="text-sm font-semibold">{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="카메라 닫기"
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-[4/3] bg-black flex items-center justify-center overflow-hidden">
          {!cameraError ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {isStarting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-white/80">
                  카메라 연결 중...
                </div>
              )}
              <div className="pointer-events-none absolute inset-4 border border-white/25 rounded-2xl" />
            </>
          ) : (
            <div className="px-6 py-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 mx-auto flex items-center justify-center">
                <Camera className="w-6 h-6 text-[#F2542D]" />
              </div>
              <p className="text-xs leading-relaxed text-white/80">{cameraError}</p>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#181922] space-y-3">
          {!cameraError && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                }
                className="h-11 px-3.5 rounded-xl bg-white/10 text-xs font-medium flex items-center gap-1.5 hover:bg-white/15 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                화면 전환
              </button>

              <button
                type="button"
                onClick={handleSnap}
                disabled={isStarting}
                className="h-12 flex-1 rounded-2xl bg-[#F2542D] hover:bg-[#e14923] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#F2542D]/30 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                지금 촬영하기
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={nativeCameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleNativeFileChange}
            />
            <button
              type="button"
              onClick={() => nativeCameraInputRef.current?.click()}
              className="flex-1 h-11 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-[#F2542D]" />
              모바일 기본 카메라 앱
            </button>
            {onFallbackFilePick && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onFallbackFilePick();
                }}
                className="flex-1 h-11 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <ImagePlus className="w-3.5 h-3.5 text-indigo-300" />
                앨범에서 선택
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
