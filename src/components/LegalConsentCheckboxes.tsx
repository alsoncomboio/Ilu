import React, { useState } from 'react';
import { ShieldCheck, Camera, ChevronDown, ChevronUp, Scale } from 'lucide-react';
import { ANGOLA_DATA_PROTECTION_LAW_REF } from '../utils/academyLogic';

interface LegalConsentCheckboxesProps {
  idPrefix: string;
  acceptedDataPolicy: boolean;
  authorizedImageUsage: boolean;
  onChangeDataPolicy: (checked: boolean) => void;
  onChangeImageUsage: (checked: boolean) => void;
  errorMessage?: string | null;
  contextLabel?: string;
}

export const LegalConsentCheckboxes: React.FC<LegalConsentCheckboxesProps> = ({
  idPrefix,
  acceptedDataPolicy,
  authorizedImageUsage,
  onChangeDataPolicy,
  onChangeImageUsage,
  errorMessage,
  contextLabel = 'Consentimentos Legais & Direitos de Imagem',
}) => {
  const [showLegalSummary, setShowLegalSummary] = useState(false);

  const dataPolicyId = `${idPrefix}-data-policy-checkbox`;
  const imageUsageId = `${idPrefix}-image-usage-checkbox`;

  return (
    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900">
          <Scale className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span>{contextLabel}</span>
        </div>
        <button
          type="button"
          aria-expanded={showLegalSummary}
          onClick={() => setShowLegalSummary((prev) => !prev)}
          className="text-[11px] font-semibold text-amber-800 hover:text-amber-700 underline underline-offset-2 inline-flex items-center gap-1"
        >
          <span>
            {showLegalSummary
              ? 'Ocultar resumo legal'
              : 'Ler resumo legal (Lei n.º 22/11 & Imagem)'}
          </span>
          {showLegalSummary ? (
            <ChevronUp className="w-3 h-3" />
          ) : (
            <ChevronDown className="w-3 h-3" />
          )}
        </button>
      </div>

      {/* Checkbox 1: Angolan Data Protection Law (Mandatory) */}
      <div
        className={`p-2.5 rounded-lg border transition-colors ${
          acceptedDataPolicy
            ? 'bg-emerald-50/60 border-emerald-200'
            : errorMessage
              ? 'bg-red-50/70 border-red-300'
              : 'bg-white border-stone-200'
        }`}
      >
        <label
          htmlFor={dataPolicyId}
          className="flex items-start gap-2.5 cursor-pointer select-none"
        >
          <input
            id={dataPolicyId}
            type="checkbox"
            checked={acceptedDataPolicy}
            onChange={(e) => onChangeDataPolicy(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600 shrink-0 cursor-pointer"
          />
          <span className="text-xs text-stone-800 leading-relaxed space-y-1 block">
            <span className="flex flex-wrap items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <strong className="font-semibold text-stone-900">
                Políticas de Utilização e Proteção de Dados Pessoais (Angola)
              </strong>
              <span className="text-[10px] font-bold uppercase tracking-wide text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                Obrigatório
              </span>
            </span>
            <span className="block text-[11px] text-stone-600">
              Li e aceito as políticas de recolha, tratamento e utilização de dados pessoais
              da <strong>Ilu Academy</strong>, nos termos da legislação angolana sobre a
              proteção de dados (<strong>Lei n.º 22/11, de 17 de Junho</strong> — APD).
            </span>
          </span>
        </label>
      </div>

      {/* Checkbox 2: Image Rights Authorization (Explicit Consent) */}
      <div
        className={`p-2.5 rounded-lg border transition-colors ${
          authorizedImageUsage
            ? 'bg-amber-50/60 border-amber-200'
            : 'bg-white border-stone-200'
        }`}
      >
        <label
          htmlFor={imageUsageId}
          className="flex items-start gap-2.5 cursor-pointer select-none"
        >
          <input
            id={imageUsageId}
            type="checkbox"
            checked={authorizedImageUsage}
            onChange={(e) => onChangeImageUsage(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600 shrink-0 cursor-pointer"
          />
          <span className="text-xs text-stone-800 leading-relaxed space-y-1 block">
            <span className="flex flex-wrap items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <strong className="font-semibold text-stone-900">
                Autorização de Utilização de Imagem
              </strong>
              <span className="text-[10px] font-semibold text-stone-600 bg-stone-100 px-1.5 py-0.5 rounded">
                Consentimento Explícito · {authorizedImageUsage ? 'Autorizada' : 'Opcional'}
              </span>
            </span>
            <span className="block text-[11px] text-stone-600">
              Autorizo a captação e utilização da minha imagem (ou do educando sob minha
              responsabilidade) em fotografias e vídeos nas redes sociais, sites oficiais e em
              toda a comunicação institucional e promocional da <strong>Ilu Academy</strong>.
            </span>
          </span>
        </label>
      </div>

      {showLegalSummary && (
        <div className="p-3 bg-white border border-stone-200 rounded-lg text-[11px] text-stone-600 space-y-2 leading-relaxed">
          <p className="font-bold text-stone-900">
            Enquadramento Legal · {ANGOLA_DATA_PROTECTION_LAW_REF}
          </p>
          <p>
            <strong>1. Proteção de Dados Pessoais:</strong> Os dados fornecidos (identificação,
            contactos, dados do encarregado de educação para menores, frequência e faturação
            Multicaixa) são tratados pela Ilu Academy exclusivamente para gestão académica,
            seguro desportivo anual, emissão de faturas e comunicações operacionais. Nos termos da
            Lei n.º 22/11, o titular (ou encarregado legal) tem direito de acesso, retificação,
            atualização, oposição e eliminação dos seus dados junto da secretaria da Ilu Academy.
          </p>
          <p>
            <strong>2. Direitos de Imagem:</strong> A autorização de imagem aplica-se a
            registos fotográficos e audiovisuais em aulas, workshops, rodas, apresentações e
            eventos da Ilu Academy para publicação nas redes sociais oficiais (Instagram,
            Facebook, TikTok, YouTube), website e materiais de comunicação da Ilu. O
            consentimento é livre e pode ser revogado a qualquer momento por comunicação escrita
            à direção da Ilu Academy. Para menores de 18 anos, a autorização é prestada pelo
            Encarregado de Educação.
          </p>
        </div>
      )}

      {errorMessage && (
        <p role="alert" className="text-xs text-red-700 font-semibold">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
