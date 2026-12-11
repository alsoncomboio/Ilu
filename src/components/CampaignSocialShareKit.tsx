import React, { useMemo, useState } from 'react';
import {
  Share2,
  Copy,
  Check,
  ExternalLink,
  Download,
  RotateCcw,
  Link2,
  MessageCircle,
  Hash,
} from 'lucide-react';
import {
  buildCampaignSocialShareKit,
  type PromotionCampaignOption,
  type SiteInstitutionalContent,
  type SocialSharePlatform,
} from '../utils/academyLogic';

interface CampaignSocialShareKitProps {
  campaign: PromotionCampaignOption;
  siteContent: SiteInstitutionalContent;
}

const PLATFORM_TABS: Array<{
  id: SocialSharePlatform;
  label: string;
  helperNote: string;
}> = [
  {
    id: 'instagram',
    label: 'Instagram',
    helperNote:
      'Copie a legenda pronta e descarregue a imagem da campanha para publicar no Feed ou Stories.',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    helperNote:
      'Use o botão "Partilhar no Facebook" para abrir o publicador com o link da campanha ou copie a legenda completa.',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    helperNote:
      'Mensagem formatada para listas de transmissão, grupos de alunos e Estado do WhatsApp.',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    helperNote:
      'Legenda curta com hashtags locais — copie e cole na descrição do seu vídeo ou carrossel no TikTok.',
  },
];

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const CampaignSocialShareKit: React.FC<CampaignSocialShareKitProps> = ({
  campaign,
  siteContent,
}) => {
  const [activePlatform, setActivePlatform] =
    useState<SocialSharePlatform>('instagram');
  const [customCaptionsByKey, setCustomCaptionsByKey] = useState<
    Record<string, string>
  >({});
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const baseSiteUrl = useMemo(() => {
    if (
      typeof window !== 'undefined' &&
      window.location?.origin &&
      /^https?:\/\//i.test(window.location.origin)
    ) {
      return window.location.origin;
    }
    return 'https://iluacademy.ao';
  }, []);

  const shareKit = useMemo(
    () => buildCampaignSocialShareKit(campaign, siteContent, baseSiteUrl),
    [campaign, siteContent, baseSiteUrl]
  );

  const captionKey = `${campaign.id}:${activePlatform}`;
  const generatedCaption = shareKit.captions[activePlatform];
  const currentCaption =
    customCaptionsByKey[captionKey] !== undefined
      ? customCaptionsByKey[captionKey]
      : generatedCaption;
  const isCustomized =
    customCaptionsByKey[captionKey] !== undefined &&
    customCaptionsByKey[captionKey] !== generatedCaption;

  const activeTabMeta =
    PLATFORM_TABS.find((t) => t.id === activePlatform) || PLATFORM_TABS[0];

  const liveWhatsAppShareHref = useMemo(() => {
    const whatsappText =
      customCaptionsByKey[`${campaign.id}:whatsapp`] !== undefined
        ? customCaptionsByKey[`${campaign.id}:whatsapp`]
        : shareKit.captions.whatsapp;
    return `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  }, [campaign.id, customCaptionsByKey, shareKit.captions.whatsapp]);

  const liveFacebookShareHref = useMemo(() => {
    const fbText =
      customCaptionsByKey[`${campaign.id}:facebook`] !== undefined
        ? customCaptionsByKey[`${campaign.id}:facebook`]
        : shareKit.captions.facebook;
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      shareKit.campaignUrl
    )}&quote=${encodeURIComponent(fbText)}`;
  }, [campaign.id, customCaptionsByKey, shareKit.campaignUrl, shareKit.captions.facebook]);

  const handleCopyCaption = async () => {
    const copied = await copyTextToClipboard(currentCaption);
    setCopiedCaption(true);
    setStatusNotice(
      copied
        ? `Legenda para ${activeTabMeta.label} copiada para a área de transferência.`
        : `Selecione e copie a legenda acima para partilhar no ${activeTabMeta.label}.`
    );
    window.setTimeout(() => setCopiedCaption(false), 2400);
  };

  const handleCopyLink = async () => {
    const copied = await copyTextToClipboard(shareKit.campaignUrl);
    setCopiedLink(true);
    setStatusNotice(
      copied
        ? 'Link direto da campanha copiado.'
        : 'Não foi possível copiar automaticamente — selecione o link abaixo.'
    );
    window.setTimeout(() => setCopiedLink(false), 2400);
  };

  const handleResetCaption = () => {
    setCustomCaptionsByKey((prev) => {
      const next = { ...prev };
      delete next[captionKey];
      return next;
    });
    setStatusNotice(`Texto sugerido para ${activeTabMeta.label} reposto.`);
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return;
    }
    try {
      await navigator.share({
        title: campaign.headline || campaign.name,
        text: currentCaption,
        url: shareKit.campaignUrl,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const downloadFilename = `${(campaign.name || 'campanha-ilu')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'campanha-ilu'}.jpg`;

  return (
    <div
      className="p-4 bg-white border border-stone-200 rounded-xl space-y-3.5"
      aria-label="Kit de Partilha Rápida para Redes Sociais"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-stone-100 pb-3">
        <div>
          <p className="text-xs font-semibold text-amber-800 inline-flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5" />
            <span>Kit Pronto para Redes Sociais</span>
          </p>
          <h4 className="text-sm font-display font-bold text-stone-900 mt-0.5">
            Partilha Rápida — {campaign.name}
          </h4>
          <p className="text-[11px] text-stone-600 mt-0.5">
            Legenda promocional, código, link direto e hashtags gerados automaticamente a partir desta campanha.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="px-2.5 py-1.5 bg-stone-50 hover:bg-stone-100 border border-stone-300 text-stone-800 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
        >
          {copiedLink ? (
            <Check className="w-3.5 h-3.5 text-emerald-700" />
          ) : (
            <Link2 className="w-3.5 h-3.5 text-amber-700" />
          )}
          <span>{copiedLink ? 'Link Copiado!' : 'Copiar Link'}</span>
        </button>
      </div>

      {/* Platform Selector Tabs */}
      <div
        role="tablist"
        aria-label="Escolher rede social para a legenda"
        className="flex flex-wrap gap-1.5"
      >
        {PLATFORM_TABS.map((tab) => {
          const isSelected = activePlatform === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActivePlatform(tab.id);
                setStatusNotice(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isSelected
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Generated & Editable Caption */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`campaign-social-caption-${campaign.id}`}
            className="text-xs font-semibold text-stone-700"
          >
            Legenda pronta para {activeTabMeta.label}
          </label>
          <div className="flex items-center gap-2">
            {isCustomized && (
              <button
                type="button"
                onClick={handleResetCaption}
                className="text-[11px] font-semibold text-amber-800 hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Repor texto sugerido</span>
              </button>
            )}
            <span className="text-[11px] font-mono text-stone-500">
              {currentCaption.length} caracteres
            </span>
          </div>
        </div>

        <textarea
          id={`campaign-social-caption-${campaign.id}`}
          rows={6}
          value={currentCaption}
          onChange={(e) =>
            setCustomCaptionsByKey((prev) => ({
              ...prev,
              [captionKey]: e.target.value,
            }))
          }
          className="w-full px-3 py-2.5 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-700"
        />

        <p className="text-[11px] text-stone-500">{activeTabMeta.helperNote}</p>
      </div>

      {/* Campaign Link + Hashtags Preview */}
      <div className="p-2.5 bg-stone-50 border border-stone-200 rounded-lg space-y-1.5 text-[11px]">
        <div className="flex items-center gap-1.5 text-stone-700 min-w-0">
          <Link2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span className="font-semibold shrink-0">Link:</span>
          <span className="font-mono text-stone-600 truncate" title={shareKit.campaignUrl}>
            {shareKit.campaignUrl}
          </span>
        </div>
        <div className="flex items-start gap-1.5 text-stone-600">
          <Hash className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
          <span className="leading-snug">{shareKit.hashtags.join(' ')}</span>
        </div>
      </div>

      {/* Primary & Direct Channel Actions */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleCopyCaption}
          className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
        >
          {copiedCaption ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span>{copiedCaption ? 'Legenda Copiada!' : 'Copiar Legenda'}</span>
        </button>

        <a
          href={liveWhatsAppShareHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Partilhar no WhatsApp</span>
          <ExternalLink className="w-3 h-3 opacity-80" />
        </a>

        <a
          href={liveFacebookShareHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            void copyTextToClipboard(
              customCaptionsByKey[`${campaign.id}:facebook`] ??
                shareKit.captions.facebook
            );
          }}
          className="px-3 py-2 bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Partilhar no Facebook</span>
          <ExternalLink className="w-3 h-3 text-stone-500" />
        </a>

        <a
          href={shareKit.shareIntents.instagramProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            void copyTextToClipboard(
              customCaptionsByKey[`${campaign.id}:instagram`] ??
                shareKit.captions.instagram
            );
            setStatusNotice(
              'Legenda do Instagram copiada — basta colar na sua nova publicação ou Story.'
            );
          }}
          className="px-3 py-2 bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Abrir Instagram</span>
          <ExternalLink className="w-3 h-3 text-stone-500" />
        </a>

        <a
          href={shareKit.shareIntents.tiktokProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            void copyTextToClipboard(
              customCaptionsByKey[`${campaign.id}:tiktok`] ??
                shareKit.captions.tiktok
            );
            setStatusNotice(
              'Legenda do TikTok copiada — basta colar na descrição da publicação.'
            );
          }}
          className="px-3 py-2 bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Abrir TikTok</span>
          <ExternalLink className="w-3 h-3 text-stone-500" />
        </a>

        {shareKit.imageUrl && (
          <a
            href={shareKit.imageUrl}
            download={downloadFilename}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-amber-800" />
            <span>Imagem da Campanha</span>
          </a>
        )}

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="px-3 py-2 bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-amber-700" />
            <span>Partilhar no Dispositivo</span>
          </button>
        )}
      </div>

      {statusNotice && (
        <p
          role="status"
          className="text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2"
        >
          {statusNotice}
        </p>
      )}
    </div>
  );
};
