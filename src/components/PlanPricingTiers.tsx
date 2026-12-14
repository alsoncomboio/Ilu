import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  ANNUAL_INSURANCE_FEE_KWANZA,
  ENROLLMENT_FEE_KWANZA,
  formatKwanza,
  resolvePaymentPeriodConfig,
  type EnrollmentRegimeType,
  type PaymentPeriodicityId,
  type PromotionCampaignOption,
} from '../utils/academyLogic';
import { TUITION_PACKAGES } from '../data/seedData';
import type { AcquisitionPackageType } from './PlanAcquisitionModal';

export type PricingAgeFilter = 'criancas' | 'juvenis' | 'adultos';

interface PlanPricingTiersProps {
  selectedAge: PricingAgeFilter;
  onSelectAge: (age: PricingAgeFilter) => void;
  paymentPeriodId: PaymentPeriodicityId;
  onChangePaymentPeriodId: (periodId: PaymentPeriodicityId) => void;
  enrollmentRegime: EnrollmentRegimeType;
  onChangeEnrollmentRegime: (regime: EnrollmentRegimeType) => void;
  countsByAge: {
    criancas: number;
    juvenis: number;
    adultos: number;
  };
  activeCampaign?: PromotionCampaignOption | null;
  onClearCampaign?: () => void;
  selectedPracticeName?: string | null;
  onSelectTier: (tierId: AcquisitionPackageType) => void;
}

const PERIOD_TOGGLES: {
  id: PaymentPeriodicityId;
  label: string;
  discountLabel?: string;
}[] = [
  { id: 'mensal', label: 'Mensal' },
  { id: 'trimestral', label: 'Trimestral', discountLabel: '-10%' },
  { id: 'semestral', label: 'Semestral', discountLabel: '-15%' },
  { id: 'anual', label: 'Anual', discountLabel: '-20% DESCONTO' },
];

const AGE_OPTIONS: { id: PricingAgeFilter; label: string; range: string }[] = [
  { id: 'criancas', label: 'Infantis', range: '3–10 anos' },
  { id: 'juvenis', label: 'Juvenis', range: '9–15 anos' },
  { id: 'adultos', label: 'Adultos', range: '+16 anos' },
];

export const PlanPricingTiers: React.FC<PlanPricingTiersProps> = ({
  selectedAge,
  onSelectAge,
  paymentPeriodId,
  onChangePaymentPeriodId,
  enrollmentRegime,
  onChangeEnrollmentRegime,
  countsByAge,
  activeCampaign = null,
  onClearCampaign,
  selectedPracticeName = null,
  onSelectTier,
}) => {
  const periodCfg = resolvePaymentPeriodConfig(paymentPeriodId);
  const isNewStudent = enrollmentRegime === 'primeira_matricula';
  const isAnnualRenewal = enrollmentRegime === 'renovacao_anual';
  const newStudentFeesTotal = ENROLLMENT_FEE_KWANZA + ANNUAL_INSURANCE_FEE_KWANZA;
  const campaignDiscountPercent =
    activeCampaign && activeCampaign.discountPercent > 0
      ? activeCampaign.discountPercent
      : 0;

  const simplesBase =
    TUITION_PACKAGES.find((p) => p.id === 'simples')?.basePriceKwanza ?? 25000;
  const duploBase =
    TUITION_PACKAGES.find((p) => p.id === 'duplo')?.basePriceKwanza ?? 40000;
  const livreBase =
    TUITION_PACKAGES.find((p) => p.id === 'livre')?.basePriceKwanza ?? 50000;

  const ageLabel =
    selectedAge === 'criancas'
      ? 'Infantis · 3–10 anos'
      : selectedAge === 'juvenis'
      ? 'Juvenis · 9–15 anos'
      : 'Adultos · +16 anos';

  const tiers: {
    id: AcquisitionPackageType;
    name: string;
    subtitle: string;
    monthlyBase: number;
    recommended?: boolean;
    features: string[];
    ctaLabel: string;
    footnote?: string;
  }[] = [
    {
      id: 'simples',
      name: 'Simples',
      subtitle:
        'Ideal para iniciar uma rotina semanal focada numa única prática.',
      monthlyBase: simplesBase,
      footnote:
        selectedAge === 'criancas'
          ? 'Capoeira Kids 25 000 AKZ · Ballet Infantil 30 000 AKZ/mês'
          : undefined,
      features: [
        `1 prática à escolha (${ageLabel})`,
        '2 aulas presenciais por semana no Kilamba',
        'Turmas reduzidas (máx. 10 alunos)',
        'Acompanhamento de professores certificados',
        'Desconto de Grupo (Par -5% · Tribo -7,5%)',
        'Acesso às rodas e encontros da comunidade',
      ],
      ctaLabel: 'Aderir ao Simples',
    },
    {
      id: 'duplo',
      name: 'Duplo',
      subtitle:
        'A escolha mais equilibrada para combinar duas práticas para corpo e mente.',
      monthlyBase: duploBase,
      recommended: true,
      features: [
        'Inclui todos os benefícios do Simples',
        `2 práticas diferentes à escolha (${ageLabel})`,
        '4 aulas presenciais por semana',
        'Combinação livre (Dança, Capoeira e Físico)',
        'Poupança imediata face a 2 planos individuais',
        'Prioridade na escolha de horários em turma',
        'Suspensão programada até 30 dias no plano anual',
      ],
      ctaLabel: 'Aderir ao Duplo',
    },
    {
      id: 'livre',
      name: 'Livre Trânsito',
      subtitle:
        'Para quem procura máxima flexibilidade e acesso total às práticas semanais.',
      monthlyBase: livreBase,
      features: [
        'Inclui todos os benefícios do Duplo',
        `Acesso livre às ${countsByAge[selectedAge]} práticas de ${ageLabel}`,
        'Liberdade total de horários de segunda a sábado',
        'Participação prioritária em workshops e eventos',
        'Desconto de Grupo acumulável (Par e Tribo)',
        'Suspensão programada até 30 dias no plano anual',
      ],
      ctaLabel: 'Aderir ao Livre Trânsito',
    },
  ];

  const periodUnitSuffix =
    paymentPeriodId === 'mensal'
      ? '/mês'
      : paymentPeriodId === 'trimestral'
      ? '/trimestre'
      : paymentPeriodId === 'semestral'
      ? '/semestre'
      : '/ano';

  return (
    <div className="space-y-8">
      {/* Controlos Superiores Centrados: Faixa Etária + Periodicidade (-20%) */}
      <div className="flex flex-col items-center gap-4 text-center">
        <div
          role="tablist"
          aria-label="Selecionar faixa etária"
          className="inline-flex flex-wrap items-center justify-center gap-1 p-1 bg-stone-200/75 rounded-xl"
        >
          {AGE_OPTIONS.map((age) => {
            const isActive = selectedAge === age.id;
            return (
              <button
                key={age.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectAge(age.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>{age.label}</span>
                <span className="text-stone-400 font-normal ml-1.5">
                  {age.range}
                </span>
              </button>
            );
          })}
        </div>

        {/* Alternador de Duração (inspirado no Mensal / Anual -20% DESCONTO) */}
        <div
          role="radiogroup"
          aria-label="Selecionar duração do plano"
          className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {PERIOD_TOGGLES.map((period) => {
            const isActive = paymentPeriodId === period.id;
            return (
              <button
                key={period.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => onChangePaymentPeriodId(period.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                  isActive
                    ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                }`}
              >
                <span>{period.label}</span>
                {period.discountLabel && (
                  <span
                    className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {period.discountLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {/* Banner discreto quando há campanha ativa ou modalidade pré-selecionada */}
        {(campaignDiscountPercent > 0 || selectedPracticeName) && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-stone-700 pt-1">
            {campaignDiscountPercent > 0 && activeCampaign && (
              <div className="inline-flex items-center gap-2 text-emerald-800 font-semibold">
                <span>
                  Campanha ativa: {activeCampaign.name} (-{campaignDiscountPercent}%
                  {activeCampaign.promoCode ? ` · Código ${activeCampaign.promoCode}` : ''})
                </span>
                {onClearCampaign && (
                  <button
                    type="button"
                    onClick={onClearCampaign}
                    className="text-stone-500 hover:text-stone-900 underline underline-offset-2 font-medium"
                  >
                    Remover
                  </button>
                )}
              </div>
            )}
            {selectedPracticeName && (
              <span className="text-stone-600">
                Modalidade pré-selecionada:{' '}
                <strong className="text-stone-900">{selectedPracticeName}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {/* 3 Cartões Lado a Lado: Simples · Duplo (Recomendado) · Livre Trânsito */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch pt-2">
        {tiers.map((tier) => {
          const periodDiscountedMonthly =
            tier.monthlyBase * (1 - periodCfg.discountPercent / 100);
          const discountedMonthly = Math.round(
            periodDiscountedMonthly * (1 - campaignDiscountPercent / 100)
          );
          const periodTotal = discountedMonthly * periodCfg.monthsCount;
          const grossPeriodTotal = tier.monthlyBase * periodCfg.monthsCount;
          const periodSavings = Math.max(0, grossPeriodTotal - periodTotal);
          const applicableFees = isNewStudent
            ? newStudentFeesTotal
            : isAnnualRenewal
            ? ANNUAL_INSURANCE_FEE_KWANZA
            : 0;
          const totalWithOptionalFees = periodTotal + applicableFees;

          return (
            <article
              key={tier.id}
              className={`relative rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                tier.recommended
                  ? 'bg-white border-2 border-amber-700 shadow-lg lg:-mt-2 lg:mb-2'
                  : 'bg-white border border-stone-200/90 shadow-2xs hover:border-stone-300'
              }`}
            >
              {tier.recommended && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1 rounded-full bg-amber-700 text-white text-[11px] font-bold tracking-wider uppercase whitespace-nowrap shadow-xs">
                  Recomendado
                </div>
              )}

              <div className="space-y-6">
                {/* Título & Descrição Curta */}
                <div className="space-y-2">
                  <h3 className="text-xl font-display font-bold text-stone-900">
                    {tier.name}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed min-h-[36px]">
                    {tier.subtitle}
                  </p>
                </div>

                {/* Preço em Destaque */}
                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-3xl sm:text-[34px] font-display font-bold text-stone-900 tracking-tight tabular-nums">
                      {formatKwanza(periodTotal)}
                    </span>
                    <span className="text-xs font-medium text-stone-500">
                      {periodUnitSuffix}
                    </span>
                    {periodSavings > 0 && (
                      <span className="text-xs text-stone-400 line-through tabular-nums ml-1">
                        {formatKwanza(grossPeriodTotal)}
                      </span>
                    )}
                  </div>

                  {paymentPeriodId !== 'mensal' || campaignDiscountPercent > 0 ? (
                    <p className="text-xs text-emerald-700 font-medium tabular-nums">
                      {paymentPeriodId !== 'mensal'
                        ? `Equivale a ${formatKwanza(discountedMonthly)}/mês · Poupa ${formatKwanza(periodSavings)}`
                        : `Campanha -${campaignDiscountPercent}% aplicada · Poupa ${formatKwanza(periodSavings)}/mês`}
                    </p>
                  ) : (
                    <p className="text-[11px] text-stone-500">
                      Sem fidelização · Pagamento mensal
                    </p>
                  )}

                  {tier.footnote && (
                    <p className="text-[11px] text-stone-500">{tier.footnote}</p>
                  )}
                </div>

                {/* Checkbox Transparente: Novo Aluno (1.ª Inscrição + Seguro Anual) */}
                <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={isNewStudent}
                    onChange={(e) =>
                      onChangeEnrollmentRegime(
                        e.target.checked ? 'primeira_matricula' : 'renovacao_mensal'
                      )
                    }
                    className="mt-0.5 w-4 h-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600 accent-amber-700 cursor-pointer shrink-0"
                  />
                  <span className="text-xs text-stone-800 leading-snug">
                    <span className="font-semibold">
                      Novo aluno? Incluir 1.ª inscrição e seguro anual
                    </span>
                    <span className="block text-[11px] text-stone-500 mt-0.5 tabular-nums">
                      {isNewStudent
                        ? `Total inicial com taxas: ${formatKwanza(totalWithOptionalFees)}`
                        : isAnnualRenewal
                        ? `Renovação anual ativa (+${formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)} seguro anual · Total: ${formatKwanza(totalWithOptionalFees)})`
                        : `Opcional para novos alunos (+${formatKwanza(newStudentFeesTotal)})`}
                    </span>
                  </span>
                </label>

                {/* Lista Curta de Benefícios */}
                <ul className="space-y-3 pt-2 border-t border-stone-100">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-xs text-stone-700 leading-snug"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.recommended ? 'text-amber-700' : 'text-stone-400'
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Ação Principal Clara */}
              <div className="pt-7">
                <button
                  type="button"
                  onClick={() => onSelectTier(tier.id)}
                  className={`w-full py-3 px-5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                    tier.recommended
                      ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                      : 'bg-stone-900 hover:bg-stone-800 text-white'
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
