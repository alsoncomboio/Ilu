import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  CheckCircle2,
  Lock,
  LogIn,
  UserPlus,
  ShieldCheck,
  AlertTriangle,
  Users,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import {
  formatKwanza,
  calculateEnrollmentCheckoutBreakdown,
  validateFirstEnrollmentProfiles,
  validateLegalConsents,
  generateMulticaixaReference,
  ENROLLMENT_FEE_KWANZA,
  ANNUAL_INSURANCE_FEE_KWANZA,
  LATE_TUITION_PENALTY_KWANZA,
  LATE_TUITION_GRACE_DAYS,
  type CartItem,
  type EnrollmentRegimeType,
  type MulticaixaReferenceData,
  type UserSessionAccount,
  type PaymentPeriodicityId,
  type EnrolledStudentProfile,
  type LegalConsentRecord,
} from '../utils/academyLogic';
import { LegalConsentCheckboxes } from './LegalConsentCheckboxes';

interface CheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  session: UserSessionAccount | null;
  defaultCustomerName: string;
  enrollmentRegime?: EnrollmentRegimeType;
  onChangeEnrollmentRegime?: (regime: EnrollmentRegimeType) => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onRequestAuthForCheckout: (mode: 'login' | 'logon') => void;
  onCompleteOrder: (params: {
    customerName: string;
    customerPhone: string;
    multicaixaData: MulticaixaReferenceData;
    itemsSummary: string;
    enrolledProfiles?: EnrolledStudentProfile[];
    paymentPeriodId?: PaymentPeriodicityId;
    enrollmentRegime?: EnrollmentRegimeType;
    legalConsents?: LegalConsentRecord;
  }) => void;
}

const PERIOD_CARDS: {
  id: PaymentPeriodicityId;
  label: string;
  monthsLabel: string;
  discountBadge: string;
  suspensionLabel: string;
}[] = [
  {
    id: 'mensal',
    label: 'Mensal',
    monthsLabel: '1 mês',
    discountBadge: '0%',
    suspensionLabel: 'Sem suspensão',
  },
  {
    id: 'trimestral',
    label: 'Trimestral',
    monthsLabel: '3 meses',
    discountBadge: '-10%',
    suspensionLabel: 'Sem suspensão',
  },
  {
    id: 'semestral',
    label: 'Semestral',
    monthsLabel: '6 meses',
    discountBadge: '-15%',
    suspensionLabel: 'Suspensão 15d',
  },
  {
    id: 'anual',
    label: 'Anual',
    monthsLabel: '12 meses',
    discountBadge: '-20%',
    suspensionLabel: 'Suspensão 30d',
  },
];

export const CheckoutDrawer: React.FC<CheckoutDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  session,
  defaultCustomerName,
  enrollmentRegime: externalRegime,
  onChangeEnrollmentRegime,
  onUpdateQuantity,
  onRemoveItem,
  onRequestAuthForCheckout,
  onCompleteOrder,
}) => {
  const [customerName, setCustomerName] = useState(
    session?.displayName || defaultCustomerName
  );
  const [customerPhone, setCustomerPhone] = useState(
    session?.phone || '+244 923 410 882'
  );
  const [internalRegime, setInternalRegime] =
    useState<EnrollmentRegimeType>('primeira_matricula');
  const [paymentPeriodId, setPaymentPeriodId] =
    useState<PaymentPeriodicityId>('mensal');
  const [renewalStudentsCount, setRenewalStudentsCount] = useState<number>(1);
  const [daysOverdue, setDaysOverdue] = useState<number>(0);

  const hasMinorPlanInCart = cartItems.some(
    (item) =>
      item.product.category === 'mensalidades' &&
      (item.product.ageGroup === 'criancas' || item.product.ageGroup === 'juvenis')
  );

  const [studentProfiles, setStudentProfiles] = useState<EnrolledStudentProfile[]>(() => [
    {
      id: 'stu_prof_1',
      fullName: session?.displayName || defaultCustomerName || '',
      birthDateOrAge: hasMinorPlanInCart ? '8 anos' : '24 anos',
      documentId: '005482910LA042',
      isMinor: hasMinorPlanInCart,
      guardianName: hasMinorPlanInCart ? 'Encarregado de Educação' : '',
      guardianPhone: session?.phone || '+244 923 410 882',
      guardianEmail: session?.email || 'familia@ilu.ao',
      guardianRelation: 'Pai / Mãe',
    },
  ]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [acceptedDataPolicy, setAcceptedDataPolicy] = useState<boolean>(
    Boolean(session?.legalConsents?.acceptedDataProtectionPolicy)
  );
  const [authorizedImageUsage, setAuthorizedImageUsage] = useState<boolean>(
    Boolean(session?.legalConsents?.authorizedImageUsage)
  );
  const [legalConsentError, setLegalConsentError] = useState<string | null>(null);
  const [issuedRef, setIssuedRef] = useState<MulticaixaReferenceData | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    reference: string;
    entity: string;
    amount: number;
    erpInvoice: string;
    legalConsents?: LegalConsentRecord;
  } | null>(null);

  const activeRegime = externalRegime ?? internalRegime;

  const classCartUnits = cartItems
    .filter((i) => i.product.category === 'mensalidades')
    .reduce((acc, i) => acc + Math.max(1, i.quantity), 0);

  // Sync studentProfiles count if classCartUnits increases above studentProfiles.length
  React.useEffect(() => {
    if (classCartUnits > studentProfiles.length) {
      setStudentProfiles((prev) => {
        const next = [...prev];
        while (next.length < classCartUnits) {
          const idx = next.length + 1;
          next.push({
            id: `stu_prof_${Date.now()}_${idx}`,
            fullName: '',
            birthDateOrAge: '',
            documentId: '',
            isMinor: hasMinorPlanInCart,
            guardianName: prev[0]?.guardianName || '',
            guardianPhone: prev[0]?.guardianPhone || customerPhone,
            guardianEmail: prev[0]?.guardianEmail || session?.email || '',
            guardianRelation: 'Pai / Mãe',
          });
        }
        return next;
      });
    }
    if (classCartUnits > renewalStudentsCount) {
      setRenewalStudentsCount(classCartUnits);
    }
  }, [classCartUnits, hasMinorPlanInCart, customerPhone, session?.email, studentProfiles.length, renewalStudentsCount]);

  React.useEffect(() => {
    if (session) {
      setCustomerName(session.displayName);
      setCustomerPhone(session.phone);
      if (session.legalConsents) {
        setAcceptedDataPolicy(Boolean(session.legalConsents.acceptedDataProtectionPolicy));
        setAuthorizedImageUsage(Boolean(session.legalConsents.authorizedImageUsage));
      }
      setStudentProfiles((prev) =>
        prev.map((p, idx) =>
          idx === 0 && !p.fullName.trim()
            ? { ...p, fullName: session.displayName }
            : p
        )
      );
    } else {
      setCustomerName(defaultCustomerName);
    }
  }, [session, defaultCustomerName]);

  const handleSelectRegime = (nextRegime: EnrollmentRegimeType) => {
    setInternalRegime(nextRegime);
    setValidationErrors([]);
    if (nextRegime === 'primeira_matricula') {
      setDaysOverdue(0);
    }
    if (onChangeEnrollmentRegime) {
      onChangeEnrollmentRegime(nextRegime);
    }
    setIssuedRef(null);
  };

  const handleAddStudentProfile = () => {
    setValidationErrors([]);
    setIssuedRef(null);
    setStudentProfiles((prev) => {
      const idx = prev.length + 1;
      return [
        ...prev,
        {
          id: `stu_prof_${Date.now()}_${idx}`,
          fullName: '',
          birthDateOrAge: '',
          documentId: '',
          isMinor: hasMinorPlanInCart,
          guardianName: prev[0]?.guardianName || customerName,
          guardianPhone: prev[0]?.guardianPhone || customerPhone,
          guardianEmail: prev[0]?.guardianEmail || session?.email || '',
          guardianRelation: 'Pai / Mãe',
        },
      ];
    });
  };

  const handleRemoveStudentProfile = (profileId: string) => {
    if (studentProfiles.length <= 1) return;
    setValidationErrors([]);
    setIssuedRef(null);
    setStudentProfiles((prev) => prev.filter((p) => p.id !== profileId));
  };

  const handleUpdateStudentProfile = (
    profileId: string,
    patch: Partial<EnrolledStudentProfile>
  ) => {
    setValidationErrors([]);
    setIssuedRef(null);
    setStudentProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, ...patch } : p))
    );
  };

  if (!isOpen) return null;

  const effectiveEnrollmentsCount =
    activeRegime === 'primeira_matricula'
      ? Math.max(classCartUnits, studentProfiles.length)
      : Math.max(classCartUnits, renewalStudentsCount);

  const breakdown = calculateEnrollmentCheckoutBreakdown({
    items: cartItems,
    enrollmentRegime: activeRegime,
    daysOverdue,
    paymentPeriodId,
    enrollmentsCount: effectiveEnrollmentsCount,
  });

  const handleGenerateReference = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      onRequestAuthForCheckout('login');
      return;
    }
    if (cartItems.length === 0) return;

    const consentCheck = validateLegalConsents({
      acceptedDataProtectionPolicy: acceptedDataPolicy,
      authorizedImageUsage,
    });
    if (!consentCheck.valid) {
      setLegalConsentError(
        consentCheck.error ||
          'Aceite as Políticas de Proteção de Dados (Lei n.º 22/11) para continuar.'
      );
      return;
    }
    setLegalConsentError(null);

    if (breakdown.hasClassEnrollment && activeRegime === 'primeira_matricula') {
      const validation = validateFirstEnrollmentProfiles({
        enrollmentRegime: activeRegime,
        hasClassEnrollment: breakdown.hasClassEnrollment,
        profiles: studentProfiles,
      });
      if (!validation.valid) {
        setValidationErrors(validation.errors);
        return;
      }
    }

    setValidationErrors([]);
    const primaryCustomer =
      activeRegime === 'primeira_matricula' && studentProfiles[0]?.fullName.trim()
        ? studentProfiles[0].fullName.trim()
        : customerName.trim();
    if (!primaryCustomer) return;

    const seed = `${Date.now()}${breakdown.totalKwanza}`;
    const refData = generateMulticaixaReference(seed, breakdown.totalKwanza);
    setIssuedRef(refData);
  };

  const handleFinalizeOrder = () => {
    if (!session || !issuedRef) return;
    const baseItemsSummary = cartItems
      .map((item) => {
        const details: string[] = [];
        if (item.selectedSize) details.push(`Tam. ${item.selectedSize}`);
        if (item.selectedCord) details.push(item.selectedCord);
        if (item.customNickname) details.push(`Bordado: "${item.customNickname}"`);
        const suffix = details.length > 0 ? ` (${details.join(', ')})` : '';
        return `${item.quantity}x ${item.product.name}${suffix}`;
      })
      .join(' + ');

    const studentsSummary =
      breakdown.hasClassEnrollment && activeRegime === 'primeira_matricula'
        ? ` · Alunos (${studentProfiles.length}): ${studentProfiles
            .map((p) =>
              p.isMinor
                ? `${p.fullName.trim()} [Menor · Enc.: ${p.guardianName?.trim()}]`
                : p.fullName.trim()
            )
            .join(', ')}`
        : breakdown.hasClassEnrollment && effectiveEnrollmentsCount > 1
          ? ` · ${effectiveEnrollmentsCount} Inscrições/Renovações`
          : '';

    const feesSuffix =
      breakdown.associatedFeesSummary.length > 0
        ? ` + [${breakdown.associatedFeesSummary.join(' + ')}]`
        : '';

    const summary = `${baseItemsSummary}${studentsSummary}${feesSuffix}`.slice(0, 490);
    const primaryName =
      activeRegime === 'primeira_matricula' && studentProfiles[0]?.fullName.trim()
        ? studentProfiles[0].fullName.trim()
        : customerName.trim();
    const primaryPhone =
      activeRegime === 'primeira_matricula' &&
      studentProfiles[0]?.isMinor &&
      studentProfiles[0]?.guardianPhone?.trim()
        ? studentProfiles[0].guardianPhone.trim()
        : customerPhone.trim();

    const consentCheck = validateLegalConsents({
      acceptedDataProtectionPolicy: acceptedDataPolicy,
      authorizedImageUsage,
    });
    if (!consentCheck.valid || !consentCheck.record) {
      setLegalConsentError(
        consentCheck.error ||
          'Aceite as Políticas de Proteção de Dados (Lei n.º 22/11) para confirmar.'
      );
      return;
    }

    onCompleteOrder({
      customerName: primaryName,
      customerPhone: primaryPhone,
      multicaixaData: issuedRef,
      itemsSummary: summary,
      enrolledProfiles:
        breakdown.hasClassEnrollment && activeRegime === 'primeira_matricula'
          ? studentProfiles
          : undefined,
      paymentPeriodId: breakdown.hasClassEnrollment ? paymentPeriodId : undefined,
      enrollmentRegime: breakdown.hasClassEnrollment ? activeRegime : undefined,
      legalConsents: consentCheck.record,
    });

    setConfirmedReceipt({
      reference: issuedRef.formattedReference,
      entity: issuedRef.entity,
      amount: issuedRef.amountKwanza,
      erpInvoice: issuedRef.erpDraftNumber,
      legalConsents: consentCheck.record,
    });
    setIssuedRef(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cesto de Compras e Checkout Multicaixa"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl bg-white h-full flex flex-col justify-between shadow-2xl border-l border-stone-200 overflow-y-auto">
        {/* Top Header */}
        <div className="p-6 border-b border-stone-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-amber-800">
              Ilu Academy · Cesto de Compras &amp; Pagamento Multicaixa
            </p>
            <h2 className="text-lg font-display font-bold text-stone-900">
              Cesto de Compras ({cartItems.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedReceipt(null);
              onClose();
            }}
            aria-label="Fechar cesto de compras"
            className="p-2 text-stone-500 hover:text-stone-900 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex-1 space-y-6 overflow-y-auto">
          {confirmedReceipt ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl space-y-4">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Inscrição / Compra Confirmada &amp; Referência Emitida!</span>
              </div>
              <div className="p-4 bg-white border border-emerald-200 rounded-lg space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-stone-500">ENTIDADE MULTICAIXA:</span>
                  <span className="font-bold text-stone-900">{confirmedReceipt.entity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">REFERÊNCIA (9 DÍGITOS):</span>
                  <span className="font-bold text-amber-800">{confirmedReceipt.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">TOTAL A PAGAR:</span>
                  <span className="font-bold text-stone-900">
                    {formatKwanza(confirmedReceipt.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">REGISTO ERP / FATURAÇÃO:</span>
                  <span className="font-bold text-stone-800">{confirmedReceipt.erpInvoice}</span>
                </div>
                {confirmedReceipt.legalConsents && (
                  <>
                    <div className="flex justify-between pt-1.5 border-t border-emerald-100">
                      <span className="text-stone-500">PROTEÇÃO DE DADOS (LEI 22/11):</span>
                      <span className="font-bold text-emerald-700">Aceite</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">UTILIZAÇÃO DE IMAGEM ILU:</span>
                      <span
                        className={`font-bold ${
                          confirmedReceipt.legalConsents.authorizedImageUsage
                            ? 'text-emerald-700'
                            : 'text-stone-600'
                        }`}
                      >
                        {confirmedReceipt.legalConsents.authorizedImageUsage
                          ? 'Autorizada'
                          : 'Não autorizada'}
                      </span>
                    </div>
                  </>
                )}
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Pode concluir o pagamento no aplicativo Multicaixa Express ou em qualquer ATM em
                “Pagamentos por Referência”. A cobrança automatizada da renovação anual do seguro e
                da mensalidade fica associada à ficha do aluno.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedReceipt(null);
                  onClose();
                }}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg"
              >
                Concluir e Ver na Área do Aluno
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-stone-600">
                O seu cesto de compras está vazio.
              </p>
              <p className="text-xs text-stone-500">
                Explore os artigos da Loja, planos de aulas ou serviços para adicionar ao cesto.
              </p>
            </div>
          ) : (
            <>
              {/* Itemized List */}
              <div className="divide-y divide-stone-100">
                {cartItems.map((item) => {
                  const customFee = item.customNickname ? 2500 : 0;
                  const lineTotal = (item.product.priceKwanza + customFee) * item.quantity;
                  return (
                    <div key={item.cartItemId} className="py-4 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-stone-900">
                            {item.product.name}
                          </p>
                          <div className="text-xs text-stone-500 space-x-2">
                            <span>{item.product.categoryLabel}</span>
                            {item.selectedSize && <span>· Tam.: {item.selectedSize}</span>}
                            {item.selectedCord && <span>· {item.selectedCord}</span>}
                            {item.customNickname && (
                              <span className="text-amber-800 font-medium">
                                · Apelido Bordado: "{item.customNickname}" (+2.500 Kz)
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label={`Remover ${item.product.name}`}
                          className="text-stone-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-stone-200 rounded-lg">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                            aria-label="Diminuir quantidade"
                            className="p-1.5 text-stone-600 hover:text-stone-900"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-mono font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                            aria-label="Aumentar quantidade"
                            className="p-1.5 text-stone-600 hover:text-stone-900"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-mono font-bold text-stone-900 tabular-nums">
                          {formatKwanza(lineTotal)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Associated Enrollment Fees, Periodicities & Multi-Enrollment Discounts */}
              {breakdown.hasClassEnrollment ? (
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-800 shrink-0" />
                      <h3 className="text-xs font-bold text-stone-900">
                        Regime de Matrícula, Periodicidade &amp; Múltiplas Inscrições
                      </h3>
                    </div>
                    <span className="text-[11px] font-semibold text-amber-900">
                      Descontos Programados
                    </span>
                  </div>

                  {/* 1. Regime selector */}
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectRegime('primeira_matricula')}
                      className={`p-2.5 rounded-lg border text-left transition-colors flex items-center justify-between ${
                        activeRegime === 'primeira_matricula'
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-800 border-stone-200 hover:border-amber-400'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">
                          1ª Matrícula (Nova Inscrição + Seguro Anual)
                        </p>
                        <p
                          className={`text-[11px] ${
                            activeRegime === 'primeira_matricula'
                              ? 'text-stone-300'
                              : 'text-stone-500'
                          }`}
                        >
                          Obrigatória ficha do aluno (e Encarregado se menor) · Inscrição + Seguro
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold shrink-0">
                        +{formatKwanza(ENROLLMENT_FEE_KWANZA + ANNUAL_INSURANCE_FEE_KWANZA)}/aluno
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectRegime('renovacao_anual')}
                      className={`p-2.5 rounded-lg border text-left transition-colors flex items-center justify-between ${
                        activeRegime === 'renovacao_anual'
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-800 border-stone-200 hover:border-amber-400'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">
                          Renovação de Mensalidade + Seguro Anual (Após 1 Ano)
                        </p>
                        <p
                          className={`text-[11px] ${
                            activeRegime === 'renovacao_anual'
                              ? 'text-stone-300'
                              : 'text-stone-500'
                          }`}
                        >
                          Isento de Inscrição · Renovação do Seguro Anual (
                          {formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)}/aluno)
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold shrink-0">
                        +{formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)}/aluno
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectRegime('renovacao_mensal')}
                      className={`p-2.5 rounded-lg border text-left transition-colors flex items-center justify-between ${
                        activeRegime === 'renovacao_mensal'
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-800 border-stone-200 hover:border-amber-400'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">
                          Renovação de Mensalidade (Seguro Anual em Vigor)
                        </p>
                        <p
                          className={`text-[11px] ${
                            activeRegime === 'renovacao_mensal'
                              ? 'text-stone-300'
                              : 'text-stone-500'
                          }`}
                        >
                          Renovação Mensal, Trimestral, Semestral ou Anual sem taxa extra
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold shrink-0">0 AKZ</span>
                    </button>
                  </div>

                  {/* 2. Periodicidade Selector: Mensal (0%), Trimestral (-10%), Semestral (-15%), Anual (-20%) */}
                  <div className="pt-2 border-t border-amber-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-stone-800 inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-amber-800" />
                        <span>Periodicidade da Inscrição / Renovação:</span>
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-800">
                        {breakdown.periodDiscountPercent > 0
                          ? `Desconto -${breakdown.periodDiscountPercent}% ativo`
                          : 'Tarifa mensal base'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {PERIOD_CARDS.map((p) => {
                        const isSelected = paymentPeriodId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setPaymentPeriodId(p.id);
                              setIssuedRef(null);
                            }}
                            className={`p-2 rounded-lg border text-left transition-colors flex flex-col justify-between ${
                              isSelected
                                ? 'bg-stone-900 text-white border-stone-900'
                                : 'bg-white text-stone-800 border-stone-200 hover:border-amber-400'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold">{p.label}</span>
                              <span
                                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                  isSelected
                                    ? 'bg-amber-500 text-stone-950'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {p.discountBadge}
                              </span>
                            </div>
                            <span
                              className={`text-[10px] mt-1 ${
                                isSelected ? 'text-stone-300' : 'text-stone-500'
                              }`}
                            >
                              {p.monthsLabel} · {p.suspensionLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Múltiplas Renovações Counter (when in renewal regime) */}
                  {activeRegime !== 'primeira_matricula' && (
                    <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-stone-800 inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-amber-800" />
                          <span>Nº de Alunos na Renovação (Desconto Grupo):</span>
                        </p>
                        <p className="text-[11px] text-stone-600">
                          {breakdown.groupDiscountTierLabel}{' '}
                          {breakdown.groupDiscountPercent > 0
                            ? `(-${breakdown.groupDiscountPercent}% aplicado)`
                            : '(adicione 2+ para desconto Par/Tribo)'}
                        </p>
                      </div>

                      <div className="inline-flex items-center bg-white border border-stone-300 rounded-lg">
                        <button
                          type="button"
                          onClick={() => {
                            setRenewalStudentsCount((prev) =>
                              Math.max(1, prev - 1)
                            );
                            setIssuedRef(null);
                          }}
                          aria-label="Reduzir número de renovações"
                          className="p-1.5 text-stone-700 hover:text-stone-950"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono font-bold">
                          {effectiveEnrollmentsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setRenewalStudentsCount((prev) =>
                              Math.max(effectiveEnrollmentsCount, prev) + 1
                            );
                            setIssuedRef(null);
                          }}
                          aria-label="Adicionar aluno à renovação"
                          className="p-1.5 text-stone-700 hover:text-stone-950"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Penalização por Atraso > 5 dias (applicable on renewals/monthly tuition) */}
                  {activeRegime !== 'primeira_matricula' && (
                    <div className="pt-2 border-t border-amber-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-stone-800 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                          Estado do Prazo de Pagamento da Mensalidade:
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDaysOverdue(0);
                            setIssuedRef(null);
                          }}
                          className={`py-1.5 px-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                            daysOverdue <= LATE_TUITION_GRACE_DAYS
                              ? 'bg-emerald-900 text-white border-emerald-900'
                              : 'bg-white text-stone-700 border-stone-200'
                          }`}
                        >
                          Dentro do Prazo (≤ {LATE_TUITION_GRACE_DAYS} dias)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDaysOverdue(8);
                            setIssuedRef(null);
                          }}
                          className={`py-1.5 px-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                            daysOverdue > LATE_TUITION_GRACE_DAYS
                              ? 'bg-red-800 text-white border-red-800'
                              : 'bg-white text-stone-700 border-stone-200'
                          }`}
                        >
                          Atraso &gt; {LATE_TUITION_GRACE_DAYS} dias (+
                          {formatKwanza(LATE_TUITION_PENALTY_KWANZA)})
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Detailed Fee Lines */}
                  <div className="pt-2 border-t border-amber-200/80 space-y-1 text-xs">
                    <div className="flex justify-between text-stone-600">
                      <span>
                        Mensalidades ({breakdown.enrollmentsCount} aluno(s) ×{' '}
                        {breakdown.paymentMonthsCount} mês/meses):
                      </span>
                      <span className="font-mono font-semibold text-stone-900">
                        {formatKwanza(breakdown.effectiveTuitionTotalKwanza)}
                      </span>
                    </div>
                    {breakdown.scheduledSavingsKwanza > 0 && (
                      <div className="flex justify-between text-emerald-800 font-semibold">
                        <span>
                          Poupança Programada ({breakdown.groupDiscountTierLabel} + Ciclo{' '}
                          {breakdown.paymentPeriodId}):
                        </span>
                        <span className="font-mono">
                          -{formatKwanza(breakdown.scheduledSavingsKwanza)}
                        </span>
                      </div>
                    )}
                    {breakdown.nonClassItemsSubtotalKwanza > 0 && (
                      <div className="flex justify-between text-stone-600">
                        <span>Artigos / Serviços Complementares:</span>
                        <span className="font-mono font-semibold text-stone-900">
                          {formatKwanza(breakdown.nonClassItemsSubtotalKwanza)}
                        </span>
                      </div>
                    )}
                    {breakdown.enrollmentFeeKwanza > 0 && (
                      <div className="flex justify-between text-amber-900">
                        <span>
                          + Taxa de Inscrição ({breakdown.enrollmentsCount}x{' '}
                          {formatKwanza(ENROLLMENT_FEE_KWANZA)}):
                        </span>
                        <span className="font-mono font-semibold">
                          {formatKwanza(breakdown.enrollmentFeeKwanza)}
                        </span>
                      </div>
                    )}
                    {breakdown.annualInsuranceFeeKwanza > 0 && (
                      <div className="flex justify-between text-amber-900">
                        <span>
                          + Seguro Desportivo Anual ({breakdown.enrollmentsCount}x{' '}
                          {formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)}):
                        </span>
                        <span className="font-mono font-semibold">
                          {formatKwanza(breakdown.annualInsuranceFeeKwanza)}
                        </span>
                      </div>
                    )}
                    {breakdown.latePenaltyKwanza > 0 && (
                      <div className="flex justify-between text-red-800 font-semibold">
                        <span>
                          + Penalização por Atraso na Mensalidade (&gt; {LATE_TUITION_GRACE_DAYS}{' '}
                          dias):
                        </span>
                        <span className="font-mono">
                          {formatKwanza(breakdown.latePenaltyKwanza)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Automated Annual Insurance & Tuition Renewal Notice */}
                  <div className="p-2.5 bg-white/90 border border-amber-200 rounded-lg flex items-start gap-2 text-[11px] text-stone-600">
                    <RefreshCw className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                    <span>{breakdown.autoRenewalScheduleSummary}</span>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <p className="text-xs text-emerald-950 leading-relaxed">
                    <strong>Isento de Taxa de Inscrição e Seguro Anual:</strong> O valor da
                    inscrição ({formatKwanza(ENROLLMENT_FEE_KWANZA)}) e do seguro anual (
                    {formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)}) associa-se apenas a inscrições em
                    Planos de Aulas, não sendo cobrado em experiências avulso, arrendamento de
                    espaço ou uniformes.
                  </p>
                </div>
              )}

              {/* Mandatory Student & Guardian Form for 1ª Matrícula (Supports Multiple Enrollments) */}
              {breakdown.hasClassEnrollment && activeRegime === 'primeira_matricula' && (
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
                    <div>
                      <h3 className="text-xs font-bold text-stone-900">
                        Dados Obrigatórios de 1ª Matrícula ({studentProfiles.length}{' '}
                        {studentProfiles.length === 1 ? 'Aluno' : 'Alunos'})
                      </h3>
                      <p className="text-[11px] text-stone-600">
                        Para alunos menores de 18 anos é obrigatória a identificação do Encarregado
                        de Educação. Adicione múltiplos alunos para obter descontos Par (-5%) ou
                        Tribo (-7,5%).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddStudentProfile}
                      className="px-2.5 py-1.5 bg-amber-700 hover:bg-amber-600 text-white text-[11px] font-semibold rounded-lg inline-flex items-center gap-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar Outro Aluno</span>
                    </button>
                  </div>

                  {validationErrors.length > 0 && (
                    <div
                      role="alert"
                      className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-1 text-xs text-red-800"
                    >
                      <p className="font-bold">
                        Preencha os dados obrigatórios de 1ª Matrícula:
                      </p>
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                        {validationErrors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-4">
                    {studentProfiles.map((prof, idx) => (
                      <div
                        key={prof.id}
                        className="p-3.5 bg-white border border-stone-200 rounded-lg space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-stone-900">
                            Ficha do Aluno #{idx + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded cursor-pointer">
                              <input
                                type="checkbox"
                                checked={prof.isMinor}
                                onChange={(e) =>
                                  handleUpdateStudentProfile(prof.id, {
                                    isMinor: e.target.checked,
                                  })
                                }
                                className="rounded text-amber-700"
                              />
                              <span>Aluno Menor (&lt; 18 anos)</span>
                            </label>
                            {studentProfiles.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveStudentProfile(prof.id)}
                                className="text-stone-400 hover:text-red-600 p-1"
                                title="Remover inscrição deste aluno"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                          <div className="sm:col-span-6">
                            <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                              Nome Completo do Aluno *
                            </label>
                            <input
                              type="text"
                              required
                              value={prof.fullName}
                              onChange={(e) =>
                                handleUpdateStudentProfile(prof.id, {
                                  fullName: e.target.value,
                                })
                              }
                              placeholder="Ex.: Mateus Kassoma"
                              className="w-full px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-md"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                              Nascimento / Idade *
                            </label>
                            <input
                              type="text"
                              required
                              value={prof.birthDateOrAge}
                              onChange={(e) =>
                                handleUpdateStudentProfile(prof.id, {
                                  birthDateOrAge: e.target.value,
                                })
                              }
                              placeholder="Ex.: 10 anos"
                              className="w-full px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-md"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                              Nº BI / Cédula *
                            </label>
                            <input
                              type="text"
                              required
                              value={prof.documentId}
                              onChange={(e) =>
                                handleUpdateStudentProfile(prof.id, {
                                  documentId: e.target.value,
                                })
                              }
                              placeholder="BI ou Cédula"
                              className="w-full px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-md"
                            />
                          </div>
                        </div>

                        {prof.isMinor && (
                          <div className="pt-2.5 border-t border-amber-200/70 bg-amber-50/40 p-2.5 rounded-lg space-y-2.5">
                            <p className="text-[11px] font-bold text-amber-950">
                              Dados Obrigatórios do Encarregado de Educação (Aluno Menor)
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                              <div className="sm:col-span-5">
                                <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                                  Nome do Encarregado *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={prof.guardianName || ''}
                                  onChange={(e) =>
                                    handleUpdateStudentProfile(prof.id, {
                                      guardianName: e.target.value,
                                    })
                                  }
                                  placeholder="Nome do Pai / Mãe / Tutor"
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                                  Parentesco
                                </label>
                                <input
                                  type="text"
                                  value={prof.guardianRelation || ''}
                                  onChange={(e) =>
                                    handleUpdateStudentProfile(prof.id, {
                                      guardianRelation: e.target.value,
                                    })
                                  }
                                  placeholder="Pai / Mãe / Tutor"
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                                />
                              </div>
                              <div className="sm:col-span-4">
                                <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                                  Telemóvel / WhatsApp *
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={prof.guardianPhone || ''}
                                  onChange={(e) =>
                                    handleUpdateStudentProfile(prof.id, {
                                      guardianPhone: e.target.value,
                                    })
                                  }
                                  placeholder="+244 923 ..."
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                                />
                              </div>
                              <div className="sm:col-span-12">
                                <label className="block text-[10px] font-semibold text-stone-700 mb-0.5">
                                  E-mail do Encarregado (p/ Relatório Mensal de Frequência) *
                                </label>
                                <input
                                  type="email"
                                  required
                                  value={prof.guardianEmail || ''}
                                  onChange={(e) =>
                                    handleUpdateStudentProfile(prof.id, {
                                      guardianEmail: e.target.value,
                                    })
                                  }
                                  placeholder="encarregado@email.ao"
                                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Login / Log-on Gate vs Authenticated Multicaixa Reference Form */}
              {!session ? (
                <div className="p-5 bg-stone-900 text-stone-100 rounded-xl space-y-4">
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="text-sm font-display font-bold text-white">
                        Log-in ou Registo (Log-on) Obrigatório para Finalizar Compra
                      </h3>
                      <p className="text-xs text-stone-300 leading-relaxed">
                        Os seus artigos e planos selecionados estão no cesto. Para emitir a
                        Referência Multicaixa e associar o pedido à sua conta, identifique-se ou
                        crie a sua conta.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onRequestAuthForCheckout('login')}
                      className="py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Fazer Log-in para Comprar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestAuthForCheckout('logon')}
                      className="py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-stone-100 border border-stone-700 text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                      <span>Criar Conta (Log-on)</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleGenerateReference}
                    className="pt-4 border-t border-stone-200 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-display font-bold text-stone-900">
                        Dados Autenticados para Referência Multicaixa
                      </h3>
                      <span className="text-xs font-medium text-emerald-700">
                        Conta verificada ({session.role})
                      </span>
                    </div>

                    {(!breakdown.hasClassEnrollment || activeRegime !== 'primeira_matricula') && (
                      <>
                        <div>
                          <label
                            htmlFor="checkout-customer-name"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Nome do Aluno / Encarregado
                          </label>
                          <input
                            id="checkout-customer-name"
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-customer-phone"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Telemóvel (SMS / WhatsApp de Lembrete Multicaixa)
                          </label>
                          <input
                            id="checkout-customer-phone"
                            type="text"
                            required
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>
                      </>
                    )}

                    <LegalConsentCheckboxes
                      idPrefix="checkout"
                      acceptedDataPolicy={acceptedDataPolicy}
                      authorizedImageUsage={authorizedImageUsage}
                      onChangeDataPolicy={(checked) => {
                        setAcceptedDataPolicy(checked);
                        if (checked) setLegalConsentError(null);
                      }}
                      onChangeImageUsage={setAuthorizedImageUsage}
                      errorMessage={legalConsentError}
                      contextLabel="Política de Proteção de Dados (Angola) & Autorização de Imagem"
                    />

                    {!issuedRef && (
                      <button
                        type="submit"
                        className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <CreditCard className="w-4 h-4 text-amber-400" />
                        <span>
                          Gerar Referência Multicaixa ({formatKwanza(breakdown.totalKwanza)})
                        </span>
                      </button>
                    )}
                  </form>

                  {/* Generated Reference Preview */}
                  {issuedRef && (
                    <div className="p-4 bg-stone-900 text-stone-100 rounded-xl space-y-4">
                      <div className="border-b border-stone-800 pb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-amber-400">
                          Pagamento por Referência Multicaixa
                        </span>
                        <span className="text-xs font-mono text-stone-400">
                          {issuedRef.erpDraftNumber}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs font-mono">
                        <div className="flex justify-between">
                          <span className="text-stone-400">Entidade:</span>
                          <span className="text-white font-bold">{issuedRef.entity}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-400">Referência:</span>
                          <span className="text-amber-300 font-bold">
                            {issuedRef.formattedReference}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-400">Valor Total:</span>
                          <span className="text-white font-bold">
                            {formatKwanza(issuedRef.amountKwanza)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleFinalizeOrder}
                        className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        Confirmar Inscrição / Encomenda e Registar no ERP
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        {/* Footer Subtotal */}
        {cartItems.length > 0 && !confirmedReceipt && (
          <div className="p-6 border-t border-stone-200 bg-stone-50 flex items-center justify-between">
            <div>
              <span className="block text-xs font-semibold text-stone-600">
                Total Final do Cesto
              </span>
              {breakdown.hasClassEnrollment && (
                <span className="block text-[11px] text-stone-500">
                  {activeRegime === 'primeira_matricula'
                    ? `${breakdown.enrollmentsCount}x Inscrição + Seguro Anual · Ciclo ${breakdown.paymentPeriodId}`
                    : activeRegime === 'renovacao_anual'
                      ? `${breakdown.enrollmentsCount}x Renovação Seguro Anual · Ciclo ${breakdown.paymentPeriodId}`
                      : breakdown.latePenaltyKwanza > 0
                        ? `Ciclo ${breakdown.paymentPeriodId} · Inclui Mora > 5 dias (+5.000 Kz)`
                        : `Renovação ${breakdown.paymentPeriodId} c/ Seguro Anual em vigor`}
                </span>
              )}
            </div>
            <span className="text-lg font-mono font-bold text-stone-900 tabular-nums">
              {formatKwanza(breakdown.totalKwanza)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
