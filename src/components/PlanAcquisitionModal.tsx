import React, { useEffect, useMemo, useState } from 'react';
import { X, ArrowRight, Check, Clock, ShieldCheck } from 'lucide-react';
import {
  ANNUAL_INSURANCE_FEE_KWANZA,
  ENROLLMENT_FEE_KWANZA,
  calculateEnrollmentCheckoutBreakdown,
  formatKwanza,
  resolveTurmaAllocationForService,
  type CartItem,
  type EnrollmentRegimeType,
  type PaymentPeriodicityId,
  type ProductItem,
  type PromotionCampaignOption,
} from '../utils/academyLogic';
import {
  TUITION_PACKAGES,
  type ScheduledClassItem,
} from '../data/seedData';

export type AcquisitionPackageType = 'simples' | 'duplo' | 'livre';

interface PlanAcquisitionModalProps {
  plan: ProductItem | null;
  initialPackageType?: AcquisitionPackageType;
  classPlans: ProductItem[];
  schedule: ScheduledClassItem[];
  enrollmentRegime: EnrollmentRegimeType;
  paymentPeriodId: PaymentPeriodicityId;
  activeCampaign?: PromotionCampaignOption | null;
  onChangeEnrollmentRegime?: (regime: EnrollmentRegimeType) => void;
  onChangePaymentPeriodId?: (periodId: PaymentPeriodicityId) => void;
  onClose: () => void;
  onConfirmAdd: (params: {
    product: ProductItem;
    selectedCord?: string;
    regime: EnrollmentRegimeType;
    periodId: PaymentPeriodicityId;
    openCheckoutNow: boolean;
  }) => void;
}

const PERIOD_OPTIONS: {
  id: PaymentPeriodicityId;
  label: string;
  sublabel: string;
  discountText?: string;
}[] = [
  { id: 'mensal', label: 'Mensal', sublabel: '1 mês' },
  { id: 'trimestral', label: 'Trimestral', sublabel: '3 meses', discountText: '-10%' },
  { id: 'semestral', label: 'Semestral', sublabel: '6 meses', discountText: '-15%' },
  { id: 'anual', label: 'Anual', sublabel: '12 meses', discountText: '-20%' },
];

const REGIME_OPTIONS: {
  id: EnrollmentRegimeType;
  label: string;
  helper: string;
}[] = [
  {
    id: 'primeira_matricula',
    label: 'Novo aluno',
    helper: `Inclui inscrição (${formatKwanza(ENROLLMENT_FEE_KWANZA)}) e seguro anual (${formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)})`,
  },
  {
    id: 'renovacao_mensal',
    label: 'Já sou aluno',
    helper: 'Apenas mensalidade, sem taxas adicionais',
  },
  {
    id: 'renovacao_anual',
    label: 'Renovação anual',
    helper: `Inclui seguro desportivo anual (${formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)})`,
  },
];

export const PlanAcquisitionModal: React.FC<PlanAcquisitionModalProps> = ({
  plan,
  initialPackageType = 'simples',
  classPlans,
  schedule,
  enrollmentRegime,
  paymentPeriodId,
  activeCampaign = null,
  onChangeEnrollmentRegime,
  onChangePaymentPeriodId,
  onClose,
  onConfirmAdd,
}) => {
  const [packageType, setPackageType] =
    useState<AcquisitionPackageType>(initialPackageType);
  const [primaryPlanId, setPrimaryPlanId] = useState<string>(plan?.id || '');
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [secondaryPlanId, setSecondaryPlanId] = useState<string>('');
  const [localPeriodId, setLocalPeriodId] =
    useState<PaymentPeriodicityId>(paymentPeriodId);
  const [localRegime, setLocalRegime] =
    useState<EnrollmentRegimeType>(enrollmentRegime);

  const isRegularClassPlan = plan?.category === 'mensalidades';

  // Same age-group practices available for selection inside this modal
  const ageCompatiblePlans = useMemo(() => {
    if (!plan || !isRegularClassPlan) return [];
    const sameAge = classPlans.filter(
      (p) => !plan.ageGroup || p.ageGroup === plan.ageGroup
    );
    return sameAge.length > 0 ? sameAge : classPlans;
  }, [plan, isRegularClassPlan, classPlans]);

  const activePrimaryPlan = useMemo(() => {
    if (!plan) return null;
    if (!isRegularClassPlan) return plan;
    return (
      ageCompatiblePlans.find((p) => p.id === primaryPlanId) || plan
    );
  }, [plan, isRegularClassPlan, ageCompatiblePlans, primaryPlanId]);

  const turmaResolution = useMemo(() => {
    if (!activePrimaryPlan || !isRegularClassPlan) return null;
    return resolveTurmaAllocationForService(
      activePrimaryPlan.id,
      schedule,
      activePrimaryPlan.linkedModalityKey
    );
  }, [activePrimaryPlan, isRegularClassPlan, schedule]);

  const compatibleSecondaryPlans = useMemo(() => {
    if (!activePrimaryPlan) return [];
    const othersInAge = ageCompatiblePlans.filter(
      (p) => p.id !== activePrimaryPlan.id
    );
    return othersInAge.length > 0
      ? othersInAge
      : classPlans.filter((p) => p.id !== activePrimaryPlan.id);
  }, [activePrimaryPlan, ageCompatiblePlans, classPlans]);

  useEffect(() => {
    if (!plan) return;
    setPackageType(initialPackageType);
    setPrimaryPlanId(plan.id);
    setLocalPeriodId(paymentPeriodId);
    setLocalRegime(enrollmentRegime);
  }, [plan, initialPackageType, paymentPeriodId, enrollmentRegime]);

  useEffect(() => {
    if (!turmaResolution) {
      setSelectedCohortId('');
      return;
    }
    const openCohort =
      turmaResolution.recommendedCohort ||
      turmaResolution.allCohorts.find((c) => c.enrolledCount < c.capacity) ||
      turmaResolution.allCohorts[0];
    setSelectedCohortId(openCohort?.id || '');
  }, [turmaResolution]);

  useEffect(() => {
    if (compatibleSecondaryPlans.length === 0) {
      setSecondaryPlanId('');
      return;
    }
    if (!compatibleSecondaryPlans.some((p) => p.id === secondaryPlanId)) {
      setSecondaryPlanId(compatibleSecondaryPlans[0].id);
    }
  }, [compatibleSecondaryPlans, secondaryPlanId]);

  useEffect(() => {
    if (!plan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [plan, onClose]);

  const chosenCohort = useMemo(() => {
    if (!turmaResolution) return null;
    return (
      turmaResolution.allCohorts.find((c) => c.id === selectedCohortId) ||
      turmaResolution.recommendedCohort ||
      turmaResolution.allCohorts[0] ||
      null
    );
  }, [turmaResolution, selectedCohortId]);

  const secondaryPlan = useMemo(
    () => compatibleSecondaryPlans.find((p) => p.id === secondaryPlanId) || null,
    [compatibleSecondaryPlans, secondaryPlanId]
  );

  const duploPkg = TUITION_PACKAGES.find((p) => p.id === 'duplo');
  const livrePkg = TUITION_PACKAGES.find((p) => p.id === 'livre');

  const campaignDiscountPercent =
    isRegularClassPlan && activeCampaign && activeCampaign.discountPercent > 0
      ? activeCampaign.discountPercent
      : 0;

  const baseUnpromotedMonthlyPrice = useMemo(() => {
    if (!activePrimaryPlan) return 0;
    if (!isRegularClassPlan) return activePrimaryPlan.priceKwanza;
    if (packageType === 'duplo') return duploPkg?.basePriceKwanza ?? 40000;
    if (packageType === 'livre') return livrePkg?.basePriceKwanza ?? 50000;
    return activePrimaryPlan.priceKwanza;
  }, [activePrimaryPlan, isRegularClassPlan, packageType, duploPkg, livrePkg]);

  const monthlyBasePrice = useMemo(() => {
    if (campaignDiscountPercent <= 0) return baseUnpromotedMonthlyPrice;
    return Math.round(
      baseUnpromotedMonthlyPrice * (1 - campaignDiscountPercent / 100)
    );
  }, [baseUnpromotedMonthlyPrice, campaignDiscountPercent]);

  const previewCartItem: CartItem | null = useMemo(() => {
    if (!activePrimaryPlan) return null;
    return {
      cartItemId: `preview_${activePrimaryPlan.id}`,
      product: {
        ...activePrimaryPlan,
        priceKwanza: monthlyBasePrice,
      },
      quantity: 1,
    };
  }, [activePrimaryPlan, monthlyBasePrice]);

  const breakdown = useMemo(() => {
    if (!previewCartItem) return null;
    return calculateEnrollmentCheckoutBreakdown({
      items: [previewCartItem],
      enrollmentRegime: localRegime,
      paymentPeriodId: localPeriodId,
      enrollmentsCount: 1,
    });
  }, [previewCartItem, localRegime, localPeriodId]);

  if (!plan || !activePrimaryPlan || !breakdown) return null;

  const ageLabel =
    activePrimaryPlan.ageGroup === 'criancas'
      ? 'Infantis · 3 aos 10 anos'
      : activePrimaryPlan.ageGroup === 'juvenis'
      ? 'Juvenis · 9 aos 15 anos'
      : activePrimaryPlan.ageGroup === 'adultos'
      ? 'Adultos · +16 anos'
      : 'Experiência Avulso';

  const modalHeadline =
    !isRegularClassPlan
      ? activePrimaryPlan.name
      : packageType === 'duplo'
      ? 'Personalizar Plano Duplo'
      : packageType === 'livre'
      ? 'Personalizar Plano Livre Trânsito'
      : 'Personalizar Plano Simples';

  const handlePeriodSelect = (nextPeriod: PaymentPeriodicityId) => {
    setLocalPeriodId(nextPeriod);
    onChangePaymentPeriodId?.(nextPeriod);
  };

  const handleRegimeSelect = (nextRegime: EnrollmentRegimeType) => {
    setLocalRegime(nextRegime);
    onChangeEnrollmentRegime?.(nextRegime);
  };

  const buildConfiguredProduct = (): {
    product: ProductItem;
    selectedCord?: string;
  } => {
    if (!isRegularClassPlan) {
      return { product: activePrimaryPlan };
    }

    const scheduleLabel = chosenCohort
      ? `${chosenCohort.turmaLabel} (${chosenCohort.dayOfWeek} · ${chosenCohort.timeRange})`
      : turmaResolution?.scheduleSummaryLabel || 'Horário regular';

    const campaignTag =
      campaignDiscountPercent > 0 && activeCampaign
        ? ` [Campanha -${campaignDiscountPercent}%]`
        : '';

    if (packageType === 'duplo' && secondaryPlan) {
      return {
        product: {
          ...activePrimaryPlan,
          id: `duplo_${activePrimaryPlan.id}_${secondaryPlan.id}${campaignDiscountPercent > 0 ? `_camp_${activeCampaign?.id}` : ''}`,
          name: `Pacote Duplo — ${activePrimaryPlan.name} + ${secondaryPlan.name}${campaignTag}`,
          priceKwanza: monthlyBasePrice,
          description: `${activePrimaryPlan.name} (${scheduleLabel}) + ${secondaryPlan.name}`,
        },
        selectedCord: chosenCohort?.turmaLabel,
      };
    }

    if (packageType === 'livre') {
      return {
        product: {
          ...activePrimaryPlan,
          id: `livre_${activePrimaryPlan.id}${campaignDiscountPercent > 0 ? `_camp_${activeCampaign?.id}` : ''}`,
          name: `Pacote Livre Trânsito (Ref. ${activePrimaryPlan.name})${campaignTag}`,
          priceKwanza: monthlyBasePrice,
          description: `Acesso livre às práticas semanais · Referência: ${activePrimaryPlan.name} (${scheduleLabel})`,
        },
        selectedCord: chosenCohort?.turmaLabel,
      };
    }

    return {
      product: {
        ...activePrimaryPlan,
        id:
          campaignDiscountPercent > 0
            ? `${activePrimaryPlan.id}_camp_${activeCampaign?.id}`
            : activePrimaryPlan.id,
        name: `${activePrimaryPlan.name} — ${scheduleLabel}${campaignTag}`,
        priceKwanza: monthlyBasePrice,
      },
      selectedCord: chosenCohort?.turmaLabel,
    };
  };

  const handleSubmit = (openCheckoutNow: boolean) => {
    const { product, selectedCord } = buildConfiguredProduct();
    onChangeEnrollmentRegime?.(localRegime);
    onChangePaymentPeriodId?.(localPeriodId);
    onConfirmAdd({
      product,
      selectedCord,
      regime: localRegime,
      periodId: localPeriodId,
      openCheckoutNow,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-acquisition-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-stone-500">{ageLabel}</p>
            <h2
              id="plan-acquisition-title"
              className="text-lg font-display font-bold text-stone-900"
            >
              {modalHeadline}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de adesão"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-4 max-h-[68vh] overflow-y-auto">
          {/* Passo 1: Tipo de Plano (permite trocar rapidamente entre Simples/Duplo/Livre) */}
          {isRegularClassPlan && (
            <div className="space-y-2.5">
              <h3 className="text-sm font-display font-bold text-stone-900">
                1. Plano escolhido
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'simples' as const,
                    title: 'Simples',
                    price: activePrimaryPlan.priceKwanza,
                    detail: '1 prática · 2x/semana',
                  },
                  {
                    id: 'duplo' as const,
                    title: 'Duplo',
                    price: duploPkg?.basePriceKwanza ?? 40000,
                    detail: '2 práticas · 4x/semana',
                  },
                  {
                    id: 'livre' as const,
                    title: 'Livre Trânsito',
                    price: livrePkg?.basePriceKwanza ?? 50000,
                    detail: 'Todas as práticas',
                  },
                ].map((opt) => {
                  const isActive = packageType === opt.id;
                  const displayPrice =
                    campaignDiscountPercent > 0
                      ? Math.round(
                          opt.price * (1 - campaignDiscountPercent / 100)
                        )
                      : opt.price;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPackageType(opt.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors space-y-1 ${
                        isActive
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-900 border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">
                          {opt.title}
                        </span>
                        {isActive && (
                          <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-sm font-mono font-bold tabular-nums">
                        {formatKwanza(displayPrice)}
                        <span
                          className={`text-[11px] font-sans font-normal ${
                            isActive ? 'text-stone-300' : 'text-stone-500'
                          }`}
                        >
                          /mês
                        </span>
                      </p>
                      <p
                        className={`text-[11px] ${
                          isActive ? 'text-stone-300' : 'text-stone-500'
                        }`}
                      >
                        {opt.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Passo 2: Modalidade(s) e Horário */}
          {isRegularClassPlan && (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-display font-bold text-stone-900">
                  2. Escolha a prática e o horário
                </h3>
                <span className="text-xs text-stone-500">
                  Máx. 10 alunos por turma
                </span>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  packageType === 'duplo' ? 'sm:grid-cols-2' : ''
                } gap-3`}
              >
                <div>
                  <label
                    htmlFor="acquisition-primary-plan"
                    className="block text-xs font-medium text-stone-700 mb-1.5"
                  >
                    {packageType === 'duplo'
                      ? '1.ª Prática'
                      : packageType === 'livre'
                      ? 'Prática principal de referência'
                      : 'Prática escolhida'}
                  </label>
                  <select
                    id="acquisition-primary-plan"
                    value={activePrimaryPlan.id}
                    onChange={(e) => setPrimaryPlanId(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-medium bg-stone-50 border border-stone-300 rounded-xl text-stone-900"
                  >
                    {ageCompatiblePlans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {packageType === 'duplo' && compatibleSecondaryPlans.length > 0 && (
                  <div>
                    <label
                      htmlFor="acquisition-secondary-plan"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      2.ª Prática incluída
                    </label>
                    <select
                      id="acquisition-secondary-plan"
                      value={secondaryPlanId}
                      onChange={(e) => setSecondaryPlanId(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs font-medium bg-stone-50 border border-stone-300 rounded-xl text-stone-900"
                    >
                      {compatibleSecondaryPlans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {turmaResolution && turmaResolution.allCohorts.length > 0 && (
                <div className="space-y-2 pt-1">
                  {turmaResolution.allCohorts.map((cohort) => {
                    const isFull = cohort.enrolledCount >= cohort.capacity;
                    const spotsLeft = Math.max(
                      0,
                      cohort.capacity - cohort.enrolledCount
                    );
                    const isSelected = chosenCohort?.id === cohort.id;
                    const scheduleText = cohort.dayOfWeek.includes('(')
                      ? cohort.dayOfWeek
                      : `${cohort.dayOfWeek} · ${cohort.timeRange}`;

                    return (
                      <button
                        key={cohort.id}
                        type="button"
                        disabled={isFull}
                        onClick={() => setSelectedCohortId(cohort.id)}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-xs flex items-center justify-between gap-3 transition-colors ${
                          isFull
                            ? 'bg-stone-50 border-stone-200 text-stone-400 cursor-not-allowed'
                            : isSelected
                            ? 'bg-amber-50/70 border-amber-600 text-stone-900 font-semibold'
                            : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <Clock className="w-4 h-4 text-amber-800 shrink-0" />
                          <span className="truncate">{scheduleText}</span>
                        </span>
                        <span className="text-xs font-mono shrink-0 text-stone-600">
                          {isFull
                            ? 'Turma lotada'
                            : `${spotsLeft} ${spotsLeft === 1 ? 'vaga' : 'vagas'}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Passo 3: Duração e Situação do Aluno */}
          {isRegularClassPlan && (
            <div className="space-y-2.5">
              <h3 className="text-sm font-display font-bold text-stone-900">
                3. Duração e situação do aluno
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PERIOD_OPTIONS.map((period) => {
                  const isActive = localPeriodId === period.id;
                  return (
                    <button
                      key={period.id}
                      type="button"
                      onClick={() => handlePeriodSelect(period.id)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-colors ${
                        isActive
                          ? 'bg-amber-50 border-amber-600 text-stone-900'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold">
                          {period.label}
                        </span>
                        {period.discountText && (
                          <span className="text-[11px] font-mono font-bold text-emerald-700">
                            {period.discountText}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {period.sublabel}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {REGIME_OPTIONS.map((reg) => {
                  const isActive = localRegime === reg.id;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => handleRegimeSelect(reg.id)}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        isActive
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-50/70 text-stone-800 border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <p className="text-xs font-semibold">{reg.label}</p>
                      <p
                        className={`text-[11px] mt-0.5 leading-snug ${
                          isActive ? 'text-stone-300' : 'text-stone-500'
                        }`}
                      >
                        {reg.helper}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Resumo Discriminado */}
          <div className="rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-stone-700">
              <span>
                {isRegularClassPlan
                  ? `Plano ${
                      packageType === 'duplo'
                        ? 'Duplo'
                        : packageType === 'livre'
                        ? 'Livre Trânsito'
                        : 'Simples'
                    } (${
                      PERIOD_OPTIONS.find((p) => p.id === localPeriodId)?.label ||
                      'Mensal'
                    })`
                  : activePrimaryPlan.name}
              </span>
              <span className="font-mono font-semibold text-stone-900 tabular-nums">
                {formatKwanza(breakdown.itemsSubtotalKwanza)}
              </span>
            </div>

            {campaignDiscountPercent > 0 && activeCampaign && (
              <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
                <span>
                  Campanha {activeCampaign.name} (-{campaignDiscountPercent}%)
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  Aplicada na mensalidade
                </span>
              </div>
            )}

            {breakdown.scheduledSavingsKwanza > 0 && (
              <div className="flex items-center justify-between text-xs text-emerald-700">
                <span>Poupança por duração</span>
                <span className="font-mono font-semibold tabular-nums">
                  -{formatKwanza(breakdown.scheduledSavingsKwanza)}
                </span>
              </div>
            )}

            {breakdown.enrollmentFeeKwanza > 0 && (
              <div className="flex items-center justify-between text-xs text-stone-700">
                <span>Taxa de 1.ª inscrição (única)</span>
                <span className="font-mono font-semibold text-stone-900 tabular-nums">
                  {formatKwanza(breakdown.enrollmentFeeKwanza)}
                </span>
              </div>
            )}

            {breakdown.annualInsuranceFeeKwanza > 0 && (
              <div className="flex items-center justify-between text-xs text-stone-700">
                <span>Seguro desportivo anual</span>
                <span className="font-mono font-semibold text-stone-900 tabular-nums">
                  {formatKwanza(breakdown.annualInsuranceFeeKwanza)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Rodapé Fixo com Total Sempre Visível + Ações Claras */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-600">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              <span>Total a pagar hoje</span>
            </div>
            <p className="text-xl font-mono font-bold text-stone-900 tabular-nums leading-tight">
              {formatKwanza(breakdown.totalKwanza)}
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2">
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Adicionar e continuar
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Finalizar Inscrição</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
