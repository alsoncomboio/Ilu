import React, { useState, useEffect } from 'react';
import {
  Upload,
  Plus,
  Trash2,
  Star,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  MAX_PRODUCT_IMAGES,
  addProductImage,
  removeProductImageAt,
  setPrimaryProductImage,
  updateProductImageAt,
} from '../utils/academyLogic';

interface MediaPreset {
  id: string;
  label: string;
  imageUrl: string;
}

interface ProductMultiImageEditorProps {
  idPrefix: string;
  productName: string;
  images: string[];
  presets: MediaPreset[];
  onChangeImages: (nextImages: string[]) => void;
  compact?: boolean;
}

export const ProductMultiImageEditor: React.FC<ProductMultiImageEditorProps> = ({
  idPrefix,
  productName,
  images,
  presets,
  onChangeImages,
  compact = false,
}) => {
  const safeImages = images.length > 0 ? images.slice(0, MAX_PRODUCT_IMAGES) : [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [newUrlInput, setNewUrlInput] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedIndex >= safeImages.length) {
      setSelectedIndex(Math.max(0, safeImages.length - 1));
    }
  }, [safeImages.length, selectedIndex]);

  const activeIndex = Math.min(selectedIndex, Math.max(0, safeImages.length - 1));
  const activeUrl = safeImages[activeIndex] || '';
  const remainingSlots = Math.max(0, MAX_PRODUCT_IMAGES - safeImages.length);

  const handleAddByUrl = () => {
    setFeedbackError(null);
    const res = addProductImage(safeImages, newUrlInput);
    if (!res.ok) {
      setFeedbackError(res.error || 'Não foi possível adicionar a imagem.');
      return;
    }
    onChangeImages(res.images);
    setSelectedIndex(res.images.length - 1);
    setNewUrlInput('');
  };

  const handleMultiFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedbackError(null);
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const available = MAX_PRODUCT_IMAGES - safeImages.length;

    // If gallery is already full (5/5), replace the currently selected slot with the first file
    if (available <= 0) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const updated = updateProductImageAt(safeImages, activeIndex, reader.result);
          onChangeImages(updated);
        }
      };
      reader.readAsDataURL(files[0]);
      e.target.value = '';
      return;
    }

    const filesToRead = files.slice(0, available);
    if (files.length > available) {
      setFeedbackError(
        `Apenas ${available} ${available === 1 ? 'imagem foi adicionada' : 'imagens foram adicionadas'} (limite máximo de ${MAX_PRODUCT_IMAGES} imagens por artigo).`
      );
    }

    Promise.all(
      filesToRead.map(
        (file) =>
          new Promise<string | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve(typeof reader.result === 'string' ? reader.result : null);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((loadedUrls) => {
      const validUrls = loadedUrls.filter((u): u is string => Boolean(u));
      if (validUrls.length === 0) return;
      const merged = [...safeImages, ...validUrls].slice(0, MAX_PRODUCT_IMAGES);
      onChangeImages(merged);
      setSelectedIndex(merged.length - 1);
    });

    e.target.value = '';
  };

  const handleReplaceSingleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedbackError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const updated =
          safeImages.length > 0
            ? updateProductImageAt(safeImages, activeIndex, reader.result)
            : [reader.result];
        onChangeImages(updated);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePresetClick = (presetUrl: string) => {
    setFeedbackError(null);
    if (safeImages.length < MAX_PRODUCT_IMAGES) {
      const res = addProductImage(safeImages, presetUrl);
      if (res.ok) {
        onChangeImages(res.images);
        setSelectedIndex(res.images.length - 1);
      }
      return;
    }
    const updated = updateProductImageAt(safeImages, activeIndex, presetUrl);
    onChangeImages(updated);
  };

  const handleRemoveSlot = (idx: number) => {
    setFeedbackError(null);
    const res = removeProductImageAt(safeImages, idx);
    if (!res.ok) {
      setFeedbackError(res.error || 'O artigo deve manter pelo menos 1 imagem.');
      return;
    }
    onChangeImages(res.images);
    if (activeIndex >= res.images.length) {
      setSelectedIndex(res.images.length - 1);
    }
  };

  const handleSetPrimary = (idx: number) => {
    setFeedbackError(null);
    const reordered = setPrimaryProductImage(safeImages, idx);
    onChangeImages(reordered);
    setSelectedIndex(0);
  };

  return (
    <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-4">
      {/* Header Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900">
          <ImageIcon className="w-3.5 h-3.5 text-amber-700" />
          <span>Galeria de Imagens do Artigo (até {MAX_PRODUCT_IMAGES} fotos)</span>
        </div>
        <span
          className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${
            safeImages.length >= MAX_PRODUCT_IMAGES
              ? 'bg-amber-100 text-amber-900 border-amber-300'
              : 'bg-white text-stone-700 border-stone-300'
          }`}
        >
          {safeImages.length} / {MAX_PRODUCT_IMAGES} imagens
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Live Preview + 5-Slot Thumbnail Strip */}
        <div className={compact ? 'md:col-span-5 space-y-2' : 'md:col-span-5 space-y-2.5'}>
          <div className="relative h-40 rounded-lg overflow-hidden bg-stone-900 border border-stone-300">
            {activeUrl ? (
              <img
                src={activeUrl}
                alt={`${productName || 'Artigo'} — Imagem ${activeIndex + 1}`}
                className="w-full h-full object-cover opacity-95"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                Sem imagem selecionada
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35 pointer-events-none" />
            <div className="absolute top-2 left-2.5 flex items-center gap-1.5">
              <span className="text-[10px] font-semibold text-amber-300 bg-stone-950/80 px-2 py-0.5 rounded">
                {activeIndex === 0 ? 'Foto 1 · Principal (Capa)' : `Foto ${activeIndex + 1} de ${safeImages.length}`}
              </span>
            </div>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Pré-visualizar imagem anterior"
                  onClick={() =>
                    setSelectedIndex((prev) =>
                      prev === 0 ? safeImages.length - 1 : prev - 1
                    )
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-stone-950/70 hover:bg-stone-950 text-white"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Pré-visualizar próxima imagem"
                  onClick={() =>
                    setSelectedIndex((prev) => (prev + 1) % safeImages.length)
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-stone-950/70 hover:bg-stone-950 text-white"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <div className="absolute bottom-2 inset-x-2.5 flex items-center justify-between gap-2">
              <p className="text-xs font-display font-bold text-white truncate">
                {productName || 'Novo Artigo Ilu'}
              </p>
              <span className="text-[10px] font-mono text-stone-200 shrink-0">
                {safeImages.length > 0 ? `${activeIndex + 1}/${safeImages.length}` : '0/5'}
              </span>
            </div>
          </div>

          {/* 5-Slot Thumbnail Bar */}
          <div
            role="group"
            aria-label="Miniaturas das imagens do artigo"
            className="grid grid-cols-5 gap-1.5"
          >
            {Array.from({ length: MAX_PRODUCT_IMAGES }).map((_, slotIdx) => {
              const slotUrl = safeImages[slotIdx];
              const isSelected = slotIdx === activeIndex && Boolean(slotUrl);

              if (slotUrl) {
                return (
                  <button
                    key={`slot_${slotIdx}`}
                    type="button"
                    onClick={() => {
                      setSelectedIndex(slotIdx);
                      setFeedbackError(null);
                    }}
                    aria-label={`Selecionar imagem ${slotIdx + 1} do artigo`}
                    aria-pressed={isSelected}
                    className={`relative h-12 rounded-md overflow-hidden border-2 transition-all bg-stone-900 ${
                      isSelected
                        ? 'border-amber-600 ring-2 ring-amber-500/30'
                        : 'border-stone-300 hover:border-stone-500 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={slotUrl}
                      alt={`Miniatura ${slotIdx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0.5 right-0.5 px-1 text-[9px] font-mono font-bold bg-stone-950/80 text-white rounded">
                      {slotIdx + 1}
                    </span>
                    {slotIdx === 0 && (
                      <span
                        title="Imagem Principal"
                        className="absolute top-0.5 left-0.5 p-0.5 bg-amber-600 text-white rounded"
                      >
                        <Star className="w-2.5 h-2.5 fill-current" />
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <div
                  key={`empty_${slotIdx}`}
                  className="h-12 rounded-md border border-dashed border-stone-300 bg-white/70 flex flex-col items-center justify-center text-[10px] text-stone-400 font-medium"
                >
                  <span>#{slotIdx + 1}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Slot Controls + Add up to 5 Images */}
        <div className="md:col-span-7 space-y-3">
          {/* Edit Active Slot URL & Single Upload */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`${idPrefix}-active-image-url`}
                className="text-xs font-semibold text-stone-800"
              >
                URL da Foto {activeIndex + 1} {activeIndex === 0 ? '(Principal / Capa)' : ''}
              </label>
              <div className="flex items-center gap-1.5">
                {activeIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(activeIndex)}
                    className="px-2 py-0.5 text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded inline-flex items-center gap-1"
                  >
                    <Star className="w-3 h-3" />
                    <span>Definir como Principal</span>
                  </button>
                )}
                {safeImages.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remover imagem ${activeIndex + 1}`}
                    onClick={() => handleRemoveSlot(activeIndex)}
                    className="px-2 py-0.5 text-[11px] font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remover Foto</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id={`${idPrefix}-active-image-url`}
                type="text"
                value={activeUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  if (safeImages.length === 0) {
                    if (val.trim()) onChangeImages([val.trim()]);
                  } else {
                    onChangeImages(
                      safeImages.map((img, i) => (i === activeIndex ? val : img))
                    );
                  }
                }}
                placeholder="https://... ou /src/assets/..."
                className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-stone-300 rounded-lg text-stone-900"
              />
              <label className="px-2.5 py-1.5 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5 text-amber-700" />
                <span>Substituir</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleReplaceSingleUpload}
                />
              </label>
            </div>
          </div>

          {/* Add New Image (URL or Multi-File Upload) up to 5 */}
          <div className="pt-2 border-t border-stone-200 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`${idPrefix}-add-image-url`}
                className="text-xs font-semibold text-stone-800"
              >
                Adicionar Nova Imagem ({remainingSlots}{' '}
                {remainingSlots === 1 ? 'vaga restante' : 'vagas restantes'})
              </label>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <input
                id={`${idPrefix}-add-image-url`}
                type="text"
                disabled={remainingSlots === 0}
                value={newUrlInput}
                onChange={(e) => {
                  setNewUrlInput(e.target.value);
                  if (feedbackError) setFeedbackError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddByUrl();
                  }
                }}
                placeholder={
                  remainingSlots === 0
                    ? 'Limite de 5 imagens atingido'
                    : 'Cole o URL de outra foto do artigo...'
                }
                className="flex-1 min-w-[160px] px-3 py-1.5 text-xs font-mono bg-white disabled:bg-stone-100 disabled:text-stone-400 border border-stone-300 rounded-lg text-stone-900"
              />
              <button
                type="button"
                disabled={remainingSlots === 0}
                onClick={handleAddByUrl}
                className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Foto</span>
              </button>
              <label
                className={`px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                  remainingSlots === 0 ? 'opacity-60' : ''
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                <span>Carregar Fotos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleMultiFileUpload}
                />
              </label>
            </div>
          </div>

          {/* 1-Click Presets from Ilu Gallery */}
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-stone-500">
              {remainingSlots > 0
                ? 'Ou clique para adicionar uma fotografia da Galeria Ilu:'
                : 'Limite de 5/5 atingido (clique numa foto da Galeria Ilu para substituir a selecionada):'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => {
                const isInGallery = safeImages.includes(preset.imageUrl);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset.imageUrl)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors inline-flex items-center gap-1 ${
                      activeUrl === preset.imageUrl
                        ? 'bg-amber-700 text-white border-amber-700'
                        : isInGallery
                          ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                          : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    {remainingSlots > 0 && <Plus className="w-3 h-3" />}
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {feedbackError && (
            <p role="alert" className="text-xs text-red-700 font-semibold">
              {feedbackError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
