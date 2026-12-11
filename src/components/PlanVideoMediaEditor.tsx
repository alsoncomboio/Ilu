import React, { useState } from 'react';
import {
  Film,
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Link2,
} from 'lucide-react';
import {
  hasActivePlanVideo,
  resolvePlanVideoMedia,
  type ProductItem,
} from '../utils/academyLogic';
import { PlanShortVideoPreview } from './PlanShortVideoPreview';

export interface VideoPresetOption {
  id: string;
  label: string;
  durationLabel: string;
  excerptCaption?: string;
  videoUrl: string;
  posterUrl: string;
}

interface PlanVideoMediaEditorProps {
  idPrefix: string;
  plan: Pick<
    ProductItem,
    | 'id'
    | 'name'
    | 'categoryLabel'
    | 'priceKwanza'
    | 'description'
    | 'imageUrl'
    | 'mediaType'
    | 'videoUrl'
    | 'videoDurationLabel'
    | 'videoExcerptCaption'
  >;
  presets: VideoPresetOption[];
  onChangeVideo: (patch: {
    mediaType: 'image' | 'video';
    videoUrl?: string;
    videoDurationLabel?: string;
    videoExcerptCaption?: string;
  }) => void;
  compact?: boolean;
}

const MAX_INLINE_VIDEO_BYTES = 450 * 1024; // 450 KB persists safely in localStorage; larger files use session object URL
const MAX_UPLOAD_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB browser preview cap

export const PlanVideoMediaEditor: React.FC<PlanVideoMediaEditorProps> = ({
  idPrefix,
  plan,
  presets,
  onChangeVideo,
  compact = false,
}) => {
  const [uploadNotice, setUploadNotice] = useState<{
    type: 'ok' | 'warn' | 'err';
    text: string;
  } | null>(null);
  const [posterFailed, setPosterFailed] = useState(false);

  const isVideoMode = plan.mediaType !== 'image' && Boolean(plan.videoUrl || plan.mediaType === 'video');
  const resolved = resolvePlanVideoMedia(plan.videoUrl);
  const videoActive = hasActivePlanVideo(plan);

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setUploadNotice({
        type: 'err',
        text: 'Selecione um ficheiro de vídeo válido (.mp4, .webm ou .mov).',
      });
      return;
    }

    if (file.size > MAX_UPLOAD_VIDEO_BYTES) {
      setUploadNotice({
        type: 'err',
        text: 'O ficheiro excede 25 MB. Comprima o vídeo curto (5–15s) ou cole um link MP4/YouTube/Vimeo.',
      });
      return;
    }

    if (file.size <= MAX_INLINE_VIDEO_BYTES) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChangeVideo({
            mediaType: 'video',
            videoUrl: reader.result,
            videoDurationLabel: plan.videoDurationLabel || '0:08',
            videoExcerptCaption: plan.videoExcerptCaption,
          });
          setUploadNotice({
            type: 'ok',
            text: `Excerto de aula "${file.name}" carregado e guardado localmente.`,
          });
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    onChangeVideo({
      mediaType: 'video',
      videoUrl: objectUrl,
      videoDurationLabel: plan.videoDurationLabel || '0:08',
      videoExcerptCaption: plan.videoExcerptCaption,
    });
    setUploadNotice({
      type: 'warn',
      text: `Pré-visualização ativa para o excerto "${file.name}" (${(
        file.size /
        (1024 * 1024)
      ).toFixed(
        1
      )} MB). Para ficar permanente online para todos os alunos, publique o MP4 ou cole o link do YouTube Shorts/Vimeo.`,
    });
  };

  const previewPlan: ProductItem = {
    id: plan.id || 'preview_plan',
    sku: 'PREVIEW',
    name: plan.name || 'Plano de Aula',
    category: 'mensalidades',
    categoryLabel: plan.categoryLabel || 'Plano de Aula',
    priceKwanza: plan.priceKwanza || 25000,
    description: plan.description || '',
    imageUrl: plan.imageUrl,
    mediaType: isVideoMode ? 'video' : 'image',
    videoUrl: plan.videoUrl,
    videoDurationLabel: plan.videoDurationLabel,
    videoExcerptCaption: plan.videoExcerptCaption,
    stockStatus: 'Disponível',
  };

  return (
    <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-4">
      {/* Header & Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-stone-900 inline-flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-amber-700" />
            <span>Excerto de Aula em Vídeo (Turma Real ou Imagem)</span>
          </p>
          <p className="text-[11px] text-stone-500">
            Mostre excertos curtos reais da turma em aula (5–15s filmados no estúdio) para que pais e alunos sintam o ambiente antes de se inscrever.
          </p>
        </div>

        <div
          role="group"
          aria-label="Modo de apresentação do plano"
          className="inline-flex items-center p-0.5 rounded-lg bg-stone-200/80 border border-stone-300/70 shrink-0 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() =>
              onChangeVideo({
                mediaType: 'video',
                videoUrl: plan.videoUrl || presets[0]?.videoUrl,
                videoDurationLabel:
                  plan.videoDurationLabel || presets[0]?.durationLabel || '0:08',
                videoExcerptCaption:
                  plan.videoExcerptCaption || presets[0]?.excerptCaption,
              })
            }
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
              isVideoMode
                ? 'bg-stone-900 text-white shadow-2xs'
                : 'text-stone-700 hover:text-stone-900'
            }`}
          >
            <Film className="w-3 h-3 text-amber-400" />
            <span>Excerto de Aula</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeVideo({
                mediaType: 'image',
                videoUrl: plan.videoUrl,
                videoDurationLabel: plan.videoDurationLabel,
                videoExcerptCaption: plan.videoExcerptCaption,
              })
            }
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
              !isVideoMode
                ? 'bg-stone-900 text-white shadow-2xs'
                : 'text-stone-700 hover:text-stone-900'
            }`}
          >
            <ImageIcon className="w-3 h-3" />
            <span>Só Imagem</span>
          </button>
        </div>
      </div>

      {isVideoMode && (
        <div
          className={`grid grid-cols-1 ${
            compact ? '' : 'md:grid-cols-12'
          } gap-4 items-start`}
        >
          {/* Live Video Card Preview */}
          {!compact && (
            <div className="md:col-span-5 space-y-1.5">
              <div className="relative h-40 rounded-xl overflow-hidden bg-stone-900 border border-stone-300">
                <PlanShortVideoPreview
                  plan={previewPlan}
                  posterFailed={posterFailed}
                  onPosterError={() => setPosterFailed(true)}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/85 via-transparent to-transparent" />
                <p className="pointer-events-none absolute bottom-2.5 left-3 right-3 text-xs font-display font-bold text-white truncate">
                  {plan.name || 'Pré-visualização do Plano'}
                </p>
              </div>
              <p className="text-[11px] text-stone-500 flex items-center justify-between gap-2">
                <span>
                  {videoActive
                    ? resolved.kind === 'youtube'
                      ? 'Fonte: YouTube / Shorts'
                      : resolved.kind === 'vimeo'
                      ? 'Fonte: Vimeo'
                      : 'Fonte: Vídeo MP4 / WebM em loop'
                    : 'Aguardando vídeo válido (exibe imagem de capa)'}
                </span>
              </p>
            </div>
          )}

          {/* Controls: URL, Upload, Duration & Studio Presets */}
          <div className={compact ? 'space-y-3' : 'md:col-span-7 space-y-3'}>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div className="sm:col-span-3">
                <label
                  htmlFor={`${idPrefix}-video-url`}
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Vídeo do Excerto de Aula (.mp4, .webm, YouTube Shorts ou Vimeo)
                </label>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id={`${idPrefix}-video-url`}
                      type="text"
                      placeholder="/assets/videos/excerto_... ou https://youtube.com/shorts/..."
                      value={plan.videoUrl || ''}
                      onChange={(e) => {
                        setUploadNotice(null);
                        onChangeVideo({
                          mediaType: 'video',
                          videoUrl: e.target.value,
                          videoDurationLabel: plan.videoDurationLabel,
                          videoExcerptCaption: plan.videoExcerptCaption,
                        });
                      }}
                      className="w-full pl-8 pr-2.5 py-1.5 text-xs font-mono bg-white border border-stone-300 rounded-lg text-stone-900"
                    />
                  </div>
                  <label className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Carregar Excerto</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={handleVideoFileUpload}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${idPrefix}-video-duration`}
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Duração
                </label>
                <input
                  id={`${idPrefix}-video-duration`}
                  type="text"
                  maxLength={10}
                  placeholder="0:08"
                  value={plan.videoDurationLabel || ''}
                  onChange={(e) =>
                    onChangeVideo({
                      mediaType: 'video',
                      videoUrl: plan.videoUrl,
                      videoDurationLabel: e.target.value,
                      videoExcerptCaption: plan.videoExcerptCaption,
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-stone-300 rounded-lg text-stone-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-video-caption`}
                className="block text-xs font-semibold text-stone-700 mb-1"
              >
                Legenda do Excerto de Aula (o que aparece no vídeo)
              </label>
              <input
                id={`${idPrefix}-video-caption`}
                type="text"
                maxLength={140}
                placeholder="Ex.: Excerto da aula: ginga, esquivas e roda ao som do berimbau ao vivo."
                value={plan.videoExcerptCaption || ''}
                onChange={(e) =>
                  onChangeVideo({
                    mediaType: 'video',
                    videoUrl: plan.videoUrl,
                    videoDurationLabel: plan.videoDurationLabel,
                    videoExcerptCaption: e.target.value,
                  })
                }
                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
              />
            </div>

            {resolved.error && (
              <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{resolved.error}</span>
              </p>
            )}

            {uploadNotice && (
              <p
                className={`text-[11px] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 border ${
                  uploadNotice.type === 'ok'
                    ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                    : uploadNotice.type === 'warn'
                    ? 'text-amber-900 bg-amber-50 border-amber-200'
                    : 'text-red-700 bg-red-50 border-red-200'
                }`}
              >
                {uploadNotice.type === 'ok' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{uploadNotice.text}</span>
              </p>
            )}

            {/* Studio Class Excerpt Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-stone-600">
                  Excertos de Aulas do Estúdio (1 clique):
                </span>
                {plan.videoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadNotice(null);
                      onChangeVideo({
                        mediaType: 'image',
                        videoUrl: '',
                        videoDurationLabel: '',
                        videoExcerptCaption: '',
                      });
                    }}
                    className="text-[11px] font-semibold text-stone-500 hover:text-red-700 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remover vídeo</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => {
                  const isActivePreset = plan.videoUrl === preset.videoUrl;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setUploadNotice(null);
                        onChangeVideo({
                          mediaType: 'video',
                          videoUrl: preset.videoUrl,
                          videoDurationLabel: preset.durationLabel,
                          videoExcerptCaption:
                            preset.excerptCaption || plan.videoExcerptCaption,
                        });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                        isActivePreset
                          ? 'bg-amber-700 text-white border-amber-700'
                          : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-300'
                      }`}
                    >
                      <Film className="w-3 h-3" />
                      <span>{preset.label}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          isActivePreset ? 'text-amber-200' : 'text-stone-400'
                        }`}
                      >
                        {preset.durationLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
