import React, { useState } from 'react';
import {
  X,
  LogIn,
  UserPlus,
  KeyRound,
  Globe,
  CheckCircle2,
  Building2,
  MapPin,
  Plane,
  AlertCircle,
} from 'lucide-react';
import {
  resolveUserRoleFromEmail,
  ALLOWED_MODALITIES,
  SOCIAL_AUTH_PROVIDERS,
  ANGOLA_PROVINCES,
  INSTITUTIONAL_WEEKLY_FREQUENCY_OPTIONS,
  INSTITUTIONAL_WEEKDAY_PRESETS,
  buildSocialOAuthAuthorizationUrl,
  calculateInstitutionalLogisticsCosts,
  validateInstitutionalPartnerProfile,
  validateLegalConsents,
  formatKwanza,
  type UserSessionAccount,
  type SocialAuthProviderId,
  type CollaboratorAccount,
  type InstitutionalVenuePreference,
  type InstitutionalActivityFrequency,
  type LegalConsentRecord,
} from '../utils/academyLogic';
import { LegalConsentCheckboxes } from './LegalConsentCheckboxes';

export type AuthModalMode = 'login' | 'logon' | 'parceria';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthModalMode;
  initialSocialProvider?: SocialAuthProviderId | null;
  reasonMessage?: string | null;
  collaborators?: CollaboratorAccount[];
  onClose: () => void;
  onSuccessAuth: (account: UserSessionAccount) => void;
  onDirectSocialLogin: (
    provider: SocialAuthProviderId,
    mode: 'login' | 'logon',
    prefetchedAuthUrl?: string | null,
    legalConsents?: LegalConsentRecord
  ) => Promise<{ ok: boolean; error?: string; needsFallback?: boolean }>;
  onSocialAuth: (
    provider: SocialAuthProviderId,
    options: {
      mode: 'login' | 'logon';
      handleOrEmail?: string;
      displayName?: string;
      phone?: string;
      legalConsents?: LegalConsentRecord;
    }
  ) => void;
  onOpenPasswordReset: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  initialSocialProvider = null,
  reasonMessage,
  collaborators,
  onClose,
  onSuccessAuth,
  onDirectSocialLogin,
  onSocialAuth,
  onOpenPasswordReset,
}) => {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('+244 923 410 882');
  const [modality, setModality] = useState<string>(ALLOWED_MODALITIES[0]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [acceptedDataPolicy, setAcceptedDataPolicy] = useState(false);
  const [authorizedImageUsage, setAuthorizedImageUsage] = useState(false);
  const [legalConsentError, setLegalConsentError] = useState<string | null>(null);

  // Corporate / Institutional Partnership Login & Registration State
  const [orgName, setOrgName] = useState('');
  const [orgNif, setOrgNif] = useState('');
  const [orgProvince, setOrgProvince] = useState<string>('Luanda');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgVenuePreference, setOrgVenuePreference] =
    useState<InstitutionalVenuePreference>('ilu');
  const [orgActivityFrequency, setOrgActivityFrequency] =
    useState<InstitutionalActivityFrequency>('regular');
  const [orgWeeklySessions, setOrgWeeklySessions] = useState<number>(2);
  const [orgPreferredDays, setOrgPreferredDays] = useState<string>(
    INSTITUTIONAL_WEEKDAY_PRESETS[1]
  );
  const [orgResponsibleName, setOrgResponsibleName] = useState('');
  const [orgResponsibleRole, setOrgResponsibleRole] = useState(
    'Direção de Recursos Humanos / Coordenação'
  );
  const [orgPhone, setOrgPhone] = useState('+244 923 000 000');
  const [orgEmail, setOrgEmail] = useState('');
  const [orgPassword, setOrgPassword] = useState('');

  // Interactive Social Connector State (Direct OAuth + fallback if popup blocked or keys pending)
  const [selectedSocialProvider, setSelectedSocialProvider] =
    useState<SocialAuthProviderId | null>(initialSocialProvider);
  const [socialIdentifier, setSocialIdentifier] = useState('');
  const [loadingProvider, setLoadingProvider] =
    useState<SocialAuthProviderId | null>(null);
  const [serverOAuthUrls, setServerOAuthUrls] = useState<
    Partial<Record<SocialAuthProviderId, string | null>>
  >({});

  const refreshServerOAuthUrls = React.useCallback(async () => {
    try {
      const res = await fetch('/api/auth/providers');
      if (!res.ok) return;
      const data = (await res.json()) as {
        providers?: Partial<
          Record<
            SocialAuthProviderId,
            { configured?: boolean; url?: string | null }
          >
        >;
      };
      if (data.providers) {
        setServerOAuthUrls({
          facebook: data.providers.facebook?.configured
            ? data.providers.facebook.url || null
            : null,
          instagram: data.providers.instagram?.configured
            ? data.providers.instagram.url || null
            : null,
          tiktok: data.providers.tiktok?.configured
            ? data.providers.tiktok.url || null
            : null,
        });
      }
    } catch {
      // Server OAuth endpoint optional; Firebase popup handles direct login otherwise
    }
  }, []);

  React.useEffect(() => {
    setMode(initialMode);
    setErrorMsg(null);
    setLegalConsentError(null);
    setSelectedSocialProvider(initialSocialProvider);
    setSocialIdentifier('');
    setLoadingProvider(null);
    if (isOpen) {
      setAcceptedDataPolicy(false);
      setAuthorizedImageUsage(false);
      void refreshServerOAuthUrls();
    }
  }, [initialMode, initialSocialProvider, isOpen, refreshServerOAuthUrls]);

  if (!isOpen) return null;

  const activeSocialConfig = selectedSocialProvider
    ? SOCIAL_AUTH_PROVIDERS.find((p) => p.id === selectedSocialProvider) || null
    : null;

  const partnerLogisticsPreview = calculateInstitutionalLogisticsCosts({
    venuePreference: orgVenuePreference,
    province: orgProvince,
    daysCount: 1,
    activityFrequency: orgActivityFrequency,
    weeklySessionsCount: orgWeeklySessions,
  });

  const handleDirectSocialClick = async (providerId: SocialAuthProviderId) => {
    setErrorMsg(null);
    setLegalConsentError(null);

    let legalConsents: LegalConsentRecord | undefined;
    if (mode === 'logon') {
      const consentCheck = validateLegalConsents({
        acceptedDataProtectionPolicy: acceptedDataPolicy,
        authorizedImageUsage,
      });
      if (!consentCheck.valid) {
        const msg = consentCheck.error || 'Aceite a Política de Proteção de Dados para continuar.';
        setLegalConsentError(msg);
        setErrorMsg(msg);
        return;
      }
      legalConsents = consentCheck.record;
    }

    setSelectedSocialProvider(null);
    setLoadingProvider(providerId);
    const authUrl = serverOAuthUrls[providerId] || null;
    try {
      const result = await onDirectSocialLogin(
        providerId,
        mode === 'logon' ? 'logon' : 'login',
        authUrl,
        legalConsents
      );
      if (!result.ok) {
        setErrorMsg(
          result.error ||
            'Não foi possível concluir o início de sessão direto.'
        );
        if (result.needsFallback) {
          setSelectedSocialProvider(providerId);
          setSocialIdentifier('');
        }
      }
    } finally {
      setLoadingProvider(null);
      if (providerId !== 'google' && authUrl) {
        void refreshServerOAuthUrls();
      }
    }
  };

  const handleConfirmSocialAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSocialProvider) return;
    setErrorMsg(null);
    setLegalConsentError(null);

    let legalConsents: LegalConsentRecord | undefined;
    if (mode === 'logon') {
      const consentCheck = validateLegalConsents({
        acceptedDataProtectionPolicy: acceptedDataPolicy,
        authorizedImageUsage,
      });
      if (!consentCheck.valid) {
        const msg = consentCheck.error || 'Aceite a Política de Proteção de Dados para continuar.';
        setLegalConsentError(msg);
        return;
      }
      legalConsents = consentCheck.record;
    }

    onSocialAuth(selectedSocialProvider, {
      mode: mode === 'logon' ? 'logon' : 'login',
      handleOrEmail: socialIdentifier.trim() || undefined,
      displayName: displayName.trim() || undefined,
      phone: phone.trim() || '+244 923 410 882',
      legalConsents,
    });
  };

  const handleCredentialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLegalConsentError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setErrorMsg('Preencha o seu e-mail e palavra-passe para continuar.');
      return;
    }

    if (mode === 'logon' && !displayName.trim()) {
      setErrorMsg(
        'Indique o nome completo ou apelido do praticante para criar a conta.'
      );
      return;
    }

    let legalConsents: LegalConsentRecord | undefined;
    if (mode === 'logon') {
      const consentCheck = validateLegalConsents({
        acceptedDataProtectionPolicy: acceptedDataPolicy,
        authorizedImageUsage,
      });
      if (!consentCheck.valid) {
        const msg = consentCheck.error || 'Aceite a Política de Proteção de Dados para continuar.';
        setLegalConsentError(msg);
        setErrorMsg(msg);
        return;
      }
      legalConsents = consentCheck.record;
    }

    const matchedCollab = collaborators?.find(
      (c) => c.email.trim().toLowerCase() === cleanEmail
    );
    const role = resolveUserRoleFromEmail(cleanEmail, 'credenciais', collaborators);

    let resolvedName = displayName.trim();
    let studentId: string | undefined = 'stu_01';

    if (!resolvedName) {
      if (matchedCollab && matchedCollab.status === 'ativo') {
        resolvedName = matchedCollab.name;
        studentId = undefined;
      } else if (role === 'admin') {
        resolvedName = 'Alson Comboio (Direção Geral)';
        studentId = undefined;
      } else if (role === 'colaborador') {
        resolvedName = 'Mestre Kalunga';
        studentId = undefined;
      } else if (cleanEmail.includes('kianda')) {
        resolvedName = 'Kianda Sebastião ("Andorinha")';
        studentId = 'stu_02';
      } else if (cleanEmail.includes('edmilson')) {
        resolvedName = 'Edmilson Vicente ("Trovão")';
        studentId = 'stu_03';
      } else {
        resolvedName = 'Mateus Kassoma ("Relâmpago")';
        studentId = 'stu_01';
      }
    }

    onSuccessAuth({
      uid: `usr_${cleanEmail.replace(/[^a-z0-9]/g, '_').slice(0, 24)}`,
      email: cleanEmail,
      displayName: resolvedName,
      phone: phone.trim() || '+244 923 410 882',
      role,
      studentId,
      isEnrolled: mode === 'login',
      authMethod: 'credenciais',
      accountType: 'particular',
      legalConsents,
    });
  };

  const handleInstitutionalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const profileCandidate = {
      organizationName: orgName.trim(),
      nif: orgNif.trim(),
      province: orgProvince,
      locationAddress: orgAddress.trim(),
      venuePreference: orgVenuePreference,
      activityFrequency: orgActivityFrequency,
      weeklySessionsCount:
        orgActivityFrequency === 'regular' ? orgWeeklySessions : 1,
      preferredDaysLabel:
        orgActivityFrequency === 'regular' ? orgPreferredDays : 'Evento / Data Pontual',
      responsibleName: orgResponsibleName.trim(),
      responsibleRole: orgResponsibleRole.trim() || 'Responsável Institucional',
      phone: orgPhone.trim(),
      email: orgEmail.trim().toLowerCase(),
    };

    const validation = validateInstitutionalPartnerProfile(profileCandidate);
    if (!validation.valid) {
      setErrorMsg(validation.errors[0]);
      return;
    }

    if (!orgPassword.trim()) {
      setErrorMsg(
        'Defina ou introduza a palavra-passe corporativa para concluir o acesso institucional.'
      );
      return;
    }

    const consentCheck = validateLegalConsents({
      acceptedDataProtectionPolicy: acceptedDataPolicy,
      authorizedImageUsage,
    });
    if (!consentCheck.valid) {
      const msg = consentCheck.error || 'Aceite a Política de Proteção de Dados para continuar.';
      setLegalConsentError(msg);
      return;
    }

    onSuccessAuth({
      uid: `usr_inst_${profileCandidate.nif.replace(/[^a-zA-Z0-9]/g, '').slice(0, 15)}`,
      email: profileCandidate.email,
      displayName: `${profileCandidate.organizationName} (${profileCandidate.responsibleName})`,
      phone: profileCandidate.phone,
      role: 'aluno',
      studentId: undefined,
      isEnrolled: false,
      authMethod: 'credenciais',
      accountType: 'institucional',
      institutionalProfile: profileCandidate,
      legalConsents: consentCheck.record,
    });
  };

  const callbackUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback`
      : 'https://ais-dev-a6gutj5le5qytfhmssxzre-525335358324.europe-west1.run.app/auth/callback';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Autenticação e Registo na Plataforma"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div className="bg-white border border-stone-200 rounded-2xl max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
          <div>
            <p className="text-xs font-medium text-amber-800">
              {mode === 'parceria'
                ? 'Portal Corporativo · Empresas, Colégios & Instituições'
                : 'Acesso Unificado · Google, Facebook, Instagram, TikTok & E-mail'}
            </p>
            <h2 className="text-xl font-display font-bold text-stone-900 mt-0.5">
              {mode === 'login'
                ? 'Iniciar Sessão (Log-in)'
                : mode === 'logon'
                ? 'Criar Conta de Aluno (Log-on)'
                : 'Log-in / Registo de Parceria Institucional'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de autenticação"
            className="text-stone-400 hover:text-stone-900 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {reasonMessage && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 font-medium leading-relaxed">
            {reasonMessage}
          </div>
        )}

        {/* Mode Switcher Tabs: Particular (Log-in / Log-on) & Parceria Institucional (Empresas) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 p-1 bg-stone-100 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Já tenho conta</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('logon');
              setErrorMsg(null);
            }}
            className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center justify-center gap-1.5 ${
              mode === 'logon'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Novo Aluno</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('parceria');
              setErrorMsg(null);
            }}
            className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors inline-flex items-center justify-center gap-1.5 ${
              mode === 'parceria'
                ? 'bg-stone-900 text-amber-300 shadow-xs'
                : 'text-stone-700 hover:text-stone-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Parceria Institucional</span>
          </button>
        </div>

        {mode === 'parceria' ? (
          /* ================================================================ */
          /* CORPORATE / INSTITUTIONAL PARTNERSHIP LOGIN & REGISTRATION FORM  */
          /* ================================================================ */
          <form onSubmit={handleInstitutionalSubmit} className="space-y-4">
            {/* Local de Realização das Aulas/Eventos: Ilu vs Instituição do Parceiro */}
            <div className="space-y-2 bg-stone-50 border border-stone-200 rounded-xl p-4">
              <span className="block text-xs font-bold text-stone-900">
                1. Local de Realização das Sessões / Eventos
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setOrgVenuePreference('ilu')}
                  className={`p-3 rounded-lg border text-left transition-all space-y-1 ${
                    orgVenuePreference === 'ilu'
                      ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                      : 'bg-white text-stone-800 border-stone-300 hover:border-stone-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold inline-flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-amber-500" />
                      <span>Na Ilu Academy (Kilamba)</span>
                    </span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        orgVenuePreference === 'ilu'
                          ? 'bg-amber-600/30 text-amber-300'
                          : 'bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      Sem custos extras
                    </span>
                  </div>
                  <p
                    className={`text-[11px] leading-snug ${
                      orgVenuePreference === 'ilu'
                        ? 'text-stone-300'
                        : 'text-stone-500'
                    }`}
                  >
                    Realizado no Estúdio Ilu (CC Hokavango) com reserva sincronizada no Gestor de Sala.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setOrgVenuePreference('parceiro')}
                  className={`p-3 rounded-lg border text-left transition-all space-y-1 ${
                    orgVenuePreference === 'parceiro'
                      ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                      : 'bg-white text-stone-800 border-stone-300 hover:border-stone-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" />
                      <span>Na Instituição do Parceiro</span>
                    </span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        orgVenuePreference === 'parceiro'
                          ? 'bg-amber-600/30 text-amber-300'
                          : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      In-Company
                    </span>
                  </div>
                  <p
                    className={`text-[11px] leading-snug ${
                      orgVenuePreference === 'parceiro'
                        ? 'text-stone-300'
                        : 'text-stone-500'
                    }`}
                  >
                    A equipa Ilu desloca-se às suas instalações. Fora de Luanda acresce transporte e estadia.
                  </p>
                </button>
              </div>

              {/* Logistics Cost Transparency Alert */}
              {orgVenuePreference === 'parceiro' && (
                <div
                  className={`mt-2 p-3 rounded-lg border text-xs space-y-1 ${
                    partnerLogisticsPreview.isOutsideLuanda
                      ? 'bg-amber-50 border-amber-300 text-amber-950'
                      : 'bg-stone-100 border-stone-300 text-stone-800'
                  }`}
                >
                  <p className="font-bold inline-flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>
                      {partnerLogisticsPreview.isOutsideLuanda
                        ? `Custos Adicionais Fora de Luanda (${orgProvince}):`
                        : 'Deslocação Técnica em Luanda:'}
                    </span>
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    {partnerLogisticsPreview.summaryLabel}
                  </p>
                  {partnerLogisticsPreview.isOutsideLuanda && (
                    <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-mono font-semibold text-amber-900">
                      <span>
                        Transporte: +{formatKwanza(partnerLogisticsPreview.transportCostKwanza)}
                      </span>
                      <span>
                        Estadia: +{formatKwanza(partnerLogisticsPreview.lodgingCostKwanza)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Regime da Atividade: Pontual vs Regular (ex.: 2x por semana) */}
              <div className="pt-3 border-t border-stone-200 space-y-2.5">
                <span className="block text-xs font-bold text-stone-900">
                  Regime da Atividade Institucional
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrgActivityFrequency('pontual')}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      orgActivityFrequency === 'pontual'
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-800 border-stone-300 hover:border-stone-400'
                    }`}
                  >
                    <span className="block text-xs font-bold">Atividade Pontual</span>
                    <span
                      className={`block text-[11px] ${
                        orgActivityFrequency === 'pontual'
                          ? 'text-stone-300'
                          : 'text-stone-500'
                      }`}
                    >
                      Workshop, evento corporativo, team building ou apresentação única.
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrgActivityFrequency('regular')}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      orgActivityFrequency === 'regular'
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-800 border-stone-300 hover:border-stone-400'
                    }`}
                  >
                    <span className="block text-xs font-bold">
                      Atividade Regular (ex.: 2x/semana)
                    </span>
                    <span
                      className={`block text-[11px] ${
                        orgActivityFrequency === 'regular'
                          ? 'text-stone-300'
                          : 'text-stone-500'
                      }`}
                    >
                      Programa semanal contínuo de aulas ou ginástica laboral.
                    </span>
                  </button>
                </div>

                {orgActivityFrequency === 'regular' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label
                        htmlFor="org-weekly-freq-select"
                        className="block text-[11px] font-semibold text-stone-700 mb-1"
                      >
                        Frequência Semanal
                      </label>
                      <select
                        id="org-weekly-freq-select"
                        value={orgWeeklySessions}
                        onChange={(e) => setOrgWeeklySessions(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                      >
                        {INSTITUTIONAL_WEEKLY_FREQUENCY_OPTIONS.map((opt) => (
                          <option key={opt.sessionsPerWeek} value={opt.sessionsPerWeek}>
                            {opt.label} ({opt.monthlyLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="org-preferred-days-select"
                        className="block text-[11px] font-semibold text-stone-700 mb-1"
                      >
                        Dias Preferenciais
                      </label>
                      <select
                        id="org-preferred-days-select"
                        value={orgPreferredDays}
                        onChange={(e) => setOrgPreferredDays(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                      >
                        {INSTITUTIONAL_WEEKDAY_PRESETS.map((preset) => (
                          <option key={preset} value={preset}>
                            {preset}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Identificação da Empresa / Organização */}
            <div className="space-y-3">
              <span className="block text-xs font-bold text-stone-900">
                2. Dados da Empresa / Organização
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="org-name-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Nome da Organização / Empresa *
                  </label>
                  <input
                    id="org-name-input"
                    type="text"
                    required
                    placeholder="Ex: Banco BAI, Colégio Pitabel, Sonangol..."
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="org-nif-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    NIF da Organização *
                  </label>
                  <input
                    id="org-nif-input"
                    type="text"
                    required
                    placeholder="Ex: 5417012345"
                    value={orgNif}
                    onChange={(e) => setOrgNif(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="org-province-select"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Província *
                  </label>
                  <select
                    id="org-province-select"
                    value={orgProvince}
                    onChange={(e) => setOrgProvince(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  >
                    {ANGOLA_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov === 'Luanda'
                          ? 'Luanda (Sede Ilu Academy)'
                          : `${prov} (Fora de Luanda · +Transporte/Estadia)`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="org-address-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Localização / Endereço da Instituição *
                  </label>
                  <input
                    id="org-address-input"
                    type="text"
                    required
                    placeholder="Ex: Talatona, Via S8, Edifício Sede"
                    value={orgAddress}
                    onChange={(e) => setOrgAddress(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>
              </div>
            </div>

            {/* 3. Dados do Responsável & Contactos */}
            <div className="space-y-3 pt-1 border-t border-stone-100">
              <span className="block text-xs font-bold text-stone-900">
                3. Responsável Institucional &amp; Contactos
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="org-responsible-name"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Nome do Responsável *
                  </label>
                  <input
                    id="org-responsible-name"
                    type="text"
                    required
                    placeholder="Ex: Dra. Isabel Fernandes"
                    value={orgResponsibleName}
                    onChange={(e) => setOrgResponsibleName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="org-responsible-role"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Cargo / Departamento
                  </label>
                  <input
                    id="org-responsible-role"
                    type="text"
                    placeholder="Ex: Direção de Recursos Humanos"
                    value={orgResponsibleRole}
                    onChange={(e) => setOrgResponsibleRole(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="org-phone-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Telefone / WhatsApp *
                  </label>
                  <input
                    id="org-phone-input"
                    type="text"
                    required
                    placeholder="+244 923 000 000"
                    value={orgPhone}
                    onChange={(e) => setOrgPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="org-email-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    E-mail Corporativo *
                  </label>
                  <input
                    id="org-email-input"
                    type="email"
                    required
                    placeholder="rh@empresa.ao"
                    value={orgEmail}
                    onChange={(e) => setOrgEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="org-password-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Palavra-passe *
                  </label>
                  <input
                    id="org-password-input"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={orgPassword}
                    onChange={(e) => setOrgPassword(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                  />
                </div>
              </div>
            </div>

            <LegalConsentCheckboxes
              idPrefix="auth-parceria"
              acceptedDataPolicy={acceptedDataPolicy}
              authorizedImageUsage={authorizedImageUsage}
              onChangeDataPolicy={(checked) => {
                setAcceptedDataPolicy(checked);
                if (checked) setLegalConsentError(null);
              }}
              onChangeImageUsage={setAuthorizedImageUsage}
              errorMessage={legalConsentError}
              contextLabel="4. Proteção de Dados (Angola) & Autorização de Imagem Institucional"
            />

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-300 text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span>Entrar / Registar Conta de Parceria Institucional</span>
            </button>
          </form>
        ) : (
          /* ================================================================ */
          /* STANDARD USER / STUDENT AUTHENTICATION (SOCIAL + EMAIL/PASSWORD) */
          /* ================================================================ */
          <>
            {/* Direct 1-Click Login for ALL Social Networks (Google, Facebook, Instagram, TikTok) */}
            <div className="space-y-3 bg-stone-50 border border-stone-200 rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-800 inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    {mode === 'login'
                      ? 'Entrar direto com a sua rede social'
                      : 'Registar direto com a sua rede social'}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Google Direct Button */}
                <button
                  type="button"
                  disabled={loadingProvider !== null}
                  onClick={() => void handleDirectSocialClick('google')}
                  className="w-full py-2.5 px-3.5 bg-white hover:bg-stone-100 disabled:opacity-60 text-stone-900 border border-stone-300 hover:border-stone-400 rounded-lg text-xs font-semibold transition-all shadow-2xs flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>
                    {loadingProvider === 'google'
                      ? 'A ligar ao Google...'
                      : mode === 'login'
                      ? 'Entrar direto com Google'
                      : 'Registar direto com Google'}
                  </span>
                </button>

                {/* Facebook Direct Button */}
                <button
                  type="button"
                  disabled={loadingProvider !== null}
                  onClick={() => void handleDirectSocialClick('facebook')}
                  className="w-full py-2.5 px-3.5 bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white border border-[#1877F2] rounded-lg text-xs font-semibold transition-all shadow-2xs flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.326v21.348C0 23.403.597 24 1.326 24h11.495v-9.294H9.691v-3.622h3.13V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.403 24 24 23.403 24 22.674V1.326C24 .597 23.403 0 22.675 0z" />
                  </svg>
                  <span>
                    {loadingProvider === 'facebook'
                      ? 'A ligar ao Facebook...'
                      : mode === 'login'
                      ? 'Entrar direto com Facebook'
                      : 'Registar direto com Facebook'}
                  </span>
                </button>

                {/* Instagram Direct Button */}
                <button
                  type="button"
                  disabled={loadingProvider !== null}
                  onClick={() => void handleDirectSocialClick('instagram')}
                  className="w-full py-2.5 px-3.5 bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] hover:opacity-95 disabled:opacity-60 text-white border border-pink-600/30 rounded-lg text-xs font-semibold transition-all shadow-2xs flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
                  </svg>
                  <span>
                    {loadingProvider === 'instagram'
                      ? 'A ligar ao Instagram...'
                      : mode === 'login'
                      ? 'Entrar direto com Instagram'
                      : 'Registar direto com Instagram'}
                  </span>
                </button>

                {/* TikTok Direct Button */}
                <button
                  type="button"
                  disabled={loadingProvider !== null}
                  onClick={() => void handleDirectSocialClick('tiktok')}
                  className="w-full py-2.5 px-3.5 bg-stone-950 hover:bg-stone-900 disabled:opacity-60 text-white border border-stone-800 rounded-lg text-xs font-semibold transition-all shadow-2xs flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span>
                    {loadingProvider === 'tiktok'
                      ? 'A ligar ao TikTok...'
                      : mode === 'login'
                      ? 'Entrar direto com TikTok'
                      : 'Registar direto com TikTok'}
                  </span>
                </button>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Fallback Form (shown only if popup was blocked or 3P OAuth keys are pending) */}
              {activeSocialConfig && (
                <form
                  onSubmit={handleConfirmSocialAuth}
                  className="mt-2 pt-3 border-t border-stone-200 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-stone-900">
                      {mode === 'login'
                        ? `Autenticar com ${activeSocialConfig.name}`
                        : `Criar Conta de Aluno com ${activeSocialConfig.name}`}
                    </p>
                    <span className="text-[10px] font-mono text-stone-500">
                      OAuth 2.0 · {activeSocialConfig.defaultScopes}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="social-handle-input"
                        className="block text-[11px] font-semibold text-stone-700 mb-1"
                      >
                        Conta {activeSocialConfig.name} (@utilizador ou e-mail)
                      </label>
                      <input
                        id="social-handle-input"
                        type="text"
                        required
                        value={socialIdentifier}
                        onChange={(e) => setSocialIdentifier(e.target.value)}
                        placeholder={
                          activeSocialConfig.id === 'instagram' ||
                          activeSocialConfig.id === 'tiktok'
                            ? '@utilizador.ilu'
                            : 'utilizador@email.com'
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="social-displayname-input"
                        className="block text-[11px] font-semibold text-stone-700 mb-1"
                      >
                        Nome do Praticante (opcional)
                      </label>
                      <input
                        id="social-displayname-input"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Ex: Mateus Kassoma"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span
                      className="text-[10px] text-stone-500 truncate max-w-[260px]"
                      title={buildSocialOAuthAuthorizationUrl({
                        provider: activeSocialConfig.id,
                        redirectUri: callbackUrl,
                      })}
                    >
                      Callback: {callbackUrl}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {mode === 'login'
                            ? `Confirmar Log-in via ${activeSocialConfig.name}`
                            : `Concluir Registo via ${activeSocialConfig.name}`}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-stone-200 w-full" />
              <span className="bg-white px-3 text-[11px] font-medium text-stone-400 uppercase tracking-wider shrink-0">
                ou com E-mail e Palavra-passe
              </span>
              <div className="border-t border-stone-200 w-full" />
            </div>

            {/* Form */}
            <form onSubmit={handleCredentialSubmit} className="space-y-3.5">
              {mode === 'logon' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name-input"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Nome Completo do Aluno (e Apelido de Capoeira)
                    </label>
                    <input
                      id="auth-name-input"
                      type="text"
                      required
                      placeholder="Ex: Mateus Kassoma (Relâmpago)"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="auth-phone-input"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Telemóvel / WhatsApp
                      </label>
                      <input
                        id="auth-phone-input"
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-modality-select"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Modalidade Pretendida
                      </label>
                      <select
                        id="auth-modality-select"
                        value={modality}
                        onChange={(e) => setModality(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                      >
                        {ALLOWED_MODALITIES.map((mod) => (
                          <option key={mod} value={mod}>
                            {mod}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email-input"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Endereço de E-mail
                </label>
                <input
                  id="auth-email-input"
                  type="email"
                  required
                  placeholder="Ex: mateus.kassoma@ginga.ao"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="auth-password-input"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Palavra-passe
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPasswordReset();
                      }}
                      className="text-xs font-medium text-amber-800 hover:underline inline-flex items-center gap-1"
                    >
                      <KeyRound className="w-3 h-3" />
                      <span>Recuperar senha por e-mail</span>
                    </button>
                  )}
                </div>
                <input
                  id="auth-password-input"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                />
              </div>

              {mode === 'logon' && (
                <LegalConsentCheckboxes
                  idPrefix="auth-logon"
                  acceptedDataPolicy={acceptedDataPolicy}
                  authorizedImageUsage={authorizedImageUsage}
                  onChangeDataPolicy={(checked) => {
                    setAcceptedDataPolicy(checked);
                    if (checked) {
                      setLegalConsentError(null);
                      setErrorMsg(null);
                    }
                  }}
                  onChangeImageUsage={setAuthorizedImageUsage}
                  errorMessage={legalConsentError}
                  contextLabel="Proteção de Dados (Angola) & Autorização de Imagem Ilu"
                />
              )}

              {errorMsg && (
                <p className="text-xs text-red-700 font-medium">{errorMsg}</p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                {mode === 'login'
                  ? 'Entrar com E-mail e Palavra-passe'
                  : 'Concluir Registo (Log-on) com E-mail'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
