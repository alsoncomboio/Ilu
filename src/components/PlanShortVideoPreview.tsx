import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  Film,
  ArrowRight,
} from 'lucide-react';
import {
  formatKwanza,
  hasActivePlanVideo,
  resolvePlanVideoMedia,
  type ProductItem,
} from '../utils/academyLogic';

interface PlanShortVideoPreviewProps {
  plan: ProductItem;
  posterFailed: boolean;
  onPosterError: () => void;
  onExpandVideo?: (plan: ProductItem) => void;
  showInlineControls?: boolean;
}

export const PlanShortVideoPreview: React.FC<PlanShortVideoPreviewProps> = ({
  plan,
  posterFailed,
  onPosterError,
  onExpandVideo,
  showInlineControls = true,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [isEmbedPlayingInline, setIsEmbedPlayingInline] = useState(false);

  const isVideoActive = hasActivePlanVideo(plan);
  const resolved = resolvePlanVideoMedia(plan.videoUrl);

  useEffect(() => {
    setVideoFailed(false);
    setIsPlaying(true);
    setIsMuted(true);
    setPlaybackProgress(0);
    setIsEmbedPlayingInline(false);
  }, [plan.videoUrl, plan.mediaType]);

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !isMuted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Fallback to static editorial image when video mode is off, invalid, or failed to load
  if (!isVideoActive || videoFailed) {
    if (!posterFailed) {
      return (
        <img
          src={plan.imageUrl}
          alt={plan.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={onPosterError}
          className="w-full h-full object-cover object-center opacity-90 group-hover:scale-105 transition-transform duration-700"
        />
      );
    }
    return <div className="w-full h-full bg-gradient-to-br from-stone-800 to-stone-950" />;
  }

  // Native class excerpt video (MP4 / WebM / local clip / uploaded clip)
  if (resolved.kind === 'native') {
    return (
      <>
        <video
          ref={videoRef}
          src={resolved.src}
          poster={!posterFailed ? plan.imageUrl : undefined}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          preload="metadata"
          aria-label={`Excerto de aula em vídeo: ${plan.name}`}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            if (el.duration && Number.isFinite(el.duration) && el.duration > 0) {
              setPlaybackProgress(Math.min(100, (el.currentTime / el.duration) * 100));
            }
          }}
          onError={() => setVideoFailed(true)}
          onClick={
            onExpandVideo
              ? (e) => {
                  e.stopPropagation();
                  onExpandVideo(plan);
                }
              : undefined
          }
          className={`w-full h-full object-cover object-center opacity-95 group-hover:scale-[1.03] transition-transform duration-700 ${
            onExpandVideo ? 'cursor-pointer' : ''
          }`}
        />

        {/* Subtle top playback progress hairline for active class excerpt */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 z-10 h-0.5 bg-white/15"
        >
          <div
            className="h-full bg-amber-400/90 transition-[width] duration-200 ease-linear"
            style={{ width: `${playbackProgress}%` }}
          />
        </div>

        {showInlineControls && (
          <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-stone-950/70 backdrop-blur-xs text-[10px] font-mono font-medium text-stone-100 border border-white/15">
              <Film className="w-3 h-3 text-amber-400 shrink-0" />
              <span>Excerto · {plan.videoDurationLabel || '0:08'}</span>
            </span>

            <div className="flex items-center gap-1 pointer-events-auto">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={
                  isPlaying
                    ? `Pausar excerto de aula de ${plan.name}`
                    : `Reproduzir excerto de aula de ${plan.name}`
                }
                title={isPlaying ? 'Pausar excerto' : 'Reproduzir excerto'}
                className="w-7 h-7 rounded-lg bg-stone-950/65 hover:bg-stone-950/85 text-white border border-white/15 backdrop-blur-xs flex items-center justify-center transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={
                  isMuted
                    ? `Ativar som do excerto de ${plan.name}`
                    : `Silenciar excerto de ${plan.name}`
                }
                title={isMuted ? 'Ativar som' : 'Silenciar'}
                className="w-7 h-7 rounded-lg bg-stone-950/65 hover:bg-stone-950/85 text-white border border-white/15 backdrop-blur-xs flex items-center justify-center transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-stone-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                )}
              </button>

              {onExpandVideo && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpandVideo(plan);
                  }}
                  aria-label={`Ver excerto de aula ampliado de ${plan.name}`}
                  title="Ver excerto da aula ampliado"
                  className="w-7 h-7 rounded-lg bg-stone-950/65 hover:bg-amber-700 text-white border border-white/15 backdrop-blur-xs flex items-center justify-center transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </>
    );
  }

  // External YouTube / YouTube Shorts / Vimeo video: click-to-play for fast loading across 14 cards
  if (isEmbedPlayingInline && resolved.embedUrl) {
    return (
      <div className="relative w-full h-full bg-stone-950">
        <iframe
          src={resolved.embedUrl}
          title={`Vídeo da aula ${plan.name}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
        {onExpandVideo && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsEmbedPlayingInline(false);
              onExpandVideo(plan);
            }}
            aria-label={`Ampliar vídeo de ${plan.name}`}
            className="absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-lg bg-stone-950/80 hover:bg-amber-700 text-white border border-white/20 flex items-center justify-center transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {!posterFailed ? (
        <img
          src={plan.imageUrl}
          alt={plan.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={onPosterError}
          className="w-full h-full object-cover object-center opacity-85 group-hover:scale-105 transition-transform duration-700"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-stone-800 to-stone-950" />
      )}

      <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-950/70 backdrop-blur-xs text-[10px] font-mono font-medium text-stone-100 border border-white/15">
          <Film className="w-3 h-3 text-amber-400" />
          <span>
            Excerto · {resolved.kind === 'youtube' ? 'YouTube' : 'Vimeo'}
            {plan.videoDurationLabel ? ` · ${plan.videoDurationLabel}` : ''}
          </span>
        </span>

        {onExpandVideo && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpandVideo(plan);
            }}
            aria-label={`Ver vídeo ampliado de ${plan.name}`}
            title="Ver vídeo ampliado"
            className="w-7 h-7 rounded-lg bg-stone-950/70 hover:bg-amber-700 text-white border border-white/15 backdrop-blur-xs flex items-center justify-center transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onExpandVideo) {
            onExpandVideo(plan);
          } else {
            setIsEmbedPlayingInline(true);
          }
        }}
        aria-label={`Reproduzir vídeo curto de ${plan.name}`}
        className="absolute inset-0 z-10 flex items-center justify-center"
      >
        <span className="w-11 h-11 rounded-full bg-amber-700/90 hover:bg-amber-600 text-white shadow-lg border border-white/25 flex items-center justify-center transition-transform group-hover:scale-110">
          <Play className="w-5 h-5 fill-current ml-0.5" />
        </span>
      </button>
    </>
  );
};

interface PlanVideoLightboxModalProps {
  plan: ProductItem | null;
  onClose: () => void;
  onSelectPlan: (plan: ProductItem) => void;
}

export const PlanVideoLightboxModal: React.FC<PlanVideoLightboxModalProps> = ({
  plan,
  onClose,
  onSelectPlan,
}) => {
  useEffect(() => {
    if (!plan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [plan, onClose]);

  if (!plan) return null;

  const resolved = resolvePlanVideoMedia(plan.videoUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Excerto de aula em vídeo: ${plan.name}`}
      className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-stone-950 border border-stone-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-stone-800">
          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
              Excerto de Aula · {plan.categoryLabel}
              {plan.ageRangeLabel ? ` · ${plan.ageRangeLabel}` : ''}
            </p>
            <h3 className="text-base font-display font-bold text-white truncate">
              {plan.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar excerto de aula"
            className="w-8 h-8 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-video bg-black">
          {resolved.kind === 'native' && resolved.isValid ? (
            <video
              src={resolved.src}
              poster={plan.imageUrl}
              controls
              autoPlay
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (resolved.kind === 'youtube' || resolved.kind === 'vimeo') &&
            resolved.embedUrl ? (
            <iframe
              src={resolved.embedUrl}
              title={`Excerto ampliado de ${plan.name}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <img
              src={plan.imageUrl}
              alt={plan.name}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="px-5 py-4 bg-stone-900/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            {plan.videoExcerptCaption && (
              <p className="text-xs font-medium text-amber-300/95 leading-snug">
                {plan.videoExcerptCaption}
              </p>
            )}
            <p className="text-xs text-stone-300 leading-relaxed">
              {plan.description}
            </p>
            <p className="text-sm font-mono font-bold text-amber-400">
              {formatKwanza(plan.priceKwanza)}{' '}
              <span className="text-xs font-sans font-normal text-stone-400">
                /{plan.unitLabel || 'mês'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectPlan(plan);
              onClose();
            }}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <span>Escolher esta Prática</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
