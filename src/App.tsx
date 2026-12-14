import React, { useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ShoppingBag,
  LogIn,
  LogOut,
  MessageCircle,
  User as UserIcon,
  Lock,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  facebookProvider,
  instagramProvider,
  tiktokProvider,
  OperationType,
  handleFirestoreError,
  FirestoreErrorBoundary,
} from './firebase';
import {
  CATALOG_PRODUCTS,
  ILU_HERO_CAROUSEL_SLIDES,
  HERO_IMAGE_URL,
  PROMOTION_CAMPAIGNS,
  INITIAL_SITE_CONTENT,
  DEFAULT_ILU_LOGO_DATA_URL,
  INITIAL_COLLABORATORS,
  INITIAL_SCHEDULE,
  INITIAL_STUDENTS_ATTENDANCE,
  INITIAL_INSTRUCTORS,
  INITIAL_PARTNER_INSTRUCTORS,
  INITIAL_PARTNER_INSTITUTIONS,
  INITIAL_STUDENT_TESTIMONIALS,
  STUDENT_PROGRESS_HISTORY,
  INITIAL_ROOM_RESERVATIONS,
  type ScheduledClassItem,
  type StudentAttendanceRow,
  type InstructorRecord,
  type IluCarouselSlide,
} from './data/seedData';
import {
  formatKwanza,
  calculateCartSubtotal,
  calculateLateTuitionPenalty,
  calculateTuitionPeriodRenewalQuote,
  generateMulticaixaReference,
  resolveUserRoleFromEmail,
  evaluateAccessPermissions,
  createSocialUserSession,
  updateSiteProductContent,
  updateHeroSlideContent,
  mergeCampaignsIntoHeroSlides,
  reserveRoomSlotsAtomically,
  normalizeSafeExternalUrl,
  buildSocialProfileExternalUrl,
  INITIAL_GRADUATION_LEVELS,
  addGraduationLevel,
  removeGraduationLevel,
  updateStudentAcademicRecord,
  toggleTestimonialApproval,
  toggleTestimonialHomeFeature,
  INITIAL_FAQ_ITEMS,
  toggleFaqItemPublished,
  buildSeoMetadataForView,
  STORE_ARTICLE_SPECIALTIES,
  DEFAULT_ADMIN_GOOGLE_EMAIL,
  DEFAULT_ADMIN_GOOGLE_SESSION,
  type ProductItem,
  type CartItem,
  type MulticaixaReferenceData,
  type CalungasoftSyncPayload,
  type UserSessionAccount,
  type EnrollmentRegimeType,
  type SocialAuthProviderId,
  type SiteInstitutionalContent,
  type CollaboratorAccount,
  type LegalConsentRecord,
  type StoreArticleSpecialty,
  type RoomReservation,
  type RoomReservationServiceType,
  type PromotionCampaignOption,
  type GraduationLevelDefinition,
  type PaymentPeriodicityId,
  type EnrolledStudentProfile,
  type CommunitySectionFilter,
  type PartnerInstitutionRecord,
  type StudentTestimonialRecord,
  type FaqItemRecord,
} from './utils/academyLogic';
import {
  StorefrontView,
  type StoreFocusSection,
  type PlanAgeSegment,
  type ServiceSubSection,
} from './components/StorefrontView';
import { ScheduleView, type ActiveBooking } from './components/ScheduleView';
import {
  StudentAreaView,
  type StudentNotification,
  type OrderRecord,
} from './components/StudentAreaView';
import {
  AdminBackofficeView,
  type ErpSyncAuditEntry,
} from './components/AdminBackofficeView';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { AuthModal, type AuthModalMode } from './components/AuthModal';
import {
  WhatsAppSupportModal,
  PasswordRecoveryModal,
} from './components/SupportModals';

const INITIAL_NOTIFICATIONS: StudentNotification[] = [
  {
    id: 'notif_1',
    dateLabel: 'Hoje, 09:15',
    category: 'Lembrete de Mensalidade',
    title: 'Mensalidade de Dezembro disponível por Referência Multicaixa',
    message:
      'A referência Multicaixa (Entidade 00842) para renovação da mensalidade de Capoeira Regional já pode ser gerada na Loja ou Área do Aluno.',
    read: false,
  },
  {
    id: 'notif_2',
    dateLabel: 'Ontem, 18:40',
    category: 'Relatório Parental',
    title: 'Boletim Mensal de Frequência (95%) enviado ao Encarregado',
    message:
      'O relatório automático de assiduidade de Novembro foi enviado para sebastiao.kassoma@familia.ao com o parecer técnico do Mestre Kalunga.',
    read: false,
  },
  {
    id: 'notif_3',
    dateLabel: '14 Nov 2026',
    category: 'Graduação',
    title: 'Nova Avaliação Registada: Toque de São Bento Grande (94%)',
    message:
      'O seu progresso técnico foi atualizado pelo Mestre Kalunga. Continue a praticar para o Batizado Anual.',
    read: true,
  },
];

const INITIAL_ORDERS: OrderRecord[] = [
  {
    orderId: 'ord_seed_901',
    customerName: 'Mateus Kassoma ("Relâmpago")',
    itemsSummary: '1x Capoeira Juvenil (9 aos 15 anos) — Mensalidade (mês)',
    totalKwanza: 25000,
    multicaixaEntity: '00842',
    multicaixaReference: '904 128 331',
    status: 'pago',
    erpInvoiceRef: 'FT CAL-2026/90412',
    createdAtLabel: '02 Nov 2026',
  },
  {
    orderId: 'ord_seed_902',
    customerName: 'Kianda Sebastião ("Andorinha")',
    itemsSummary: '1x kit - uniforme capoeira (Tam. M, Bordado: "Andorinha")',
    totalKwanza: 27500,
    multicaixaEntity: '00842',
    multicaixaReference: '817 440 219',
    status: 'aguardando_pagamento',
    erpInvoiceRef: 'FT CAL-2026/81744',
    createdAtLabel: '15 Nov 2026',
  },
];

const INITIAL_ERP_LOGS: ErpSyncAuditEntry[] = [
  {
    logId: 'sync_erp_201',
    syncType: 'facturacao_multicaixa',
    recordsSynced: 42,
    totalAmountKwanza: 1050000,
    calungaEndpoint: '/api/v2/erp/billing/multicaixa-sync',
    status: 'sincronizado',
    createdAtLabel: 'Hoje, 08:00',
    checksum: 'ERP-FAC-42-1050000',
  },
  {
    logId: 'sync_erp_200',
    syncType: 'folha_professores',
    recordsSynced: 4,
    totalAmountKwanza: 970000,
    calungaEndpoint: '/api/v2/erp/hr/payroll-export',
    status: 'sincronizado',
    createdAtLabel: '01 Nov 2026',
    checksum: 'ERP-FOL-4-970000',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'loja' | 'agendamento' | 'aluno' | 'admin'>('loja');
  const [activeStoreSection, setActiveStoreSection] =
    useState<StoreFocusSection>('ilu');
  const [selectedPlanAgeSegment, setSelectedPlanAgeSegment] =
    useState<PlanAgeSegment>('adultos');
  const [selectedServiceSubSection, setSelectedServiceSubSection] =
    useState<ServiceSubSection>('todos');
  const [selectedStoreSpecialty, setSelectedStoreSpecialty] = useState<
    StoreArticleSpecialty | 'todos'
  >('todos');
  const [selectedCommunitySubSection, setSelectedCommunitySubSection] =
    useState<CommunitySectionFilter>('todos');
  const [partnerInstructors, setPartnerInstructors] = useState<
    InstructorRecord[]
  >(INITIAL_PARTNER_INSTRUCTORS);
  const [partnerInstitutions, setPartnerInstitutions] = useState<
    PartnerInstitutionRecord[]
  >(INITIAL_PARTNER_INSTITUTIONS);
  const [studentTestimonials, setStudentTestimonials] = useState<
    StudentTestimonialRecord[]
  >(INITIAL_STUDENT_TESTIMONIALS);
  const [faqItems, setFaqItems] = useState<FaqItemRecord[]>(INITIAL_FAQ_ITEMS);
  const [enrollmentRegime, setEnrollmentRegime] =
    useState<EnrollmentRegimeType>('primeira_matricula');
  const [selectedPaymentPeriodId, setSelectedPaymentPeriodId] =
    useState<PaymentPeriodicityId>('mensal');
  const [isPlansMenuOpen, setIsPlansMenuOpen] = useState(false);
  const [isServicesMenuOpen, setIsServicesMenuOpen] = useState(false);
  const [isStoreMenuOpen, setIsStoreMenuOpen] = useState(false);
  const [isCommunityMenuOpen, setIsCommunityMenuOpen] = useState(false);
  const [isSupportMenuOpen, setIsSupportMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Unified Session State (Starts unauthenticated so every visit begins as a normal first-contact user)
  const [session, setSession] = useState<UserSessionAccount | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [authModalInitialProvider, setAuthModalInitialProvider] =
    useState<SocialAuthProviderId | null>(null);
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);
  const [resumeCheckoutAfterAuth, setResumeCheckoutAfterAuth] = useState(false);

  // Dynamic CMS Content, Images, Short Videos & Catalog State (editable via Backoffice)
  const [catalogProducts, setCatalogProducts] = useState<ProductItem[]>(() => {
    try {
      const saved = window.localStorage.getItem('ilu_catalog_products_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as ProductItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const seedById = new Map(CATALOG_PRODUCTS.map((p) => [p.id, p]));
          return parsed.map((item) => {
            const seedMatch = seedById.get(item.id);
            if (seedMatch && item.category === 'mensalidades') {
              const refreshed: ProductItem = { ...item };
              const isSupersededSeedVideo =
                !item.videoUrl ||
                item.videoUrl.startsWith('/assets/videos/plano_') ||
                item.videoUrl === '/assets/videos/excerto_capoeira_roda.mp4' ||
                item.videoUrl === '/assets/videos/excerto_hiphop_kpop.mp4' ||
                item.videoUrl === '/assets/videos/excerto_flexibilidade_contemporanea.mp4' ||
                item.videoUrl === '/assets/videos/excerto_kizomba_heels.mp4' ||
                (item.id === 'srv_03_baby_ballet' &&
                  item.videoUrl === '/assets/videos/excerto_ballet_infantil.mp4') ||
                (item.id === 'srv_08_condicionamento' &&
                  item.videoUrl === '/assets/videos/excerto_kuduro_afrohouse.mp4');
              if (
                (item.mediaType === undefined || isSupersededSeedVideo) &&
                seedMatch.videoUrl
              ) {
                refreshed.mediaType = seedMatch.mediaType;
                refreshed.videoUrl = seedMatch.videoUrl;
                refreshed.videoDurationLabel = seedMatch.videoDurationLabel;
                refreshed.videoExcerptCaption = seedMatch.videoExcerptCaption;
              } else if (!item.videoExcerptCaption && seedMatch.videoExcerptCaption) {
                refreshed.videoExcerptCaption = seedMatch.videoExcerptCaption;
              }
              if (
                isSupersededSeedVideo ||
                item.imageUrl.includes('product_sapatilhas_treino') ||
                item.imageUrl.includes('product_berimbau_pandeiro') ||
                item.imageUrl.includes('hero_capoeira_danca') ||
                item.imageUrl.includes('/assets/posters/') ||
                item.imageUrl.includes('/src/assets/images/aula_')
              ) {
                refreshed.imageUrl = seedMatch.imageUrl;
              }
              if (
                item.ageRangeLabel === '11 aos 17 anos' ||
                item.ageRangeLabel === 'Jovens & Adultos (+15 anos)' ||
                item.ageRangeLabel === '9 aos 14 anos'
              ) {
                refreshed.ageRangeLabel = seedMatch.ageRangeLabel;
              }
              if (item.name === 'Capoeira Juvenil (9 aos 14 anos)') {
                refreshed.name = seedMatch.name;
                refreshed.description = seedMatch.description;
              }
              if (item.name === 'Kizoma' || item.name === 'Kizoma / Kizomba') {
                refreshed.name = 'Kizomba';
              }
              if (
                item.name === 'Dança Contemporânea (Noite)' ||
                item.name === 'Flexibilidade & Mobilidade Turma 1' ||
                item.name === 'K-Pop (Teens) Turma 1' ||
                item.name === 'Hip-hop teens' ||
                item.name === 'High Heels Dance (Turma 1)'
              ) {
                refreshed.name = seedMatch.name;
              }
              return refreshed;
            }
            if (
              seedMatch &&
              item.category === 'servicos' &&
              (item.imageUrl.includes('hero_capoeira_danca') ||
                item.imageUrl.includes('product_sapatilhas_treino'))
            ) {
              return {
                ...item,
                imageUrl: seedMatch.imageUrl,
              };
            }
            if (
              seedMatch &&
              item.category === 'uniformes' &&
              item.imageUrl.includes('product_abada_uniforme')
            ) {
              return {
                ...item,
                imageUrl: seedMatch.imageUrl,
                imageUrls: seedMatch.imageUrls,
                description: seedMatch.description,
              };
            }
            return item;
          });
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return CATALOG_PRODUCTS;
  });
  const [heroSlides, setHeroSlides] = useState<IluCarouselSlide[]>(() => {
    try {
      const saved = window.localStorage.getItem('ilu_hero_slides_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as IluCarouselSlide[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const defaultSlideById = new Map(
            ILU_HERO_CAROUSEL_SLIDES.map((s) => [s.id, s])
          );
          return parsed.map((slide) => {
            const nextSlide =
              slide.kicker ===
                'Centralidade do Kilamba · CC Hokavango (Bloco S, Loja 4)' ||
              slide.kicker === 'Centralidade do Kilamba · CC Hokavango'
                ? { ...slide, kicker: 'Ilu Academy · Corpo & Mente' }
                : slide;
            const defaultMatch = defaultSlideById.get(nextSlide.id);
            if (
              defaultMatch &&
              (nextSlide.imageUrl.includes('product_abada_uniforme') ||
                nextSlide.imageUrl.includes('hero_capoeira_danca') ||
                nextSlide.imageUrl.includes('product_sapatilhas_treino') ||
                nextSlide.imageUrl.includes('product_berimbau_pandeiro'))
            ) {
              return { ...nextSlide, imageUrl: defaultMatch.imageUrl };
            }
            return nextSlide;
          });
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return ILU_HERO_CAROUSEL_SLIDES;
  });
  const [campaigns, setCampaigns] = useState<PromotionCampaignOption[]>(() => {
    try {
      const saved = window.localStorage.getItem('ilu_campaigns_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as PromotionCampaignOption[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const seedCampById = new Map(PROMOTION_CAMPAIGNS.map((c) => [c.id, c]));
          return parsed.map((camp) => {
            const seedCamp = seedCampById.get(camp.id);
            let nextCamp = camp;
            if (
              seedCamp &&
              camp.name === 'Efeméredes (dança, capoeira artes)'
            ) {
              nextCamp = { ...nextCamp, name: seedCamp.name };
            }
            if (
              seedCamp &&
              nextCamp.imageUrl &&
              (nextCamp.imageUrl.includes('hero_capoeira_danca') ||
                nextCamp.imageUrl.includes('product_abada_uniforme'))
            ) {
              nextCamp = { ...nextCamp, imageUrl: seedCamp.imageUrl };
            }
            return nextCamp;
          });
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return PROMOTION_CAMPAIGNS;
  });
  const [siteContent, setSiteContent] = useState<SiteInstitutionalContent>(() => {
    try {
      const saved = window.localStorage.getItem('ilu_site_content_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SiteInstitutionalContent>;
        const merged = { ...INITIAL_SITE_CONTENT, ...parsed };
        if (
          merged.pillarsHeading ===
            'Qual é o seu objetivo de Saúde & Bem-Estar hoje?' ||
          merged.pillarsHeading === 'Sugestão de Saúde e Bem-Estar' ||
          merged.pillarsHeading?.toLowerCase().includes('qual é o seu') ||
          merged.pillarsHeading?.toLowerCase().includes('sugestão')
        ) {
          merged.pillarsHeading = INITIAL_SITE_CONTENT.pillarsHeading;
        }
        if (
          merged.plansHeading ===
            'Planos de Aulas — Infantis, Juvenis e Adultos' ||
          merged.plansHeading ===
            'Práticas de Saúde & Bem-Estar — Infantis, Juvenis e Adultos'
        ) {
          merged.plansHeading = INITIAL_SITE_CONTENT.plansHeading;
        }
        const logoMigratedFlag = window.localStorage.getItem('ilu_logo_transparent_v2');
        const isStaleBlackOrPlaceholderLogo =
          !merged.brandLogoUrl ||
          merged.brandLogoUrl.includes('ilu_logo_09679fcc') ||
          (merged.brandLogoUrl.startsWith('data:image/svg+xml') &&
            (merged.brandLogoUrl.includes('stroke-dasharray') ||
              merged.brandLogoUrl.includes('%23D97706') ||
              merged.brandLogoUrl.includes('#D97706'))) ||
          (!logoMigratedFlag && merged.brandLogoUrl.startsWith('data:image/'));

        if (isStaleBlackOrPlaceholderLogo) {
          merged.brandLogoUrl = DEFAULT_ILU_LOGO_DATA_URL;
        }
        if (!logoMigratedFlag) {
          window.localStorage.setItem('ilu_logo_transparent_v2', '1');
        }
        return merged;
      }
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_SITE_CONTENT;
  });

  useEffect(() => {
    try {
      // Skip storing huge inline data:video blobs that could exceed localStorage quota
      const storable = catalogProducts.map((item) =>
        item.videoUrl && item.videoUrl.startsWith('data:video/') && item.videoUrl.length > 500_000
          ? { ...item, videoUrl: undefined }
          : item
      );
      window.localStorage.setItem(
        'ilu_catalog_products_v1',
        JSON.stringify(storable)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [catalogProducts]);

  useEffect(() => {
    try {
      window.localStorage.setItem('ilu_site_content_v1', JSON.stringify(siteContent));
    } catch {
      // Ignore storage write errors
    }
  }, [siteContent]);

  useEffect(() => {
    try {
      window.localStorage.setItem('ilu_hero_slides_v1', JSON.stringify(heroSlides));
    } catch {
      // Ignore storage write errors
    }
  }, [heroSlides]);

  useEffect(() => {
    try {
      window.localStorage.setItem('ilu_campaigns_v1', JSON.stringify(campaigns));
    } catch {
      // Ignore storage write errors
    }
  }, [campaigns]);

  useEffect(() => {
    const resolvedSection =
      activeTab === 'loja' ? activeStoreSection : activeTab;
    const seo = buildSeoMetadataForView({
      section: resolvedSection,
      siteContent,
      faqItems,
      pageOrigin: window.location.origin,
      pagePathname: window.location.pathname,
    });

    document.title = seo.title;

    const upsertMeta = (
      attr: 'name' | 'property',
      key: string,
      content: string
    ) => {
      let tag = document.head.querySelector<HTMLMetaElement>(
        `meta[${attr}="${key}"]`
      );
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:image', seo.ogImageUrl);
    upsertMeta('property', 'og:logo', `${window.location.origin}/ilu-logo-search.png`);
    upsertMeta('property', 'og:site_name', siteContent.brandName || 'Ilu Academy');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', seo.ogImageUrl);

    let canonicalLink = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', seo.canonicalUrl);

    let jsonLdScript = document.getElementById('ilu-structured-data');
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'ilu-structured-data';
      jsonLdScript.setAttribute('type', 'application/ld+json');
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(seo.structuredData);
  }, [activeTab, activeStoreSection, siteContent, faqItems]);

  const effectiveHeroSlides = mergeCampaignsIntoHeroSlides(
    heroSlides,
    campaigns,
    HERO_IMAGE_URL
  );

  const safeInstagramUrl = buildSocialProfileExternalUrl(
    'instagram',
    siteContent.instagramUrl
  );
  const safeFacebookUrl = buildSocialProfileExternalUrl(
    'facebook',
    siteContent.facebookUrl
  );
  const safeTiktokUrl = buildSocialProfileExternalUrl(
    'tiktok',
    siteContent.tiktokUrl
  );
  const safeYoutubeUrl = buildSocialProfileExternalUrl(
    'youtube',
    siteContent.youtubeUrl
  );
  const safeLinkedinUrl = buildSocialProfileExternalUrl(
    'linkedin',
    siteContent.linkedinUrl
  );
  const safeGoogleMapsUrl = normalizeSafeExternalUrl(siteContent.googleMapsUrl);
  const safePaymentPortalUrl = normalizeSafeExternalUrl(siteContent.paymentPortalUrl);
  const customHeaderExternalLinks = (siteContent.customExternalLinks || []).filter(
    (link) => link.showInHeader && Boolean(normalizeSafeExternalUrl(link.url))
  );
  const customFooterExternalLinks = (siteContent.customExternalLinks || []).filter(
    (link) => link.showInFooter !== false && Boolean(normalizeSafeExternalUrl(link.url))
  );
  const hasAnyHeaderExternalLink = Boolean(
    safeInstagramUrl ||
      safeFacebookUrl ||
      safeTiktokUrl ||
      safeYoutubeUrl ||
      safeLinkedinUrl ||
      customHeaderExternalLinks.length > 0
  );
  const [collaborators, setCollaborators] = useState<CollaboratorAccount[]>(
    INITIAL_COLLABORATORS
  );

  // Enrollment & Selection State (starts empty so the Home Page is 100% wellness-focused)
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Schedule & Bookings State + Unified Room Manager (Gestor de Sala)
  const [schedule, setSchedule] =
    useState<ScheduledClassItem[]>(INITIAL_SCHEDULE);
  const [roomReservations, setRoomReservations] = useState<RoomReservation[]>(
    INITIAL_ROOM_RESERVATIONS
  );
  const [bookings, setBookings] = useState<ActiveBooking[]>([
    {
      bookingId: 'bk_seed_1',
      classId: 'cls_ter_1630_cap_juv',
      classTitle: 'Capoeira Juvenil (9 aos 15 anos)',
      instructorName: 'Mestre Kalunga',
      scheduleLabel: 'Terças e Sextas · 16:30 – 17:30',
      studentName: 'Mateus Kassoma ("Relâmpago")',
      status: 'confirmado',
      createdAtLabel: 'Confirmado',
    },
  ]);

  // Student & Backoffice State
  const [students, setStudents] = useState<StudentAttendanceRow[]>(
    INITIAL_STUDENTS_ATTENDANCE
  );
  const [graduationLevels, setGraduationLevels] = useState<
    GraduationLevelDefinition[]
  >(() => {
    try {
      const saved = window.localStorage.getItem('ilu_graduation_levels_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as GraduationLevelDefinition[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_GRADUATION_LEVELS;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'ilu_graduation_levels_v1',
        JSON.stringify(graduationLevels)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [graduationLevels]);

  const [selectedStudentId, setSelectedStudentId] = useState<string>('stu_01');
  const [notifications, setNotifications] =
    useState<StudentNotification[]>(INITIAL_NOTIFICATIONS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [instructors, setInstructors] =
    useState<InstructorRecord[]>(INITIAL_INSTRUCTORS);
  const [erpSyncLogs, setErpSyncLogs] =
    useState<ErpSyncAuditEntry[]>(INITIAL_ERP_LOGS);
  const [lastGateScanResult, setLastGateScanResult] = useState<string | null>(
    null
  );

  // Support & Recovery Modals
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const baseStudent =
    students.find((s) => s.id === selectedStudentId) || students[0];
  const activeStudent =
    session &&
    !session.email.includes('mateus') &&
    !session.email.includes('kianda') &&
    !session.email.includes('edmilson')
      ? {
          ...baseStudent,
          studentName: session.displayName,
          parentEmail: session.email || baseStudent.parentEmail,
          parentPhone: session.phone || baseStudent.parentPhone,
        }
      : baseStudent;

  const permissions = evaluateAccessPermissions(session, collaborators);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        const email = user.email || '';
        const role = resolveUserRoleFromEmail(email, 'google', collaborators);
        setSession({
          uid: user.uid,
          email,
          displayName: user.displayName || email.split('@')[0] || 'Utilizador Ilu',
          phone: user.phoneNumber || '+244 923 410 882',
          role,
          studentId: role === 'aluno' ? 'stu_01' : undefined,
          isEnrolled: true,
          authMethod: 'google',
          accountType: 'particular',
        });
      }
      if (user && user.emailVerified) {
        const userRef = doc(db, 'users', user.uid);
        try {
          await setDoc(
            userRef,
            {
              uid: user.uid,
              displayName: (user.displayName || 'Mateus Kassoma').slice(0, 100),
              studentCode: `GR-2026-${user.uid.slice(0, 5).toUpperCase()}`,
              graduationCord: 'Corda Verde e Amarela — Aluno Graduado',
              modality: 'Capoeira Regional',
              tuitionStatus: 'regular',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch {
          // Profile may already exist
        }
      }
    });
    return () => unsub();
  }, []);

  // Real-time Firestore listeners when authenticated via Firebase
  useEffect(() => {
    if (!authReady || !currentUser) return;

    const ordersQuery = query(
      collection(db, 'orders'),
      where('userId', '==', currentUser.uid)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        if (snap.empty) return;
        const loaded: OrderRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            orderId: data.orderId,
            customerName: data.customerName,
            itemsSummary: data.itemsSummary,
            totalKwanza: data.totalKwanza,
            multicaixaEntity: data.multicaixaEntity,
            multicaixaReference: data.multicaixaReference,
            status: data.status,
            erpInvoiceRef: data.erpInvoiceRef,
            createdAtLabel: 'Sincronizado Firestore',
          };
        });
        setOrders((prev) => {
          const existingIds = new Set(loaded.map((l) => l.orderId));
          return [...loaded, ...prev.filter((p) => !existingIds.has(p.orderId))];
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('userId', '==', currentUser.uid)
    );
    const unsubBookings = onSnapshot(
      bookingsQuery,
      (snap) => {
        if (snap.empty) return;
        const loaded: ActiveBooking[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            bookingId: data.bookingId,
            classId: data.classId,
            classTitle: data.classTitle,
            instructorName: data.instructorName,
            scheduleLabel: data.scheduleLabel,
            studentName: data.studentName,
            status: data.status,
            createdAtLabel: 'Sincronizado Firestore',
          };
        });
        setBookings((prev) => {
          const existingIds = new Set(loaded.map((l) => l.bookingId));
          return [
            ...loaded,
            ...prev.filter((p) => !existingIds.has(p.bookingId)),
          ];
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      }
    );

    return () => {
      unsubOrders();
      unsubBookings();
    };
  }, [authReady, currentUser]);

  const showFlashBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 4000);
  };

  const openAuthModal = (
    mode: AuthModalMode,
    reason?: string,
    provider?: SocialAuthProviderId | null
  ) => {
    setAuthModalMode(mode);
    setAuthModalReason(reason || null);
    setAuthModalInitialProvider(provider ?? null);
    setIsAuthModalOpen(true);
  };

  const handleSuccessAuth = (account: UserSessionAccount) => {
    const newPerms = evaluateAccessPermissions(account, collaborators);
    setSession(account);
    if (account.studentId) {
      setSelectedStudentId(account.studentId);
    }
    if (!newPerms.canAccessBackoffice && activeTab === 'admin') {
      setActiveTab('loja');
    }
    setIsAuthModalOpen(false);
    setAuthModalReason(null);

    if (resumeCheckoutAfterAuth) {
      setResumeCheckoutAfterAuth(false);
      setIsCheckoutOpen(true);
      showFlashBanner(
        `Bem-vindo(a), ${account.displayName}! Pode agora gerar a sua Referência Multicaixa.`
      );
      return;
    }

    if (newPerms.canAccessBackoffice) {
      showFlashBanner(
        `Sessão iniciada como ${account.displayName} (${account.role.toUpperCase()}).`
      );
    } else if (newPerms.canAccessStudentArea) {
      showFlashBanner(
        `Sessão iniciada como ${account.displayName}. Área do Aluno e pagamento Multicaixa disponíveis.`
      );
    } else {
      showFlashBanner(
        `Sessão iniciada como ${account.displayName}. Conclua uma inscrição em planos de aulas para ativar a Área do Aluno.`
      );
    }
  };

  const handleDirectSocialSignIn = async (
    provider: SocialAuthProviderId,
    mode: 'login' | 'logon',
    prefetchedAuthUrl?: string | null,
    legalConsents?: LegalConsentRecord
  ): Promise<{ ok: boolean; error?: string; needsFallback?: boolean }> => {
    const providerLabel =
      provider === 'google'
        ? 'Google'
        : provider === 'facebook'
        ? 'Facebook'
        : provider === 'instagram'
        ? 'Instagram'
        : 'TikTok';

    // 1. Third-party direct OAuth popup (Facebook, Instagram, TikTok) when configured on server
    if (provider !== 'google' && prefetchedAuthUrl) {
      const popup = window.open(
        prefetchedAuthUrl,
        `ilu_oauth_${provider}`,
        'width=600,height=700,noopener=no'
      );

      if (!popup) {
        return {
          ok: false,
          needsFallback: true,
          error: `O navegador bloqueou a janela pop-up do ${providerLabel}. Permita pop-ups para este site ou utilize a opção alternativa abaixo.`,
        };
      }

      return new Promise((resolve) => {
        let settled = false;

        const cleanup = () => {
          window.removeEventListener('message', onMessage);
          window.clearInterval(pollTimer);
        };

        const finish = (res: {
          ok: boolean;
          error?: string;
          needsFallback?: boolean;
        }) => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(res);
        };

        const onMessage = (event: MessageEvent) => {
          const origin = event.origin || '';
          if (
            !origin.endsWith('.run.app') &&
            !origin.includes('localhost') &&
            origin !== window.location.origin
          ) {
            return;
          }

          if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
            const oauthUser = event.data.user as
              | { id?: string; displayName?: string; email?: string; handle?: string }
              | undefined;
            const socialAccount = createSocialUserSession({
              provider,
              mode,
              handleOrEmail: oauthUser?.email || oauthUser?.handle,
              displayName: oauthUser?.displayName,
              collaborators,
            });
            handleSuccessAuth({
              ...socialAccount,
              uid: oauthUser?.id
                ? `usr_${provider}_${String(oauthUser.id).slice(0, 24)}`
                : socialAccount.uid,
              isEnrolled: true,
              legalConsents,
            });
            finish({ ok: true });
            return;
          }

          if (event.data?.type === 'OAUTH_AUTH_ERROR') {
            finish({
              ok: false,
              needsFallback: true,
              error:
                typeof event.data.error === 'string' && event.data.error
                  ? event.data.error
                  : `Não foi possível concluir o acesso direto via ${providerLabel}.`,
            });
          }
        };

        window.addEventListener('message', onMessage);

        const pollTimer = window.setInterval(() => {
          if (popup.closed) {
            finish({
              ok: false,
              error: `A janela de início de sessão do ${providerLabel} foi fechada antes de concluir. Clique novamente para tentar de novo.`,
            });
          }
        }, 450);
      });
    }

    // 2. Firebase direct OAuth popup (Google out-of-the-box, or Facebook/Instagram/TikTok if enabled in Firebase Console)
    try {
      const fbProvider =
        provider === 'google'
          ? googleProvider
          : provider === 'facebook'
          ? facebookProvider
          : provider === 'instagram'
          ? instagramProvider
          : tiktokProvider;

      const result = await signInWithPopup(auth, fbProvider);
      const user = result.user;
      const email = (
        user.email ||
        `${(user.displayName || provider).toLowerCase().replace(/[^a-z0-9]/g, '.')}@${provider}.ilu.ao`
      )
        .trim()
        .toLowerCase();
      const role = resolveUserRoleFromEmail(email, provider, collaborators);
      handleSuccessAuth({
        uid: user.uid,
        email,
        displayName:
          user.displayName || email.split('@')[0] || `Utilizador ${providerLabel}`,
        phone: user.phoneNumber || '+244 923 410 882',
        role,
        studentId: role === 'aluno' ? 'stu_01' : undefined,
        isEnrolled: true,
        authMethod: provider,
        accountType: 'particular',
        legalConsents,
      });
      return { ok: true };
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';

      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return {
          ok: false,
          error: `A janela de início de sessão ${providerLabel} foi fechada antes de concluir. Clique novamente para tentar de novo.`,
        };
      }
      if (code === 'auth/popup-blocked') {
        return {
          ok: false,
          needsFallback: true,
          error: `O navegador bloqueou a janela pop-up do ${providerLabel}. Permita pop-ups para este site ou use a opção alternativa abaixo.`,
        };
      }
      if (
        provider !== 'google' &&
        (code === 'auth/operation-not-allowed' ||
          code === 'auth/configuration-not-found' ||
          code === 'auth/invalid-credential' ||
          code === 'auth/internal-error')
      ) {
        return {
          ok: false,
          needsFallback: true,
          error: `O acesso direto via ${providerLabel} requer a configuração das credenciais OAuth da rede (Client ID e Secret). Enquanto configura, pode autenticar abaixo com a sua conta ${providerLabel}.`,
        };
      }
      return {
        ok: false,
        needsFallback: true,
        error: `Não foi possível abrir o pop-up direto do ${providerLabel} neste momento. Pode continuar com a opção alternativa abaixo.`,
      };
    }
  };

  const handleSocialAuth = async (
    provider: SocialAuthProviderId,
    options: {
      mode: 'login' | 'logon';
      handleOrEmail?: string;
      displayName?: string;
      phone?: string;
      legalConsents?: LegalConsentRecord;
    }
  ) => {
    const socialAccount = createSocialUserSession({
      provider,
      mode: options.mode,
      handleOrEmail: options.handleOrEmail,
      displayName: options.displayName,
      phone: options.phone,
      collaborators,
    });

    if (!options.handleOrEmail) {
      try {
        const fbProvider =
          provider === 'google'
            ? googleProvider
            : provider === 'facebook'
            ? facebookProvider
            : provider === 'instagram'
            ? instagramProvider
            : tiktokProvider;
        await signInWithPopup(auth, fbProvider);
        setIsAuthModalOpen(false);
        return;
      } catch {
        // Fallback to direct social account session in preview environment
      }
    }

    handleSuccessAuth({
      ...socialAccount,
      legalConsents: options.legalConsents,
    });
  };

  const handleSignOut = async () => {
    setIsUserMenuOpen(false);
    if (currentUser) {
      await signOut(auth);
    }
    setSession(null);
    if (activeTab === 'aluno' || activeTab === 'admin') {
      setActiveTab('loja');
    }
    showFlashBanner('Sessão terminada com sucesso.');
  };

  const handleQuickSwitchRole = (role: 'aluno' | 'colaborador' | 'admin') => {
    if (role === 'admin') {
      handleSuccessAuth({
        ...DEFAULT_ADMIN_GOOGLE_SESSION,
        uid: `usr_admin_${Date.now()}`,
      });
    } else if (role === 'colaborador') {
      const firstActiveCollab =
        collaborators.find(
          (c) => c.role === 'colaborador' && c.status === 'ativo'
        ) || collaborators[1];
      handleSuccessAuth({
        uid: `usr_colaborador_${Date.now()}`,
        email: firstActiveCollab?.email || 'mestre.kalunga@ginga.ao',
        displayName:
          firstActiveCollab?.name || 'Mestre Kalunga (Colaborador)',
        phone: '+244 923 410 882',
        role: 'colaborador',
        authMethod: 'credenciais',
      });
    } else {
      handleSuccessAuth({
        uid: `usr_aluno_${Date.now()}`,
        email: 'mateus.kassoma@ginga.ao',
        displayName: 'Mateus Kassoma ("Relâmpago")',
        phone: '+244 923 410 882',
        role: 'aluno',
        studentId: 'stu_01',
        authMethod: 'credenciais',
      });
    }
  };

  const handleImpersonateCollaborator = (collab: CollaboratorAccount) => {
    handleSuccessAuth({
      uid: `usr_${collab.id}_${Date.now()}`,
      email: collab.email,
      displayName: `${collab.name} (${
        collab.role === 'admin' ? 'Admin' : 'Colaborador'
      })`,
      phone: '+244 923 410 882',
      role: collab.role,
      authMethod: 'credenciais',
    });
  };

  // Cart Handlers (Product selection allowed for everyone, purchase requires login)
  const handleAddToCart = (
    product: ProductItem,
    options?: {
      selectedSize?: string;
      customNickname?: string;
      selectedCord?: string;
    }
  ) => {
    const cartItemId = `${product.id}_${options?.selectedSize || 'std'}_${
      options?.customNickname || 'none'
    }_${options?.selectedCord || 'std'}`.replace(/[^a-zA-Z0-9_-]/g, '_');

    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          product,
          quantity: 1,
          selectedSize: options?.selectedSize,
          customNickname: options?.customNickname,
          selectedCord: options?.selectedCord,
        },
      ];
    });

    if (!session) {
      showFlashBanner(
        `"${product.name}" adicionado à sua inscrição. Inicie sessão no passo final para concluir a adesão.`
      );
    } else {
      showFlashBanner(`"${product.name}" adicionado à sua inscrição.`);
    }
  };

  const handleUpdateCartQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleReserveRoomSlots = (params: {
    dateIso: string;
    slotIds: string[];
    serviceType: RoomReservationServiceType;
    title: string;
    linkedCartItemId?: string;
  }): { ok: boolean; error?: string } => {
    const result = reserveRoomSlotsAtomically({
      existingReservations: roomReservations,
      dateIso: params.dateIso,
      slotIds: params.slotIds,
      serviceType: params.serviceType,
      title: params.title,
      bookedByName: session?.displayName || 'Visitante (Em Reserva)',
      linkedCartItemId: params.linkedCartItemId,
    });
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setRoomReservations(result.updatedReservations);
    showFlashBanner(
      `Gestor de Sala: ${params.slotIds.length} horário(s) bloqueado(s) em ${params.dateIso} (protegido contra sobre-arrendamentos).`
    );
    return { ok: true };
  };

  const handleCancelRoomReservation = (reservationId: string) => {
    const target = roomReservations.find((r) => r.id === reservationId);
    setRoomReservations((prev) => prev.filter((r) => r.id !== reservationId));
    if (target?.linkedCartItemId) {
      setCartItems((prev) =>
        prev.filter((item) => item.cartItemId !== target.linkedCartItemId)
      );
    }
    showFlashBanner('Horário libertado no Gestor de Sala.');
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.cartItemId !== cartItemId)
    );
    // Automatically release any temporary room slot linked to this removed cart item
    setRoomReservations((prev) =>
      prev.filter((r) => r.linkedCartItemId !== cartItemId)
    );
  };

  const handleCompleteOrder = async (params: {
    customerName: string;
    customerPhone: string;
    multicaixaData: MulticaixaReferenceData;
    itemsSummary: string;
    enrolledProfiles?: EnrolledStudentProfile[];
    paymentPeriodId?: PaymentPeriodicityId;
    enrollmentRegime?: EnrollmentRegimeType;
    legalConsents?: LegalConsentRecord;
  }) => {
    if (!session) {
      setIsCheckoutOpen(false);
      setResumeCheckoutAfterAuth(true);
      openAuthModal(
        'login',
        'Para concluir a compra e emitir a Referência Multicaixa, inicie sessão (Log-in) ou crie a sua conta (Log-on).'
      );
      return;
    }

    const orderId = `ord_${Date.now()}`;
    const newOrder: OrderRecord = {
      orderId,
      customerName: params.customerName.slice(0, 100),
      itemsSummary: params.itemsSummary.slice(0, 500),
      totalKwanza: params.multicaixaData.amountKwanza,
      multicaixaEntity: params.multicaixaData.entity,
      multicaixaReference: params.multicaixaData.formattedReference,
      status: 'aguardando_pagamento',
      erpInvoiceRef: params.multicaixaData.erpDraftNumber,
      createdAtLabel: 'Agora mesmo',
      legalConsents: params.legalConsents,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Unlock Área do Aluno automatically once a standard user completes an enrollment
    const firstClassItem = cartItems.find(
      (item) => item.product.category === 'mensalidades'
    );
    const enrolledInClass = Boolean(firstClassItem);
    if (
      (enrolledInClass && session.accountType !== 'institucional') ||
      params.legalConsents
    ) {
      setSession((prev) =>
        prev
          ? {
              ...prev,
              isEnrolled:
                enrolledInClass && prev.accountType !== 'institucional'
                  ? true
                  : prev.isEnrolled,
              studentId:
                enrolledInClass && prev.accountType !== 'institucional'
                  ? prev.studentId || 'stu_01'
                  : prev.studentId,
              legalConsents: params.legalConsents || prev.legalConsents,
            }
          : prev
      );
    }

    // Register or update student profiles (Adulto or Menor with responsible Encarregado, BI numbers, birth dates & BI copy status)
    if (
      enrolledInClass &&
      params.enrolledProfiles &&
      params.enrolledProfiles.length > 0
    ) {
      const modalityName = firstClassItem?.product.name || 'Capoeira Geral / Adulto';
      const turmaLabel = firstClassItem?.selectedCord || 'Turma 1 (Seg/Qui)';
      const periodTag = params.paymentPeriodId
        ? `Ciclo ${params.paymentPeriodId.toUpperCase()}`
        : 'Ciclo MENSAL';
      const regimeLabel =
        params.enrollmentRegime === 'primeira_matricula'
          ? '1ª Matrícula'
          : params.enrollmentRegime === 'renovacao_anual'
          ? 'Renovação Anual'
          : 'Renovação Mensal';

      setStudents((prev) => {
        const updated = [...prev];
        const additions: StudentAttendanceRow[] = [];

        params.enrolledProfiles?.forEach((prof, idx) => {
          const cleanFull = prof.fullName.trim();
          if (!cleanFull) return;

          const studentDobLabel = prof.birthDate || prof.birthDateOrAge || '—';
          const studentBiCopyLabel = prof.studentBiCopy
            ? `Cópia BI Aluno: ${prof.studentBiCopy.fileName}`
            : 'Cópia BI Aluno: pendente/em arquivo';

          const guardianDetailLabel = prof.isMinor
            ? ` · Resp. Encarregado: ${prof.guardianName?.trim() || '—'} (BI: ${
                prof.guardianDocumentId?.trim() || '—'
              } · Nasc.: ${prof.guardianBirthDate || '—'} · ${
                prof.guardianBiCopy
                  ? `Cópia BI Enc.: ${prof.guardianBiCopy.fileName}`
                  : 'Cópia BI Enc.: pendente/em arquivo'
              })`
            : '';

          const noteSummary = `${regimeLabel} (${prof.isMinor ? 'Menor' : 'Adulto'} · Nasc.: ${studentDobLabel} · BI: ${
            prof.documentId.trim() || '—'
          } · ${studentBiCopyLabel}${guardianDetailLabel}) · Lei 22/11: Aceite · Imagem Ilu: ${
            params.legalConsents?.authorizedImageUsage ? 'Autorizada' : 'Não autorizada'
          }.`;

          const existingIndex = updated.findIndex(
            (s) => s.studentName.toLowerCase() === cleanFull.toLowerCase()
          );

          if (existingIndex >= 0) {
            updated[existingIndex] = {
              ...updated[existingIndex],
              ageGroup: prof.isMinor ? 'Juvenil (9–15 anos)' : 'Adulto',
              parentName: prof.isMinor
                ? `${prof.guardianName?.trim() || 'Encarregado'} (${prof.guardianRelation?.trim() || 'Responsável'})`
                : 'Contacto Próprio / Adulto',
              parentEmail: prof.isMinor
                ? prof.guardianEmail?.trim() || updated[existingIndex].parentEmail
                : updated[existingIndex].parentEmail,
              parentPhone: prof.isMinor
                ? prof.guardianPhone?.trim() || params.customerPhone
                : params.customerPhone,
              lastCheckIn: `${regimeLabel} Online`,
              tuitionStatus: 'regular',
              insuranceStatusLabel: `Seguro Anual Ativo · ${periodTag} (Cobrança Automatizada)`,
              progressNotes: noteSummary,
            };
            return;
          }

          additions.push({
            id: `stu_${Date.now()}_${idx}`,
            studentName: cleanFull,
            studentCode: `GR-2026-${String(200 + prev.length + idx)}`,
            ageGroup: prof.isMinor ? 'Juvenil (9–15 anos)' : 'Adulto',
            turma: turmaLabel,
            modality: modalityName,
            graduationCord: 'Corda Crua — Iniciante (Batizado)',
            parentName: prof.isMinor
              ? `${prof.guardianName?.trim() || 'Encarregado'} (${prof.guardianRelation?.trim() || 'Responsável'})`
              : 'Contacto Próprio / Adulto',
            parentEmail: prof.isMinor
              ? prof.guardianEmail?.trim() || session.email
              : session.email,
            parentPhone: prof.isMinor
              ? prof.guardianPhone?.trim() || params.customerPhone
              : params.customerPhone,
            monthLabel: 'Dezembro 2026',
            sessionsAttended: 1,
            sessionsTotal: 8,
            lastCheckIn: `${regimeLabel} Online`,
            tuitionStatus: 'regular',
            tuitionDueDate: '05/01/2027',
            tuitionAmountKwanza: firstClassItem?.product.priceKwanza || 25000,
            daysOverdue: 0,
            insuranceStatusLabel: `Seguro Anual Ativo · ${periodTag} (Cobrança Automatizada)`,
            progressNotes: noteSummary,
          });
        });

        return additions.length > 0 ? [...additions, ...updated] : updated;
      });
    }
    // Confirm all temporary room reservations from this checkout
    setRoomReservations((prev) =>
      prev.map((r) =>
        r.status === 'reservado_cesto'
          ? {
              ...r,
              status: 'confirmado',
              bookedByName: params.customerName.slice(0, 80),
              linkedCartItemId: undefined,
            }
          : r
      )
    );
    setCartItems([]);

    setNotifications((prev) => [
      {
        id: `notif_ord_${Date.now()}`,
        dateLabel: 'Agora mesmo',
        category: 'Lembrete de Mensalidade',
        title: `Referência Multicaixa Emitida: ${params.multicaixaData.formattedReference}`,
        message: `Entidade ${params.multicaixaData.entity} · Valor: ${formatKwanza(
          params.multicaixaData.amountKwanza
        )} · Factura ${siteContent.erpProviderName?.trim() || 'ERP'} ${params.multicaixaData.erpDraftNumber}.`,
        read: false,
      },
      ...prev,
    ]);

    if (currentUser && currentUser.emailVerified) {
      const path = `orders/${orderId}`;
      try {
        await setDoc(doc(db, 'orders', orderId), {
          orderId,
          userId: currentUser.uid,
          customerName: newOrder.customerName,
          itemsSummary: newOrder.itemsSummary,
          totalKwanza: newOrder.totalKwanza,
          multicaixaEntity: newOrder.multicaixaEntity,
          multicaixaReference: newOrder.multicaixaReference,
          status: 'aguardando_pagamento',
          erpInvoiceRef: newOrder.erpInvoiceRef,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    showFlashBanner(
      `Referência Multicaixa ${params.multicaixaData.formattedReference} emitida e registada no ${
        siteContent.erpProviderName?.trim() || 'ERP configurado'
      }.`
    );
  };

  // Class Booking Handlers (Requires Login to confirm booking)
  const handleBookClass = async (cls: ScheduledClassItem) => {
    if (!session) {
      openAuthModal(
        'login',
        `Inicie sessão (Log-in) ou registe-se (Log-on) para confirmar a sua vaga na aula "${cls.title}".`
      );
      return;
    }

    const bookingId = `bk_${Date.now()}`;
    const scheduleLabel = `${cls.dayOfWeek} · ${cls.timeRange}`;
    const newBooking: ActiveBooking = {
      bookingId,
      classId: cls.id,
      classTitle: cls.title.slice(0, 120),
      instructorName: cls.instructor.slice(0, 100),
      scheduleLabel: scheduleLabel.slice(0, 80),
      studentName: session.displayName.slice(0, 100),
      status: 'confirmado',
      createdAtLabel: 'Agora mesmo',
    };

    setBookings((prev) => [newBooking, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif_bk_${Date.now()}`,
        dateLabel: 'Agora mesmo',
        category: 'Agendamento',
        title: `Aula Agendada: ${cls.title}`,
        message: `Presença reservada para ${scheduleLabel} com ${cls.instructor}. Apresente o seu Cartão QR na portaria.`,
        read: false,
      },
      ...prev,
    ]);

    if (currentUser && currentUser.emailVerified) {
      const path = `bookings/${bookingId}`;
      try {
        await setDoc(doc(db, 'bookings', bookingId), {
          bookingId,
          userId: currentUser.uid,
          studentName: newBooking.studentName,
          classId: cls.id,
          classTitle: newBooking.classTitle,
          instructorName: newBooking.instructorName,
          scheduleLabel: newBooking.scheduleLabel,
          status: 'confirmado',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    showFlashBanner(`Vaga reservada na aula "${cls.title}".`);
  };

  const handleCancelBooking = async (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingId === bookingId ? { ...b, status: 'cancelado' } : b
      )
    );

    if (currentUser && currentUser.emailVerified) {
      const path = `bookings/${bookingId}`;
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status: 'cancelado',
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Local seed booking
      }
    }

    showFlashBanner('Reserva de aula cancelada.');
  };

  // Student Area Handlers
  const handleUpdateParentContact = async (
    parentEmail: string,
    parentPhone: string
  ) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === activeStudent.id
          ? { ...s, parentEmail, parentPhone }
          : s
      )
    );

    if (currentUser && currentUser.emailVerified) {
      const path = `users/${currentUser.uid}/private/contact`;
      try {
        await setDoc(doc(db, 'users', currentUser.uid, 'private', 'contact'), {
          uid: currentUser.uid,
          email: (currentUser.email || parentEmail).slice(0, 150),
          phone: parentPhone.slice(0, 30),
          parentEmail: parentEmail.slice(0, 150),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  const handleSendParentMonthlyReport = (studentId: string) => {
    const target = students.find((s) => s.id === studentId) || activeStudent;
    const nowLabel = 'Hoje às ' + new Date().toTimeString().slice(0, 5);

    setStudents((prev) =>
      prev.map((s) =>
        s.id === target.id ? { ...s, parentReportSentAt: nowLabel } : s
      )
    );

    const rate = Math.round(
      (target.sessionsAttended / target.sessionsTotal) * 100
    );
    setNotifications((prev) => [
      {
        id: `notif_rep_${Date.now()}`,
        dateLabel: 'Agora mesmo',
        category: 'Relatório Parental',
        title: `Relatório Mensal de Frequência (${rate}%) enviado aos Pais`,
        message: `Boletim de ${target.studentName} enviado para ${target.parentEmail} (${target.parentName}).`,
        read: false,
      },
      ...prev,
    ]);

    showFlashBanner(
      `Relatório mensal de frequência de ${target.studentName} enviado para ${target.parentEmail}.`
    );
  };

  const handleSimulateQrGateScan = () => {
    const allowed = activeStudent.tuitionStatus !== 'atrasado';
    const timeStr = new Date().toTimeString().slice(0, 8);
    if (allowed) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === activeStudent.id
            ? {
                ...s,
                sessionsAttended: Math.min(
                  s.sessionsTotal,
                  s.sessionsAttended + 1
                ),
                lastCheckIn: `Hoje, ${timeStr} via QR Portaria`,
              }
            : s
        )
      );
      setLastGateScanResult(
        `[PORTARIA QR OK · ${timeStr}] Entrada autorizada para ${activeStudent.studentName} (${activeStudent.studentCode}). Presença #${
          activeStudent.sessionsAttended + 1
        } contabilizada.`
      );
    } else {
      setLastGateScanResult(
        `[PORTARIA QR ALERTA · ${timeStr}] Mensalidade em atraso para ${activeStudent.studentName}. Emita a referência Multicaixa para desbloquear.`
      );
    }
  };

  const handlePayPendingTuition = (
    student: StudentAttendanceRow,
    options?: {
      periodId?: PaymentPeriodicityId;
      enrollmentsCount?: number;
      includeAnnualInsuranceRenewal?: boolean;
    }
  ) => {
    const renewalQuote = calculateTuitionPeriodRenewalQuote({
      baseMonthlyKwanza: student.tuitionAmountKwanza,
      periodId: options?.periodId || 'mensal',
      enrollmentsCount: options?.enrollmentsCount || 1,
      includeAnnualInsuranceRenewal: options?.includeAnnualInsuranceRenewal || false,
      daysOverdue: student.daysOverdue ?? 0,
    });

    const refData = generateMulticaixaReference(
      `${student.studentCode}${Date.now()}`,
      renewalQuote.totalDueKwanza
    );
    const groupSuffix =
      renewalQuote.enrollmentsCount > 1
        ? ` · ${renewalQuote.enrollmentsCount}x Renovações (${renewalQuote.groupTierLabel} -${renewalQuote.groupDiscountPercent}%)`
        : '';
    const insuranceSuffix = renewalQuote.includeAnnualInsuranceRenewal
      ? ` + Renovação Seguro Anual (${formatKwanza(renewalQuote.annualInsuranceFeeKwanza)})`
      : '';
    const penaltySuffix =
      renewalQuote.latePenaltyKwanza > 0
        ? ` + Penalização Atraso > 5 dias (${formatKwanza(renewalQuote.latePenaltyKwanza)})`
        : '';

    handleCompleteOrder({
      customerName: student.studentName,
      customerPhone: student.parentPhone,
      multicaixaData: refData,
      itemsSummary: `Renovação ${renewalQuote.periodLabel} — ${student.modality} (${student.monthLabel})${groupSuffix}${insuranceSuffix}${penaltySuffix}`,
      paymentPeriodId: renewalQuote.periodId,
    });
    setStudents((prev) =>
      prev.map((s) =>
        s.id === student.id
          ? {
              ...s,
              tuitionStatus: 'regular',
              daysOverdue: 0,
              insuranceStatusLabel: renewalQuote.includeAnnualInsuranceRenewal
                ? 'Seguro Anual Renovado (Cobrança Automatizada Ativa)'
                : s.insuranceStatusLabel,
            }
          : s
      )
    );
  };

  // Admin Backoffice Handlers
  const handleSendPaymentReminder = (studentId: string) => {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;
    const penaltyBreakdown = calculateLateTuitionPenalty(
      target.tuitionAmountKwanza,
      target.daysOverdue ?? 0
    );
    const refData = generateMulticaixaReference(
      target.studentCode,
      penaltyBreakdown.totalDueKwanza
    );
    const nowLabel = 'Hoje às ' + new Date().toTimeString().slice(0, 5);

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, reminderSentAt: nowLabel } : s
      )
    );

    const penaltyMsg = penaltyBreakdown.isPenaltyApplied
      ? ` (inclui +${formatKwanza(penaltyBreakdown.penaltyKwanza)} de penalização por atraso > 5 dias)`
      : '';

    setNotifications((prev) => [
      {
        id: `notif_rem_${Date.now()}`,
        dateLabel: 'Agora mesmo',
        category: 'Lembrete de Mensalidade',
        title: `Lembrete de Pagamento Multicaixa — ${target.studentName}`,
        message: `Entidade ${refData.entity} · Ref. ${refData.formattedReference} · Valor: ${formatKwanza(
          penaltyBreakdown.totalDueKwanza
        )}${penaltyMsg} enviado por SMS/WhatsApp e E-mail.`,
        read: false,
      },
      ...prev,
    ]);

    showFlashBanner(
      `Lembrete Multicaixa (Ref. ${refData.formattedReference} · ${formatKwanza(
        penaltyBreakdown.totalDueKwanza
      )}) enviado para ${target.studentName}.`
    );
  };

  const handleSendBulkParentReports = () => {
    const nowLabel = 'Hoje às ' + new Date().toTimeString().slice(0, 5);
    setStudents((prev) =>
      prev.map((s) => ({ ...s, parentReportSentAt: nowLabel }))
    );
    showFlashBanner(
      `Relatórios mensais de frequência enviados automaticamente para todos os ${students.length} encarregados de educação.`
    );
  };

  const handleAddInstructor = (newInst: Omit<InstructorRecord, 'id'>) => {
    const created: InstructorRecord = {
      ...newInst,
      id: `inst_0${instructors.length + 1}_${Date.now()}`,
    };
    setInstructors((prev) => [...prev, created]);
    showFlashBanner(
      `Docente ${created.name} adicionado e vinculado ao código ${created.erpStaffCode} no ${
        siteContent.erpProviderName?.trim() || 'ERP'
      }.`
    );
  };

  const handleMarkOrderPaid = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: 'pago' } : o))
    );
    showFlashBanner(
      `Referência Multicaixa da encomenda ${orderId} reconciliada como PAGA.`
    );
  };

  const handleTriggerCalungasoftSync = async (
    payload: CalungasoftSyncPayload
  ) => {
    const logId = `sync_erp_${Date.now()}`;
    const fullEndpoint = (
      payload.baseUrl ? `${payload.baseUrl}${payload.endpoint}` : payload.endpoint
    ).slice(0, 120);
    const newEntry: ErpSyncAuditEntry = {
      logId,
      syncType: payload.syncType,
      recordsSynced: payload.recordsCount,
      totalAmountKwanza: payload.totalAmountKwanza,
      calungaEndpoint: fullEndpoint,
      status: 'sincronizado',
      createdAtLabel: 'Agora mesmo',
      checksum: payload.checksum,
    };

    setErpSyncLogs((prev) => [newEntry, ...prev]);

    if (
      currentUser &&
      currentUser.emailVerified &&
      currentUser.email === 'alsoncomboio@gmail.com'
    ) {
      const path = `erpSyncLogs/${logId}`;
      try {
        await setDoc(doc(db, 'erpSyncLogs', logId), {
          logId,
          adminUid: currentUser.uid,
          syncType: payload.syncType,
          recordsSynced: payload.recordsCount,
          totalAmountKwanza: payload.totalAmountKwanza,
          calungaEndpoint: fullEndpoint,
          status: 'sincronizado',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    showFlashBanner(
      `Sincronização em tempo real com ${payload.providerName} (${payload.checksum}) concluída com sucesso.`
    );
  };

  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalCartKwanza = calculateCartSubtotal(cartItems);

  return (
    <FirestoreErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-stone-900">
        {/* Mandatory 3-Zone Top Bar Contract — Compact & Ergonomic */}
        <header className="sticky top-0 z-30 bg-[#F5F7FA]/95 backdrop-blur-xs border-b border-stone-200 px-4 sm:px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            {/* Zone 1: Logo oficial da Ilu alinhado à esquerda do menu principal horizontal */}
            <a
              href="#top"
              title="Voltar ao Início (Ilu Academy)"
              aria-label="Logótipo Ilu Academy — Voltar ao Início"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('loja');
                setActiveStoreSection('ilu');
                setIsPlansMenuOpen(false);
                setIsServicesMenuOpen(false);
                setIsStoreMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center group shrink-0"
            >
              <img
                src={siteContent.brandLogoUrl || DEFAULT_ILU_LOGO_DATA_URL}
                alt="Logo Ilu"
                className="h-12 w-auto max-w-[160px] object-contain object-left group-hover:opacity-90 transition-opacity shrink-0"
              />
            </a>

            {/* Zone 2: Horizontal Main Menu — Planos de Aulas, Serviços (Planos Personalizados, Arrendamento/Hora, Parcerias Institucionais), Loja, Suporte */}
            <nav
              aria-label="Navegação Principal"
              className={`hidden md:flex items-center text-xs font-medium text-stone-600 ${
                permissions.isBackofficeVisibleInUi
                  ? 'gap-3 xl:gap-3.5'
                  : 'gap-4 xl:gap-5'
              }`}
            >
              {/* Planos de Aulas with Compact Segmented Submenu: Infantis, Juvenis, Adultos */}
              <div
                className="relative"
                onMouseEnter={() => {
                  setIsPlansMenuOpen(true);
                  setIsServicesMenuOpen(false);
                  setIsStoreMenuOpen(false);
                }}
                onMouseLeave={() => setIsPlansMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={isPlansMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setActiveTab('loja');
                    setActiveStoreSection('planos');
                    setIsServicesMenuOpen(false);
                    setIsStoreMenuOpen(false);
                    setIsPlansMenuOpen((prev) => !prev);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 hover:text-stone-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    activeTab === 'loja' && activeStoreSection === 'planos'
                      ? 'text-stone-900 underline underline-offset-4 decoration-2 decoration-amber-700 font-semibold'
                      : ''
                  }`}
                >
                  <span>
                    Planos de Aulas
                    {activeTab === 'loja' &&
                    activeStoreSection === 'planos' &&
                    selectedPlanAgeSegment !== 'todos'
                      ? ` · ${
                          selectedPlanAgeSegment === 'criancas'
                            ? 'Infantis'
                            : selectedPlanAgeSegment === 'juvenis'
                            ? 'Juvenis'
                            : selectedPlanAgeSegment === 'adultos'
                            ? 'Adultos'
                            : selectedPlanAgeSegment === 'planos_personalizados'
                            ? 'Personalizados'
                            : 'Avulsos'
                        }`
                      : ''}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isPlansMenuOpen ? 'rotate-180 text-amber-700' : 'text-stone-400'
                    }`}
                  />
                </button>

                {isPlansMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Segmentos de Planos de Aulas"
                    className="absolute left-0 top-full pt-1 z-40 w-56"
                  >
                    <div className="bg-white border border-stone-200 rounded-lg shadow-md p-1 space-y-0.5">
                      {[
                        {
                          id: 'criancas' as const,
                          label: 'Planos Infantis',
                          badge: '3–10 anos',
                        },
                        {
                          id: 'juvenis' as const,
                          label: 'Planos Juvenis',
                          badge: '9–15 anos',
                        },
                        {
                          id: 'adultos' as const,
                          label: 'Planos Adultos',
                          badge: '+16 anos',
                        },
                        {
                          id: 'planos_personalizados' as const,
                          label: 'Planos Personalizados',
                          badge: '1-on-1',
                        },
                        {
                          id: 'todos' as const,
                          label: 'Todos os Planos',
                          badge: '14 aulas',
                        },
                      ].map((seg) => {
                        const isActiveSeg =
                          activeTab === 'loja' &&
                          activeStoreSection === 'planos' &&
                          selectedPlanAgeSegment === seg.id;
                        return (
                          <button
                            key={seg.id}
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setActiveTab('loja');
                              setActiveStoreSection('planos');
                              setSelectedPlanAgeSegment(seg.id);
                              setIsPlansMenuOpen(false);
                              setTimeout(() => {
                                const targetId =
                                  seg.id === 'todos'
                                    ? 'planos-aulas'
                                    : `plano-categoria-${seg.id}`;
                                document
                                  .getElementById(targetId)
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 60);
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between gap-2 ${
                              isActiveSeg
                                ? 'bg-stone-900 text-white'
                                : 'hover:bg-stone-100 text-stone-800'
                            }`}
                          >
                            <span className="text-xs font-semibold">
                              {seg.label}
                            </span>
                            <span
                              className={`text-[10px] font-mono ${
                                isActiveSeg ? 'text-amber-300' : 'text-stone-400'
                              }`}
                            >
                              {seg.badge}
                            </span>
                          </button>
                        );
                      })}
                      <div className="my-1 border-t border-stone-100" />
                      <button
                        role="menuitem"
                        type="button"
                        onClick={() => {
                          setActiveTab('agendamento');
                          setIsPlansMenuOpen(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between gap-2 ${
                          activeTab === 'agendamento'
                            ? 'bg-stone-900 text-white'
                            : 'hover:bg-stone-100 text-stone-800'
                        }`}
                      >
                        <span className="text-xs font-semibold">
                          Horários das Aulas
                        </span>
                        <span
                          className={`text-[10px] font-mono ${
                            activeTab === 'agendamento'
                              ? 'text-amber-300'
                              : 'text-stone-400'
                          }`}
                        >
                          Seg–Sáb
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Serviços with Submenu: Arrendamento/Hora, Parcerias Institucionais */}
              <div
                className="relative"
                onMouseEnter={() => {
                  setIsServicesMenuOpen(true);
                  setIsPlansMenuOpen(false);
                  setIsStoreMenuOpen(false);
                }}
                onMouseLeave={() => setIsServicesMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={isServicesMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setActiveTab('loja');
                    setActiveStoreSection('arrendamento');
                    setIsPlansMenuOpen(false);
                    setIsStoreMenuOpen(false);
                    setIsServicesMenuOpen((prev) => !prev);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 hover:text-stone-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    activeTab === 'loja' && activeStoreSection === 'arrendamento'
                      ? 'text-stone-900 underline underline-offset-4 decoration-2 decoration-amber-700 font-semibold'
                      : ''
                  }`}
                >
                  <span>
                    Serviços
                    {activeTab === 'loja' &&
                    activeStoreSection === 'arrendamento' &&
                    selectedServiceSubSection !== 'todos'
                      ? ` · ${
                          selectedServiceSubSection === 'arrendamento_hora'
                            ? 'Arrendamento/Hora'
                            : 'Parcerias Institucionais'
                        }`
                      : ''}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isServicesMenuOpen
                        ? 'rotate-180 text-amber-700'
                        : 'text-stone-400'
                    }`}
                  />
                </button>

                {isServicesMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Submenu de Serviços"
                    className="absolute left-0 top-full pt-1 z-40 w-60"
                  >
                    <div className="bg-white border border-stone-200 rounded-lg shadow-md p-1 space-y-0.5">
                      {[
                        {
                          id: 'arrendamento_hora' as const,
                          label: 'Arrendamento / Hora',
                          badge: 'Estúdio',
                          targetId: 'arrendamento-espaco',
                        },
                        {
                          id: 'parcerias_institucionais' as const,
                          label: 'Parcerias Institucionais',
                          badge: 'Protocolos',
                          targetId: 'servico-parcerias-institucionais',
                        },
                      ].map((srv) => {
                        const isActiveSrv =
                          activeTab === 'loja' &&
                          activeStoreSection === 'arrendamento' &&
                          selectedServiceSubSection === srv.id;
                        return (
                          <button
                            key={srv.id}
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setActiveTab('loja');
                              setActiveStoreSection('arrendamento');
                              setSelectedServiceSubSection(srv.id);
                              setIsServicesMenuOpen(false);
                              setTimeout(() => {
                                document
                                  .getElementById(srv.targetId)
                                  ?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'start',
                                  });
                              }, 60);
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between gap-2 ${
                              isActiveSrv
                                ? 'bg-stone-900 text-white'
                                : 'hover:bg-stone-100 text-stone-800'
                            }`}
                          >
                            <span className="text-xs font-semibold">
                              {srv.label}
                            </span>
                            <span
                              className={`text-[10px] font-mono ${
                                isActiveSrv ? 'text-amber-300' : 'text-stone-400'
                              }`}
                            >
                              {srv.badge}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Loja with Submenu de Especialidade dos Artigos */}
              <div
                className="relative"
                onMouseEnter={() => {
                  setIsStoreMenuOpen(true);
                  setIsPlansMenuOpen(false);
                  setIsServicesMenuOpen(false);
                }}
                onMouseLeave={() => setIsStoreMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={isStoreMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setActiveTab('loja');
                    setActiveStoreSection('uniformes');
                    setIsPlansMenuOpen(false);
                    setIsServicesMenuOpen(false);
                    setIsStoreMenuOpen((prev) => !prev);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 hover:text-stone-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    activeTab === 'loja' && activeStoreSection === 'uniformes'
                      ? 'text-stone-900 underline underline-offset-4 decoration-2 decoration-amber-700 font-semibold'
                      : ''
                  }`}
                >
                  <span>
                    Loja
                    {activeTab === 'loja' &&
                    activeStoreSection === 'uniformes' &&
                    selectedStoreSpecialty !== 'todos'
                      ? ` · ${
                          STORE_ARTICLE_SPECIALTIES.find(
                            (s) => s.id === selectedStoreSpecialty
                          )?.shortLabel || ''
                        }`
                      : ''}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isStoreMenuOpen
                        ? 'rotate-180 text-amber-700'
                        : 'text-stone-400'
                    }`}
                  />
                </button>

                {isStoreMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Submenu de Especialidades da Loja"
                    className="absolute left-0 top-full pt-1 z-40 w-64"
                  >
                    <div className="bg-white border border-stone-200 rounded-lg shadow-md p-1 space-y-0.5">
                      {STORE_ARTICLE_SPECIALTIES.map((spec) => {
                        const isActiveSpec =
                          activeTab === 'loja' &&
                          activeStoreSection === 'uniformes' &&
                          selectedStoreSpecialty === spec.id;
                        return (
                          <button
                            key={spec.id}
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setActiveTab('loja');
                              setActiveStoreSection('uniformes');
                              setSelectedStoreSpecialty(spec.id);
                              setIsStoreMenuOpen(false);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex flex-col gap-0.5 ${
                              isActiveSpec
                                ? 'bg-stone-900 text-white'
                                : 'hover:bg-stone-100 text-stone-800'
                            }`}
                          >
                            <span className="text-xs font-semibold">
                              {spec.label}
                            </span>
                            <span
                              className={`text-[10px] leading-tight ${
                                isActiveSpec ? 'text-amber-300' : 'text-stone-400'
                              }`}
                            >
                              {spec.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Professores & Parceiros with Submenu */}
              <div
                className="relative"
                onMouseEnter={() => {
                  setIsCommunityMenuOpen(true);
                  setIsPlansMenuOpen(false);
                  setIsServicesMenuOpen(false);
                  setIsStoreMenuOpen(false);
                }}
                onMouseLeave={() => setIsCommunityMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={isCommunityMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setActiveTab('loja');
                    setActiveStoreSection('comunidade');
                    setSelectedCommunitySubSection('todos');
                    setIsPlansMenuOpen(false);
                    setIsServicesMenuOpen(false);
                    setIsStoreMenuOpen(false);
                    setIsCommunityMenuOpen((prev) => !prev);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 hover:text-stone-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    activeTab === 'loja' && activeStoreSection === 'comunidade'
                      ? 'text-stone-900 underline underline-offset-4 decoration-2 decoration-amber-700 font-semibold'
                      : ''
                  }`}
                >
                  <span>Professores &amp; Parceiros</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isCommunityMenuOpen
                        ? 'rotate-180 text-amber-700'
                        : 'text-stone-400'
                    }`}
                  />
                </button>

                {isCommunityMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Submenu de Professores e Parceiros"
                    className="absolute left-0 top-full pt-1 z-40 w-64"
                  >
                    <div className="bg-white border border-stone-200 rounded-lg shadow-md p-1 space-y-0.5">
                      {[
                        {
                          id: 'todos' as const,
                          label: 'Visão Completa (Professores & Parceiros)',
                          badge: 'Geral',
                          targetId: 'comunidade-parceiros',
                        },
                        {
                          id: 'professores_ilu' as const,
                          label: 'Professores da Ilu Academy',
                          badge: 'Corpo Docente',
                          targetId: 'seccao-professores-ilu',
                        },
                        {
                          id: 'professores_parceiros' as const,
                          label: 'Professores Parceiros & Convidados',
                          badge: 'Intercâmbio',
                          targetId: 'seccao-professores-parceiros',
                        },
                        {
                          id: 'instituicoes_parceiras' as const,
                          label: 'Instituições Parceiras (Não-Clientes)',
                          badge: 'Escolas Irmãs',
                          targetId: 'seccao-instituicoes-parceiras',
                        },
                      ].map((item) => {
                        const isActiveItem =
                          activeTab === 'loja' &&
                          activeStoreSection === 'comunidade' &&
                          selectedCommunitySubSection === item.id;
                        return (
                          <button
                            key={item.id}
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setActiveTab('loja');
                              setActiveStoreSection('comunidade');
                              setSelectedCommunitySubSection(item.id);
                              setIsCommunityMenuOpen(false);
                              setTimeout(() => {
                                document
                                  .getElementById(item.targetId)
                                  ?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'start',
                                  });
                              }, 60);
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between gap-2 ${
                              isActiveItem
                                ? 'bg-stone-900 text-white'
                                : 'hover:bg-stone-100 text-stone-800'
                            }`}
                          >
                            <span className="text-xs font-semibold">
                              {item.label}
                            </span>
                            <span
                              className={`text-[10px] font-mono ${
                                isActiveItem
                                  ? 'text-amber-300'
                                  : 'text-stone-400'
                              }`}
                            >
                              {item.badge}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Testemunhos (Secção Independente) */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('loja');
                  setActiveStoreSection('testemunhos');
                  setIsPlansMenuOpen(false);
                  setIsServicesMenuOpen(false);
                  setIsStoreMenuOpen(false);
                  setIsCommunityMenuOpen(false);
                  setIsSupportMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`py-1 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'loja' && activeStoreSection === 'testemunhos'
                    ? 'text-stone-900 underline underline-offset-4 decoration-2 decoration-amber-700 font-semibold'
                    : ''
                }`}
              >
                Testemunhos
              </button>

              {/* Menu Unificado: FAQ & Suporte */}
              <div
                className="relative"
                onMouseEnter={() => {
                  setIsSupportMenuOpen(true);
                  setIsPlansMenuOpen(false);
                  setIsServicesMenuOpen(false);
                  setIsStoreMenuOpen(false);
                  setIsCommunityMenuOpen(false);
                }}
                onMouseLeave={() => setIsSupportMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={isSupportMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setActiveTab('loja');
                    setActiveStoreSection('faq');
                    setIsPlansMenuOpen(false);
                    setIsServicesMenuOpen(false);
                    setIsStoreMenuOpen(false);
                    setIsCommunityMenuOpen(false);
                    setIsSupportMenuOpen((prev) => !prev);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 hover:text-stone-900 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    activeTab === 'loja' && activeStoreSection === 'faq'
                      ? 'text-stone-900 underline underline-offset-4 decoration-2 decoration-amber-700 font-semibold'
                      : ''
                  }`}
                >
                  <span>FAQ &amp; Suporte</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isSupportMenuOpen
                        ? 'rotate-180 text-amber-700'
                        : 'text-stone-400'
                    }`}
                  />
                </button>

                {isSupportMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Submenu de FAQ e Suporte"
                    className="absolute left-0 top-full pt-1 z-40 w-60"
                  >
                    <div className="bg-white border border-stone-200 rounded-lg shadow-md p-1 space-y-0.5">
                      <button
                        role="menuitem"
                        type="button"
                        onClick={() => {
                          setActiveTab('loja');
                          setActiveStoreSection('faq');
                          setIsSupportMenuOpen(false);
                          setTimeout(() => {
                            document
                              .getElementById('seccao-faq')
                              ?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              });
                          }, 60);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between gap-2 ${
                          activeTab === 'loja' && activeStoreSection === 'faq'
                            ? 'bg-stone-900 text-white'
                            : 'hover:bg-stone-100 text-stone-800'
                        }`}
                      >
                        <span className="text-xs font-semibold">
                          Perguntas Frequentes (FAQ)
                        </span>
                        <span
                          className={`text-[10px] font-mono ${
                            activeTab === 'loja' && activeStoreSection === 'faq'
                              ? 'text-amber-300'
                              : 'text-stone-400'
                          }`}
                        >
                          Dúvidas
                        </span>
                      </button>

                      <button
                        role="menuitem"
                        type="button"
                        onClick={() => {
                          setActiveTab('loja');
                          setActiveStoreSection('faq');
                          setIsSupportMenuOpen(false);
                          setTimeout(() => {
                            document
                              .getElementById('canais-suporte-ilu')
                              ?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              });
                          }, 60);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between gap-2 hover:bg-stone-100 text-stone-800"
                      >
                        <span className="text-xs font-semibold">
                          Canais de Suporte &amp; Contactos
                        </span>
                        <span className="text-[10px] font-mono text-stone-400">
                          Secretaria
                        </span>
                      </button>

                      <div className="my-1 border-t border-stone-100" />

                      <button
                        role="menuitem"
                        type="button"
                        onClick={() => {
                          setIsSupportMenuOpen(false);
                          setIsWhatsAppOpen(true);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-md transition-colors flex items-center justify-between gap-2 hover:bg-amber-50 text-amber-900"
                      >
                        <span className="text-xs font-semibold">
                          Atendimento Direto / WhatsApp
                        </span>
                        <span className="text-[10px] font-mono text-amber-700 font-semibold">
                          Online
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {permissions.canAccessStudentArea && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('aluno');
                    setIsPlansMenuOpen(false);
                    setIsServicesMenuOpen(false);
                    setIsStoreMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-1 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'aluno'
                      ? 'text-stone-900 underline underline-offset-4 decoration-2 decoration-amber-700 font-semibold'
                      : 'text-amber-800 font-semibold'
                  }`}
                >
                  Área do Aluno
                </button>
              )}

              {permissions.isBackofficeVisibleInUi && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('admin');
                    setIsPlansMenuOpen(false);
                    setIsServicesMenuOpen(false);
                    setIsStoreMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'admin'
                      ? 'bg-stone-900 text-white'
                      : 'bg-emerald-100/80 text-emerald-900 hover:bg-emerald-200/80 border border-emerald-300/80'
                  }`}
                >
                  Backoffice
                </button>
              )}

              <a
                href={
                  safeGoogleMapsUrl ||
                  'https://maps.google.com/?q=Centralidade+do+Kilamba+Luanda+Angola'
                }
                target="_blank"
                rel="noopener noreferrer"
                title="Localização GPS Ilu Academy"
                aria-label="Localização GPS Ilu Academy"
                className="w-7 h-7 rounded-lg text-amber-700 hover:text-amber-900 hover:bg-amber-100/80 flex items-center justify-center transition-colors shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
              </a>
            </nav>

            {/* Zone 3: Official Social Links, Unified Log-in / Session & Primary Enrollment CTA */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={
                  safeGoogleMapsUrl ||
                  'https://maps.google.com/?q=Centralidade+do+Kilamba+Luanda+Angola'
                }
                target="_blank"
                rel="noopener noreferrer"
                title="Localização GPS Ilu Academy"
                aria-label="Localização GPS Ilu Academy"
                className="md:hidden w-7 h-7 rounded-lg text-amber-700 hover:text-amber-900 hover:bg-amber-100/80 flex items-center justify-center transition-colors shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
              </a>
              {hasAnyHeaderExternalLink && (
                <div
                  aria-label="Plataformas Externas Oficiais Ilu Academy"
                  className="hidden xl:flex items-center gap-0.5 pr-1.5 border-r border-stone-200"
                >
                  {safeInstagramUrl && (
                    <a
                      href={safeInstagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Instagram Oficial"
                      aria-label="Instagram Oficial"
                      className="w-7 h-7 rounded-lg text-stone-500 hover:text-pink-600 hover:bg-pink-50 flex items-center justify-center transition-colors shrink-0"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </svg>
                    </a>
                  )}
                  {safeFacebookUrl && (
                    <a
                      href={safeFacebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Facebook Oficial"
                      aria-label="Facebook Oficial"
                      className="w-7 h-7 rounded-lg text-stone-500 hover:text-[#1877F2] hover:bg-blue-50 flex items-center justify-center transition-colors shrink-0"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </a>
                  )}
                  {safeTiktokUrl && (
                    <a
                      href={safeTiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="TikTok Oficial"
                      aria-label="TikTok Oficial"
                      className="w-7 h-7 rounded-lg text-stone-500 hover:text-stone-950 hover:bg-stone-100 flex items-center justify-center transition-colors shrink-0"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                      </svg>
                    </a>
                  )}
                  {safeYoutubeUrl && (
                    <a
                      href={safeYoutubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="YouTube Oficial"
                      aria-label="YouTube Oficial"
                      className="w-7 h-7 rounded-lg text-stone-500 hover:text-[#FF0000] hover:bg-red-50 flex items-center justify-center transition-colors shrink-0"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    </a>
                  )}
                  {safeLinkedinUrl && (
                    <a
                      href={safeLinkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="LinkedIn Oficial"
                      aria-label="LinkedIn Oficial"
                      className="w-7 h-7 rounded-lg text-stone-500 hover:text-[#0A66C2] hover:bg-blue-50 flex items-center justify-center transition-colors shrink-0"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                  )}
                  {customHeaderExternalLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={link.name}
                      className="px-2 py-1 rounded-lg text-[11px] font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
                    >
                      {link.name}
                    </a>
                  ))}
                </div>
              )}

              {session ? (
                <div className="relative flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    aria-expanded={isUserMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      setIsUserMenuOpen((prev) => !prev);
                      setIsPlansMenuOpen(false);
                      setIsServicesMenuOpen(false);
                      setIsStoreMenuOpen(false);
                    }}
                    title="Menu da Conta"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200/80 text-stone-800 font-semibold transition-colors max-w-[140px]"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate">{session.displayName}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-stone-500 shrink-0 transition-transform ${
                        isUserMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isUserMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        aria-hidden="true"
                        onClick={() => setIsUserMenuOpen(false)}
                      />
                      <div
                        role="menu"
                        className="absolute right-0 top-full mt-2 w-72 bg-white border border-stone-200 rounded-xl shadow-xl z-50 overflow-hidden"
                      >
                        <div className="px-4 py-3 bg-stone-50 border-b border-stone-200 space-y-1">
                          <p className="text-xs font-bold text-stone-900 truncate">
                            {session.displayName}
                          </p>
                          <p className="text-[11px] text-stone-600 truncate">
                            {session.email}
                          </p>
                          <p className="text-[11px] font-medium text-amber-800">
                            {session.role === 'admin'
                              ? 'Administrador'
                              : session.role === 'colaborador'
                              ? 'Colaborador'
                              : session.accountType === 'institucional'
                              ? 'Parceria Institucional'
                              : permissions.canAccessStudentArea
                              ? 'Aluno Inscrito'
                              : 'Conta Particular'}
                            {' · '}
                            {session.authMethod === 'google'
                              ? 'Google'
                              : session.authMethod === 'facebook'
                              ? 'Facebook'
                              : session.authMethod === 'instagram'
                              ? 'Instagram'
                              : session.authMethod === 'tiktok'
                              ? 'TikTok'
                              : 'E-mail'}
                          </p>
                        </div>

                        <div className="p-1.5 space-y-0.5">
                          {permissions.canAccessStudentArea && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setActiveTab('aluno');
                                setIsUserMenuOpen(false);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors flex items-center justify-between"
                            >
                              <span>Área do Aluno</span>
                              <span className="text-[10px] text-amber-800 font-semibold">
                                Cartão QR &amp; Aulas
                              </span>
                            </button>
                          )}

                          {permissions.isBackofficeVisibleInUi && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setActiveTab('admin');
                                setIsUserMenuOpen(false);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-emerald-900 hover:bg-emerald-50 transition-colors flex items-center justify-between"
                            >
                              <span>Backoffice de Gestão</span>
                              <span className="text-[10px] text-emerald-700 font-semibold">
                                Conteúdos &amp; Equipa
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              setIsCheckoutOpen(true);
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors flex items-center justify-between"
                          >
                            <span>Cesto de Compras</span>
                            {totalCartCount > 0 && (
                              <span className="text-[10px] font-semibold text-amber-800">
                                {totalCartCount} item(s)
                              </span>
                            )}
                          </button>

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              openAuthModal('login');
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-stone-700 hover:bg-stone-100 transition-colors"
                          >
                            Trocar de conta / Entrar com outra rede
                          </button>

                          <div className="my-1 border-t border-stone-100" />

                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleSignOut}
                            className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors flex items-center gap-2"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Terminar Sessão</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-3 py-1.5 text-xs font-semibold text-stone-800 bg-white border border-stone-300 hover:border-amber-700 hover:text-amber-900 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-700" />
                  <span>Log-in</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsCheckoutOpen(true)}
                aria-label="Abrir cesto de compras"
                className="px-3 py-1.5 text-xs font-semibold text-white bg-stone-900 rounded-lg hover:bg-stone-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {totalCartCount > 0 ? `Cesto (${totalCartCount})` : 'Cesto'}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile-only compact horizontal switcher (keeps desktop strictly 1 row) */}
          <div className="flex md:hidden items-center gap-2 overflow-x-auto pt-2 mt-2 border-t border-stone-200/70 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('loja');
                setActiveStoreSection('planos');
                setSelectedPlanAgeSegment('todos');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'loja' && activeStoreSection === 'planos'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700'
              }`}
            >
              Planos de Aulas
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('loja');
                setActiveStoreSection('arrendamento');
                setSelectedServiceSubSection('todos');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'loja' && activeStoreSection === 'arrendamento'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700'
              }`}
            >
              Serviços
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('loja');
                setActiveStoreSection('uniformes');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'loja' && activeStoreSection === 'uniformes'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700'
              }`}
            >
              Loja
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('loja');
                setActiveStoreSection('comunidade');
                setSelectedCommunitySubSection('todos');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'loja' && activeStoreSection === 'comunidade'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700'
              }`}
            >
              Professores &amp; Parceiros
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('loja');
                setActiveStoreSection('testemunhos');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'loja' && activeStoreSection === 'testemunhos'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700'
              }`}
            >
              Testemunhos
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('loja');
                setActiveStoreSection('faq');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                activeTab === 'loja' && activeStoreSection === 'faq'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-700'
              }`}
            >
              FAQ &amp; Suporte
            </button>
            {permissions.canAccessStudentArea && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('aluno');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                  activeTab === 'aluno'
                    ? 'bg-amber-700 text-white'
                    : 'text-amber-800'
                }`}
              >
                Área do Aluno
              </button>
            )}
            {permissions.isBackofficeVisibleInUi && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2 py-0.5 rounded font-semibold whitespace-nowrap shrink-0 ${
                  activeTab === 'admin'
                    ? 'bg-stone-900 text-white'
                    : 'bg-emerald-100 text-emerald-900'
                }`}
              >
                Backoffice
              </button>
            )}
          </div>
        </header>

        {/* Status Toast Banner */}
        {statusBanner && (
          <div
            role="status"
            className="bg-stone-900 text-amber-300 text-xs font-medium px-6 py-2 text-center"
          >
            {statusBanner}
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
          {(activeTab === 'loja' ||
            (activeTab === 'admin' && !permissions.canAccessBackoffice)) && (
            <StorefrontView
              products={catalogProducts}
              schedule={schedule}
              heroSlides={effectiveHeroSlides}
              campaigns={campaigns}
              siteContent={siteContent}
              session={session}
              cartCount={totalCartCount}
              activeStoreSection={activeStoreSection}
              selectedPlanAgeSegment={selectedPlanAgeSegment}
              selectedServiceSubSection={selectedServiceSubSection}
              selectedStoreSpecialty={selectedStoreSpecialty}
              selectedCommunitySubSection={selectedCommunitySubSection}
              instructors={instructors}
              partnerInstructors={partnerInstructors}
              partnerInstitutions={partnerInstitutions}
              studentTestimonials={studentTestimonials}
              faqItems={faqItems}
              onAddStudentTestimonial={(newTestimonial) => {
                setStudentTestimonials((prev) => [newTestimonial, ...prev]);
                showFlashBanner(
                  `Novo testemunho de ${newTestimonial.authorName} publicado na secção Testemunhos.`
                );
              }}
              enrollmentRegime={enrollmentRegime}
              paymentPeriodId={selectedPaymentPeriodId}
              roomReservations={roomReservations}
              onReserveRoomSlots={handleReserveRoomSlots}
              onCancelRoomReservation={handleCancelRoomReservation}
              onChangeEnrollmentRegime={setEnrollmentRegime}
              onChangePaymentPeriodId={setSelectedPaymentPeriodId}
              onSelectPlanAgeSegment={setSelectedPlanAgeSegment}
              onSelectServiceSubSection={setSelectedServiceSubSection}
              onSelectStoreSpecialty={setSelectedStoreSpecialty}
              onSelectCommunitySubSection={setSelectedCommunitySubSection}
              onChangeStoreSection={(
                sec,
                ageSegment,
                serviceSub,
                storeSpec,
                communitySub
              ) => {
                setActiveStoreSection(sec);
                if (ageSegment) {
                  setSelectedPlanAgeSegment(ageSegment);
                }
                if (serviceSub) {
                  setSelectedServiceSubSection(serviceSub);
                }
                if (storeSpec) {
                  setSelectedStoreSpecialty(storeSpec);
                }
                if (communitySub) {
                  setSelectedCommunitySubSection(communitySub);
                }
                if (!ageSegment && !serviceSub && !storeSpec && !communitySub) {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onAddToCart={handleAddToCart}
              onOpenCheckout={() => setIsCheckoutOpen(true)}
              onOpenSupportModal={() => setIsWhatsAppOpen(true)}
              onOpenAuthModal={openAuthModal}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'agendamento' && (
            <ScheduleView
              schedule={schedule}
              bookings={bookings}
              studentName={session?.displayName || 'Visitante'}
              onBookClass={handleBookClass}
              onCancelBooking={handleCancelBooking}
            />
          )}

          {activeTab === 'aluno' && (
            permissions.canAccessStudentArea ? (
              <StudentAreaView
                activeStudent={activeStudent}
                progressHistory={STUDENT_PROGRESS_HISTORY}
                notifications={notifications}
                orders={orders}
                bookings={bookings}
                onUpdateParentContact={handleUpdateParentContact}
                onSendParentMonthlyReport={handleSendParentMonthlyReport}
                onMarkNotificationsRead={() =>
                  setNotifications((prev) =>
                    prev.map((n) => ({ ...n, read: true }))
                  )
                }
                onPayPendingTuition={handlePayPendingTuition}
                onOpenPasswordReset={() => setIsPasswordModalOpen(true)}
                onSimulateQrGateScan={handleSimulateQrGateScan}
                lastGateScanResult={lastGateScanResult}
              />
            ) : (
              <div className="max-w-md mx-auto bg-white border border-stone-200 rounded-xl p-8 text-center space-y-5 my-8">
                <div className="w-11 h-11 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-xl font-display font-bold text-stone-900">
                    Área do Aluno
                  </h1>
                  <p className="text-sm text-stone-600">
                    {session
                      ? 'A Área do Aluno fica disponível automaticamente assim que concluir a sua inscrição num plano de aulas.'
                      : 'Inicie sessão para aceder ao seu Cartão Digital QR, assiduidade e mensalidades.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {session ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('loja');
                        setActiveStoreSection('planos');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-5 py-2.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg"
                    >
                      Explorar Planos de Aulas
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openAuthModal('login')}
                        className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg"
                      >
                        Fazer Log-in
                      </button>
                      <button
                        type="button"
                        onClick={() => openAuthModal('logon')}
                        className="px-5 py-2.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg"
                      >
                        Criar Conta
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          )}

          {activeTab === 'admin' && permissions.canAccessBackoffice && (
            <AdminBackofficeView
              session={session}
              onOpenLogin={() =>
                openAuthModal(
                  'login',
                  'Inicie sessão com uma conta autorizada.'
                )
              }
              onQuickSwitchRole={handleQuickSwitchRole}
              onImpersonateCollaborator={handleImpersonateCollaborator}
              onReturnToFrontoffice={() => {
                setActiveTab('loja');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              siteContent={siteContent}
              onUpdateSiteContent={(patch) =>
                setSiteContent((prev) => ({ ...prev, ...patch }))
              }
              heroSlides={heroSlides}
              effectiveHeroSlidesCount={effectiveHeroSlides.length}
              onUpdateHeroSlide={(slideId, patch) =>
                setHeroSlides((prev) =>
                  updateHeroSlideContent(prev, slideId, patch)
                )
              }
              onAddHeroSlide={(newSlide) => {
                setHeroSlides((prev) => [...prev, newSlide]);
                showFlashBanner(
                  `Novo slide "${newSlide.headline}" adicionado ao carrossel da Home.`
                );
              }}
              onDeleteHeroSlide={(slideId) => {
                setHeroSlides((prev) =>
                  prev.length > 1 ? prev.filter((s) => s.id !== slideId) : prev
                );
              }}
              campaigns={campaigns}
              onUpdateCampaign={(campaignId, patch) =>
                setCampaigns((prev) =>
                  prev.map((c) => (c.id === campaignId ? { ...c, ...patch } : c))
                )
              }
              onAddCampaign={(newCampaign) => {
                setCampaigns((prev) => [...prev, newCampaign]);
                showFlashBanner(
                  newCampaign.publishToCarousel
                    ? `Campanha "${newCampaign.name}" criada e publicada automaticamente no Carrossel da Home.`
                    : `Campanha "${newCampaign.name}" criada no Backoffice.`
                );
              }}
              onDeleteCampaign={(campaignId) => {
                if (campaignId === 'nenhuma') return;
                setCampaigns((prev) => prev.filter((c) => c.id !== campaignId));
              }}
              products={catalogProducts}
              onUpdateProduct={(productId, patch) =>
                setCatalogProducts((prev) =>
                  updateSiteProductContent(prev, productId, patch)
                )
              }
              onAddProduct={(newProduct) => {
                setCatalogProducts((prev) => [newProduct, ...prev]);
                showFlashBanner(
                  `"${newProduct.name}" adicionado e publicado no catálogo do site.`
                );
              }}
              schedule={schedule}
              onUpdateScheduleCohort={(cohortId, patch) =>
                setSchedule((prev) =>
                  prev.map((c) => (c.id === cohortId ? { ...c, ...patch } : c))
                )
              }
              collaborators={collaborators}
              onAddCollaborator={(newCollab) => {
                const created: CollaboratorAccount = {
                  ...newCollab,
                  id: `collab_${Date.now()}`,
                  createdAtLabel: 'Agora mesmo',
                };
                setCollaborators((prev) => [...prev, created]);
                showFlashBanner(
                  `Colaborador ${created.name} (${created.email}) criado com permissões personalizadas.`
                );
              }}
              onUpdateCollaborator={(collabId, patch) => {
                setCollaborators((prev) =>
                  prev.map((c) => (c.id === collabId ? { ...c, ...patch } : c))
                );
                showFlashBanner(
                  'Permissões de acesso do colaborador atualizadas em tempo real.'
                );
              }}
              onDeleteCollaborator={(collabId) => {
                setCollaborators((prev) =>
                  prev.filter((c) => c.id !== collabId)
                );
                showFlashBanner('Conta de colaborador removida do Backoffice.');
              }}
              instructors={instructors}
              onAddInstructor={handleAddInstructor}
              onUpdateInstructor={(instId, patch) =>
                setInstructors((prev) =>
                  prev.map((i) => (i.id === instId ? { ...i, ...patch } : i))
                )
              }
              partnerInstructors={partnerInstructors}
              onAddPartnerInstructor={(newPartnerProf) =>
                setPartnerInstructors((prev) => [
                  ...prev,
                  { ...newPartnerProf, id: `inst_parc_${Date.now()}` },
                ])
              }
              onDeletePartnerInstructor={(instId) =>
                setPartnerInstructors((prev) =>
                  prev.length > 1 ? prev.filter((i) => i.id !== instId) : prev
                )
              }
              partnerInstitutions={partnerInstitutions}
              onAddPartnerInstitution={(newInst) =>
                setPartnerInstitutions((prev) => [...prev, newInst])
              }
              onUpdatePartnerInstitution={(instId, patch) =>
                setPartnerInstitutions((prev) =>
                  prev.map((inst) =>
                    inst.id === instId ? { ...inst, ...patch } : inst
                  )
                )
              }
              onDeletePartnerInstitution={(instId) =>
                setPartnerInstitutions((prev) =>
                  prev.length > 1 ? prev.filter((i) => i.id !== instId) : prev
                )
              }
              studentTestimonials={studentTestimonials}
              onAddStudentTestimonial={(newTestimonial) =>
                setStudentTestimonials((prev) => [newTestimonial, ...prev])
              }
              onToggleTestimonialApproval={(testimonialId) =>
                setStudentTestimonials((prev) =>
                  toggleTestimonialApproval(prev, testimonialId)
                )
              }
              onToggleTestimonialHomeFeature={(testimonialId) =>
                setStudentTestimonials((prev) =>
                  toggleTestimonialHomeFeature(prev, testimonialId)
                )
              }
              onDeleteStudentTestimonial={(testimonialId) =>
                setStudentTestimonials((prev) =>
                  prev.length > 1
                    ? prev.filter((t) => t.id !== testimonialId)
                    : prev
                )
              }
              faqItems={faqItems}
              onAddFaqItem={(newFaq) =>
                setFaqItems((prev) => [...prev, newFaq])
              }
              onToggleFaqItemPublished={(faqId) =>
                setFaqItems((prev) => toggleFaqItemPublished(prev, faqId))
              }
              onDeleteFaqItem={(faqId) =>
                setFaqItems((prev) =>
                  prev.length > 1 ? prev.filter((f) => f.id !== faqId) : prev
                )
              }
              students={students}
              onUpdateStudent={(studentId, patch) => {
                setStudents((prev) =>
                  updateStudentAcademicRecord(prev, studentId, patch)
                );
              }}
              graduationLevels={graduationLevels}
              onAddGraduationLevel={(params) => {
                setGraduationLevels((prev) => addGraduationLevel(prev, params));
              }}
              onRemoveGraduationLevel={(levelId) => {
                setGraduationLevels((prev) =>
                  removeGraduationLevel(prev, levelId)
                );
              }}
              onSendPaymentReminder={handleSendPaymentReminder}
              onSendBulkParentReports={handleSendBulkParentReports}
              orders={orders}
              onMarkOrderPaid={handleMarkOrderPaid}
              erpSyncLogs={erpSyncLogs}
              onTriggerCalungasoftSync={handleTriggerCalungasoftSync}
            />
          )}
        </main>

        {/* Subtle Floating Enrollment Summary Bar (only shown after user chooses a practice/item) */}
        {activeTab === 'loja' && totalCartCount > 0 && !isCheckoutOpen && (
          <div className="sticky bottom-4 z-20 px-6 pointer-events-none">
            <div className="max-w-2xl mx-auto bg-stone-900/95 backdrop-blur-xs text-white border border-stone-700 rounded-xl px-5 py-3 shadow-lg flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
              <div className="flex items-center gap-3 text-xs">
                <ShoppingBag className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong className="font-semibold">
                    {totalCartCount}{' '}
                    {totalCartCount === 1
                      ? 'item no cesto de compras'
                      : 'itens no cesto de compras'}
                  </strong>
                  <span className="text-stone-400 ml-2">
                    · Passo final: confirmação de dados
                  </span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsCheckoutOpen(true)}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Ver Cesto / Finalizar
              </button>
            </div>
          </div>
        )}

        {/* Clean Footer with Single-Row Official Social Media Channels & Real User Actions */}
        <footer className="bg-white border-t border-stone-200 px-6 py-7 mt-16">
          <div className="max-w-7xl mx-auto space-y-4 text-xs text-stone-500">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-display font-bold text-stone-900 text-sm">
                  {siteContent.brandTagline}
                </p>
                <p className="flex flex-wrap items-center gap-2">
                  <span>{siteContent.locationAddress}</span>
                  {safeGoogleMapsUrl && (
                    <a
                      href={safeGoogleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-800 hover:underline font-semibold whitespace-nowrap"
                    >
                      Ver no Google Maps
                    </a>
                  )}
                </p>
              </div>

              {/* Official External Platforms Managed Exclusively via Backoffice */}
              {(safeInstagramUrl ||
                safeFacebookUrl ||
                safeTiktokUrl ||
                safeYoutubeUrl ||
                safeLinkedinUrl ||
                safePaymentPortalUrl ||
                customFooterExternalLinks.length > 0) && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold text-stone-700 mr-1 whitespace-nowrap">
                    Siga a {siteContent.brandName}:
                  </span>
                  {safeInstagramUrl && (
                    <a
                      href={safeInstagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram Oficial"
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900 font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="w-4 h-4 rounded bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-700 text-white flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                        </svg>
                      </span>
                      <span>Instagram</span>
                    </a>
                  )}

                  {safeFacebookUrl && (
                    <a
                      href={safeFacebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook Oficial"
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900 font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="w-4 h-4 rounded bg-[#1877F2] text-white flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                      </span>
                      <span>Facebook</span>
                    </a>
                  )}

                  {safeTiktokUrl && (
                    <a
                      href={safeTiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="TikTok Oficial"
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900 font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="w-4 h-4 rounded bg-stone-950 text-white flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                        </svg>
                      </span>
                      <span>TikTok</span>
                    </a>
                  )}

                  {safeYoutubeUrl && (
                    <a
                      href={safeYoutubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube Oficial"
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900 font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="w-4 h-4 rounded bg-[#FF0000] text-white flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                        </svg>
                      </span>
                      <span>YouTube</span>
                    </a>
                  )}

                  {safeLinkedinUrl && (
                    <a
                      href={safeLinkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn Oficial"
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900 font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="w-4 h-4 rounded bg-[#0A66C2] text-white flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                      </span>
                      <span>LinkedIn</span>
                    </a>
                  )}

                  {safePaymentPortalUrl && (
                    <a
                      href={safePaymentPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Portal de Pagamentos</span>
                    </a>
                  )}

                  {customFooterExternalLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900 font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{link.name}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[11px] text-stone-400">
                © 2026 {siteContent.brandName} · Centralidade do Kilamba, Luanda
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsWhatsAppOpen(true)}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Assistência Técnica WhatsApp</span>
                </button>
                {permissions.isBackofficeVisibleInUi && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('admin');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-stone-600 hover:text-stone-900 font-medium whitespace-nowrap shrink-0"
                  >
                    Painel Backoffice
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="text-stone-600 hover:text-stone-900 font-medium whitespace-nowrap shrink-0"
                >
                  Recuperação de Senha por E-mail
                </button>
              </div>
            </div>
          </div>
        </footer>

        {/* Drawers & Modals */}
        <CheckoutDrawer
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          cartItems={cartItems}
          session={session}
          defaultCustomerName={activeStudent.studentName}
          enrollmentRegime={enrollmentRegime}
          onChangeEnrollmentRegime={setEnrollmentRegime}
          paymentPeriodId={selectedPaymentPeriodId}
          onChangePaymentPeriodId={setSelectedPaymentPeriodId}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onRequestAuthForCheckout={(mode) => {
            setIsCheckoutOpen(false);
            setResumeCheckoutAfterAuth(true);
            openAuthModal(
              mode,
              'Identificação obrigatória: faça Log-in ou crie a sua conta (Log-on) para concluir a compra e emitir a Referência Multicaixa.'
            );
          }}
          onCompleteOrder={handleCompleteOrder}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          initialMode={authModalMode}
          initialSocialProvider={authModalInitialProvider}
          reasonMessage={authModalReason}
          collaborators={collaborators}
          onClose={() => {
            setIsAuthModalOpen(false);
            setAuthModalInitialProvider(null);
            setResumeCheckoutAfterAuth(false);
          }}
          onSuccessAuth={handleSuccessAuth}
          onDirectSocialLogin={handleDirectSocialSignIn}
          onSocialAuth={handleSocialAuth}
          onOpenPasswordReset={() => setIsPasswordModalOpen(true)}
        />

        <WhatsAppSupportModal
          isOpen={isWhatsAppOpen}
          onClose={() => setIsWhatsAppOpen(false)}
          studentName={session?.displayName || 'Visitante'}
          brandName={siteContent.brandName}
          whatsappUrl={siteContent.whatsappUrl}
          whatsappContact={siteContent.whatsappContact}
          onTicketLogged={(topic) =>
            showFlashBanner(
              `Pedido de suporte sobre "${topic}" encaminhado para o WhatsApp da Academia.`
            )
          }
        />

        <PasswordRecoveryModal
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
          defaultEmail={session?.email || activeStudent.parentEmail}
          onRecoveryDispatched={(email) =>
            showFlashBanner(`E-mail de recuperação de senha enviado para ${email}.`)
          }
        />
      </div>
    </FirestoreErrorBoundary>
  );
}
