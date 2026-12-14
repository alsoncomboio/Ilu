import React, { useEffect, useRef, useState } from 'react';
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
  Upload,
  FileText,
  User,
  UserCheck,
} from 'lucide-react';
import {
  formatKwanza,
  calculateEnrollmentCheckoutBreakdown,
  validateCheckoutEnrollmentProfiles,
  calculateAgeFromBirthDate,
  validateIdentityDocumentFile,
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
  type UploadedIdentityDocument,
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
  paymentPeriodId?: PaymentPeriodicityId;
  onChangePaymentPeriodId?: (periodId: PaymentPeriodicityId) => void;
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
  paymentPeriodId: externalPeriodId,
  onChangePaymentPeriodId,
  onUpdateQuantity,
  onRemoveItem,
  onRequestAuthForCheckout,
  onCompleteOrder,
}) => {
  const [customerName, setCustomerName] = useState(
    session?.displayName || defaultCustomerName
  );
  const [customerPhone, setCustomerPhone] = useState(
    session?.phone && session.phone !== '+244 923 410 882' ? session.phone : ''
  );
  const [internalRegime, setInternalRegime] =
    useState<EnrollmentRegimeType>('primeira_matricula');
  const [internalPeriodId, setInternalPeriodId] =
    useState<PaymentPeriodicityId>('mensal');
  const paymentPeriodId = externalPeriodId ?? internalPeriodId;
  const [daysOverdue, setDaysOverdue] = useState<number>(0);

  const hasMinorPlanInCart = cartItems.some(
    (item) =>
      item.product.category === 'mensalidades' &&
      (item.product.ageGroup === 'criancas' || item.product.ageGroup === 'juvenis')
  );

  const [studentProfiles, setStudentProfiles] = useState<EnrolledStudentProfile[]>(() => [
    {
      id: 'stu_prof_1',
      fullName: hasMinorPlanInCart
        ? ''
        : session?.displayName || defaultCustomerName || '',
      birthDate: '',
      birthDateOrAge: '',
      documentId: '',
      studentBiCopy: null,
      isMinor: hasMinorPlanInCart,
      guardianName: hasMinorPlanInCart
        ? session?.displayName || defaultCustomerName || ''
        : '',
      guardianDocumentId: '',
      guardianBirthDate: '',
      guardianPhone:
        session?.phone && session.phone !== '+244 923 410 882'
          ? session.phone
          : '',
      guardianEmail: session?.email || '',
      guardianRelation: 'Pai / Mãe',
      guardianBiCopy: null,
    },
  ]);
  const [uploadErrorByField, setUploadErrorByField] = useState<Record<string, string>>({});
  const objectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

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
    responsibleLabel?: string;
    studentsLabel?: string;
    biCopiesCount?: number;
    legalConsents?: LegalConsentRecord;
  } | null>(null);

  const activeRegime = externalRegime ?? internalRegime;
  const isFirstEnrollment = activeRegime === 'primeira_matricula';
  const todayIso = new Date().toISOString().slice(0, 10);

  const classCartUnits = cartItems
    .filter((i) => i.product.category === 'mensalidades')
    .reduce((acc, i) => acc + Math.max(1, i.quantity), 0);

  // Sync studentProfiles count if classCartUnits increases above studentProfiles.length
  useEffect(() => {
    if (classCartUnits > studentProfiles.length) {
      setStudentProfiles((prev) => {
        const next = [...prev];
        while (next.length < classCartUnits) {
          const idx = next.length + 1;
          next.push({
            id: `stu_prof_${Date.now()}_${idx}`,
            fullName: '',
            birthDate: '',
            birthDateOrAge: '',
            documentId: '',
            studentBiCopy: null,
            isMinor: hasMinorPlanInCart,
            guardianName: prev[0]?.guardianName || '',
            guardianDocumentId: prev[0]?.guardianDocumentId || '',
            guardianBirthDate: prev[0]?.guardianBirthDate || '',
            guardianPhone: prev[0]?.guardianPhone || customerPhone,
            guardianEmail: prev[0]?.guardianEmail || session?.email || '',
            guardianRelation: prev[0]?.guardianRelation || 'Pai / Mãe',
            guardianBiCopy: prev[0]?.guardianBiCopy || null,
          });
        }
        return next;
      });
    }
  }, [classCartUnits, hasMinorPlanInCart, customerPhone, session?.email, studentProfiles.length]);

  // Auto-align first untouched profile's minor toggle when a minor/adult plan is added
  useEffect(() => {
    setStudentProfiles((prev) =>
      prev.map((p, idx) => {
        if (idx !== 0 || p.birthDate) return p;
        if (p.isMinor === hasMinorPlanInCart) return p;
        return {
          ...p,
          isMinor: hasMinorPlanInCart,
          guardianName:
            hasMinorPlanInCart && !p.guardianName
              ? session?.displayName || defaultCustomerName || ''
              : p.guardianName,
          guardianEmail:
            hasMinorPlanInCart && !p.guardianEmail
              ? session?.email || ''
              : p.guardianEmail,
        };
      })
    );
  }, [hasMinorPlanInCart, session?.displayName, session?.email, defaultCustomerName]);

  useEffect(() => {
    if (session) {
      const safeSessionPhone =
        session.phone && session.phone !== '+244 923 410 882'
          ? session.phone
          : '';
      setCustomerName(session.displayName);
      if (safeSessionPhone) {
        setCustomerPhone(safeSessionPhone);
      }
      if (session.legalConsents) {
        setAcceptedDataPolicy(Boolean(session.legalConsents.acceptedDataProtectionPolicy));
        setAuthorizedImageUsage(Boolean(session.legalConsents.authorizedImageUsage));
      }
      setStudentProfiles((prev) =>
        prev.map((p, idx) => {
          if (idx !== 0) return p;
          if (p.isMinor) {
            return {
              ...p,
              guardianName: p.guardianName?.trim() ? p.guardianName : session.displayName,
              guardianPhone: p.guardianPhone?.trim()
                ? p.guardianPhone
                : safeSessionPhone,
              guardianEmail: p.guardianEmail?.trim() ? p.guardianEmail : session.email,
            };
          }
          return !p.fullName.trim() ? { ...p, fullName: session.displayName } : p;
        })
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
          birthDate: '',
          birthDateOrAge: '',
          documentId: '',
          studentBiCopy: null,
          isMinor: hasMinorPlanInCart,
          guardianName: prev[0]?.guardianName || (hasMinorPlanInCart ? customerName : ''),
          guardianDocumentId: prev[0]?.guardianDocumentId || '',
          guardianBirthDate: prev[0]?.guardianBirthDate || '',
          guardianPhone: prev[0]?.guardianPhone || customerPhone,
          guardianEmail: prev[0]?.guardianEmail || session?.email || '',
          guardianRelation: prev[0]?.guardianRelation || 'Pai / Mãe',
          guardianBiCopy: prev[0]?.guardianBiCopy || null,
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

  const handleStudentBirthDateChange = (profileId: string, birthDate: string) => {
    const calculatedAge = calculateAgeFromBirthDate(birthDate);
    setValidationErrors([]);
    setIssuedRef(null);
    setStudentProfiles((prev) =>
      prev.map((p) => {
        if (p.id !== profileId) return p;
        const shouldAutoFlagMinor = calculatedAge !== null && calculatedAge < 18;
        const nextIsMinor = shouldAutoFlagMinor ? true : p.isMinor;
        return {
          ...p,
          birthDate,
          birthDateOrAge:
            calculatedAge !== null ? `${calculatedAge} anos (${birthDate})` : birthDate,
          isMinor: nextIsMinor,
          guardianName:
            shouldAutoFlagMinor && !p.guardianName?.trim()
              ? session?.displayName || customerName || ''
              : p.guardianName,
          guardianPhone:
            shouldAutoFlagMinor && !p.guardianPhone?.trim()
              ? session?.phone || customerPhone || ''
              : p.guardianPhone,
          guardianEmail:
            shouldAutoFlagMinor && !p.guardianEmail?.trim()
              ? session?.email || ''
              : p.guardianEmail,
        };
      })
    );
  };

  const handleBiFileChange = (
    profileId: string,
    target: 'student' | 'guardian',
    file: File | null
  ) => {
    const fieldKey = `${profileId}_${target}`;
    setValidationErrors([]);
    setIssuedRef(null);

    if (!file) return;

    const validation = validateIdentityDocumentFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!validation.valid) {
      setUploadErrorByField((prev) => ({
        ...prev,
        [fieldKey]: validation.error || 'Ficheiro inválido.',
      }));
      return;
    }

    setUploadErrorByField((prev) => {
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });

    const previewUrl = URL.createObjectURL(file);
    objectUrlsRef.current.add(previewUrl);

    const docPayload: UploadedIdentityDocument = {
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      previewUrl,
    };

    setStudentProfiles((prev) =>
      prev.map((p) => {
        if (p.id !== profileId) return p;
        const oldUrl =
          target === 'student' ? p.studentBiCopy?.previewUrl : p.guardianBiCopy?.previewUrl;
        if (oldUrl && objectUrlsRef.current.has(oldUrl)) {
          URL.revokeObjectURL(oldUrl);
          objectUrlsRef.current.delete(oldUrl);
        }
        return target === 'student'
          ? { ...p, studentBiCopy: docPayload }
          : { ...p, guardianBiCopy: docPayload };
      })
    );
  };

  const handleRemoveBiFile = (profileId: string, target: 'student' | 'guardian') => {
    setValidationErrors([]);
    setIssuedRef(null);
    setStudentProfiles((prev) =>
      prev.map((p) => {
        if (p.id !== profileId) return p;
        const oldUrl =
          target === 'student' ? p.studentBiCopy?.previewUrl : p.guardianBiCopy?.previewUrl;
        if (oldUrl && objectUrlsRef.current.has(oldUrl)) {
          URL.revokeObjectURL(oldUrl);
          objectUrlsRef.current.delete(oldUrl);
        }
        return target === 'student'
          ? { ...p, studentBiCopy: null }
          : { ...p, guardianBiCopy: null };
      })
    );
  };

  const formatFileSizeLabel = (bytes: number): string => {
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  if (!isOpen) return null;

  const effectiveEnrollmentsCount = Math.max(classCartUnits, studentProfiles.length);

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

    if (breakdown.hasClassEnrollment) {
      const validation = validateCheckoutEnrollmentProfiles({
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
    const primaryProfile = studentProfiles[0];
    const primaryCustomer = breakdown.hasClassEnrollment && primaryProfile
      ? primaryProfile.isMinor
        ? primaryProfile.guardianName?.trim() || customerName.trim()
        : primaryProfile.fullName.trim()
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

    const regimeTag =
      activeRegime === 'primeira_matricula'
        ? '1ª Inscrição'
        : activeRegime === 'renovacao_anual'
        ? 'Renovação Anual'
        : 'Renovação Mensal';

    const studentsSummary = breakdown.hasClassEnrollment
      ? ` · ${regimeTag} (${studentProfiles.length}): ${studentProfiles
          .map((p) =>
            p.isMinor
              ? `${p.fullName.trim()} [Menor · BI ${p.documentId.trim()} · Resp. Enc.: ${p.guardianName?.trim()} (BI ${p.guardianDocumentId?.trim() || '—'})]`
              : `${p.fullName.trim()} [Adulto · BI ${p.documentId.trim()}]`
          )
          .join(', ')}`
      : '';

    const feesSuffix =
      breakdown.associatedFeesSummary.length > 0
        ? ` + [${breakdown.associatedFeesSummary.join(' + ')}]`
        : '';

    const summary = `${baseItemsSummary}${studentsSummary}${feesSuffix}`.slice(0, 490);
    const primaryProfile = studentProfiles[0];
    const primaryName =
      breakdown.hasClassEnrollment && primaryProfile
        ? primaryProfile.isMinor
          ? `Enc. ${primaryProfile.guardianName?.trim() || customerName.trim()}`.slice(0, 100)
          : primaryProfile.fullName.trim().slice(0, 100)
        : customerName.trim().slice(0, 100);
    const primaryPhone =
      breakdown.hasClassEnrollment &&
      primaryProfile?.isMinor &&
      primaryProfile.guardianPhone?.trim()
        ? primaryProfile.guardianPhone.trim()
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

    const totalBiCopies = breakdown.hasClassEnrollment
      ? studentProfiles.reduce(
          (acc, p) =>
            acc + (p.studentBiCopy ? 1 : 0) + (p.isMinor && p.guardianBiCopy ? 1 : 0),
          0
        )
      : 0;

    onCompleteOrder({
      customerName: primaryName,
      customerPhone: primaryPhone,
      multicaixaData: issuedRef,
      itemsSummary: summary,
      enrolledProfiles: breakdown.hasClassEnrollment ? studentProfiles : undefined,
      paymentPeriodId: breakdown.hasClassEnrollment ? paymentPeriodId : undefined,
      enrollmentRegime: breakdown.hasClassEnrollment ? activeRegime : undefined,
      legalConsents: consentCheck.record,
    });

    setConfirmedReceipt({
      reference: issuedRef.formattedReference,
      entity: issuedRef.entity,
      amount: issuedRef.amountKwanza,
      erpInvoice: issuedRef.erpDraftNumber,
      responsibleLabel:
        breakdown.hasClassEnrollment && primaryProfile
          ? primaryProfile.isMinor
            ? `${primaryProfile.guardianName?.trim()} (Encarregado de Educação)`
            : `${primaryProfile.fullName.trim()} (Aluno Adulto)`
          : customerName.trim(),
      studentsLabel: breakdown.hasClassEnrollment
        ? studentProfiles
            .map((p) => `${p.fullName.trim()} (${p.isMinor ? 'Menor' : 'Adulto'})`)
            .join(', ')
        : undefined,
      biCopiesCount: breakdown.hasClassEnrollment ? totalBiCopies : undefined,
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
                {confirmedReceipt.responsibleLabel && (
                  <div className="flex justify-between gap-2 pt-1.5 border-t border-emerald-100">
                    <span className="text-stone-500 shrink-0">RESPONSÁVEL:</span>
                    <span className="font-bold text-stone-900 text-right">
                      {confirmedReceipt.responsibleLabel}
                    </span>
                  </div>
                )}
                {confirmedReceipt.studentsLabel && (
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500 shrink-0">ALUNO(S):</span>
                    <span className="font-bold text-stone-800 text-right">
                      {confirmedReceipt.studentsLabel}
                    </span>
                  </div>
                )}
                {typeof confirmedReceipt.biCopiesCount === 'number' && (
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500 shrink-0">CÓPIAS DE BI CARREGADAS:</span>
                    <span className="font-bold text-emerald-700">
                      {confirmedReceipt.biCopiesCount} documento(s)
                    </span>
                  </div>
                )}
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
                              setInternalPeriodId(p.id);
                              onChangePaymentPeriodId?.(p.id);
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

                  {/* 3. Desconto de Grupo sincronizado com a lista de alunos abaixo */}
                  <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-stone-800 inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-amber-800" />
                        <span>
                          {effectiveEnrollmentsCount}{' '}
                          {effectiveEnrollmentsCount === 1 ? 'Aluno' : 'Alunos'} na{' '}
                          {isFirstEnrollment ? 'Inscrição' : 'Renovação'}
                        </span>
                      </p>
                      <p className="text-[11px] text-stone-600">
                        {breakdown.groupDiscountTierLabel}{' '}
                        {breakdown.groupDiscountPercent > 0
                          ? `(-${breakdown.groupDiscountPercent}% aplicado)`
                          : '(adicione 2+ alunos na ficha abaixo para Par -5% / Tribo -7,5%)'}
                      </p>
                    </div>
                  </div>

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

              {/* Ficha de Inscrição / Renovação — Aluno Adulto ou Menor (com Encarregado Responsável & Cópias dos BIs) */}
              {breakdown.hasClassEnrollment && (
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-200 pb-3">
                    <div className="space-y-0.5 max-w-md">
                      <h3 className="text-xs font-bold text-stone-900">
                        {isFirstEnrollment
                          ? `Dados de Inscrição (${studentProfiles.length} ${
                              studentProfiles.length === 1 ? 'Aluno' : 'Alunos'
                            })`
                          : `Dados de Renovação (${studentProfiles.length} ${
                              studentProfiles.length === 1 ? 'Aluno' : 'Alunos'
                            })`}
                      </h3>
                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        Selecione se a {isFirstEnrollment ? 'inscrição' : 'renovação'} é por{' '}
                        <strong>Aluno Adulto</strong> ou <strong>Aluno Menor</strong>. Para alunos
                        menores de 18 anos, o <strong>Encarregado de Educação</strong> é o
                        responsável pela {isFirstEnrollment ? 'inscrição' : 'renovação'}.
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
                        Verifique os dados obrigatórios da{' '}
                        {isFirstEnrollment ? 'inscrição' : 'renovação'}:
                      </p>
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                        {validationErrors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-4">
                    {studentProfiles.map((prof, idx) => {
                      const studentAge = calculateAgeFromBirthDate(prof.birthDate);
                      const guardianAge = calculateAgeFromBirthDate(prof.guardianBirthDate);
                      const studentUploadErr = uploadErrorByField[`${prof.id}_student`];
                      const guardianUploadErr = uploadErrorByField[`${prof.id}_guardian`];

                      return (
                        <div
                          key={prof.id}
                          className="p-4 bg-white border border-stone-200 rounded-xl space-y-3.5"
                        >
                          {/* Cabeçalho da Ficha + Tipo de Aluno (Adulto vs Menor) */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-stone-900">
                              Ficha do Aluno #{idx + 1}
                            </span>
                            {studentProfiles.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveStudentProfile(prof.id)}
                                className="text-stone-400 hover:text-red-600 p-1"
                                title="Remover este aluno"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div
                            role="radiogroup"
                            aria-label={`Tipo de aluno para Ficha #${idx + 1}`}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                          >
                            <button
                              type="button"
                              role="radio"
                              aria-checked={!prof.isMinor}
                              onClick={() =>
                                handleUpdateStudentProfile(prof.id, { isMinor: false })
                              }
                              className={`p-2.5 rounded-lg border text-left transition-colors flex items-start gap-2 ${
                                !prof.isMinor
                                  ? 'bg-stone-900 text-white border-stone-900'
                                  : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-400'
                              }`}
                            >
                              <User
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  !prof.isMinor ? 'text-amber-400' : 'text-stone-500'
                                }`}
                              />
                              <div>
                                <span className="block text-xs font-semibold">
                                  Aluno Adulto (+18 anos)
                                </span>
                                <span
                                  className={`block text-[10px] ${
                                    !prof.isMinor ? 'text-stone-300' : 'text-stone-500'
                                  }`}
                                >
                                  O próprio aluno é o titular responsável
                                </span>
                              </div>
                            </button>

                            <button
                              type="button"
                              role="radio"
                              aria-checked={prof.isMinor}
                              onClick={() =>
                                handleUpdateStudentProfile(prof.id, {
                                  isMinor: true,
                                  guardianName:
                                    prof.guardianName?.trim() ||
                                    session?.displayName ||
                                    customerName ||
                                    '',
                                  guardianPhone:
                                    prof.guardianPhone?.trim() ||
                                    session?.phone ||
                                    customerPhone ||
                                    '',
                                  guardianEmail:
                                    prof.guardianEmail?.trim() || session?.email || '',
                                })
                              }
                              className={`p-2.5 rounded-lg border text-left transition-colors flex items-start gap-2 ${
                                prof.isMinor
                                  ? 'bg-amber-700 text-white border-amber-700'
                                  : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-amber-400'
                              }`}
                            >
                              <UserCheck
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  prof.isMinor ? 'text-amber-200' : 'text-amber-700'
                                }`}
                              />
                              <div>
                                <span className="block text-xs font-semibold">
                                  Aluno Menor (&lt; 18 anos)
                                </span>
                                <span
                                  className={`block text-[10px] ${
                                    prof.isMinor ? 'text-amber-100' : 'text-stone-500'
                                  }`}
                                >
                                  Encarregado responsável pela{' '}
                                  {isFirstEnrollment ? 'inscrição' : 'renovação'}
                                </span>
                              </div>
                            </button>
                          </div>

                          {/* Bloco 1: Identificação e Cópia do BI do Aluno */}
                          <div className="space-y-2.5 pt-1">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                              Identificação do Aluno
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                              <div className="sm:col-span-12">
                                <label
                                  htmlFor={`stu-name-${prof.id}`}
                                  className="block text-[11px] font-semibold text-stone-700 mb-1"
                                >
                                  Nome Completo do Aluno *
                                </label>
                                <input
                                  id={`stu-name-${prof.id}`}
                                  type="text"
                                  value={prof.fullName}
                                  onChange={(e) =>
                                    handleUpdateStudentProfile(prof.id, {
                                      fullName: e.target.value,
                                    })
                                  }
                                  placeholder="Ex.: Mateus Kassoma"
                                  className="w-full px-2.5 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                                />
                              </div>

                              <div className="sm:col-span-6">
                                <label
                                  htmlFor={`stu-bi-${prof.id}`}
                                  className="block text-[11px] font-semibold text-stone-700 mb-1"
                                >
                                  N.º do BI / Cédula do Aluno *
                                </label>
                                <input
                                  id={`stu-bi-${prof.id}`}
                                  type="text"
                                  value={prof.documentId}
                                  onChange={(e) =>
                                    handleUpdateStudentProfile(prof.id, {
                                      documentId: e.target.value,
                                    })
                                  }
                                  placeholder="Ex.: 005482910LA042"
                                  className="w-full px-2.5 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                                />
                              </div>

                              <div className="sm:col-span-6">
                                <div className="flex items-center justify-between mb-1">
                                  <label
                                    htmlFor={`stu-dob-${prof.id}`}
                                    className="text-[11px] font-semibold text-stone-700"
                                  >
                                    Data de Nascimento do Aluno *
                                  </label>
                                  {studentAge !== null && (
                                    <span
                                      className={`text-[10px] font-semibold ${
                                        studentAge < 18
                                          ? 'text-amber-800'
                                          : 'text-emerald-700'
                                      }`}
                                    >
                                      {studentAge} anos · {studentAge < 18 ? 'Menor' : 'Adulto'}
                                    </span>
                                  )}
                                </div>
                                <input
                                  id={`stu-dob-${prof.id}`}
                                  type="date"
                                  max={todayIso}
                                  value={prof.birthDate || ''}
                                  onChange={(e) =>
                                    handleStudentBirthDateChange(prof.id, e.target.value)
                                  }
                                  className="w-full px-2.5 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                                />
                              </div>
                            </div>

                            {/* Upload Cópia do BI / Cédula do Aluno */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor={`stu-bi-file-${prof.id}`}
                                  className="text-[11px] font-semibold text-stone-700"
                                >
                                  Cópia do BI / Cédula do Aluno {isFirstEnrollment ? '*' : ''}
                                </label>
                                <span className="text-[10px] text-stone-500">
                                  {isFirstEnrollment
                                    ? 'Obrigatório · PDF, JPG ou PNG (máx. 5 MB)'
                                    : 'Opcional se já entregue · PDF, JPG ou PNG'}
                                </span>
                              </div>

                              {prof.studentBiCopy ? (
                                <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-lg flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    {prof.studentBiCopy.mimeType.startsWith('image/') &&
                                    prof.studentBiCopy.previewUrl ? (
                                      <img
                                        src={prof.studentBiCopy.previewUrl}
                                        alt={`Pré-visualização BI de ${prof.fullName || 'aluno'}`}
                                        className="w-10 h-10 rounded object-cover border border-emerald-200 shrink-0 bg-white"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded bg-white border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700">
                                        <FileText className="w-5 h-5" />
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-stone-900 truncate">
                                        {prof.studentBiCopy.fileName}
                                      </p>
                                      <p className="text-[10px] text-emerald-800">
                                        Cópia carregada ·{' '}
                                        {formatFileSizeLabel(prof.studentBiCopy.sizeBytes)}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <label
                                      htmlFor={`stu-bi-file-${prof.id}`}
                                      className="text-[11px] font-semibold text-amber-800 hover:underline cursor-pointer"
                                    >
                                      Substituir
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveBiFile(prof.id, 'student')}
                                      className="text-stone-400 hover:text-red-600 p-1"
                                      aria-label="Remover cópia do BI do aluno"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <label
                                  htmlFor={`stu-bi-file-${prof.id}`}
                                  className="flex items-center justify-between gap-3 px-3 py-2.5 bg-stone-50 hover:bg-amber-50/50 border border-dashed border-stone-300 hover:border-amber-500 rounded-lg cursor-pointer transition-colors"
                                >
                                  <span className="inline-flex items-center gap-2 text-xs text-stone-700 font-medium">
                                    <Upload className="w-4 h-4 text-amber-700 shrink-0" />
                                    <span>Carregar cópia do BI / Cédula do Aluno</span>
                                  </span>
                                  <span className="text-[11px] font-semibold text-amber-800 shrink-0">
                                    Escolher ficheiro
                                  </span>
                                </label>
                              )}

                              <input
                                id={`stu-bi-file-${prof.id}`}
                                type="file"
                                accept="image/jpeg,image/png,image/webp,application/pdf"
                                onChange={(e) => {
                                  const selectedFile = e.target.files?.[0] || null;
                                  handleBiFileChange(prof.id, 'student', selectedFile);
                                  e.target.value = '';
                                }}
                                className="sr-only"
                              />
                              {studentUploadErr && (
                                <p className="text-[11px] text-red-700 font-medium">
                                  {studentUploadErr}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Bloco 2: Encarregado de Educação (Responsável pela Inscrição / Renovação de Menor) */}
                          {prof.isMinor && (
                            <div className="pt-3 border-t border-amber-200 bg-amber-50/50 p-3 rounded-xl space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-xs font-bold text-amber-950">
                                    Encarregado de Educação — Responsável pela{' '}
                                    {isFirstEnrollment ? 'Inscrição' : 'Renovação'}
                                  </p>
                                  <p className="text-[11px] text-amber-900/80">
                                    Para alunos menores de 18 anos, o encarregado assume a
                                    titularidade legal e financeira do processo.
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                                <div className="sm:col-span-8">
                                  <label
                                    htmlFor={`guard-name-${prof.id}`}
                                    className="block text-[11px] font-semibold text-stone-700 mb-1"
                                  >
                                    Nome Completo do Encarregado *
                                  </label>
                                  <input
                                    id={`guard-name-${prof.id}`}
                                    type="text"
                                    value={prof.guardianName || ''}
                                    onChange={(e) =>
                                      handleUpdateStudentProfile(prof.id, {
                                        guardianName: e.target.value,
                                      })
                                    }
                                    placeholder="Nome do Pai / Mãe / Tutor Legal"
                                    className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                                  />
                                </div>

                                <div className="sm:col-span-4">
                                  <label
                                    htmlFor={`guard-rel-${prof.id}`}
                                    className="block text-[11px] font-semibold text-stone-700 mb-1"
                                  >
                                    Parentesco
                                  </label>
                                  <input
                                    id={`guard-rel-${prof.id}`}
                                    type="text"
                                    value={prof.guardianRelation || ''}
                                    onChange={(e) =>
                                      handleUpdateStudentProfile(prof.id, {
                                        guardianRelation: e.target.value,
                                      })
                                    }
                                    placeholder="Pai / Mãe / Tutor"
                                    className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                                  />
                                </div>

                                <div className="sm:col-span-6">
                                  <label
                                    htmlFor={`guard-bi-${prof.id}`}
                                    className="block text-[11px] font-semibold text-stone-700 mb-1"
                                  >
                                    N.º do BI do Encarregado *
                                  </label>
                                  <input
                                    id={`guard-bi-${prof.id}`}
                                    type="text"
                                    value={prof.guardianDocumentId || ''}
                                    onChange={(e) =>
                                      handleUpdateStudentProfile(prof.id, {
                                        guardianDocumentId: e.target.value,
                                      })
                                    }
                                    placeholder="Ex.: 001928374LA038"
                                    className="w-full px-2.5 py-2 text-xs font-mono bg-white border border-stone-300 rounded-lg text-stone-900"
                                  />
                                </div>

                                <div className="sm:col-span-6">
                                  <div className="flex items-center justify-between mb-1">
                                    <label
                                      htmlFor={`guard-dob-${prof.id}`}
                                      className="text-[11px] font-semibold text-stone-700"
                                    >
                                      Data de Nascimento do Encarregado *
                                    </label>
                                    {guardianAge !== null && (
                                      <span
                                        className={`text-[10px] font-semibold ${
                                          guardianAge < 18
                                            ? 'text-red-700'
                                            : 'text-emerald-700'
                                        }`}
                                      >
                                        {guardianAge} anos
                                      </span>
                                    )}
                                  </div>
                                  <input
                                    id={`guard-dob-${prof.id}`}
                                    type="date"
                                    max={todayIso}
                                    value={prof.guardianBirthDate || ''}
                                    onChange={(e) =>
                                      handleUpdateStudentProfile(prof.id, {
                                        guardianBirthDate: e.target.value,
                                      })
                                    }
                                    className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                                  />
                                </div>

                                <div className="sm:col-span-5">
                                  <label
                                    htmlFor={`guard-phone-${prof.id}`}
                                    className="block text-[11px] font-semibold text-stone-700 mb-1"
                                  >
                                    Telemóvel / WhatsApp *
                                  </label>
                                  <input
                                    id={`guard-phone-${prof.id}`}
                                    type="text"
                                    value={prof.guardianPhone || ''}
                                    onChange={(e) =>
                                      handleUpdateStudentProfile(prof.id, {
                                        guardianPhone: e.target.value,
                                      })
                                    }
                                    placeholder="+244 923 ..."
                                    className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                                  />
                                </div>

                                <div className="sm:col-span-7">
                                  <label
                                    htmlFor={`guard-email-${prof.id}`}
                                    className="block text-[11px] font-semibold text-stone-700 mb-1"
                                  >
                                    E-mail do Encarregado *
                                  </label>
                                  <input
                                    id={`guard-email-${prof.id}`}
                                    type="email"
                                    value={prof.guardianEmail || ''}
                                    onChange={(e) =>
                                      handleUpdateStudentProfile(prof.id, {
                                        guardianEmail: e.target.value,
                                      })
                                    }
                                    placeholder="encarregado@email.ao"
                                    className="w-full px-2.5 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                                  />
                                </div>
                              </div>

                              {/* Upload Cópia do BI do Encarregado */}
                              <div className="space-y-1.5 pt-0.5">
                                <div className="flex items-center justify-between gap-2">
                                  <label
                                    htmlFor={`guard-bi-file-${prof.id}`}
                                    className="text-[11px] font-semibold text-stone-700"
                                  >
                                    Cópia do BI do Encarregado {isFirstEnrollment ? '*' : ''}
                                  </label>
                                  <span className="text-[10px] text-stone-500">
                                    {isFirstEnrollment
                                      ? 'Obrigatório · PDF, JPG ou PNG (máx. 5 MB)'
                                      : 'Opcional se já entregue · PDF, JPG ou PNG'}
                                  </span>
                                </div>

                                {prof.guardianBiCopy ? (
                                  <div className="p-2.5 bg-white border border-emerald-200 rounded-lg flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      {prof.guardianBiCopy.mimeType.startsWith('image/') &&
                                      prof.guardianBiCopy.previewUrl ? (
                                        <img
                                          src={prof.guardianBiCopy.previewUrl}
                                          alt={`Pré-visualização BI de ${prof.guardianName || 'encarregado'}`}
                                          className="w-10 h-10 rounded object-cover border border-emerald-200 shrink-0 bg-stone-50"
                                        />
                                      ) : (
                                        <div className="w-10 h-10 rounded bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700">
                                          <FileText className="w-5 h-5" />
                                        </div>
                                      )}
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-stone-900 truncate">
                                          {prof.guardianBiCopy.fileName}
                                        </p>
                                        <p className="text-[10px] text-emerald-800">
                                          Cópia carregada ·{' '}
                                          {formatFileSizeLabel(prof.guardianBiCopy.sizeBytes)}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <label
                                        htmlFor={`guard-bi-file-${prof.id}`}
                                        className="text-[11px] font-semibold text-amber-800 hover:underline cursor-pointer"
                                      >
                                        Substituir
                                      </label>
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveBiFile(prof.id, 'guardian')}
                                        className="text-stone-400 hover:text-red-600 p-1"
                                        aria-label="Remover cópia do BI do encarregado"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <label
                                    htmlFor={`guard-bi-file-${prof.id}`}
                                    className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white hover:bg-amber-50 border border-dashed border-amber-300 hover:border-amber-600 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <span className="inline-flex items-center gap-2 text-xs text-stone-700 font-medium">
                                      <Upload className="w-4 h-4 text-amber-700 shrink-0" />
                                      <span>Carregar cópia do BI do Encarregado</span>
                                    </span>
                                    <span className="text-[11px] font-semibold text-amber-800 shrink-0">
                                      Escolher ficheiro
                                    </span>
                                  </label>
                                )}

                                <input
                                  id={`guard-bi-file-${prof.id}`}
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,application/pdf"
                                  onChange={(e) => {
                                    const selectedFile = e.target.files?.[0] || null;
                                    handleBiFileChange(prof.id, 'guardian', selectedFile);
                                    e.target.value = '';
                                  }}
                                  className="sr-only"
                                />
                                {guardianUploadErr && (
                                  <p className="text-[11px] text-red-700 font-medium">
                                    {guardianUploadErr}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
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

                    {!breakdown.hasClassEnrollment ? (
                      <>
                        <div>
                          <label
                            htmlFor="checkout-customer-name"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Nome do Cliente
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
                            type="tel"
                            required
                            placeholder="+244 9XX XXX XXX"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>
                      </>
                    ) : !studentProfiles[0]?.isMinor ? (
                      <div>
                        <label
                          htmlFor="checkout-customer-phone"
                          className="block text-xs font-semibold text-stone-700 mb-1"
                        >
                          Telemóvel do Aluno Adulto (SMS / WhatsApp para Referência Multicaixa)
                        </label>
                        <input
                          id="checkout-customer-phone"
                          type="tel"
                          required
                          placeholder="+244 9XX XXX XXX"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>
                    ) : null}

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
