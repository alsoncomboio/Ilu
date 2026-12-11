import React, { useState, useEffect } from 'react';
import {
  Check,
  Calendar,
  ArrowRight,
  Clock,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Film,
  Image as ImageIcon,
  MapPin,
  HeartPulse,
  Sparkles,
  Shirt,
  Building2,
  ShieldCheck,
  Lock,
  Plane,
  AlertTriangle,
  CheckCircle2,
  LogIn,
  ExternalLink,
  Users,
  Award,
  MessageSquareQuote,
  Star,
  Handshake,
  HelpCircle,
  Search,
} from 'lucide-react';
import {
  PlanShortVideoPreview,
  PlanVideoLightboxModal,
} from './PlanShortVideoPreview';
import {
  formatKwanza,
  calculateTuitionPackageQuote,
  resolveTurmaAllocationForService,
  validatePackageModalitySelection,
  separatePlansAndArticles,
  categorizePlansByAgeGroup,
  filterPlansByWellnessPillar,
  evaluateSeasonalServiceAvailability,
  filterStoreArticlesBySpecialty,
  inferArticleSpecialty,
  getRentalSlotsForDate,
  getRoomServiceTypeLabel,
  calculateInstitutionalLogisticsCosts,
  validateInstitutionalPartnerProfile,
  normalizeSafeExternalUrl,
  evaluateCampaignScheduleStatus,
  resolveCarouselColorTheme,
  STORE_ARTICLE_SPECIALTIES,
  ANGOLA_PROVINCES,
  INSTITUTIONAL_WEEKLY_FREQUENCY_OPTIONS,
  INSTITUTIONAL_WEEKDAY_PRESETS,
  STUDIO_ROOM_NAME,
  ENROLLMENT_FEE_KWANZA,
  ANNUAL_INSURANCE_FEE_KWANZA,
  LATE_TUITION_PENALTY_KWANZA,
  LATE_TUITION_GRACE_DAYS,
  createStudentTestimonialRecord,
  resolveInstructorClassesAndPlans,
  getHomeFeaturedTestimonials,
  FAQ_CATEGORIES,
  INITIAL_FAQ_ITEMS,
  filterFaqItems,
  getProductGalleryImages,
  type ProductItem,
  type UserSessionAccount,
  type WellnessPillarId,
  type EnrollmentRegimeType,
  type SiteInstitutionalContent,
  type StoreArticleSpecialty,
  type RoomReservation,
  type RoomReservationServiceType,
  type InstitutionalVenuePreference,
  type InstitutionalActivityFrequency,
  type PromotionCampaignOption,
  type CommunitySectionFilter,
  type PartnerInstitutionRecord,
  type StudentTestimonialRecord,
  type FaqCategoryId,
  type FaqItemRecord,
} from '../utils/academyLogic';
import {
  HERO_IMAGE_URL,
  RDA_CAPOEIRA_LOGO_URL,
  ILU_HERO_CAROUSEL_SLIDES,
  INITIAL_SITE_CONTENT,
  TUITION_PACKAGES,
  GROUP_DISCOUNT_TIERS,
  PAYMENT_PERIOD_OPTIONS,
  PROMOTION_CAMPAIGNS,
  DEFAULT_ROOM_BOOKING_DATE_ISO,
  INITIAL_INSTRUCTORS,
  INITIAL_PARTNER_INSTRUCTORS,
  INITIAL_PARTNER_INSTITUTIONS,
  INITIAL_STUDENT_TESTIMONIALS,
  type ScheduledClassItem,
  type IluCarouselSlide,
  type InstructorRecord,
} from '../data/seedData';

export type StoreFocusSection =
  | 'ilu'
  | 'planos'
  | 'arrendamento'
  | 'uniformes'
  | 'comunidade'
  | 'testemunhos'
  | 'faq';
export type PlanAgeSegment =
  | 'todos'
  | 'criancas'
  | 'juvenis'
  | 'adultos'
  | 'planos_personalizados'
  | 'servicos'
  | 'sazonais';

export type ServiceSubSection =
  | 'todos'
  | 'arrendamento_hora'
  | 'parcerias_institucionais';

interface StorefrontViewProps {
  products: ProductItem[];
  schedule: ScheduledClassItem[];
  heroSlides?: IluCarouselSlide[];
  campaigns?: PromotionCampaignOption[];
  siteContent?: SiteInstitutionalContent;
  session: UserSessionAccount | null;
  cartCount: number;
  activeStoreSection?: StoreFocusSection;
  selectedPlanAgeSegment?: PlanAgeSegment;
  selectedServiceSubSection?: ServiceSubSection;
  selectedStoreSpecialty?: StoreArticleSpecialty | 'todos';
  selectedCommunitySubSection?: CommunitySectionFilter;
  instructors?: InstructorRecord[];
  partnerInstructors?: InstructorRecord[];
  partnerInstitutions?: PartnerInstitutionRecord[];
  studentTestimonials?: StudentTestimonialRecord[];
  faqItems?: FaqItemRecord[];
  onAddStudentTestimonial?: (testimonial: StudentTestimonialRecord) => void;
  enrollmentRegime?: EnrollmentRegimeType;
  roomReservations?: RoomReservation[];
  onReserveRoomSlots?: (params: {
    dateIso: string;
    slotIds: string[];
    serviceType: RoomReservationServiceType;
    title: string;
    linkedCartItemId?: string;
  }) => { ok: boolean; error?: string };
  onCancelRoomReservation?: (reservationId: string) => void;
  onChangeEnrollmentRegime?: (regime: EnrollmentRegimeType) => void;
  onSelectPlanAgeSegment?: (segment: PlanAgeSegment) => void;
  onSelectServiceSubSection?: (sub: ServiceSubSection) => void;
  onSelectStoreSpecialty?: (specialty: StoreArticleSpecialty | 'todos') => void;
  onSelectCommunitySubSection?: (sub: CommunitySectionFilter) => void;
  onChangeStoreSection?: (
    section: StoreFocusSection,
    ageSegment?: PlanAgeSegment,
    serviceSub?: ServiceSubSection,
    storeSpecialty?: StoreArticleSpecialty | 'todos',
    communitySub?: CommunitySectionFilter
  ) => void;
  onAddToCart: (
    product: ProductItem,
    options?: {
      selectedSize?: string;
      customNickname?: string;
      selectedCord?: string;
      quantity?: number;
    }
  ) => void;
  onOpenCheckout: () => void;
  onOpenSupportModal?: () => void;
  onOpenAuthModal: (
    mode: 'login' | 'logon' | 'parceria',
    reason?: string
  ) => void;
  onNavigateTab: (tab: 'loja' | 'agendamento' | 'aluno' | 'admin') => void;
}

const WELLNESS_PILLARS: {
  id: WellnessPillarId;
  title: string;
  subtitle: string;
  outcome: string;
}[] = [
  {
    id: 'mobilidade_longevidade',
    title: 'Mobilidade, Postura & Longevidade',
    subtitle: 'Flexibilidade & Condicionamento Físico',
    outcome: 'Alívio de dores posturais, saúde articular e resistência funcional.',
  },
  {
    id: 'mente_expressao',
    title: 'Fluidez, Expressão & Mente Sã',
    subtitle: 'Contemporânea, Kizomba & High Heels',
    outcome: 'Redução ativa do stress, autoconfiança e conexão emocional.',
  },
  {
    id: 'energia_vitalidade',
    title: 'Energia, Ritmo & Vitalidade',
    subtitle: 'Capoeira & Kuduro-Afrohouse',
    outcome: 'Vigor cardiorrespiratório, foco mental e espírito comunitário.',
  },
  {
    id: 'desenvolvimento_jovem',
    title: 'Crescimento Saudável (3–15 anos)',
    subtitle: 'Ballet Infantil, Capoeira Kids/Juvenil & Teens',
    outcome: 'Coordenação motora, autoestima e rotina ativa longe dos ecrãs.',
  },
];

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  products,
  schedule,
  heroSlides = ILU_HERO_CAROUSEL_SLIDES,
  campaigns = PROMOTION_CAMPAIGNS,
  siteContent = INITIAL_SITE_CONTENT,
  session,
  activeStoreSection = 'ilu',
  selectedPlanAgeSegment = 'todos',
  selectedServiceSubSection = 'todos',
  selectedStoreSpecialty = 'todos',
  selectedCommunitySubSection = 'todos',
  instructors = INITIAL_INSTRUCTORS,
  partnerInstructors = INITIAL_PARTNER_INSTRUCTORS,
  partnerInstitutions = INITIAL_PARTNER_INSTITUTIONS,
  studentTestimonials = INITIAL_STUDENT_TESTIMONIALS,
  faqItems = INITIAL_FAQ_ITEMS,
  onAddStudentTestimonial,
  enrollmentRegime = 'primeira_matricula',
  roomReservations = [],
  onReserveRoomSlots,
  onCancelRoomReservation,
  onChangeEnrollmentRegime,
  onSelectPlanAgeSegment,
  onSelectServiceSubSection,
  onSelectStoreSpecialty,
  onSelectCommunitySubSection,
  onChangeStoreSection,
  onAddToCart,
  onOpenSupportModal,
  onOpenAuthModal,
  onNavigateTab,
}) => {
  // 1. Separate Class Plans, True Avulso Experiences, Dedicated Space Rental, Seasonal Exams/Events & Store Articles
  const {
    classPlans,
    avulsoExperiences,
    spaceRentalServices,
    seasonalServices,
    storeArticles,
  } = separatePlansAndArticles(products);

  // Short-video Lightbox state for class plan cards
  const [expandedVideoPlan, setExpandedVideoPlan] = useState<ProductItem | null>(
    null
  );

  // Community & Testimonials Interactive State
  const [localTestimonials, setLocalTestimonials] = useState<
    StudentTestimonialRecord[]
  >(studentTestimonials);
  const [isTestimonialFormOpen, setIsTestimonialFormOpen] =
    useState<boolean>(false);
  const [testimonialAuthorName, setTestimonialAuthorName] = useState<string>(
    session?.displayName || ''
  );
  const [testimonialRoleLabel, setTestimonialRoleLabel] = useState<string>(
    'Aluno(a) Adulto · Ilu Academy'
  );
  const [testimonialModality, setTestimonialModality] = useState<string>(
    'Capoeira & Condicionamento'
  );
  const [testimonialQuote, setTestimonialQuote] = useState<string>('');
  const [testimonialRating, setTestimonialRating] = useState<number>(5);
  const [testimonialFeedback, setTestimonialFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [expandedInstructorId, setExpandedInstructorId] = useState<
    string | null
  >(null);

  // FAQ Interactive State
  const [selectedFaqCategory, setSelectedFaqCategory] =
    useState<FaqCategoryId>('todas');
  const [faqSearchQuery, setFaqSearchQuery] = useState<string>('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq_01');
  const filteredFaqItems = filterFaqItems(
    faqItems,
    selectedFaqCategory,
    faqSearchQuery,
    false
  );
  const homePreviewFaqs = filterFaqItems(faqItems, 'todas', '', false).slice(
    0,
    3
  );

  const approvedTestimonials = localTestimonials.filter(
    (t) => t.approved !== false
  );
  const homeFeaturedTestimonials = getHomeFeaturedTestimonials(
    localTestimonials,
    3
  );

  useEffect(() => {
    setLocalTestimonials(studentTestimonials);
  }, [studentTestimonials]);

  const handleCreateTestimonialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStudentTestimonialRecord({
      authorName: testimonialAuthorName || session?.displayName || '',
      authorRoleLabel: testimonialRoleLabel,
      modalityLabel: testimonialModality,
      quote: testimonialQuote,
      rating: testimonialRating,
    });
    if (!res.ok || !res.record) {
      setTestimonialFeedback({
        type: 'err',
        text: res.error || 'Verifique os dados do testemunho.',
      });
      return;
    }
    if (onAddStudentTestimonial) {
      onAddStudentTestimonial(res.record);
    } else {
      setLocalTestimonials((prev) => [res.record!, ...prev]);
    }
    setTestimonialQuote('');
    setIsTestimonialFormOpen(false);
    setTestimonialFeedback({
      type: 'ok',
      text: 'Obrigado! O seu testemunho foi publicado no mural da comunidade Ilu Academy.',
    });
  };

  // Hero Carousel State (Vídeos & Imagens)
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselAutoPlaying, setIsCarouselAutoPlaying] = useState<boolean>(true);
  const [isVideoPreviewPlaying, setIsVideoPreviewPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (!isCarouselAutoPlaying || heroSlides.length === 0) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [isCarouselAutoPlaying, heroSlides.length]);

  useEffect(() => {
    if (heroSlides.length > 0 && activeSlideIndex >= heroSlides.length) {
      setActiveSlideIndex(0);
    }
  }, [heroSlides.length, activeSlideIndex]);

  const safeSlideIndex =
    heroSlides.length > 0 ? activeSlideIndex % heroSlides.length : 0;
  const activeSlide =
    heroSlides[safeSlideIndex] || heroSlides[0] || ILU_HERO_CAROUSEL_SLIDES[0];
  const activeSlideTheme = resolveCarouselColorTheme(
    activeSlide.colorTheme,
    Boolean(activeSlide.campaignId)
  );
  const activeSlideExternalCtaUrl =
    activeSlide.primaryCtaTarget === 'external'
      ? normalizeSafeExternalUrl(activeSlide.externalUrl)
      : null;

  const handlePrevSlide = () => {
    setIsCarouselAutoPlaying(false);
    setActiveSlideIndex(
      (prev) => (prev - 1 + heroSlides.length) % Math.max(1, heroSlides.length)
    );
  };

  const handleNextSlide = () => {
    setIsCarouselAutoPlaying(false);
    setActiveSlideIndex((prev) => (prev + 1) % Math.max(1, heroSlides.length));
  };

  // Filter state for Wellness Pillar (Corpo & Mente)
  const [selectedWellnessPillar, setSelectedWellnessPillar] = useState<
    WellnessPillarId | 'todos'
  >('todos');

  // Filter state for Class Plans section (Age groups: Infantis, Juvenis, Adultos, Avulso, Sazonais)
  const [selectedPlanAgeTab, setSelectedPlanAgeTab] = useState<PlanAgeSegment>(
    selectedPlanAgeSegment
  );

  // Seasonal Calendar Period Selector (Default: 11 = Novembro — Época Sazonal de Batizado & Exames)
  const [selectedSeasonalMonth, setSelectedSeasonalMonth] = useState<number>(11);

  // Unified Room Manager State (Shared date & slot selections across Planos Personalizados, Arrendamento/Hora, Parceria Ilu)
  const [customPlanDateIso, setCustomPlanDateIso] = useState<string>(
    DEFAULT_ROOM_BOOKING_DATE_ISO
  );
  const [customPlanSelectedSlots, setCustomPlanSelectedSlots] = useState<string[]>([]);
  const [customPlanRoomError, setCustomPlanRoomError] = useState<string | null>(null);

  const [rentalDateIso, setRentalDateIso] = useState<string>(
    DEFAULT_ROOM_BOOKING_DATE_ISO
  );
  const [rentalSelectedSlots, setRentalSelectedSlots] = useState<string[]>([]);
  const [rentalRoomError, setRentalRoomError] = useState<string | null>(null);
  const [rentalPurpose, setRentalPurpose] = useState<string>(
    'Ensaio Coreográfico / Dança & Bem-Estar'
  );

  // Personalized Plan Configurator State (Submenu Serviços -> Planos Personalizados)
  const [customPlanFocus, setCustomPlanFocus] = useState<string>(
    'Capoeira & Mobilidade Individual (1-on-1)'
  );
  const [customPlanSessionsCount, setCustomPlanSessionsCount] = useState<number>(4);

  // Institutional Partnership Configurator State (Submenu Serviços -> Parcerias Institucionais)
  const [partnershipScope, setPartnershipScope] = useState<string>(
    'Programa Corporativo de Saúde & Bem-Estar (Empresas)'
  );
  const [partnershipParticipantsTier, setPartnershipParticipantsTier] = useState<
    'ate_15' | '16_a_30' | 'evento_institucional'
  >('ate_15');
  const [partnershipVenue, setPartnershipVenue] =
    useState<InstitutionalVenuePreference>('ilu');
  const [partnershipActivityFrequency, setPartnershipActivityFrequency] =
    useState<InstitutionalActivityFrequency>('regular');
  const [partnershipWeeklySessions, setPartnershipWeeklySessions] =
    useState<number>(2);
  const [partnershipPreferredDays, setPartnershipPreferredDays] =
    useState<string>(INSTITUTIONAL_WEEKDAY_PRESETS[1]);
  const [partnershipProvince, setPartnershipProvince] = useState<string>('Luanda');
  const [partnershipAddress, setPartnershipAddress] = useState<string>('');
  const [partnershipDaysCount, setPartnershipDaysCount] = useState<number>(2);
  const [partnershipOrgName, setPartnershipOrgName] = useState<string>('');
  const [partnershipOrgNif, setPartnershipOrgNif] = useState<string>('');
  const [partnershipResponsibleName, setPartnershipResponsibleName] =
    useState<string>('');
  const [partnershipResponsiblePhone, setPartnershipResponsiblePhone] =
    useState<string>('+244 923 000 000');
  const [partnershipResponsibleEmail, setPartnershipResponsibleEmail] =
    useState<string>('');
  const [partnershipDateIso, setPartnershipDateIso] = useState<string>(
    DEFAULT_ROOM_BOOKING_DATE_ISO
  );
  const [partnershipSelectedSlots, setPartnershipSelectedSlots] = useState<string[]>([]);
  const [partnershipError, setPartnershipError] = useState<string | null>(null);

  // Sync Institutional Partner session details automatically when corporate account logs in
  useEffect(() => {
    const corp = session?.institutionalProfile;
    if (!corp) return;
    setPartnershipVenue(corp.venuePreference);
    if (corp.activityFrequency) {
      setPartnershipActivityFrequency(corp.activityFrequency);
    }
    if (corp.weeklySessionsCount) {
      setPartnershipWeeklySessions(corp.weeklySessionsCount);
    }
    if (corp.preferredDaysLabel && corp.activityFrequency === 'regular') {
      setPartnershipPreferredDays(corp.preferredDaysLabel);
    }
    setPartnershipProvince(corp.province);
    setPartnershipAddress(corp.locationAddress);
    setPartnershipOrgName(corp.organizationName);
    setPartnershipOrgNif(corp.nif);
    setPartnershipResponsibleName(corp.responsibleName);
    setPartnershipResponsiblePhone(corp.phone);
    setPartnershipResponsibleEmail(corp.email);
  }, [session?.institutionalProfile]);

  // Filter state for Store Articles section (Synced with Loja submenu specialties)
  const [selectedArticleSpecialty, setSelectedArticleSpecialty] = useState<
    StoreArticleSpecialty | 'todos'
  >(selectedStoreSpecialty);

  useEffect(() => {
    setSelectedArticleSpecialty(selectedStoreSpecialty);
  }, [selectedStoreSpecialty]);

  // Submenu state: null until user clicks a Package button
  const [openPackageSubmenuId, setOpenPackageSubmenuId] = useState<
    'simples' | 'duplo' | 'livre' | null
  >(null);

  // Optional age filter inside the Package Submenu
  const [submenuAgeFilter, setSubmenuAgeFilter] = useState<
    'todos' | 'criancas' | 'juvenis' | 'adultos'
  >('todos');

  const [highlightedPlanId, setHighlightedPlanId] = useState<string | null>(
    null
  );

  const scrollToElementId = (elementId: string) => {
    setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  // Sync top-level menu segment selection (Infantis, Juvenis, Adultos) with section & package submenu
  useEffect(() => {
    setSelectedPlanAgeTab(selectedPlanAgeSegment);
    if (selectedPlanAgeSegment !== 'todos') {
      setSelectedWellnessPillar('todos');
    }
    if (
      selectedPlanAgeSegment === 'criancas' ||
      selectedPlanAgeSegment === 'juvenis' ||
      selectedPlanAgeSegment === 'adultos' ||
      selectedPlanAgeSegment === 'todos'
    ) {
      setSubmenuAgeFilter(selectedPlanAgeSegment);
      const matching =
        selectedPlanAgeSegment === 'todos'
          ? classPlans
          : classPlans.filter((p) => p.ageGroup === selectedPlanAgeSegment);
      if (matching.length > 0) {
        setPrimaryServiceId(matching[0].id);
        if (matching.length > 1) {
          setSecondaryServiceId(matching[1].id);
        }
      }
    }
    if (activeStoreSection === 'planos') {
      if (
        selectedPlanAgeSegment === 'criancas' ||
        selectedPlanAgeSegment === 'juvenis' ||
        selectedPlanAgeSegment === 'adultos' ||
        selectedPlanAgeSegment === 'servicos' ||
        selectedPlanAgeSegment === 'sazonais'
      ) {
        scrollToElementId(`plano-categoria-${selectedPlanAgeSegment}`);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [selectedPlanAgeSegment, activeStoreSection, classPlans]);

  const handleSelectPlanAgeSegment = (
    seg: PlanAgeSegment,
    options?: { targetPlanId?: string; shouldScroll?: boolean }
  ) => {
    setSelectedPlanAgeTab(seg);
    onSelectPlanAgeSegment?.(seg);
    if (seg !== 'todos') {
      setSelectedWellnessPillar('todos');
    }
    if (
      seg === 'criancas' ||
      seg === 'juvenis' ||
      seg === 'adultos' ||
      seg === 'todos'
    ) {
      handleSubmenuAgeChange(seg);
    }
    if (options?.targetPlanId) {
      setPrimaryServiceId(options.targetPlanId);
      setHighlightedPlanId(options.targetPlanId);
      setTimeout(() => setHighlightedPlanId(null), 3500);
      scrollToElementId(`plano-card-${options.targetPlanId}`);
      return;
    }
    if (options?.shouldScroll !== false) {
      const targetId =
        seg === 'criancas' ||
        seg === 'juvenis' ||
        seg === 'adultos' ||
        seg === 'servicos' ||
        seg === 'sazonais'
          ? `plano-categoria-${seg}`
          : 'planos-aulas';
      scrollToElementId(targetId);
    }
  };

  const [selectedGroupId, setSelectedGroupId] = useState<
    'individual' | 'par' | 'tribo' | 'corporativo'
  >('individual');
  const [selectedPeriodId, setSelectedPeriodId] = useState<
    'mensal' | 'trimestral' | 'semestral' | 'anual'
  >('mensal');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('nenhuma');

  // Modality selection inside Package Submenu
  const [primaryServiceId, setPrimaryServiceId] = useState<string>('srv_13_capoeira_adulto');
  const [secondaryServiceId, setSecondaryServiceId] = useState<string>('srv_01_flexibilidade');
  const [packageValidationError, setPackageValidationError] = useState<string | null>(null);
  const [packageAddedFeedback, setPackageAddedFeedback] = useState(false);

  // Per-service preferred cohort when multiple cohorts have open spots
  const [selectedCohortByService, setSelectedCohortByService] = useState<Record<string, string>>(
    {}
  );

  // Per-article inline size selection for uniforms & footwear
  const [selectedSizeByArticle, setSelectedSizeByArticle] = useState<Record<string, string>>({});
  const [activeImageIndexByArticle, setActiveImageIndexByArticle] = useState<
    Record<string, number>
  >({});

  // Uniform Customizer State
  const [customizingProduct, setCustomizingProduct] = useState<ProductItem | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedCord, setSelectedCord] = useState<string>('Corda Crua (Iniciante)');
  const [customNickname, setCustomNickname] = useState<string>('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Apply Wellness Pillar filter before age categorization
  const pillarFilteredPlans = filterPlansByWellnessPillar(
    classPlans,
    selectedWellnessPillar
  );
  const plansByAge = categorizePlansByAgeGroup(pillarFilteredPlans);
  const fullPlansByAge = categorizePlansByAgeGroup(classPlans);

  const storeUniforms = storeArticles.filter((p) => p.category === 'uniformes');
  const storeEquipment = storeArticles.filter((p) => p.category === 'equipamentos');

  const spaceRentalProduct = spaceRentalServices[0];
  const seasonalExamProduct = seasonalServices[0];

  const activePkg =
    TUITION_PACKAGES.find((p) => p.id === (openPackageSubmenuId || 'simples')) ||
    TUITION_PACKAGES[0];
  const activeGroup =
    GROUP_DISCOUNT_TIERS.find((g) => g.id === selectedGroupId) ||
    GROUP_DISCOUNT_TIERS[0];
  const activePeriod =
    PAYMENT_PERIOD_OPTIONS.find((p) => p.id === selectedPeriodId) ||
    PAYMENT_PERIOD_OPTIONS[0];
  const availableCampaigns = campaigns.filter(
    (c) => c.id === 'nenhuma' || evaluateCampaignScheduleStatus(c).isLiveNow
  );
  const activeCampaign =
    availableCampaigns.find((c) => c.id === selectedCampaignId) ||
    availableCampaigns[0] ||
    PROMOTION_CAMPAIGNS[0];

  const quote = calculateTuitionPackageQuote({
    baseMonthlyKwanza: activePkg.basePriceKwanza,
    monthsCount: activePeriod.monthsCount,
    groupDiscountPercent: activeGroup.discountPercent,
    periodDiscountPercent: activePeriod.discountPercent,
    campaignDiscountPercent: activeCampaign.discountPercent,
    suspensionPolicy: activePeriod.suspensionPolicy,
  });

  const submenuFilteredPlans =
    submenuAgeFilter === 'todos'
      ? classPlans
      : classPlans.filter((p) => p.ageGroup === submenuAgeFilter);

  const primaryService =
    classPlans.find((s) => s.id === primaryServiceId) || classPlans[0];
  const secondaryService =
    classPlans.find((s) => s.id === secondaryServiceId) || classPlans[1];

  const primaryResolution = resolveTurmaAllocationForService(
    primaryService.id,
    schedule,
    primaryService.linkedModalityKey
  );
  const secondaryResolution = resolveTurmaAllocationForService(
    secondaryService.id,
    schedule,
    secondaryService.linkedModalityKey
  );

  const currentPkgId = openPackageSubmenuId || 'simples';
  const selectedModalityIdsForPkg =
    currentPkgId === 'simples'
      ? [primaryService.id]
      : currentPkgId === 'duplo'
      ? primaryService.id === secondaryServiceId
        ? [primaryService.id]
        : [primaryService.id, secondaryService.id]
      : classPlans.map((m) => m.id);

  const pkgSelectionValidation = validatePackageModalitySelection(
    currentPkgId,
    selectedModalityIdsForPkg
  );

  const handleTogglePackageSubmenu = (pkgId: 'simples' | 'duplo' | 'livre') => {
    setPackageValidationError(null);
    if (openPackageSubmenuId === pkgId) {
      setOpenPackageSubmenuId(null);
      return;
    }
    setOpenPackageSubmenuId(pkgId);
    if (pkgId === 'duplo' && primaryServiceId === secondaryServiceId) {
      const fallbackSecond =
        classPlans.find((m) => m.id !== primaryServiceId)?.id || 'srv_01_flexibilidade';
      setSecondaryServiceId(fallbackSecond);
    }
  };

  const handleSubmenuAgeChange = (age: 'todos' | 'criancas' | 'juvenis' | 'adultos') => {
    setSubmenuAgeFilter(age);
    setPackageValidationError(null);
    const matching =
      age === 'todos' ? classPlans : classPlans.filter((p) => p.ageGroup === age);
    if (matching.length > 0) {
      setPrimaryServiceId(matching[0].id);
      if (matching.length > 1) {
        setSecondaryServiceId(matching[1].id);
      }
    }
  };

  const handleAddConfiguredPackage = () => {
    if (!pkgSelectionValidation.valid) {
      setPackageValidationError(pkgSelectionValidation.message);
      return;
    }
    setPackageValidationError(null);

    let modalitiesLabel = '';
    if (currentPkgId === 'simples') {
      modalitiesLabel = `${primaryService.name} (${primaryResolution.scheduleSummaryLabel})`;
    } else if (currentPkgId === 'duplo') {
      modalitiesLabel = `${primaryService.name} (${primaryResolution.scheduleSummaryLabel}) + ${secondaryService.name} (${secondaryResolution.scheduleSummaryLabel})`;
    } else {
      modalitiesLabel = `Livre Trânsito · Ref: ${primaryService.name} (${primaryResolution.scheduleSummaryLabel})`;
    }

    const customPackageProduct: ProductItem = {
      id: `pkg_${activePkg.id}_${selectedModalityIdsForPkg.join('_')}_${activeGroup.id}_${activePeriod.id}_${activeCampaign.id}`,
      sku: `PAC-${activePkg.id.toUpperCase()}`,
      name: `Pacote ${activePkg.name} — ${modalitiesLabel}`,
      category: 'mensalidades',
      categoryLabel: `${activeGroup.name} · ${activePeriod.name}`,
      priceKwanza: quote.finalTotalKwanza,
      unitLabel: activePeriod.name,
      billingCycle: `${formatKwanza(quote.effectiveMonthlyKwanza)}/mês`,
      description: modalitiesLabel,
      imageUrl: HERO_IMAGE_URL,
      stockStatus: 'Disponível',
    };

    onAddToCart(customPackageProduct);
    setPackageAddedFeedback(true);
    setTimeout(() => {
      setPackageAddedFeedback(false);
      setOpenPackageSubmenuId(null);
    }, 1200);
  };

  const getChosenSizeForArticle = (product: ProductItem): string | undefined => {
    if (!product.sizes || product.sizes.length === 0) return undefined;
    return (
      selectedSizeByArticle[product.id] ||
      product.sizes[Math.min(2, product.sizes.length - 1)] ||
      product.sizes[0]
    );
  };

  const handleOpenCustomizer = (product: ProductItem) => {
    setCustomizingProduct(product);
    setSelectedSize(getChosenSizeForArticle(product) || 'M');
    setSelectedCord(product.cordColors?.[0] || 'Corda Crua (Iniciante)');
    setCustomNickname('');
  };

  const handleQuickAdd = (product: ProductItem) => {
    if (product.category === 'mensalidades') {
      const resolution = resolveTurmaAllocationForService(
        product.id,
        schedule,
        product.linkedModalityKey
      );
      const preferredCohortId = selectedCohortByService[product.id];
      const chosenCohort =
        resolution.allCohorts.find(
          (c) => c.id === preferredCohortId && c.enrolledCount < c.capacity
        ) || resolution.recommendedCohort;

      const cohortLabel = chosenCohort
        ? `${chosenCohort.turmaLabel} (${chosenCohort.dayOfWeek} · ${chosenCohort.timeRange})`
        : resolution.scheduleSummaryLabel;

      onAddToCart(
        {
          ...product,
          name: `${product.name} — ${cohortLabel}`,
        },
        {
          selectedCord: chosenCohort ? chosenCohort.turmaLabel : undefined,
        }
      );
      setRecentlyAddedId(product.id);
      setTimeout(() => setRecentlyAddedId(null), 1400);
      return;
    }

    const chosenSize = getChosenSizeForArticle(product);
    onAddToCart(product, {
      selectedSize: chosenSize,
      selectedCord: product.cordColors?.[0],
    });
    setRecentlyAddedId(product.id);
    setTimeout(() => setRecentlyAddedId(null), 1400);
  };

  const handleConfirmCustomUniform = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customizingProduct) return;
    onAddToCart(customizingProduct, {
      selectedSize,
      selectedCord,
      customNickname: customNickname.trim() || undefined,
    });
    const addedId = customizingProduct.id;
    setCustomizingProduct(null);
    setRecentlyAddedId(addedId);
    setTimeout(() => setRecentlyAddedId(null), 1400);
  };

  const isHomeWellnessView = activeStoreSection === 'ilu';

  const renderPlanCard = (plan: ProductItem) => {
    const isAdded = recentlyAddedId === plan.id;
    const isHighlighted = highlightedPlanId === plan.id;
    const turmaResolution =
      plan.category === 'mensalidades'
        ? resolveTurmaAllocationForService(plan.id, schedule, plan.linkedModalityKey)
        : null;
    const categoryDisplayLabel =
      plan.ageGroup === 'criancas'
        ? 'Infantil'
        : plan.ageGroup === 'juvenis'
        ? 'Juvenil'
        : plan.ageGroup === 'adultos'
        ? 'Adulto'
        : 'Geral';

    const totalSpotsRemaining = turmaResolution
      ? turmaResolution.totalSpotsRemaining
      : plan.id === 'srv_16_aula_privada'
      ? 1
      : 10;
    const totalCapacity =
      turmaResolution && turmaResolution.allCohorts.length > 0
        ? turmaResolution.allCohorts.reduce((sum, c) => sum + c.capacity, 0)
        : 10;
    const occupiedSpots = Math.max(0, totalCapacity - totalSpotsRemaining);
    const occupancyPercent = Math.min(
      100,
      Math.max(10, Math.round((occupiedSpots / Math.max(1, totalCapacity)) * 100))
    );
    const isLowSpots = totalSpotsRemaining <= 2;

    return (
      <article
        key={plan.id}
        id={`plano-card-${plan.id}`}
        className={`group bg-white border rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-lg scroll-mt-24 ${
          isHighlighted
            ? 'border-amber-600 ring-2 ring-amber-500/30 shadow-md'
            : 'border-stone-200/90 hover:border-amber-600/50 shadow-2xs'
        }`}
      >
        <div>
          {/* 1. Topo em Vídeo Curto (ou Fotografia Editorial) com Barra Suave de % de Ocupação */}
          <div className="relative h-44 bg-stone-900 overflow-hidden">
            <PlanShortVideoPreview
              plan={plan}
              posterFailed={Boolean(failedImages[plan.id])}
              onPosterError={() =>
                setFailedImages((prev) => ({ ...prev, [plan.id]: true }))
              }
              onExpandVideo={(selectedPlan) => setExpandedVideoPlan(selectedPlan)}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-stone-950/20" />

            {/* Título + Barra de Progressão Soft com % de Ocupação */}
            <div className="absolute bottom-3 inset-x-3.5 space-y-2">
              <div className="flex items-end justify-between gap-2">
                <h4 className="text-lg font-display font-bold text-white leading-snug drop-shadow-xs">
                  {plan.name}
                </h4>
                <span className="text-[11px] font-mono font-medium text-stone-200/90 shrink-0">
                  {occupancyPercent}% ocupação
                </span>
              </div>
              <div
                aria-hidden="true"
                className="w-full h-1 bg-white/15 backdrop-blur-2xs rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-white/45 rounded-full transition-all duration-700"
                  style={{ width: `${occupancyPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* 2. Descrição Concisa & Seletor Direto de Turma/Horário */}
          <div className="p-4.5 space-y-3">
            <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
              {plan.description}
            </p>

            {turmaResolution && turmaResolution.allCohorts.length > 0 ? (
              <div className="space-y-1.5">
                {turmaResolution.allCohorts.map((cohort) => {
                  const isFull = cohort.enrolledCount >= cohort.capacity;
                  const spotsLeft = Math.max(0, cohort.capacity - cohort.enrolledCount);
                  const formattedSchedule = cohort.dayOfWeek.includes('(')
                    ? cohort.dayOfWeek
                    : `${cohort.dayOfWeek} · ${cohort.timeRange}`;
                  const isSelectedCohort =
                    (selectedCohortByService[plan.id] ||
                      turmaResolution.recommendedCohort?.id) === cohort.id;
                  return (
                    <button
                      key={cohort.id}
                      type="button"
                      disabled={isFull}
                      onClick={() =>
                        setSelectedCohortByService((prev) => ({
                          ...prev,
                          [plan.id]: cohort.id,
                        }))
                      }
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition-all ${
                        isFull
                          ? 'bg-stone-50 border-stone-200 text-stone-400 cursor-not-allowed'
                          : isSelectedCohort
                          ? 'bg-amber-50/75 border-amber-500/80 text-stone-900 font-semibold shadow-2xs'
                          : 'bg-stone-50/50 border-stone-200/80 text-stone-700 hover:bg-white hover:border-stone-300'
                      }`}
                    >
                      <span className="truncate inline-flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isFull
                              ? 'bg-stone-300'
                              : isSelectedCohort
                              ? 'bg-amber-500 ring-2 ring-amber-400/30'
                              : 'bg-emerald-400'
                          }`}
                        />
                        <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span className="truncate">{formattedSchedule}</span>
                      </span>
                      <span
                        className={`font-mono text-[11px] px-2 py-0.5 rounded-md shrink-0 ${
                          isFull
                            ? 'bg-stone-100 text-stone-500 font-medium'
                            : spotsLeft <= 2
                            ? 'bg-amber-100/80 text-amber-900 font-medium'
                            : 'bg-emerald-50/90 text-emerald-800 font-medium'
                        }`}
                      >
                        {isFull
                          ? 'Lotada'
                          : `${spotsLeft} ${spotsLeft === 1 ? 'vaga' : 'vagas'}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <div className="px-3 py-2 rounded-xl border border-stone-200/80 bg-stone-50/60 text-xs flex items-center justify-between gap-2 text-stone-700">
                  <span className="truncate inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>
                      {plan.id === 'srv_16_aula_privada'
                        ? 'Segundas a Quartas · 10:20 – 15:00'
                        : 'Segundas a Sábados · 07:00 – 21:10'}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. Rodapé Limpo: Preço Mensal + Botão de Inscrição */}
        <div className="px-4.5 py-3.5 bg-stone-50/70 border-t border-stone-100 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-mono font-bold text-stone-900 tabular-nums">
              {formatKwanza(plan.priceKwanza)}
            </span>
            {plan.unitLabel && (
              <span className="text-xs text-stone-500 font-medium">
                /{plan.unitLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleQuickAdd(plan)}
            className={`px-4 py-2.5 text-xs font-semibold rounded-xl transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-2xs ${
              isAdded
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-900 hover:bg-amber-600 text-white'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Adicionado</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Escolher Prática</span>
              </>
            )}
          </button>
        </div>
      </article>
    );
  };

  const filteredArticles = filterStoreArticlesBySpecialty(
    storeArticles,
    selectedArticleSpecialty
  );

  const specialtyCounts: Record<StoreArticleSpecialty | 'todos', number> = {
    todos: storeArticles.length,
    capoeira: filterStoreArticlesBySpecialty(storeArticles, 'capoeira').length,
    ballet: filterStoreArticlesBySpecialty(storeArticles, 'ballet').length,
    danca_fitness: filterStoreArticlesBySpecialty(storeArticles, 'danca_fitness').length,
    instrumentos: filterStoreArticlesBySpecialty(storeArticles, 'instrumentos').length,
  };

  const ageSectionsToRender = [
    {
      id: 'criancas' as const,
      title: 'Planos Infantis (3 aos 10 anos) — Desenvolvimento & Equilíbrio',
      subtitle: 'Psicomotricidade, postura saudável, coordenação e socialização',
      items: plansByAge.criancas,
    },
    {
      id: 'juvenis' as const,
      title: 'Planos Juvenis (9 aos 15 anos) — Energia, Confiança & Foco',
      subtitle: 'Vitalidade física, autodomínio, expressão e rotina ativa longe dos ecrãs',
      items: plansByAge.juvenis,
    },
    {
      id: 'adultos' as const,
      title: 'Planos Adultos (+16 anos) — Longevidade, Corpo & Mente',
      subtitle: 'Alívio do stress, mobilidade articular, condicionamento e bem-estar integral',
      items: plansByAge.adultos,
    },
  ].filter(
    (sec) =>
      (selectedPlanAgeTab === 'todos' || selectedPlanAgeTab === sec.id) &&
      sec.items.length > 0
  );

  const showHeroCarousel = activeStoreSection === 'ilu';
  const showPlansSection =
    activeStoreSection === 'ilu' || activeStoreSection === 'planos';
  const showSpaceRentalSection = activeStoreSection === 'arrendamento';
  // Store articles (Uniformes & Instrumentos) are NEVER dumped on the Home Page ('ilu')
  const showUniformsSection = activeStoreSection === 'uniformes';

  const seasonalEvaluation = seasonalExamProduct
    ? evaluateSeasonalServiceAvailability(seasonalExamProduct, selectedSeasonalMonth)
    : null;

  const partnershipLogisticsQuote = calculateInstitutionalLogisticsCosts({
    venuePreference: partnershipVenue,
    province: partnershipProvince,
    daysCount: partnershipDaysCount,
    activityFrequency: partnershipActivityFrequency,
    weeklySessionsCount: partnershipWeeklySessions,
  });

  const QUICK_ROOM_DATES = [
    { iso: '2026-12-04', label: 'Sex 04 Dez' },
    { iso: '2026-12-05', label: 'Sáb 05 Dez' },
    { iso: '2026-12-07', label: 'Seg 07 Dez' },
    { iso: '2026-12-09', label: 'Qua 09 Dez' },
  ];

  const renderRoomManagerSlotPicker = (config: {
    idPrefix: string;
    dateIso: string;
    onChangeDate: (date: string) => void;
    selectedSlots: string[];
    onToggleSlot: (slotId: string) => void;
    maxSlots: number;
    errorText: string | null;
    helperTitle: string;
  }) => {
    const slotsForDay = getRentalSlotsForDate(config.dateIso);
    const reservationsOnDate = roomReservations.filter(
      (r) => r.dateIso === config.dateIso
    );

    return (
      <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
          <div>
            <p className="text-xs font-bold text-stone-900 inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-700" />
              <span>Gestor de Sala · {config.helperTitle}</span>
            </p>
            <p className="text-[11px] text-stone-500">
              {STUDIO_ROOM_NAME} · Partilhado entre Planos Personalizados, Arrendamento/Hora e Parcerias na Ilu (bloqueio automático de sobre-arrendamentos).
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <label
              htmlFor={`${config.idPrefix}-date`}
              className="text-[11px] font-semibold text-stone-700"
            >
              Data:
            </label>
            <input
              id={`${config.idPrefix}-date`}
              type="date"
              value={config.dateIso}
              onChange={(e) => config.onChangeDate(e.target.value)}
              className="px-2 py-1 text-xs font-mono bg-white border border-stone-300 rounded-md text-stone-900"
            />
          </div>
        </div>

        {/* Quick Date Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-stone-500 font-medium">Datas rápidas:</span>
          {QUICK_ROOM_DATES.map((d) => (
            <button
              key={d.iso}
              type="button"
              onClick={() => config.onChangeDate(d.iso)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                config.dateIso === d.iso
                  ? 'bg-stone-900 text-amber-300'
                  : 'bg-white border border-stone-200 text-stone-700 hover:border-stone-400'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Slot Availability Grid */}
        {slotsForDay.length === 0 ? (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
            A sala encontra-se encerrada ao domingo. Escolha uma data de Segunda a Sábado para consultar a janela oficial de arrendamento.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {slotsForDay.map((slot) => {
              const occupiedBy = reservationsOnDate.find(
                (r) => r.slotId === slot.slotId
              );
              const isSelected = config.selectedSlots.includes(slot.slotId);
              const isMaxReached =
                !isSelected && config.selectedSlots.length >= config.maxSlots;

              return (
                <button
                  key={slot.slotId}
                  type="button"
                  disabled={Boolean(occupiedBy) || isMaxReached}
                  onClick={() => config.onToggleSlot(slot.slotId)}
                  className={`px-3 py-2 rounded-lg border text-left transition-all flex items-center justify-between gap-2 ${
                    occupiedBy
                      ? 'bg-red-50/70 border-red-200 text-red-900 cursor-not-allowed'
                      : isSelected
                      ? 'bg-stone-900 border-stone-900 text-white shadow-2xs'
                      : isMaxReached
                      ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                      : 'bg-white border-stone-300 text-stone-800 hover:border-amber-600 hover:bg-amber-50/40'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-xs font-mono font-bold block">
                      {slot.timeRange}
                    </span>
                    <span
                      className={`text-[10px] truncate block ${
                        occupiedBy
                          ? 'text-red-700 font-semibold'
                          : isSelected
                          ? 'text-amber-300'
                          : 'text-emerald-700 font-medium'
                      }`}
                    >
                      {occupiedBy
                        ? `Ocupado · ${getRoomServiceTypeLabel(occupiedBy.serviceType)}`
                        : isSelected
                        ? 'Selecionado para reserva'
                        : 'Livre · Disponível'}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                      occupiedBy
                        ? 'bg-red-100 text-red-800'
                        : isSelected
                        ? 'bg-amber-600 text-white'
                        : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {occupiedBy ? 'Bloqueado' : isSelected ? 'Ativo' : 'Livre'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Reservations Strip on Selected Date */}
        {reservationsOnDate.length > 0 && (
          <div className="pt-2 border-t border-stone-200/80 space-y-1">
            <span className="text-[11px] font-semibold text-stone-600 block">
              Ocupação registada em {config.dateIso} ({reservationsOnDate.length}):
            </span>
            <div className="space-y-1">
              {reservationsOnDate.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between gap-2 text-[11px] bg-white border border-stone-200 rounded-md px-2.5 py-1"
                >
                  <span className="text-stone-700 truncate">
                    <strong className="font-mono text-stone-900">{res.timeRange}</strong> ·{' '}
                    <span className="font-semibold text-amber-800">
                      {getRoomServiceTypeLabel(res.serviceType)}
                    </span>{' '}
                    — {res.title}
                  </span>
                  {res.status === 'reservado_cesto' && onCancelRoomReservation && (
                    <button
                      type="button"
                      onClick={() => onCancelRoomReservation(res.id)}
                      className="text-red-700 hover:underline font-semibold shrink-0"
                    >
                      Libertar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {config.errorText && (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{config.errorText}</span>
          </div>
        )}
      </div>
    );
  };

  const handleAddSpaceRentalBooking = () => {
    if (!spaceRentalProduct) return;
    setRentalRoomError(null);
    if (rentalSelectedSlots.length === 0) {
      setRentalRoomError(
        'Selecione pelo menos 1 horário livre no Gestor de Sala antes de reservar o arrendamento.'
      );
      return;
    }

    const hoursBooked = rentalSelectedSlots.length;
    const slotLabelSummary = rentalSelectedSlots.join(', ');
    const productId = `${spaceRentalProduct.id}_${rentalDateIso}_${rentalSelectedSlots.join('_')}`;
    const cartItemId = `${productId}_std_none_std`;

    if (onReserveRoomSlots) {
      const result = onReserveRoomSlots({
        dateIso: rentalDateIso,
        slotIds: rentalSelectedSlots,
        serviceType: 'arrendamento',
        title: rentalPurpose,
        linkedCartItemId: cartItemId,
      });
      if (!result.ok) {
        setRentalRoomError(
          result.error || 'Horário indisponível no Gestor de Sala.'
        );
        return;
      }
    }

    const configuredRental: ProductItem = {
      ...spaceRentalProduct,
      id: productId,
      name: `Arrendamento / Hora (${hoursBooked}h · ${rentalDateIso} · ${slotLabelSummary}) — ${rentalPurpose}`,
      categoryLabel: `Gestor de Sala · ${rentalDateIso} (${slotLabelSummary})`,
      priceKwanza: spaceRentalProduct.priceKwanza * hoursBooked,
      unitLabel: `${hoursBooked} ${hoursBooked === 1 ? 'hora' : 'horas'}`,
    };
    onAddToCart(configuredRental);
    setRentalSelectedSlots([]);
    setRecentlyAddedId(spaceRentalProduct.id);
    setTimeout(() => setRecentlyAddedId(null), 1500);
  };

  const handleAddPersonalizedPlanBooking = () => {
    setCustomPlanRoomError(null);
    if (customPlanSelectedSlots.length === 0) {
      setCustomPlanRoomError(
        'Selecione pelo menos 1 horário livre na janela de arrendamento do Gestor de Sala para evitar sobre-arrendamentos.'
      );
      return;
    }

    const slotLabelSummary = customPlanSelectedSlots.join(', ');
    const productId = `srv_pers_${customPlanDateIso}_${customPlanSelectedSlots.join('_')}_${customPlanSessionsCount}s`;
    const cartItemId = `${productId}_std_none_std`;

    if (onReserveRoomSlots) {
      const result = onReserveRoomSlots({
        dateIso: customPlanDateIso,
        slotIds: customPlanSelectedSlots,
        serviceType: 'plano_personalizado',
        title: `${customPlanFocus} (${customPlanSessionsCount} sessões)`,
        linkedCartItemId: cartItemId,
      });
      if (!result.ok) {
        setCustomPlanRoomError(
          result.error || 'Horário indisponível no Gestor de Sala.'
        );
        return;
      }
    }

    const basePrivada =
      avulsoExperiences.find((s) => s.id === 'srv_16_aula_privada') ||
      avulsoExperiences[0];
    const configuredCustomPlan: ProductItem = {
      ...(basePrivada || {
        id: 'srv_16_aula_privada',
        sku: 'SRV-PERS',
        category: 'servicos',
        imageUrl: HERO_IMAGE_URL,
        stockStatus: 'Disponível',
      }),
      id: productId,
      name: `Plano Personalizado (${customPlanSessionsCount} ${
        customPlanSessionsCount === 1 ? 'sessão' : 'sessões'
      } · ${customPlanDateIso} ${slotLabelSummary}) — ${customPlanFocus}`,
      category: 'servicos',
      categoryLabel: `Plano Personalizado · Gestor de Sala (${customPlanDateIso} · ${slotLabelSummary})`,
      priceKwanza: 15000 * customPlanSessionsCount,
      unitLabel: `${customPlanSessionsCount} ${
        customPlanSessionsCount === 1 ? 'sessão' : 'sessões'
      }`,
      description: `Acompanhamento individualizado no horário oficial de arrendamento: ${customPlanFocus} (${customPlanDateIso} · ${slotLabelSummary}).`,
    };
    onAddToCart(configuredCustomPlan);
    setCustomPlanSelectedSlots([]);
    setRecentlyAddedId('custom_plan_added');
    setTimeout(() => setRecentlyAddedId(null), 1500);
  };

  const handleAddInstitutionalPartnership = () => {
    setPartnershipError(null);

    const validation = validateInstitutionalPartnerProfile({
      organizationName: partnershipOrgName,
      nif: partnershipOrgNif,
      province: partnershipProvince,
      locationAddress:
        partnershipVenue === 'ilu'
          ? partnershipAddress.trim() || 'Instalações da Ilu Academy (Kilamba)'
          : partnershipAddress,
      venuePreference: partnershipVenue,
      responsibleName: partnershipResponsibleName,
      responsibleRole:
        session?.institutionalProfile?.responsibleRole || 'Responsável Institucional',
      phone: partnershipResponsiblePhone,
      email: partnershipResponsibleEmail,
    });

    if (!validation.valid) {
      setPartnershipError(validation.errors[0]);
      return;
    }

    const basePrice =
      partnershipParticipantsTier === 'ate_15'
        ? 225000
        : partnershipParticipantsTier === '16_a_30'
        ? 420000
        : 150000;
    const totalPrice =
      basePrice + partnershipLogisticsQuote.totalAdditionalCostKwanza;

    const tierLabel =
      partnershipParticipantsTier === 'ate_15'
        ? 'Até 15 Participantes'
        : partnershipParticipantsTier === '16_a_30'
        ? '16 a 30 Colaboradores'
        : 'Workshop / Evento Único';

    const productId = `srv_parceria_${partnershipVenue}_${partnershipProvince
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')}_${Date.now()}`;
    const cartItemId = `${productId}_std_none_std`;

    const regimeSummary =
      partnershipActivityFrequency === 'regular'
        ? `Regular · ${partnershipWeeklySessions}x/semana (${partnershipPreferredDays})`
        : `Pontual · ${partnershipDaysCount} ${
            partnershipDaysCount === 1 ? 'dia' : 'dias'
          }`;

    if (partnershipVenue === 'ilu') {
      if (partnershipSelectedSlots.length === 0) {
        setPartnershipError(
          'Ao optar pelas instalações da Ilu Academy, selecione pelo menos 1 horário livre no Gestor de Sala.'
        );
        return;
      }
      if (onReserveRoomSlots) {
        const res = onReserveRoomSlots({
          dateIso: partnershipDateIso,
          slotIds: partnershipSelectedSlots,
          serviceType: 'parceria_ilu',
          title: `${partnershipOrgName.trim()} (NIF ${partnershipOrgNif.trim()}) · ${regimeSummary} — ${partnershipScope}`,
          linkedCartItemId: cartItemId,
        });
        if (!res.ok) {
          setPartnershipError(
            res.error || 'Horário ocupado no Gestor de Sala.'
          );
          return;
        }
      }
    }

    const venueSummary =
      partnershipVenue === 'ilu'
        ? `Na Ilu Academy (${partnershipDateIso} · ${partnershipSelectedSlots.join(', ')})`
        : `Na Instituição do Parceiro (${partnershipProvince} — ${partnershipAddress.trim()})`;

    const institutionalProduct: ProductItem = {
      id: productId,
      sku: 'SRV-INST',
      name: `Parceria Institucional [${partnershipOrgName.trim()} · NIF ${partnershipOrgNif.trim()}] · ${regimeSummary} — ${partnershipScope} (${tierLabel})`,
      category: 'servicos',
      categoryLabel: `${venueSummary} · ${regimeSummary} · Resp: ${partnershipResponsibleName.trim()}`,
      priceKwanza: totalPrice,
      unitLabel:
        partnershipActivityFrequency === 'regular'
          ? 'mês'
          : 'evento',
      description: `${partnershipLogisticsQuote.summaryLabel} · Regime: ${regimeSummary} · Contacto: ${partnershipResponsibleName.trim()} (${partnershipResponsiblePhone.trim()} · ${partnershipResponsibleEmail.trim()}).`,
      imageUrl: HERO_IMAGE_URL,
      stockStatus: 'Disponível',
    };

    onAddToCart(institutionalProduct);
    setPartnershipSelectedSlots([]);
    setRecentlyAddedId('partnership_added');
    setTimeout(() => setRecentlyAddedId(null), 1500);
  };

  return (
    <div className="space-y-8">
      {/* Compact Ergonomic Submenu Bar when user selects Planos de Aulas, Arrendamento or Uniformes */}
      {activeStoreSection !== 'ilu' && (
        <div className="bg-white border border-stone-200 rounded-lg px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {activeStoreSection === 'planos' ? (
              <nav
                aria-label="Menu Segmentado de Planos de Aulas"
                className="flex flex-wrap items-center gap-1"
              >
                <span className="text-[11px] font-bold text-amber-800 mr-1">
                  Segmentos:
                </span>
                {[
                  {
                    id: 'criancas' as const,
                    title: 'Planos Infantis',
                    badge: `3–10a (${fullPlansByAge.criancas.length})`,
                  },
                  {
                    id: 'juvenis' as const,
                    title: 'Planos Juvenis',
                    badge: `9–15a (${fullPlansByAge.juvenis.length})`,
                  },
                  {
                    id: 'adultos' as const,
                    title: 'Planos Adultos',
                    badge: `+16a (${fullPlansByAge.adultos.length})`,
                  },
                  {
                    id: 'planos_personalizados' as const,
                    title: 'Planos Personalizados',
                    badge: '1-on-1',
                  },
                  {
                    id: 'todos' as const,
                    title: 'Todos os Planos',
                    badge: `${classPlans.length}`,
                  },
                ].map((seg) => {
                  const isSelected = selectedPlanAgeTab === seg.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => handleSelectPlanAgeSegment(seg.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                      }`}
                    >
                      <span>{seg.title}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          isSelected ? 'text-amber-300' : 'text-stone-500'
                        }`}
                      >
                        {seg.badge}
                      </span>
                    </button>
                  );
                })}
              </nav>
            ) : activeStoreSection === 'arrendamento' ? (
              <nav
                aria-label="Submenu de Serviços Ilu Academy"
                className="flex flex-wrap items-center gap-1"
              >
                <span className="text-[11px] font-bold text-amber-800 mr-1">
                  Serviços:
                </span>
                {[
                  {
                    id: 'arrendamento_hora' as const,
                    title: 'Arrendamento / Hora',
                    targetId: 'arrendamento-espaco',
                  },
                  {
                    id: 'parcerias_institucionais' as const,
                    title: 'Parcerias Institucionais',
                    targetId: 'servico-parcerias-institucionais',
                  },
                  {
                    id: 'todos' as const,
                    title: 'Todos os Serviços',
                    targetId: 'servicos-ilu',
                  },
                ].map((srvTab) => {
                  const isSelected = selectedServiceSubSection === srvTab.id;
                  return (
                    <button
                      key={srvTab.id}
                      type="button"
                      onClick={() => {
                        onSelectServiceSubSection?.(srvTab.id);
                        scrollToElementId(srvTab.targetId);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                      }`}
                    >
                      {srvTab.title}
                    </button>
                  );
                })}
              </nav>
            ) : (
              <nav
                aria-label="Submenu de Especialidades da Loja"
                className="flex flex-wrap items-center gap-1"
              >
                <span className="text-[11px] font-bold text-amber-800 mr-1">
                  Especialidades da Loja:
                </span>
                {STORE_ARTICLE_SPECIALTIES.map((spec) => {
                  const isSelected = selectedArticleSpecialty === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => {
                        setSelectedArticleSpecialty(spec.id);
                        onSelectStoreSpecialty?.(spec.id);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                      }`}
                    >
                      <span>{spec.shortLabel}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          isSelected ? 'text-amber-300' : 'text-stone-500'
                        }`}
                      >
                        {specialtyCounts[spec.id]}
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeStoreSection?.('ilu')}
              className="px-2.5 py-1 text-[11px] font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors"
            >
              Início
            </button>
            {activeStoreSection !== 'planos' && (
              <button
                type="button"
                onClick={() => onChangeStoreSection?.('planos')}
                className="px-2.5 py-1 text-[11px] font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-md transition-colors"
              >
                Planos de Aulas ({classPlans.length})
              </button>
            )}
            {activeStoreSection !== 'arrendamento' && (
              <button
                type="button"
                onClick={() => onChangeStoreSection?.('arrendamento', undefined, 'todos')}
                className="px-2.5 py-1 text-[11px] font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-md transition-colors inline-flex items-center gap-1"
              >
                <Building2 className="w-3 h-3" />
                <span>Serviços</span>
              </button>
            )}
            {activeStoreSection !== 'uniformes' && (
              <button
                type="button"
                onClick={() => onChangeStoreSection?.('uniformes')}
                className="px-2.5 py-1 text-[11px] font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors"
              >
                Loja ({storeArticles.length})
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CARROSSEL DE VÍDEOS E IMAGENS — ILU ACADEMY KILAMBA (CC HOKAVANGO)     */}
      {/* ===================================================================== */}
      {showHeroCarousel && (
      <section
        aria-label="Carrossel de Vídeos e Imagens Ilu Academy"
        className={`rounded-2xl overflow-hidden border shadow-sm transition-colors duration-500 ${activeSlideTheme.containerClasses}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Editorial Headline, Message, Single Primary CTA & Slide Controls */}
          <div className="lg:col-span-6 p-7 sm:p-9 lg:p-11 flex flex-col justify-between gap-7">
            {/* Core Message & Single Call to Action */}
            <div className="space-y-5 my-auto">
              <div className="space-y-3.5">
                <h1
                  className="font-display font-bold tracking-tight text-white leading-[1.12]"
                  style={{ fontSize: 'clamp(1.75rem, 2.7vw, 2.45rem)', textWrap: 'balance' }}
                >
                  {activeSlide.headline}
                </h1>

                <p className={`text-sm sm:text-[15px] leading-relaxed max-w-xl line-clamp-4 ${activeSlideTheme.messageClasses}`}>
                  {activeSlide.message}
                </p>
              </div>

              <div className="pt-1">
                {activeSlideExternalCtaUrl ? (
                  <a
                    href={activeSlideExternalCtaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-6 py-3 text-sm rounded-xl transition-colors inline-flex items-center whitespace-nowrap ${activeSlideTheme.ctaClasses}`}
                  >
                    <span>{activeSlide.primaryCtaLabel}</span>
                  </a>
                ) : (
                  <a
                    href={activeSlide.primaryCtaTarget}
                    onClick={(e) => {
                      e.preventDefault();
                      if (activeSlide.campaignId) {
                        setSelectedCampaignId(activeSlide.campaignId);
                        setOpenPackageSubmenuId('simples');
                      }
                      if (activeSlide.primaryCtaTarget === '#artigos-loja') {
                        onChangeStoreSection?.('uniformes');
                      } else {
                        onChangeStoreSection?.('planos');
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-6 py-3 text-sm rounded-xl transition-colors inline-flex items-center whitespace-nowrap ${activeSlideTheme.ctaClasses}`}
                  >
                    <span>{activeSlide.primaryCtaLabel}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Clean Carousel Navigation Bar (Progress Segments) */}
            <div className={`flex items-center justify-between gap-4 pt-4 border-t ${activeSlideTheme.dividerClasses}`}>
              <div
                role="tablist"
                aria-label="Mensagens do Carrossel Ilu Academy"
                className="flex items-center gap-2"
              >
                {heroSlides.map((slide, idx) => {
                  const isCurrent = idx === activeSlideIndex;
                  return (
                    <button
                      key={slide.id}
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Slide ${idx + 1}: ${slide.headline}`}
                      type="button"
                      onClick={() => {
                        setIsCarouselAutoPlaying(false);
                        setActiveSlideIndex(idx);
                      }}
                      className={`h-1.5 rounded-full transition-all ${
                        isCurrent
                          ? activeSlideTheme.activeDotClasses
                          : activeSlideTheme.inactiveDotClasses
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Clean Full-Bleed Visual Media Stage */}
          <div className="lg:col-span-6 relative min-h-[290px] sm:min-h-[340px] lg:min-h-[430px] bg-stone-950 overflow-hidden">
            {!failedImages[activeSlide.id] ? (
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.headline}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [activeSlide.id]: true }))
                }
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700"
              />
            ) : (
              <div className="absolute inset-0 bg-stone-800" />
            )}
          </div>
        </div>
      </section>
      )}

      {/* ===================================================================== */}
      {/* PILARES CORPO & MENTE (EXIBIDO NA HOME 'ILU' COMO FILOSOFIA)          */}
      {/* ===================================================================== */}
      {isHomeWellnessView && (
      <section aria-label="Pilares de Saúde e Bem-Estar Ilu" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-display font-bold text-stone-900">
              {siteContent.pillarsHeading}
            </h2>
          </div>
          {selectedWellnessPillar !== 'todos' && (
            <button
              type="button"
              onClick={() => setSelectedWellnessPillar('todos')}
              className="text-xs font-semibold text-amber-800 hover:underline self-start sm:self-auto"
            >
              Mostrar todos os programas
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WELLNESS_PILLARS.map((pillar) => {
            const isSelected = selectedWellnessPillar === pillar.id;
            const matchingPlans = filterPlansByWellnessPillar(classPlans, pillar.id);
            const categoryLabels: string[] = [];
            if (matchingPlans.some((p) => p.ageGroup === 'criancas')) {
              categoryLabels.push('Infantis');
            }
            if (matchingPlans.some((p) => p.ageGroup === 'juvenis')) {
              categoryLabels.push('Juvenis');
            }
            if (matchingPlans.some((p) => p.ageGroup === 'adultos')) {
              categoryLabels.push('Adultos');
            }
            const categoryBadgeLabel =
              categoryLabels.length > 0
                ? categoryLabels.join(' · ')
                : pillar.id === 'desenvolvimento_jovem'
                ? 'Infantis · Juvenis'
                : 'Adultos';
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() =>
                  setSelectedWellnessPillar((prev) =>
                    prev === pillar.id ? 'todos' : pillar.id
                  )
                }
                className={`group text-left p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between space-y-3 relative overflow-hidden hover:-translate-y-0.5 ${
                  isSelected
                    ? 'bg-stone-900 text-white border-amber-500 ring-2 ring-amber-500/25 shadow-md'
                    : 'bg-white text-stone-900 border-stone-200/90 hover:border-amber-600/50 hover:shadow-sm'
                }`}
              >
                <div
                  className={`absolute top-0 inset-x-0 h-1 transition-colors ${
                    isSelected
                      ? 'bg-amber-500'
                      : 'bg-amber-500/25 group-hover:bg-amber-500'
                  }`}
                />
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                          : 'bg-amber-50 text-amber-900 border border-amber-200/60'
                      }`}
                    >
                      {categoryBadgeLabel}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] font-semibold text-amber-400">
                        Filtro Ativo
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-sm font-display font-bold leading-snug ${
                      isSelected ? 'text-white' : 'text-stone-900'
                    }`}
                  >
                    {pillar.title}
                  </p>
                  <p
                    className={`text-xs font-semibold ${
                      isSelected ? 'text-amber-300' : 'text-amber-800'
                    }`}
                  >
                    {pillar.subtitle}
                  </p>
                </div>
                <p
                  className={`text-xs leading-relaxed ${
                    isSelected ? 'text-stone-300' : 'text-stone-600'
                  }`}
                >
                  {pillar.outcome}
                </p>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {/* ===================================================================== */}
      {/* SECÇÃO 1: PLANOS DE AULAS & BEM-ESTAR (INFANTIS, JUVENIS E ADULTOS)   */}
      {/* ===================================================================== */}
      {showPlansSection && (
      <section id="planos-aulas" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-stone-900">
              {isHomeWellnessView
                ? siteContent.plansHeading
                : selectedPlanAgeTab === 'criancas'
                ? 'Planos Infantis (3 aos 10 anos)'
                : selectedPlanAgeTab === 'juvenis'
                ? 'Planos Juvenis (9 aos 15 anos)'
                : selectedPlanAgeTab === 'adultos'
                ? 'Planos Adultos (+16 anos)'
                : selectedPlanAgeTab === 'planos_personalizados'
                ? 'Planos Personalizados (Aulas Privadas, Coreografias & Mentoria 1-on-1)'
                : selectedPlanAgeTab === 'servicos'
                ? 'Experiências Avulso (Isentas de Taxa de Inscrição)'
                : selectedPlanAgeTab === 'sazonais'
                ? 'Exames & Eventos Sazonais (Período Específico)'
                : siteContent.plansHeading}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Faixas Etárias dos Planos"
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/80 rounded-lg self-start"
          >
            {[
              { id: 'criancas', label: `Infantis (${fullPlansByAge.criancas.length})` },
              { id: 'juvenis', label: `Juvenis (${fullPlansByAge.juvenis.length})` },
              { id: 'adultos', label: `Adultos (${fullPlansByAge.adultos.length})` },
              { id: 'todos', label: `Todos (${pillarFilteredPlans.length})` },
              ...(!isHomeWellnessView
                ? [
                    {
                      id: 'planos_personalizados',
                      label: 'Planos Personalizados (1-on-1)',
                    },
                    {
                      id: 'servicos',
                      label: `Experiências Avulso (${avulsoExperiences.length})`,
                    },
                    {
                      id: 'sazonais',
                      label: `Exames & Eventos Sazonais (${seasonalServices.length})`,
                    },
                  ]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={selectedPlanAgeTab === tab.id}
                type="button"
                onClick={() =>
                  handleSelectPlanAgeSegment(tab.id as PlanAgeSegment)
                }
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedPlanAgeTab === tab.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Compact Regulamento de Inscrição, Seguro Anual & Penalização de Mora (> 5 dias) */}
        {!isHomeWellnessView && (
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-stone-700">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800 shrink-0" />
              <span className="font-semibold text-stone-900">Regime:</span>
              <span>
                Inscrição <strong>{formatKwanza(ENROLLMENT_FEE_KWANZA)}</strong> (isenta em Avulso/Arrendamento) · Seguro Anual{' '}
                <strong>{formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)}</strong> · Mora &gt; {LATE_TUITION_GRACE_DAYS} dias (
                <strong>+{formatKwanza(LATE_TUITION_PENALTY_KWANZA)}</strong>)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1 shrink-0">
              {[
                {
                  id: 'primeira_matricula' as const,
                  label: '1ª Matrícula (+Inscrição +Seguro)',
                },
                {
                  id: 'renovacao_anual' as const,
                  label: 'Renovação Anual (+Seguro)',
                },
                {
                  id: 'renovacao_mensal' as const,
                  label: 'Mensalidade Corrente',
                },
              ].map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => onChangeEnrollmentRegime?.(reg.id)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                    enrollmentRegime === reg.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-700 border-stone-300 hover:border-amber-500'
                  }`}
                >
                  {reg.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 1A. Planos de Aulas Categorizados por Infantis, Juvenis, Adultos, Planos Personalizados, Experiências Avulso ou Exames/Eventos Sazonais */}
        {selectedPlanAgeTab === 'planos_personalizados' ? (
          <div
            id="plano-categoria-planos_personalizados"
            className="space-y-6 scroll-mt-24"
          >
            <div
              id="servico-planos-personalizados"
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200/80 pb-3"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Acompanhamento Sob Medida · Horário de Arrendamento Partilhado
                </span>
                <h3 className="text-xl font-display font-bold text-stone-900">
                  Planos Personalizados (Aulas Privadas, Coreografias &amp; Mentoria 1-on-1)
                </h3>
                <p className="text-xs text-stone-600">
                  Os planos personalizados decorrem nos mesmos horários oficiais de arrendamento do estúdio e são validados em tempo real pelo <strong>Gestor de Sala</strong> para evitar sobre-arrendamentos.
                </p>
              </div>
              <span className="px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 shrink-0">
                Desde 15.000 AKZ / sessão personalizada
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
                <h4 className="text-base font-display font-bold text-stone-900">
                  Configurar Plano Personalizado &amp; Reservar Sala
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="custom-plan-focus"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Foco / Modalidade Personalizada
                    </label>
                    <select
                      id="custom-plan-focus"
                      value={customPlanFocus}
                      onChange={(e) => setCustomPlanFocus(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                    >
                      <option value="Capoeira & Mobilidade Individual (1-on-1)">
                        Capoeira &amp; Mobilidade Individual (1-on-1)
                      </option>
                      <option value="Flexibilidade, Postura & Longevidade Personalizada">
                        Flexibilidade, Postura &amp; Longevidade Personalizada
                      </option>
                      <option value="Dança (Kizomba, Semba, High Heels ou Contemporânea)">
                        Dança (Kizomba, Semba, High Heels ou Contemporânea)
                      </option>
                      <option value="Coreografia Especial para Eventos / Casamentos">
                        Coreografia Especial para Eventos / Casamentos
                      </option>
                      <option value="Desenvolvimento Motor Infantil / Juvenil Privado">
                        Desenvolvimento Motor Infantil / Juvenil Privado
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-stone-700">
                      Número de Sessões do Pacote
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { count: 1, label: '1x' },
                        { count: 4, label: '4x' },
                        { count: 8, label: '8x' },
                        { count: 12, label: '12x' },
                      ].map((opt) => (
                        <button
                          key={opt.count}
                          type="button"
                          onClick={() => setCustomPlanSessionsCount(opt.count)}
                          className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors ${
                            customPlanSessionsCount === opt.count
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Unified Room Manager Slot Picker (Same Schedule as Space Rental) */}
                {renderRoomManagerSlotPicker({
                  idPrefix: 'custom-plan-room',
                  dateIso: customPlanDateIso,
                  onChangeDate: (d) => {
                    setCustomPlanDateIso(d);
                    setCustomPlanSelectedSlots([]);
                    setCustomPlanRoomError(null);
                  },
                  selectedSlots: customPlanSelectedSlots,
                  onToggleSlot: (slotId) => {
                    setCustomPlanRoomError(null);
                    setCustomPlanSelectedSlots((prev) =>
                      prev.includes(slotId)
                        ? prev.filter((id) => id !== slotId)
                        : [...prev, slotId]
                    );
                  },
                  maxSlots: 3,
                  errorText: customPlanRoomError,
                  helperTitle: 'Horário Oficial de Arrendamento (até 3 blocos)',
                })}

                <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-stone-500 block">
                      Total Plano Personalizado ({customPlanSessionsCount}{' '}
                      {customPlanSessionsCount === 1 ? 'sessão' : 'sessões'} × 15.000 AKZ):
                    </span>
                    <span className="text-xl font-mono font-bold text-stone-900 tabular-nums">
                      {formatKwanza(15000 * customPlanSessionsCount)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddPersonalizedPlanBooking}
                    className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      recentlyAddedId === 'custom_plan_added'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-amber-700 hover:bg-amber-600 text-white'
                    }`}
                  >
                    {recentlyAddedId === 'custom_plan_added' ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Sala Bloqueada &amp; Plano Incluído</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Reservar Sala &amp; Aderir ao Plano</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 gap-4">
                {avulsoExperiences.map((srv) => renderPlanCard(srv))}
              </div>
            </div>
          </div>
        ) : selectedPlanAgeTab === 'servicos' ? (
          <div id="plano-categoria-servicos" className="space-y-4 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-stone-200/80 pb-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="text-lg font-display font-bold text-stone-900">
                  Experiências Avulso (Sem Taxa de Inscrição nem Seguro Anual)
                </h3>
                <span className="text-xs text-emerald-800 font-medium">
                  Aula Experimental, Aula Avulso e Aula Privada — isentas do valor de inscrição (
                  {formatKwanza(ENROLLMENT_FEE_KWANZA)})
                </span>
              </div>
              <span className="text-xs font-mono text-stone-500">
                {avulsoExperiences.length} experiências avulso
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {avulsoExperiences.map((srv) => renderPlanCard(srv))}
            </div>
          </div>
        ) : selectedPlanAgeTab === 'sazonais' ? (
          <div id="plano-categoria-sazonais" className="space-y-5 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-stone-200/80 pb-2">
              <div className="space-y-1">
                <h3 className="text-lg font-display font-bold text-stone-900">
                  Exames de Graduação &amp; Eventos Sazonais Ilu Academy
                </h3>
                <p className="text-xs text-stone-600">
                  Eventos e exames são sazonais e disponibilizados apenas no período específico do
                  calendário académico (Julho e Novembro–Dezembro).
                </p>
              </div>
              <span className="text-xs font-mono text-amber-800 font-semibold">
                Calendário Sazonal Oficial
              </span>
            </div>

            {/* Seasonal Calendar Window Selector */}
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-amber-800">
                    Verificador de Época Sazonal
                  </p>
                  <p className="text-xs text-stone-600">
                    Selecione o período do ano para verificar a disponibilidade de inscrição em
                    Exames e Eventos:
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    {
                      month: 11,
                      label: 'Novembro–Dezembro (Batizado & Exames Anuais · Aberto)',
                    },
                    {
                      month: 7,
                      label: 'Julho (Exames Semestrais · Aberto)',
                    },
                    {
                      month: 3,
                      label: 'Jan–Jun / Ago–Out (Fora de Época · Encerrado)',
                    },
                  ].map((period) => (
                    <button
                      key={period.month}
                      type="button"
                      onClick={() => setSelectedSeasonalMonth(period.month)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        selectedSeasonalMonth === period.month
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      {period.label}
                    </button>
                  ))}
                </div>
              </div>

              {seasonalExamProduct && seasonalEvaluation && (
                <div className="p-5 rounded-xl border border-stone-200 bg-stone-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                          seasonalEvaluation.isAvailable
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {seasonalEvaluation.statusBadge}
                      </span>
                      <span className="text-xs text-stone-500">
                        {seasonalExamProduct.categoryLabel}
                      </span>
                    </div>
                    <h4 className="text-base font-display font-bold text-stone-900">
                      {seasonalExamProduct.name} — {formatKwanza(seasonalExamProduct.priceKwanza)} /{' '}
                      {seasonalExamProduct.unitLabel}
                    </h4>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {seasonalEvaluation.statusMessage}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!seasonalEvaluation.isAvailable}
                    onClick={() => handleQuickAdd(seasonalExamProduct)}
                    className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      !seasonalEvaluation.isAvailable
                        ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                        : recentlyAddedId === seasonalExamProduct.id
                        ? 'bg-emerald-700 text-white'
                        : 'bg-stone-900 hover:bg-stone-800 text-white'
                    }`}
                  >
                    {!seasonalEvaluation.isAvailable ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Disponível Apenas na Época Sazonal</span>
                      </>
                    ) : recentlyAddedId === seasonalExamProduct.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Exame / Evento Incluído</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>Inscrever em Exame / Evento Sazonal</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {ageSectionsToRender.map((ageSection) => (
              <div
                key={ageSection.id}
                id={`plano-categoria-${ageSection.id}`}
                aria-label={ageSection.title}
                className="space-y-4 scroll-mt-24"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-stone-200/80 pb-2">
                  <div className="flex items-baseline gap-3">
                    <h3 className="text-lg font-display font-bold text-stone-900">
                      {ageSection.title}
                    </h3>
                    <span className="text-xs text-stone-500">{ageSection.subtitle}</span>
                  </div>
                  <span className="text-xs font-mono text-stone-500">
                    {ageSection.items.length} práticas
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {ageSection.items.map((plan) => renderPlanCard(plan))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 1A-Extra: Destaque de Testemunhos na Página Inicial (Home) */}
        {isHomeWellnessView && homeFeaturedTestimonials.length > 0 && (
          <div
            id="home-testemunhos-destaque"
            aria-label="Testemunhos em Destaque na Página Inicial"
            className="mt-8 bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 text-white rounded-2xl p-6 sm:p-7 border border-stone-700/80 shadow-md space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-white/15 pb-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <MessageSquareQuote className="w-3.5 h-3.5" />
                  Testemunhos
                </span>
                <h3 className="text-lg sm:text-xl font-display font-bold text-white">
                  Histórias Reais de Saúde, Bem-Estar &amp; Evolução na Ilu Academy
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onChangeStoreSection?.('testemunhos')}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors shrink-0"
              >
                <span>Ver Todos os Testemunhos</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {homeFeaturedTestimonials.map((item) => (
                <article
                  key={item.id}
                  className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-300">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5 fill-amber-300 text-amber-300"
                          />
                        ))}
                      </div>
                      {item.highlightBadge && (
                        <span className="px-2 py-0.5 rounded-full bg-white/15 text-amber-200 text-[10px] font-semibold">
                          {item.highlightBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-100 leading-relaxed italic">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-white">
                        {item.authorName}
                      </p>
                      <p className="text-[11px] text-amber-200/90">
                        {item.modalityLabel}
                      </p>
                    </div>
                    <span className="text-[10px] text-stone-300 font-mono shrink-0">
                      {item.dateLabel}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 1B. Pacotes de Bem-Estar (Simples, Duplo, Livre) — Sincronizados com a categoria Infantil, Juvenil ou Adulto selecionada */}
        {!isHomeWellnessView && (
        <div
          id="pacotes-mensalidade"
          className="space-y-5 pt-4 border-t border-stone-200 scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-amber-800">
                Descontos de Grupo (Par -5%, Tribo -7,5%) &amp; Periodicidade (Anual -20%)
              </p>
              <h3 className="text-base font-display font-bold text-stone-900">
                Pacotes Mensais Combinados —{' '}
                {selectedPlanAgeTab === 'criancas'
                  ? 'Escalão Infantil'
                  : selectedPlanAgeTab === 'juvenis'
                  ? 'Escalão Juvenil'
                  : selectedPlanAgeTab === 'adultos'
                  ? 'Escalão Adulto'
                  : 'Todos os Escalões'}
              </h3>
            </div>
            <span className="text-xs text-stone-500">Lotação: 10 alunos / turma</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TUITION_PACKAGES.map((pkg) => {
              const isOpen = openPackageSubmenuId === pkg.id;
              const isRecommended = pkg.id === 'duplo';
              const wellnessSubtitle =
                pkg.id === 'simples'
                  ? 'Rotina Essencial · 1 prática (2x/semana)'
                  : pkg.id === 'duplo'
                  ? 'Equilíbrio Corpo & Mente · 2 práticas (4x/semana)'
                  : 'Imersão Total Ilu · Livre trânsito semanal';
              return (
                <div
                  key={pkg.id}
                  className={`relative rounded-xl p-5 flex flex-col justify-between space-y-4 border transition-all duration-300 hover:-translate-y-0.5 ${
                    isOpen
                      ? 'bg-white border-amber-600 ring-2 ring-amber-600/20 shadow-md'
                      : isRecommended
                      ? 'bg-gradient-to-b from-amber-50/60 to-white border-amber-500/80 shadow-xs hover:shadow-md'
                      : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-xs'
                  }`}
                >
                  <div className="space-y-2">
                    {isRecommended && (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-600 text-white text-[10px] font-bold uppercase tracking-wider">
                        <Sparkles className="w-3 h-3" />
                        <span>Mais Escolhido · Equilíbrio Corpo &amp; Mente</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-semibold text-amber-800">
                        Pacote {pkg.name}
                      </span>
                      <span>{pkg.description}</span>
                    </div>
                    <p className="text-2xl font-mono font-bold text-stone-900 tabular-nums">
                      {formatKwanza(pkg.basePriceKwanza)}
                      <span className="text-xs font-sans font-normal text-stone-500">
                        {' '}
                        / mês
                      </span>
                    </p>
                    <p className="text-xs text-stone-600">{wellnessSubtitle}</p>
                  </div>

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => handleTogglePackageSubmenu(pkg.id)}
                    className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                      isOpen
                        ? 'bg-amber-700 text-white'
                        : isRecommended
                        ? 'bg-amber-700 hover:bg-amber-600 text-white'
                        : 'bg-stone-900 hover:bg-stone-800 text-white'
                    }`}
                  >
                    <span>
                      {isOpen
                        ? `Fechar Submenu (${pkg.name})`
                        : `Selecionar Pacote ${pkg.name}`}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Submenu do Pacote selecionado */}
          {openPackageSubmenuId && (
            <div
              role="region"
              aria-label={`Submenu do Pacote ${activePkg.name}`}
              className="bg-white border-2 border-amber-600/80 rounded-xl p-6 space-y-5 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800">
                    Submenu · Pacote {activePkg.name} ({activePkg.description})
                  </p>
                  <h4 className="text-base font-display font-bold text-stone-900">
                    {openPackageSubmenuId === 'simples'
                      ? 'Escolha a Prática do Pacote Simples'
                      : openPackageSubmenuId === 'duplo'
                      ? 'Combine as 2 Práticas do Pacote Duplo (Corpo & Mente)'
                      : 'Prática Principal de Referência (Livre Trânsito)'}
                  </h4>
                </div>

                {/* Age Filter inside Submenu: Infantis, Juvenis, Adultos */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
                    {[
                      { id: 'criancas', label: 'Infantis' },
                      { id: 'juvenis', label: 'Juvenis' },
                      { id: 'adultos', label: 'Adultos' },
                      { id: 'todos', label: 'Todos' },
                    ].map((ag) => (
                      <button
                        key={ag.id}
                        type="button"
                        onClick={() =>
                          handleSubmenuAgeChange(
                            ag.id as 'todos' | 'criancas' | 'juvenis' | 'adultos'
                          )
                        }
                        className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                          submenuAgeFilter === ag.id
                            ? 'bg-white text-stone-900 shadow-xs'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        {ag.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenPackageSubmenuId(null)}
                    aria-label="Fechar submenu de pacote"
                    className="p-1.5 text-stone-400 hover:text-stone-900 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  openPackageSubmenuId === 'duplo' ? 'md:grid-cols-2' : ''
                } gap-5`}
              >
                {/* 1ª Modalidade (Segmentada em Infantis, Juvenis e Adultos) */}
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg space-y-3">
                  <label
                    htmlFor="submenu-modality-1"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    {openPackageSubmenuId === 'duplo' ? '1ª Modalidade' : 'Modalidade'}
                  </label>
                  <select
                    id="submenu-modality-1"
                    value={primaryServiceId}
                    onChange={(e) => {
                      setPrimaryServiceId(e.target.value);
                      setPackageValidationError(null);
                    }}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                  >
                    {submenuAgeFilter === 'todos' ? (
                      <>
                        <optgroup label="Planos Infantis (3 aos 10 anos)">
                          {fullPlansByAge.criancas.map((srv) => {
                            const res = resolveTurmaAllocationForService(
                              srv.id,
                              schedule,
                              srv.linkedModalityKey
                            );
                            return (
                              <option key={srv.id} value={srv.id}>
                                [Infantis] {srv.name} ({res.totalSpotsRemaining} vagas)
                              </option>
                            );
                          })}
                        </optgroup>
                        <optgroup label="Planos Juvenis (9 aos 15 anos)">
                          {fullPlansByAge.juvenis.map((srv) => {
                            const res = resolveTurmaAllocationForService(
                              srv.id,
                              schedule,
                              srv.linkedModalityKey
                            );
                            return (
                              <option key={srv.id} value={srv.id}>
                                [Juvenis] {srv.name} ({res.totalSpotsRemaining} vagas)
                              </option>
                            );
                          })}
                        </optgroup>
                        <optgroup label="Planos Adultos (+16 anos)">
                          {fullPlansByAge.adultos.map((srv) => {
                            const res = resolveTurmaAllocationForService(
                              srv.id,
                              schedule,
                              srv.linkedModalityKey
                            );
                            return (
                              <option key={srv.id} value={srv.id}>
                                [Adultos] {srv.name} ({res.totalSpotsRemaining} vagas)
                              </option>
                            );
                          })}
                        </optgroup>
                      </>
                    ) : (
                      submenuFilteredPlans.map((srv) => {
                        const res = resolveTurmaAllocationForService(
                          srv.id,
                          schedule,
                          srv.linkedModalityKey
                        );
                        return (
                          <option key={srv.id} value={srv.id}>
                            [{srv.categoryLabel}] {srv.name} ({res.totalSpotsRemaining} vagas)
                          </option>
                        );
                      })
                    )}
                  </select>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="font-medium text-stone-800 inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{primaryResolution.scheduleSummaryLabel}</span>
                    </span>
                    <span
                      className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded ${
                        primaryResolution.isPrimaryFull
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      {primaryResolution.isPrimaryFull
                        ? 'Turma 1 (10/10) → Turma 2'
                        : `${primaryResolution.recommendedCohort?.enrolledCount ?? 0}/10 alunos`}
                    </span>
                  </div>
                </div>

                {/* 2ª Modalidade (Pacote Duplo — Segmentada em Infantis, Juvenis e Adultos) */}
                {openPackageSubmenuId === 'duplo' && (
                  <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg space-y-3">
                    <label
                      htmlFor="submenu-modality-2"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      2ª Modalidade
                    </label>
                    <select
                      id="submenu-modality-2"
                      value={secondaryServiceId}
                      onChange={(e) => {
                        setSecondaryServiceId(e.target.value);
                        setPackageValidationError(null);
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                    >
                      {submenuAgeFilter === 'todos' ? (
                        <>
                          <optgroup label="Planos Infantis (3 aos 10 anos)">
                            {fullPlansByAge.criancas.map((srv) => {
                              const res = resolveTurmaAllocationForService(
                                srv.id,
                                schedule,
                                srv.linkedModalityKey
                              );
                              return (
                                <option key={srv.id} value={srv.id}>
                                  [Infantis] {srv.name} ({res.totalSpotsRemaining} vagas)
                                </option>
                              );
                            })}
                          </optgroup>
                          <optgroup label="Planos Juvenis (9 aos 15 anos)">
                            {fullPlansByAge.juvenis.map((srv) => {
                              const res = resolveTurmaAllocationForService(
                                srv.id,
                                schedule,
                                srv.linkedModalityKey
                              );
                              return (
                                <option key={srv.id} value={srv.id}>
                                  [Juvenis] {srv.name} ({res.totalSpotsRemaining} vagas)
                                </option>
                              );
                            })}
                          </optgroup>
                          <optgroup label="Planos Adultos (+16 anos)">
                            {fullPlansByAge.adultos.map((srv) => {
                              const res = resolveTurmaAllocationForService(
                                srv.id,
                                schedule,
                                srv.linkedModalityKey
                              );
                              return (
                                <option key={srv.id} value={srv.id}>
                                  [Adultos] {srv.name} ({res.totalSpotsRemaining} vagas)
                                </option>
                              );
                            })}
                          </optgroup>
                        </>
                      ) : (
                        submenuFilteredPlans.map((srv) => {
                          const res = resolveTurmaAllocationForService(
                            srv.id,
                            schedule,
                            srv.linkedModalityKey
                          );
                          return (
                            <option key={srv.id} value={srv.id}>
                              [{srv.categoryLabel}] {srv.name} ({res.totalSpotsRemaining} vagas)
                            </option>
                          );
                        })
                      )}
                    </select>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="font-medium text-stone-800 inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>{secondaryResolution.scheduleSummaryLabel}</span>
                      </span>
                      <span
                        className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded ${
                          secondaryResolution.isPrimaryFull
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {secondaryResolution.isPrimaryFull
                          ? 'Turma 1 (10/10) → Turma 2'
                          : `${secondaryResolution.recommendedCohort?.enrolledCount ?? 0}/10 alunos`}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {packageValidationError && (
                <p role="alert" className="text-xs font-semibold text-red-700">
                  {packageValidationError} Selecione duas modalidades diferentes.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-stone-100">
                <div>
                  <label
                    htmlFor="group-select"
                    className="block text-xs font-medium text-stone-600 mb-1"
                  >
                    Grupo (Individual, Par ou Tribo)
                  </label>
                  <select
                    id="group-select"
                    value={selectedGroupId}
                    onChange={(e) =>
                      setSelectedGroupId(
                        e.target.value as 'individual' | 'par' | 'tribo' | 'corporativo'
                      )
                    }
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  >
                    {GROUP_DISCOUNT_TIERS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.discountPercent > 0 ? `-${g.discountPercent}%` : '0%'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="period-select"
                    className="block text-xs font-medium text-stone-600 mb-1"
                  >
                    Periodicidade
                  </label>
                  <select
                    id="period-select"
                    value={selectedPeriodId}
                    onChange={(e) =>
                      setSelectedPeriodId(
                        e.target.value as 'mensal' | 'trimestral' | 'semestral' | 'anual'
                      )
                    }
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  >
                    {PAYMENT_PERIOD_OPTIONS.map((per) => (
                      <option key={per.id} value={per.id}>
                        {per.name} ({per.discountPercent > 0 ? `-${per.discountPercent}%` : '0%'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="campaign-select"
                    className="block text-xs font-medium text-stone-600 mb-1"
                  >
                    Campanha Ilu
                  </label>
                  <select
                    id="campaign-select"
                    value={selectedCampaignId}
                    onChange={(e) => setSelectedCampaignId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  >
                    {availableCampaigns.map((camp) => (
                      <option key={camp.id} value={camp.id}>
                        {camp.name} ({camp.discountPercent > 0 ? `-${camp.discountPercent}%` : '0%'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-stone-100">
                <div>
                  <span className="text-xs text-stone-500">Total do Pacote: </span>
                  <span className="text-xl font-mono font-bold text-stone-900 tabular-nums">
                    {formatKwanza(quote.finalTotalKwanza)}
                  </span>
                  <span className="text-xs text-stone-500 ml-2">
                    ({formatKwanza(quote.effectiveMonthlyKwanza)}/mês ·{' '}
                    {activePeriod.suspensionPolicy})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleAddConfiguredPackage}
                  className={`px-5 py-2.5 text-xs font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                    packageAddedFeedback
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-700 hover:bg-amber-600 text-white'
                  }`}
                >
                  {packageAddedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Adicionado ao Cesto</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Confirmar Plano de Adesão</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
        )}

        {/* Convite Editorial Subtil no Final da Home ('ilu') — Sem exibir preços nem catálogo de loja na página inicial */}
        {isHomeWellnessView && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
            <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-amber-800">
                  Adesão Segmentada · Infantis, Juvenis e Adultos
                </p>
                <h3 className="text-lg font-display font-bold text-stone-900">
                  Construa a Sua Rotina Semanal de Bem-Estar
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Consulte os planos de aulas segmentados por fase de vida ou combine modalidades com condições especiais para Pares e Famílias.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeStoreSection?.('planos', 'criancas')}
                  className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  Planos Infantis
                </button>
                <button
                  type="button"
                  onClick={() => onChangeStoreSection?.('planos', 'juvenis')}
                  className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  Planos Juvenis
                </button>
                <button
                  type="button"
                  onClick={() => onChangeStoreSection?.('planos', 'adultos')}
                  className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  Planos Adultos
                </button>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-amber-800">
                  Loja Oficial &amp; Artigos Disponíveis para Venda
                </p>
                <h3 className="text-lg font-display font-bold text-stone-900">
                  Loja Ilu Academy — Uniformes, Calçado &amp; Instrumentos
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Consulte na Loja todos os artigos disponíveis para venda: uniformes oficiais de Ballet, Dança e Capoeira, sapatilhas e instrumentos artesanais.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeStoreSection?.('uniformes')}
                  className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
                >
                  <Shirt className="w-3.5 h-3.5 text-amber-400" />
                  <span>Aceder à Loja ({storeArticles.length} Artigos)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeStoreSection?.(
                      'arrendamento',
                      undefined,
                      'arrendamento_hora'
                    )
                  }
                  className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-semibold rounded-lg transition-colors"
                >
                  Explorar Serviços
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bloco Resumo de FAQ na Home ('ilu') */}
        {isHomeWellnessView && homePreviewFaqs.length > 0 && (
          <div
            id="home-faq-destaque"
            className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 mt-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-800 inline-flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Perguntas Frequentes (FAQ)</span>
                </p>
                <h3 className="text-lg font-display font-bold text-stone-900">
                  Dúvidas Rápidas sobre Matrículas, Seguro, Aulas e Loja
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onChangeStoreSection?.('faq')}
                className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors"
              >
                <span>Ver Todas as Perguntas ({faqItems.filter((f) => f.published).length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {homePreviewFaqs.map((faq) => (
                <div
                  key={faq.id}
                  className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    {faq.highlightBadge && (
                      <span className="inline-block px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-semibold">
                        {faq.highlightBadge}
                      </span>
                    )}
                    <h4 className="text-xs font-bold text-stone-900 leading-snug">
                      {faq.question}
                    </h4>
                    <p className="text-[11px] text-stone-600 leading-relaxed line-clamp-3">
                      {faq.answer}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenFaqId(faq.id);
                      onChangeStoreSection?.('faq');
                    }}
                    className="text-[11px] font-semibold text-amber-800 hover:underline self-start"
                  >
                    Ler resposta completa →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
      )}

      {/* ===================================================================== */}
      {/* SECÇÃO DEDICADA: SERVIÇOS ILU ACADEMY                                 */}
      {/* Submenu: 1. Arrendamento/Hora · 2. Parcerias Institucionais           */}
      {/* ===================================================================== */}
      {showSpaceRentalSection && (
        <section
          id="servicos-ilu"
          aria-label="Serviços Ilu Academy: Arrendamento por Hora e Parcerias Institucionais"
          className="space-y-10 scroll-mt-24"
        >
          {/* Cabeçalho Geral de Serviços */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-800 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  Serviços Especializados Ilu Academy · Centro Comercial Hokavango (Bloco S, Loja 4)
                </span>
              </p>
              <h2 className="text-2xl font-display font-bold text-stone-900">
                Serviços — Arrendamento / Hora &amp; Parcerias Institucionais
              </h2>
              <p className="text-xs text-stone-600 max-w-3xl">
                Soluções de arrendamento de estúdio por hora e programas institucionais para empresas, colégios e eventos culturais.
              </p>
            </div>
          </div>

          {/* ----------------------------------------------------------------- */}
          {/* 1. ARRENDAMENTO / HORA (GESTOR DE SALA UNIFICADO)                 */}
          {/* ----------------------------------------------------------------- */}
          {(selectedServiceSubSection === 'todos' ||
            selectedServiceSubSection === 'arrendamento_hora') &&
            spaceRentalProduct && (
              <div
                id="arrendamento-espaco"
                className="space-y-6 scroll-mt-24 pt-4 border-t border-stone-200/80"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200/80 pb-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 inline-flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>
                        Serviço 02 · Reserva de Estúdio por Hora · Gestor de Sala Anti-Conflito
                      </span>
                    </span>
                    <h3 className="text-xl font-display font-bold text-stone-900">
                      Arrendamento / Hora — Estúdios Espelhados &amp; Climatizados
                    </h3>
                    <p className="text-xs text-stone-600 max-w-2xl">
                      Serviço autónomo por hora sincronizado com o <strong>Gestor de Sala</strong>: qualquer horário ocupado por um Plano Personalizado ou outro arrendamento fica automaticamente bloqueado.
                    </p>
                  </div>

                  <span className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 shrink-0">
                    {formatKwanza(spaceRentalProduct.priceKwanza)} / hora (Isento de Matrícula)
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
                    <div className="aspect-[16/9] rounded-lg overflow-hidden border border-stone-200 bg-stone-900">
                      <img
                        src={spaceRentalProduct.imageUrl}
                        alt="Espaço Oficial Ilu Academy — Sala de Estúdio para Arrendamento"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-base font-display font-bold text-stone-900">
                        Configurar Reserva de Arrendamento / Hora
                      </h4>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {spaceRentalProduct.description}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="rental-purpose-select"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Finalidade do Arrendamento
                      </label>
                      <select
                        id="rental-purpose-select"
                        value={rentalPurpose}
                        onChange={(e) => setRentalPurpose(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                      >
                        <option value="Ensaio Coreográfico / Dança & Bem-Estar">
                          Ensaio Coreográfico / Dança &amp; Bem-Estar
                        </option>
                        <option value="Workshop / Masterclass Independente">
                          Workshop / Masterclass Independente
                        </option>
                        <option value="Produção Audiovisual / Casting / Fotografia">
                          Produção Audiovisual / Casting / Fotografia
                        </option>
                        <option value="Sessão Corporativa de Saúde & Bem-Estar">
                          Sessão Corporativa de Saúde &amp; Bem-Estar
                        </option>
                      </select>
                    </div>

                    {/* Unified Room Manager Slot Picker */}
                    {renderRoomManagerSlotPicker({
                      idPrefix: 'space-rental-room',
                      dateIso: rentalDateIso,
                      onChangeDate: (d) => {
                        setRentalDateIso(d);
                        setRentalSelectedSlots([]);
                        setRentalRoomError(null);
                      },
                      selectedSlots: rentalSelectedSlots,
                      onToggleSlot: (slotId) => {
                        setRentalRoomError(null);
                        setRentalSelectedSlots((prev) =>
                          prev.includes(slotId)
                            ? prev.filter((id) => id !== slotId)
                            : [...prev, slotId]
                        );
                      },
                      maxSlots: 4,
                      errorText: rentalRoomError,
                      helperTitle: 'Selecione 1 a 4 blocos horários livres (1h / bloco)',
                    })}

                    <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs text-stone-500 block">
                          Total Arrendamento ({rentalSelectedSlots.length || 0}h selecionadas ×{' '}
                          {formatKwanza(spaceRentalProduct.priceKwanza)}):
                        </span>
                        <span className="text-xl font-mono font-bold text-stone-900 tabular-nums">
                          {formatKwanza(
                            spaceRentalProduct.priceKwanza *
                              Math.max(1, rentalSelectedSlots.length)
                          )}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddSpaceRentalBooking}
                        className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                          recentlyAddedId === spaceRentalProduct.id
                            ? 'bg-emerald-700 text-white'
                            : 'bg-stone-900 hover:bg-stone-800 text-white'
                        }`}
                      >
                        {recentlyAddedId === spaceRentalProduct.id ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Sala Reservada &amp; Adicionada</span>
                          </>
                        ) : (
                          <>
                            <Building2 className="w-4 h-4 text-amber-400" />
                            <span>
                              Reservar Arrendamento (
                              {Math.max(1, rentalSelectedSlots.length)}h)
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-stone-900 text-stone-100 rounded-xl p-6 space-y-4">
                    <p className="text-xs font-semibold text-amber-400">
                      Gestor de Sala &amp; Infraestrutura Incluída
                    </p>
                    <h4 className="text-base font-display font-bold text-white">
                      Centro Comercial Hokavango · Bloco S, Loja 4 (Kilamba)
                    </h4>
                    <ul className="space-y-2.5 text-xs text-stone-300">
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          Sincronização em tempo real entre Arrendamento/Hora, Planos Personalizados e Parcerias na Ilu para eliminar sobre-arrendamentos.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          Sala espelhada ampla com piso adaptado a impacto, sistema de som profissional e climatização integral.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          Classificação autónoma: não requer matrícula de aluno nem pagamento de inscrição ou seguro anual.
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

          {/* ----------------------------------------------------------------- */}
          {/* 3. PARCERIAS INSTITUCIONAIS (EMPRESAS, NIF, LOCAL & LOGÍSTICA)    */}
          {/* ----------------------------------------------------------------- */}
          {(selectedServiceSubSection === 'todos' ||
            selectedServiceSubSection === 'parcerias_institucionais') && (
            <div
              id="servico-parcerias-institucionais"
              className="space-y-6 scroll-mt-24 pt-4 border-t border-stone-200/80"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200/80 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Serviço 03 · Empresas, Colégios, Embaixadas &amp; Instituições
                  </span>
                  <h3 className="text-xl font-display font-bold text-stone-900">
                    Parcerias Institucionais — Saúde Corporativa, Educação &amp; Cultura
                  </h3>
                  <p className="text-xs text-stone-600 max-w-2xl">
                    Preparado para empresas e instituições (NIF, dados da organização e responsável). Escolha realizar as sessões na <strong>Ilu Academy</strong> ou <strong>na instituição do parceiro</strong> (com custos adicionais de transporte e estadia para fora de Luanda).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenAuthModal(
                      'parceria',
                      'Aceda ou registe a conta corporativa da sua organização (NIF, localização, responsável e opção de local).'
                    )
                  }
                  className="px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>
                    {session?.accountType === 'institucional'
                      ? 'Alterar Conta Empresarial'
                      : 'Log-in Parceria Institucional'}
                  </span>
                </button>
              </div>

              {/* Active Institutional Session Banner if Logged In */}
              {session?.accountType === 'institucional' &&
                session.institutionalProfile && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-950">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>
                        <strong>Parceiro Institucional Autenticado:</strong>{' '}
                        {session.institutionalProfile.organizationName} (NIF{' '}
                        <span className="font-mono">
                          {session.institutionalProfile.nif}
                        </span>
                        ) · Resp.: {session.institutionalProfile.responsibleName} ·{' '}
                        {session.institutionalProfile.province}
                      </span>
                    </div>
                    <span className="font-semibold text-emerald-800">
                      Local preferencial:{' '}
                      {session.institutionalProfile.venuePreference === 'ilu'
                        ? 'Ilu Academy'
                        : 'Instituição do Parceiro'}
                    </span>
                  </div>
                )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-display font-bold text-stone-900">
                      Configurar &amp; Submeter Parceria Institucional
                    </h4>
                    <span className="text-[11px] font-mono text-stone-500">
                      Faturação Empresarial c/ NIF
                    </span>
                  </div>

                  {/* Escolha do Local: Ilu Academy vs Instituição do Parceiro */}
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-stone-800">
                      1. Onde pretende realizar as sessões / atividades?
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setPartnershipVenue('ilu');
                          setPartnershipError(null);
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all space-y-1 ${
                          partnershipVenue === 'ilu'
                            ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                            : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-amber-500" />
                            <span>Nas Instalações da Ilu Academy</span>
                          </span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              partnershipVenue === 'ilu'
                                ? 'bg-emerald-600/30 text-emerald-300'
                                : 'bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            0 AKZ Logística
                          </span>
                        </div>
                        <p
                          className={`text-[11px] leading-snug ${
                            partnershipVenue === 'ilu'
                              ? 'text-stone-300'
                              : 'text-stone-500'
                          }`}
                        >
                          Estúdio Ilu no Kilamba (CC Hokavango). Integrado no Gestor de Sala sem custos de deslocação.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPartnershipVenue('parceiro');
                          setPartnershipError(null);
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all space-y-1 ${
                          partnershipVenue === 'parceiro'
                            ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                            : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-amber-500" />
                            <span>Na Instituição do Parceiro</span>
                          </span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              partnershipVenue === 'parceiro'
                                ? 'bg-amber-600/30 text-amber-300'
                                : 'bg-amber-50 text-amber-900'
                            }`}
                          >
                            In-Company / Externo
                          </span>
                        </div>
                        <p
                          className={`text-[11px] leading-snug ${
                            partnershipVenue === 'parceiro'
                              ? 'text-stone-300'
                              : 'text-stone-500'
                          }`}
                        >
                          Deslocação da equipa Ilu ao local da empresa. Fora de Luanda acresce transporte e estadia.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Escolha do Regime da Atividade: Pontual vs Regular (ex.: 2x por semana) */}
                  <div className="space-y-2.5 pt-2 border-t border-stone-100">
                    <span className="block text-xs font-bold text-stone-800">
                      2. Regime da Atividade (Pontual ou Regular)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setPartnershipActivityFrequency('pontual');
                          setPartnershipError(null);
                        }}
                        className={`p-3 rounded-xl border text-left transition-all space-y-1 ${
                          partnershipActivityFrequency === 'pontual'
                            ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                            : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">Atividade Pontual</span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              partnershipActivityFrequency === 'pontual'
                                ? 'bg-amber-600/30 text-amber-300'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            Evento / Workshop
                          </span>
                        </div>
                        <p
                          className={`text-[11px] leading-snug ${
                            partnershipActivityFrequency === 'pontual'
                              ? 'text-stone-300'
                              : 'text-stone-500'
                          }`}
                        >
                          Intervenção única, team building, conferência ou celebração corporativa (1 a 10 dias).
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPartnershipActivityFrequency('regular');
                          setPartnershipError(null);
                        }}
                        className={`p-3 rounded-xl border text-left transition-all space-y-1 ${
                          partnershipActivityFrequency === 'regular'
                            ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                            : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">Atividade Regular</span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              partnershipActivityFrequency === 'regular'
                                ? 'bg-emerald-600/30 text-emerald-300'
                                : 'bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            Ex.: 2x / semana
                          </span>
                        </div>
                        <p
                          className={`text-[11px] leading-snug ${
                            partnershipActivityFrequency === 'regular'
                              ? 'text-stone-300'
                              : 'text-stone-500'
                          }`}
                        >
                          Aulas contínuas semanais (ex.: duas vezes por semana) de bem-estar, capoeira ou dança.
                        </p>
                      </button>
                    </div>

                    {partnershipActivityFrequency === 'regular' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-stone-50 border border-stone-200 rounded-lg">
                        <div>
                          <label
                            htmlFor="partnership-weekly-freq-select"
                            className="block text-[11px] font-semibold text-stone-700 mb-1"
                          >
                            Frequência Semanal
                          </label>
                          <select
                            id="partnership-weekly-freq-select"
                            value={partnershipWeeklySessions}
                            onChange={(e) =>
                              setPartnershipWeeklySessions(Number(e.target.value))
                            }
                            className="w-full px-3 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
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
                            htmlFor="partnership-preferred-days-select"
                            className="block text-[11px] font-semibold text-stone-700 mb-1"
                          >
                            Dias Preferenciais da Semana
                          </label>
                          <select
                            id="partnership-preferred-days-select"
                            value={partnershipPreferredDays}
                            onChange={(e) =>
                              setPartnershipPreferredDays(e.target.value)
                            }
                            className="w-full px-3 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                          >
                            {INSTITUTIONAL_WEEKDAY_PRESETS.map((preset) => (
                              <option key={preset} value={preset}>
                                {preset}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <label
                          htmlFor="partner-pontual-days-input"
                          className="text-[11px] font-semibold text-stone-700"
                        >
                          Duração da Atividade Pontual (número de dias):
                        </label>
                        <select
                          id="partner-pontual-days-input"
                          value={partnershipDaysCount}
                          onChange={(e) =>
                            setPartnershipDaysCount(Number(e.target.value))
                          }
                          className="px-3 py-1.5 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                        >
                          {[1, 2, 3, 4, 5, 7, 10].map((d) => (
                            <option key={d} value={d}>
                              {d} {d === 1 ? 'Dia (Evento Único)' : 'Dias'}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Scope & Tier */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="partnership-scope-select"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Âmbito da Parceria Institucional
                      </label>
                      <select
                        id="partnership-scope-select"
                        value={partnershipScope}
                        onChange={(e) => setPartnershipScope(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                      >
                        <option value="Programa Corporativo de Saúde & Bem-Estar (Empresas)">
                          Programa Corporativo de Saúde &amp; Bem-Estar (Empresas)
                        </option>
                        <option value="Parceria Escolar & Extracurricular (Colégios / Escolas)">
                          Parceria Escolar &amp; Extracurricular (Colégios / Escolas)
                        </option>
                        <option value="Apresentação Cultural, Embaixadas & Eventos">
                          Apresentação Cultural, Embaixadas &amp; Eventos
                        </option>
                        <option value="Team Building & Ginástica Laboral / Mobilidade">
                          Team Building &amp; Ginástica Laboral / Mobilidade
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="partnership-tier-select"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Dimensão / Escalão Institucional
                      </label>
                      <select
                        id="partnership-tier-select"
                        value={partnershipParticipantsTier}
                        onChange={(e) =>
                          setPartnershipParticipantsTier(
                            e.target.value as
                              | 'ate_15'
                              | '16_a_30'
                              | 'evento_institucional'
                          )
                        }
                        className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                      >
                        <option value="ate_15">
                          Turma Institucional até 15 Participantes (225.000 AKZ)
                        </option>
                        <option value="16_a_30">
                          Protocolo Corporativo 16 a 30 Colaboradores (420.000 AKZ)
                        </option>
                        <option value="evento_institucional">
                          Workshop / Intervenção Cultural Única (150.000 AKZ)
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Corporate Identification Fields (NIF, Organization, Location, Responsible, Phone, Email) */}
                  <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
                    <span className="block text-xs font-bold text-stone-900">
                      3. Dados da Empresa / Organização &amp; Responsável
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="partner-org-name"
                          className="block text-[11px] font-semibold text-stone-700 mb-1"
                        >
                          Nome da Organização / Empresa *
                        </label>
                        <input
                          id="partner-org-name"
                          type="text"
                          placeholder="Ex: Sonangol EP, Banco BAI, Colégio Pitabel"
                          value={partnershipOrgName}
                          onChange={(e) => setPartnershipOrgName(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="partner-org-nif"
                          className="block text-[11px] font-semibold text-stone-700 mb-1"
                        >
                          NIF *
                        </label>
                        <input
                          id="partner-org-nif"
                          type="text"
                          placeholder="Ex: 5417012345"
                          value={partnershipOrgNif}
                          onChange={(e) => setPartnershipOrgNif(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="partner-province-select"
                          className="block text-[11px] font-semibold text-stone-700 mb-1"
                        >
                          Província da Instituição *
                        </label>
                        <select
                          id="partner-province-select"
                          value={partnershipProvince}
                          onChange={(e) => setPartnershipProvince(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                        >
                          {ANGOLA_PROVINCES.map((prov) => (
                            <option key={prov} value={prov}>
                              {prov === 'Luanda'
                                ? 'Luanda'
                                : `${prov} (Fora de Luanda)`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="partner-address-input"
                          className="block text-[11px] font-semibold text-stone-700 mb-1"
                        >
                          Localização / Endereço *
                        </label>
                        <input
                          id="partner-address-input"
                          type="text"
                          placeholder="Ex: Talatona, Benguela Centro, Lobito..."
                          value={partnershipAddress}
                          onChange={(e) => setPartnershipAddress(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="partner-responsible-name"
                          className="block text-[11px] font-semibold text-stone-700 mb-1"
                        >
                          Responsável da Instituição *
                        </label>
                        <input
                          id="partner-responsible-name"
                          type="text"
                          placeholder="Ex: Dra. Isabel Fernandes"
                          value={partnershipResponsibleName}
                          onChange={(e) =>
                            setPartnershipResponsibleName(e.target.value)
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="partner-responsible-phone"
                          className="block text-[11px] font-semibold text-stone-700 mb-1"
                        >
                          Telefone / WhatsApp *
                        </label>
                        <input
                          id="partner-responsible-phone"
                          type="text"
                          placeholder="+244 923 000 000"
                          value={partnershipResponsiblePhone}
                          onChange={(e) =>
                            setPartnershipResponsiblePhone(e.target.value)
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="partner-responsible-email"
                          className="block text-[11px] font-semibold text-stone-700 mb-1"
                        >
                          E-mail Corporativo *
                        </label>
                        <input
                          id="partner-responsible-email"
                          type="email"
                          placeholder="contacto@empresa.ao"
                          value={partnershipResponsibleEmail}
                          onChange={(e) =>
                            setPartnershipResponsibleEmail(e.target.value)
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>
                    </div>
                  </div>

                  {/* If venue is Ilu Academy -> show shared Room Manager; If Partner Institution -> show Logistics / Travel & Lodging breakdown */}
                  {partnershipVenue === 'ilu' ? (
                    renderRoomManagerSlotPicker({
                      idPrefix: 'partnership-ilu-room',
                      dateIso: partnershipDateIso,
                      onChangeDate: (d) => {
                        setPartnershipDateIso(d);
                        setPartnershipSelectedSlots([]);
                        setPartnershipError(null);
                      },
                      selectedSlots: partnershipSelectedSlots,
                      onToggleSlot: (slotId) => {
                        setPartnershipError(null);
                        setPartnershipSelectedSlots((prev) =>
                          prev.includes(slotId)
                            ? prev.filter((id) => id !== slotId)
                            : [...prev, slotId]
                        );
                      },
                      maxSlots: 3,
                      errorText: null,
                      helperTitle: 'Reservar Horário na Sala Ilu para a Parceria',
                    })
                  ) : (
                    <div
                      className={`p-4 rounded-xl border text-xs space-y-2 ${
                        partnershipLogisticsQuote.isOutsideLuanda
                          ? 'bg-amber-50 border-amber-300 text-amber-950'
                          : 'bg-stone-50 border-stone-200 text-stone-800'
                      }`}
                    >
                      <p className="font-bold inline-flex items-center gap-1.5">
                        <Plane className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>
                          {partnershipLogisticsQuote.isOutsideLuanda
                            ? `Custos Adicionais de Transporte e Estadia — Fora de Luanda (${partnershipProvince})`
                            : partnershipActivityFrequency === 'regular'
                            ? `Logística In-Company em Luanda · Regular (${partnershipWeeklySessions}x/semana · ${partnershipLogisticsQuote.monthlySessionsCount} sessões/mês)`
                            : `Logística In-Company em Luanda · Pontual (${partnershipDaysCount} ${
                                partnershipDaysCount === 1 ? 'dia' : 'dias'
                              })`}
                        </span>
                      </p>
                      <p className="text-[11px] leading-relaxed">
                        {partnershipLogisticsQuote.summaryLabel}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                        <div className="bg-white/80 border border-stone-200 rounded-lg px-3 py-2">
                          <span className="text-stone-500 block font-sans">Transporte</span>
                          <strong className="text-stone-900">
                            +{formatKwanza(partnershipLogisticsQuote.transportCostKwanza)}
                          </strong>
                        </div>
                        <div className="bg-white/80 border border-stone-200 rounded-lg px-3 py-2">
                          <span className="text-stone-500 block font-sans">
                            Estadia (
                            {partnershipActivityFrequency === 'regular'
                              ? `${partnershipLogisticsQuote.monthlySessionsCount}d/mês`
                              : `${partnershipDaysCount}d`}
                            )
                          </span>
                          <strong className="text-stone-900">
                            +{formatKwanza(partnershipLogisticsQuote.lodgingCostKwanza)}
                          </strong>
                        </div>
                        <div className="bg-stone-900 text-amber-300 rounded-lg px-3 py-2">
                          <span className="text-stone-300 block font-sans">
                            Total Adicional
                          </span>
                          <strong>
                            +{formatKwanza(partnershipLogisticsQuote.totalAdditionalCostKwanza)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {partnershipError && (
                    <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{partnershipError}</span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-stone-500 block">
                        Valor Total Estimado do Protocolo
                        {partnershipLogisticsQuote.totalAdditionalCostKwanza > 0
                          ? ` (incl. +${formatKwanza(
                              partnershipLogisticsQuote.totalAdditionalCostKwanza
                            )} logística)`
                          : ' (sem custos adicionais de deslocação)'}
                        :
                      </span>
                      <span className="text-xl font-mono font-bold text-stone-900 tabular-nums">
                        {formatKwanza(
                          (partnershipParticipantsTier === 'ate_15'
                            ? 225000
                            : partnershipParticipantsTier === '16_a_30'
                            ? 420000
                            : 150000) +
                            partnershipLogisticsQuote.totalAdditionalCostKwanza
                        )}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddInstitutionalPartnership}
                      className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                        recentlyAddedId === 'partnership_added'
                          ? 'bg-emerald-700 text-white'
                          : 'bg-stone-900 hover:bg-stone-800 text-white'
                      }`}
                    >
                      {recentlyAddedId === 'partnership_added' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Parceria Institucional Incluída</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                          <span>Solicitar / Aderir à Parceria Institucional</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 grid grid-cols-1 gap-3">
                  {[
                    {
                      title: 'Faturação Empresarial (NIF)',
                      desc: 'Emissão de proposta formal, fatura certificada (ERP) com NIF e pagamento por Referência Multicaixa corporativa.',
                    },
                    {
                      title: 'Na Ilu ou In-Company',
                      desc: 'Receba a sua equipa no Estúdio Ilu (Kilamba) sem encargos extras ou leve a nossa equipa às instalações da sua empresa em Luanda ou noutras províncias.',
                    },
                    {
                      title: 'Fora de Luanda: Logística Transparente',
                      desc: 'Para intervenções fora de Luanda (Benguela, Huambo, Huíla, Cabinda, etc.), os custos de transporte e estadia da equipa técnica são calculados automaticamente.',
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="p-4 bg-white border border-stone-200 rounded-xl space-y-1"
                    >
                      <h5 className="text-sm font-display font-bold text-stone-900">
                        {card.title}
                      </h5>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ===================================================================== */}
      {/* SECÇÃO 2: LOJA ILU ACADEMY — ARTIGOS DISPONÍVEIS PARA VENDA           */}
      {/* ===================================================================== */}
      {showUniformsSection && (
      <section
        id="artigos-loja"
        className="space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-amber-800">
              Loja Oficial Ilu Academy · Artigos Disponíveis para Venda Imediata
            </p>
            <h2 className="text-2xl font-display font-bold text-stone-900">
              Loja — Artigos Disponíveis para Venda ({storeArticles.length} Artigos)
            </h2>
            <p className="text-xs text-stone-600">
              Adquira online com pagamento por Referência Multicaixa ou presencialmente no Centro Comercial Hokavango (Bloco S, Loja 4).
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Especialidades de Artigos da Loja"
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/80 rounded-lg self-start"
          >
            {STORE_ARTICLE_SPECIALTIES.map((spec) => (
              <button
                key={spec.id}
                role="tab"
                aria-selected={selectedArticleSpecialty === spec.id}
                type="button"
                onClick={() => {
                  setSelectedArticleSpecialty(spec.id);
                  onSelectStoreSpecialty?.(spec.id);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedArticleSpecialty === spec.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {spec.shortLabel} ({specialtyCounts[spec.id]})
              </button>
            ))}
          </div>
        </div>

        {/* Custom Uniform Configurator when active */}
        {customizingProduct && (
          <form
            onSubmit={handleConfirmCustomUniform}
            className="bg-white border border-amber-400 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 gap-3">
              <div className="flex items-center gap-3">
                {customizingProduct.articleSpecialty === 'capoeira' && (
                  <img
                    src={RDA_CAPOEIRA_LOGO_URL}
                    alt="Emblema Oficial Rabo de Arraia Capoeira"
                    className="w-10 h-10 object-contain shrink-0"
                  />
                )}
                <div>
                  <h3 className="text-sm font-display font-bold text-stone-900">
                    Personalizar Artigo: {customizingProduct.name}
                  </h3>
                  {customizingProduct.articleSpecialty === 'capoeira' && (
                    <p className="text-[11px] text-amber-800 font-medium">
                      Inclui emblema oficial Rabo de Arraia Capoeira (Mestre Balu)
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingProduct(null)}
                className="text-xs text-stone-500 hover:text-stone-900"
              >
                Fechar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="uniform-size-select"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Tamanho
                </label>
                <select
                  id="uniform-size-select"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                >
                  {(customizingProduct.sizes || ['S', 'M', 'L', 'XL']).map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="uniform-cord-select"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Corda / Opção
                </label>
                <select
                  id="uniform-cord-select"
                  value={selectedCord}
                  onChange={(e) => setSelectedCord(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                >
                  {(customizingProduct.cordColors || ['Corda Crua']).map((cord) => (
                    <option key={cord} value={cord}>
                      {cord}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="uniform-nickname-input"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Bordado Opcional (+2 500 AKZ)
                </label>
                <input
                  id="uniform-nickname-input"
                  type="text"
                  maxLength={40}
                  placeholder="Apelido"
                  value={customNickname}
                  onChange={(e) => setCustomNickname(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-mono font-bold text-stone-900">
                {formatKwanza(
                  customizingProduct.priceKwanza + (customNickname.trim() ? 2500 : 0)
                )}
              </span>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg"
              >
                Adicionar Artigo ao Cesto
              </button>
            </div>
          </form>
        )}

        {/* Dedicated 3-Column Store Articles Grid with Inline Size Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredArticles.map((article) => {
            const isAdded = recentlyAddedId === article.id;
            const currentSize = getChosenSizeForArticle(article);
            const articleImages = getProductGalleryImages(article);
            const activeImgIdx = Math.min(
              activeImageIndexByArticle[article.id] || 0,
              Math.max(0, articleImages.length - 1)
            );
            const currentArticleImageUrl =
              articleImages[activeImgIdx] || article.imageUrl;
            const imageFailureKey = `${article.id}_${activeImgIdx}`;

            return (
              <article
                key={article.id}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-stone-300 transition-colors"
              >
                <div>
                  <div className={`aspect-[16/9] relative overflow-hidden border-b border-stone-100 ${currentArticleImageUrl.includes('logo_rda_transparent') ? 'bg-white' : 'bg-stone-100'}`}>
                    {!failedImages[imageFailureKey] ? (
                      <img
                        src={currentArticleImageUrl}
                        alt={`${article.name}${
                          articleImages.length > 1
                            ? ` — Foto ${activeImgIdx + 1} de ${articleImages.length}`
                            : ''
                        }`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [imageFailureKey]: true,
                          }))
                        }
                        className={
                          currentArticleImageUrl.includes('logo_rda_transparent')
                            ? 'w-full h-full object-contain p-3'
                            : 'w-full h-full object-cover'
                        }
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-stone-100 text-stone-400 text-xs">
                        {article.name}
                      </div>
                    )}

                    {articleImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label={`Imagem anterior de ${article.name}`}
                          onClick={() =>
                            setActiveImageIndexByArticle((prev) => ({
                              ...prev,
                              [article.id]:
                                activeImgIdx === 0
                                  ? articleImages.length - 1
                                  : activeImgIdx - 1,
                            }))
                          }
                          className="absolute left-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-stone-950/70 hover:bg-stone-950 text-white transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Próxima imagem de ${article.name}`}
                          onClick={() =>
                            setActiveImageIndexByArticle((prev) => ({
                              ...prev,
                              [article.id]: (activeImgIdx + 1) % articleImages.length,
                            }))
                          }
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-stone-950/70 hover:bg-stone-950 text-white transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-stone-950/75 text-white text-[10px] font-mono font-semibold">
                          {activeImgIdx + 1} / {articleImages.length}
                        </span>
                      </>
                    )}
                  </div>

                  {articleImages.length > 1 && (
                    <div
                      role="group"
                      aria-label={`Galeria de fotos de ${article.name}`}
                      className="px-4 pt-2.5 flex items-center gap-1.5"
                    >
                      {articleImages.map((imgUrl, idx) => {
                        const isCurrentThumb = idx === activeImgIdx;
                        return (
                          <button
                            key={`${article.id}_thumb_${idx}`}
                            type="button"
                            aria-label={`Ver imagem ${idx + 1} de ${article.name}`}
                            aria-pressed={isCurrentThumb}
                            onClick={() =>
                              setActiveImageIndexByArticle((prev) => ({
                                ...prev,
                                [article.id]: idx,
                              }))
                            }
                            className={`h-9 w-12 rounded overflow-hidden border-2 transition-all bg-stone-100 shrink-0 ${
                              isCurrentThumb
                                ? 'border-amber-600 ring-1 ring-amber-500/40'
                                : 'border-stone-200 opacity-75 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={imgUrl}
                              alt={`${article.name} miniatura ${idx + 1}`}
                              className={
                                imgUrl.includes('logo_rda_transparent')
                                  ? 'w-full h-full object-contain p-0.5 bg-white'
                                  : 'w-full h-full object-cover'
                              }
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-medium text-amber-800">
                        {STORE_ARTICLE_SPECIALTIES.find(
                          (s) => s.id === inferArticleSpecialty(article)
                        )?.label || 'Artigo Oficial Ilu'}
                      </span>
                      <span className="text-stone-400">{article.stockStatus}</span>
                    </div>

                    <h3 className="text-base font-display font-bold text-stone-900 leading-snug">
                      {article.name}
                    </h3>

                    <p className="text-xs text-stone-500 line-clamp-2">
                      {article.description}
                    </p>

                    {/* Quick Inline Size Selector for Uniforms & Footwear */}
                    {article.sizes && article.sizes.length > 0 && (
                      <div className="pt-1.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-stone-500">
                          <span className="font-semibold text-stone-700">
                            Tamanho: <strong className="text-amber-800">{currentSize}</strong>
                          </span>
                          {article.customizable && (
                            <button
                              type="button"
                              onClick={() => handleOpenCustomizer(article)}
                              className="text-amber-800 hover:underline font-medium"
                            >
                              + Bordar Apelido / Corda
                            </button>
                          )}
                        </div>
                        <div
                          role="group"
                          aria-label={`Tamanhos para ${article.name}`}
                          className="flex flex-wrap gap-1"
                        >
                          {article.sizes.map((sz) => {
                            const isSelectedSize = currentSize === sz;
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() =>
                                  setSelectedSizeByArticle((prev) => ({
                                    ...prev,
                                    [article.id]: sz,
                                  }))
                                }
                                aria-pressed={isSelectedSize}
                                className={`px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors ${
                                  isSelectedSize
                                    ? 'bg-stone-900 text-white border-stone-900'
                                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                                }`}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                  <p className="text-sm font-mono font-semibold text-stone-700 tabular-nums">
                    {formatKwanza(article.priceKwanza)}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleQuickAdd(article)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      isAdded
                        ? 'bg-emerald-700 text-white'
                        : 'bg-stone-900 hover:bg-stone-800 text-white'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Incluído</span>
                      </>
                    ) : (
                      <>
                        <Shirt className="w-3.5 h-3.5 text-amber-400" />
                        <span>
                          {currentSize
                            ? `Incluir (${currentSize})`
                            : 'Incluir Equipamento'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      )}

      {/* ========================================================================== */}
      {/* 5. SEPARADOR: PROFESSORES DA ILU, PARCEIROS & INSTITUIÇÕES PARCEIRAS       */}
      {/* ========================================================================== */}
      {activeStoreSection === 'comunidade' && (
        <section
          id="comunidade-parceiros"
          className="space-y-8 scroll-mt-24"
          aria-label="Professores da Ilu, Professores Parceiros e Instituições Parceiras"
        >
          {/* Cabeçalho Institucional do Separador */}
          <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900 text-white rounded-2xl p-6 sm:p-8 border border-stone-700/80 shadow-md">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-200 text-xs font-semibold">
                  <Users className="w-3.5 h-3.5" />
                  <span>Ecossistema Pedagógico &amp; Cultural Ilu</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                  Professores da Ilu, Professores Parceiros &amp; Instituições Parceiras
                </h1>
                <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                  Conheça o corpo docente residente da Ilu Academy, os mestres e professores parceiros convidados, e as instituições culturais e escolas irmãs (não-clientes, como a{' '}
                  <strong className="text-white font-semibold">
                    Escola de Capoeira Rabo de Arraia
                  </strong>
                  ) que enriquecem a nossa formação.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 shrink-0">
                <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
                  <p className="text-lg font-display font-bold text-white">
                    {instructors.length}
                  </p>
                  <p className="text-[11px] text-amber-200 font-medium">
                    Professores da Ilu
                  </p>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
                  <p className="text-lg font-display font-bold text-white">
                    {partnerInstructors.length}
                  </p>
                  <p className="text-[11px] text-amber-200 font-medium">
                    Professores Parceiros
                  </p>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
                  <p className="text-lg font-display font-bold text-white">
                    {partnerInstitutions.length}
                  </p>
                  <p className="text-[11px] text-amber-200 font-medium">
                    Instituições Parceiras
                  </p>
                </div>
              </div>
            </div>

            {/* Filtro Rápido por Sub-Secção */}
            <div
              role="tablist"
              aria-label="Filtrar categoria de professores e parceiros"
              className="flex flex-wrap items-center gap-2 pt-5 mt-5 border-t border-white/15"
            >
              {[
                { id: 'todos' as const, label: 'Visão Completa' },
                { id: 'professores_ilu' as const, label: 'Professores da Ilu' },
                {
                  id: 'professores_parceiros' as const,
                  label: 'Professores Parceiros',
                },
                {
                  id: 'instituicoes_parceiras' as const,
                  label: 'Instituições Parceiras (Não-Clientes)',
                },
              ].map((tab) => {
                const isActive = selectedCommunitySubSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectCommunitySubSection?.(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'bg-white/10 text-stone-200 hover:bg-white/20'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5.1 PROFESSORES RESIDENTES DA ILU ACADEMY */}
          {(selectedCommunitySubSection === 'todos' ||
            selectedCommunitySubSection === 'professores_ilu') && (
            <div id="seccao-professores-ilu" className="space-y-4 scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-stone-200 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    <Award className="w-3.5 h-3.5" />
                    Corpo Docente Interno
                  </span>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-stone-900">
                    Professores da Ilu Academy
                  </h2>
                </div>
                <p className="text-xs text-stone-500">
                  Mestres e professores titulares responsáveis pelas turmas regulares (máx. 10 alunos/turma)
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {instructors.map((prof) => {
                  const linkage = resolveInstructorClassesAndPlans(
                    prof,
                    schedule,
                    products
                  );
                  const isScheduleOpen = expandedInstructorId === prof.id;

                  return (
                    <article
                      key={prof.id}
                      className="bg-white border border-stone-200/90 hover:border-amber-600/60 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs transition-all"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {prof.avatarOrPhotoUrl ? (
                              <img
                                src={prof.avatarOrPhotoUrl}
                                alt={prof.name}
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 rounded-xl object-cover border border-stone-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-amber-700 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                                {prof.name
                                  .split(' ')
                                  .slice(0, 2)
                                  .map((part) => part[0])
                                  .join('')}
                              </div>
                            )}
                            <div>
                              <span className="inline-block px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/80 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                                Professor Residente Ilu
                              </span>
                              <h3 className="text-base font-display font-bold text-stone-900 mt-0.5">
                                {prof.name}
                              </h3>
                              <p className="text-xs font-medium text-amber-800">
                                {prof.title}
                              </p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 text-[11px] font-semibold whitespace-nowrap shrink-0">
                            {linkage.matchingClasses.length || prof.activeClassesCount} turmas
                          </span>
                        </div>

                        {prof.credentialsLabel && (
                          <p className="text-[11px] font-semibold text-stone-600 bg-stone-50 border border-stone-200/70 rounded-lg px-3 py-1.5">
                            {prof.credentialsLabel}
                          </p>
                        )}

                        {prof.bio && (
                          <p className="text-xs text-stone-600 leading-relaxed">
                            {prof.bio}
                          </p>
                        )}

                        <div className="pt-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                            Modalidades Lecionadas
                          </p>
                          <p className="text-xs font-semibold text-stone-800 mt-0.5">
                            {prof.specialty}
                          </p>
                        </div>

                        {/* Ligação Direta entre Professor e Horários / Turmas */}
                        <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-stone-800 inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                              <span>{linkage.nextSessionSummary}</span>
                            </span>
                            {linkage.totalAvailableSpots > 0 && (
                              <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                                {linkage.totalAvailableSpots} vagas disponíveis
                              </span>
                            )}
                          </div>

                          {linkage.matchingClasses.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedInstructorId(
                                  isScheduleOpen ? null : prof.id
                                )
                              }
                              className="text-xs font-semibold text-amber-800 hover:text-amber-950 inline-flex items-center gap-1"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              <span>
                                {isScheduleOpen
                                  ? 'Ocultar Horários & Turmas deste Professor'
                                  : `Ver Horários & Turmas (${linkage.matchingClasses.length})`}
                              </span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  isScheduleOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}

                          {isScheduleOpen &&
                            linkage.matchingClasses.length > 0 && (
                              <div className="pt-2 border-t border-amber-200/70 space-y-1.5">
                                {linkage.matchingClasses.map((cls) => {
                                  const matchingPlan = products.find(
                                    (p) => p.id === cls.serviceId
                                  );
                                  const spotsLeft = Math.max(
                                    0,
                                    cls.capacity - cls.enrolledCount
                                  );
                                  return (
                                    <div
                                      key={cls.id}
                                      className="bg-white border border-stone-200/90 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                                    >
                                      <div>
                                        <p className="font-bold text-stone-900">
                                          {cls.title}
                                        </p>
                                        <p className="text-[11px] text-stone-500">
                                          {cls.dayOfWeek} · {cls.timeRange} (
                                          {cls.enrolledCount}/{cls.capacity}{' '}
                                          alunos)
                                        </p>
                                      </div>
                                      {matchingPlan && spotsLeft > 0 ? (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleQuickAdd(matchingPlan)
                                          }
                                          className="px-2.5 py-1 rounded-md bg-stone-900 hover:bg-amber-700 text-white text-[11px] font-semibold transition-colors"
                                        >
                                          {recentlyAddedId === matchingPlan.id
                                            ? 'Incluído no Cesto'
                                            : 'Inscrever nesta Turma'}
                                        </button>
                                      ) : (
                                        <span className="text-[11px] font-semibold text-stone-400">
                                          Turma Completa
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-emerald-700 font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {prof.originInstitution ||
                            'Corpo Docente Residente Ilu'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeStoreSection?.('planos', 'todos')
                          }
                          className="text-xs font-semibold text-amber-800 hover:text-amber-950 inline-flex items-center gap-1"
                        >
                          <span>Explorar Planos</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5.2 PROFESSORES PARCEIROS & MESTRES CONVIDADOS */}
          {(selectedCommunitySubSection === 'todos' ||
            selectedCommunitySubSection === 'professores_parceiros') && (
            <div
              id="seccao-professores-parceiros"
              className="space-y-4 scroll-mt-24"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-stone-200 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    <Handshake className="w-3.5 h-3.5" />
                    Intercâmbio Técnico &amp; Artístico
                  </span>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-stone-900">
                    Professores Parceiros &amp; Mestres Convidados
                  </h2>
                </div>
                <p className="text-xs text-stone-500">
                  Mestres e docentes de escolas parceiras que colaboram em rodas, batizados, exames e oficinas
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {partnerInstructors.map((partnerProf) => {
                  const partnerLinkage = resolveInstructorClassesAndPlans(
                    partnerProf,
                    schedule,
                    products
                  );
                  const isPartnerScheduleOpen =
                    expandedInstructorId === partnerProf.id;

                  return (
                    <article
                      key={partnerProf.id}
                      className="bg-white border border-stone-200/90 hover:border-amber-600/60 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-stone-900 text-amber-200 text-[10px] font-bold uppercase tracking-wider">
                            Professor Parceiro
                          </span>
                          <span className="text-[11px] font-semibold text-amber-800">
                            {partnerProf.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          {partnerProf.avatarOrPhotoUrl ? (
                            <img
                              src={partnerProf.avatarOrPhotoUrl}
                              alt={partnerProf.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-xl object-cover border border-stone-200 shrink-0"
                            />
                          ) : null}
                          <div>
                            <h3 className="text-base font-display font-bold text-stone-900">
                              {partnerProf.name}
                            </h3>
                            <p className="text-xs font-medium text-amber-800 mt-0.5">
                              {partnerProf.title}
                            </p>
                          </div>
                        </div>

                        {partnerProf.originInstitution && (
                          <div className="px-3 py-2 rounded-xl bg-amber-50/70 border border-amber-200/80">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                              Instituição Parceira de Origem
                            </p>
                            <p className="text-xs font-bold text-stone-900 mt-0.5">
                              {partnerProf.originInstitution}
                            </p>
                          </div>
                        )}

                        {partnerProf.bio && (
                          <p className="text-xs text-stone-600 leading-relaxed">
                            {partnerProf.bio}
                          </p>
                        )}

                        {/* Ligação a Rodas & Turmas de Intercâmbio */}
                        <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-2.5 space-y-1.5">
                          <p className="text-[11px] font-semibold text-stone-700 inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span>{partnerLinkage.nextSessionSummary}</span>
                          </p>
                          {partnerLinkage.matchingClasses.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedInstructorId(
                                  isPartnerScheduleOpen ? null : partnerProf.id
                                )
                              }
                              className="text-[11px] font-semibold text-amber-800 hover:underline inline-flex items-center gap-1"
                            >
                              <span>
                                {isPartnerScheduleOpen
                                  ? 'Ocultar Turmas Associadas'
                                  : `Ver Turmas & Rodas Associadas (${partnerLinkage.matchingClasses.length})`}
                              </span>
                            </button>
                          )}

                          {isPartnerScheduleOpen &&
                            partnerLinkage.matchingClasses.length > 0 && (
                              <div className="pt-1.5 border-t border-stone-200 space-y-1">
                                {partnerLinkage.matchingClasses.map((cls) => (
                                  <div
                                    key={cls.id}
                                    className="text-[11px] text-stone-700 flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded border border-stone-200/70"
                                  >
                                    <span className="font-semibold">
                                      {cls.title}
                                    </span>
                                    <span className="text-stone-500">
                                      {cls.dayOfWeek} · {cls.timeRange}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-100">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                          Âmbito de Cooperação
                        </p>
                        <p className="text-xs font-semibold text-stone-800 mt-0.5">
                          {partnerProf.specialty}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5.3 INSTITUIÇÕES PARCEIRAS (NÃO-CLIENTES — ESCOLAS IRMÃS & CULTURAIS) */}
          {(selectedCommunitySubSection === 'todos' ||
            selectedCommunitySubSection === 'instituicoes_parceiras') && (
            <div
              id="seccao-instituicoes-parceiras"
              className="space-y-4 scroll-mt-24"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-stone-200 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    <Building2 className="w-3.5 h-3.5" />
                    Cooperação Pedagógica &amp; Cultural (Não-Clientes)
                  </span>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-stone-900">
                    Instituições Parceiras &amp; Escolas Irmãs
                  </h2>
                </div>
                <p className="text-xs text-stone-500">
                  Parceiros institucionais de intercâmbio cultural, técnico e artístico — distintos de clientes comerciais
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {partnerInstitutions.map((inst) => (
                  <article
                    key={inst.id}
                    className={`rounded-2xl p-6 flex flex-col justify-between gap-4 border transition-all ${
                      inst.featured
                        ? 'bg-gradient-to-b from-amber-50/90 via-white to-white border-amber-500/70 ring-1 ring-amber-500/20 shadow-sm'
                        : 'bg-white border-stone-200/90 hover:border-amber-600/50 shadow-2xs'
                    }`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            inst.featured
                              ? 'bg-amber-800 text-white'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {inst.nonClientRelationBadge}
                        </span>
                        {inst.sinceLabel && (
                          <span className="text-[11px] font-semibold text-amber-800">
                            {inst.sinceLabel}
                          </span>
                        )}
                      </div>

                      <div className="flex items-start gap-3">
                        {inst.logoOrImageUrl ? (
                          <img
                            src={inst.logoOrImageUrl}
                            alt={inst.name}
                            referrerPolicy="no-referrer"
                            className={`w-12 h-12 rounded-xl border border-stone-200 shrink-0 ${
                              inst.logoOrImageUrl.includes('logo_rda_transparent')
                                ? 'object-contain p-1 bg-white'
                                : 'object-cover'
                            }`}
                          />
                        ) : null}
                        <div>
                          <p className="text-xs font-semibold text-amber-800">
                            {inst.categoryLabel}
                          </p>
                          <h3 className="text-lg font-display font-bold text-stone-900 mt-0.5">
                            {inst.name}
                          </h3>
                          <p className="text-[11px] text-stone-500 inline-flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-amber-700" />
                            <span>{inst.location}</span>
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        {inst.description}
                      </p>

                      <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3 space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                          Intercâmbio &amp; Atividades Conjuntas
                        </p>
                        <p className="text-xs font-medium text-stone-800 leading-snug">
                          {inst.collaborationScope}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-stone-700">
                        Foco: {inst.disciplineFocus}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ========================================================================== */}
      {/* 6. SEPARADOR AUTÓNOMO: TESTEMUNHOS (INDEPENDENTE DE PROFESSORES/PARCEIROS) */}
      {/* ========================================================================== */}
      {activeStoreSection === 'testemunhos' && (
        <section
          id="seccao-testemunhos"
          className="space-y-6 scroll-mt-24"
          aria-label="Testemunhos"
        >
          <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900 text-white rounded-2xl p-6 sm:p-8 border border-stone-700/80 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-200 text-xs font-semibold">
                <MessageSquareQuote className="w-3.5 h-3.5" />
                <span>Experiências Reais na Ilu Academy</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                Testemunhos
              </h1>
              <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                Depoimentos e histórias reais sobre o impacto das aulas de saúde, bem-estar, dança e capoeira no dia a dia.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsTestimonialFormOpen((prev) => !prev);
                setTestimonialFeedback(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-white text-stone-900 hover:bg-stone-100 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto transition-colors shrink-0"
            >
              <MessageSquareQuote className="w-3.5 h-3.5 text-amber-700" />
              <span>
                {isTestimonialFormOpen
                  ? 'Fechar Formulário'
                  : 'Deixar Testemunho'}
              </span>
            </button>
          </div>

          {testimonialFeedback && (
            <div
              role="status"
              className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
                testimonialFeedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {testimonialFeedback.text}
            </div>
          )}

          {isTestimonialFormOpen && (
            <form
              onSubmit={handleCreateTestimonialSubmit}
              className="bg-white border border-amber-300 rounded-2xl p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-bold text-stone-900">
                  Partilhar Testemunho
                </h3>
                <span className="text-[11px] text-stone-500">
                  Experiências na Ilu Academy
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Seu Nome
                  </label>
                  <input
                    type="text"
                    required
                    value={testimonialAuthorName}
                    onChange={(e) => setTestimonialAuthorName(e.target.value)}
                    placeholder="Ex.: Marta Agostinho"
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Perfil
                  </label>
                  <input
                    type="text"
                    value={testimonialRoleLabel}
                    onChange={(e) => setTestimonialRoleLabel(e.target.value)}
                    placeholder="Ex.: Praticante Adulto / Encarregado de Educação"
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Modalidade Praticada
                  </label>
                  <input
                    type="text"
                    value={testimonialModality}
                    onChange={(e) => setTestimonialModality(e.target.value)}
                    placeholder="Ex.: Capoeira, Ballet Infantil, Contemporâneo"
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                  O Seu Testemunho
                </label>
                <textarea
                  rows={3}
                  required
                  value={testimonialQuote}
                  onChange={(e) => setTestimonialQuote(e.target.value)}
                  placeholder="Partilhe a sua experiência com as práticas de saúde e bem-estar da Ilu Academy..."
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-stone-700">
                    Avaliação:
                  </span>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setTestimonialRating(num)}
                      className={`px-2 py-1 rounded text-xs font-bold ${
                        testimonialRating >= num
                          ? 'bg-amber-700 text-white'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {num} ★
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold"
                >
                  Publicar Testemunho
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {approvedTestimonials.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-stone-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-amber-700">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-amber-600 text-amber-600"
                        />
                      ))}
                    </div>
                    {item.highlightBadge && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-[10px] font-semibold">
                        {item.highlightBadge}
                      </span>
                    )}
                  </div>

                  <blockquote className="text-xs sm:text-sm text-stone-700 leading-relaxed italic">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-stone-900">
                      {item.authorName}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {item.authorRoleLabel} ·{' '}
                      <span className="text-amber-800 font-semibold">
                        {item.modalityLabel}
                      </span>
                    </p>
                  </div>
                  <span className="text-[11px] text-stone-400 font-mono shrink-0">
                    {item.dateLabel}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================================== */}
      {/* 7. SEPARADOR UNIFICADO: FAQ & SUPORTE                                      */}
      {/* ========================================================================== */}
      {activeStoreSection === 'faq' && (
        <section
          id="seccao-faq"
          className="space-y-6 scroll-mt-24"
          aria-label="FAQ e Suporte Ilu Academy"
        >
          {/* Cabeçalho Institucional do FAQ & Suporte */}
          <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900 text-white rounded-2xl p-6 sm:p-8 border border-stone-700/80 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-200 text-xs font-semibold">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Centro de Esclarecimento &amp; Atendimento · Ilu Academy</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                FAQ &amp; Suporte
              </h1>
              <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                Consulte as Perguntas Frequentes sobre 1.ª matrícula, seguro desportivo anual, descontos de periodicidade e família, turmas, planos personalizados (1-on-1), uniformes e arrendamento, ou fale diretamente com a nossa equipa de suporte.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-col sm:items-end gap-2 shrink-0">
              {onOpenSupportModal && (
                <button
                  type="button"
                  onClick={onOpenSupportModal}
                  className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
                >
                  <span>Atendimento Direto / WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onChangeStoreSection?.('planos')}
                className="px-4 py-2.5 rounded-xl bg-white text-stone-900 hover:bg-stone-100 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>Explorar Planos de Aulas</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-700" />
              </button>
            </div>
          </div>

          {/* Barra de Pesquisa e Filtros por Categoria */}
          <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Categorias */}
              <div
                role="tablist"
                aria-label="Categorias do FAQ"
                className="flex flex-wrap items-center gap-1.5"
              >
                {FAQ_CATEGORIES.map((cat) => {
                  const isActiveCat = selectedFaqCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      role="tab"
                      aria-selected={isActiveCat}
                      type="button"
                      onClick={() => setSelectedFaqCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        isActiveCat
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {cat.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Campo de Pesquisa */}
              <div className="relative w-full md:w-72 shrink-0">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={faqSearchQuery}
                  onChange={(e) => setFaqSearchQuery(e.target.value)}
                  placeholder="Pesquisar dúvida (ex.: seguro, vaga, uniforme)..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                />
              </div>
            </div>

            {/* Lista de Perguntas em Acordeão */}
            {filteredFaqItems.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-xs font-semibold text-stone-700">
                  Nenhuma pergunta encontrada para o filtro ou pesquisa atual.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFaqCategory('todas');
                    setFaqSearchQuery('');
                  }}
                  className="text-xs font-semibold text-amber-800 hover:underline"
                >
                  Limpar filtros e mostrar todas as perguntas
                </button>
              </div>
            ) : (
              <div className="divide-y divide-stone-200/80">
                {filteredFaqItems.map((faq) => {
                  const isExpanded = openFaqId === faq.id;
                  const categoryMeta = FAQ_CATEGORIES.find(
                    (c) => c.id === faq.category
                  );

                  return (
                    <div key={faq.id} className="py-3.5 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setOpenFaqId((prev) =>
                            prev === faq.id ? null : faq.id
                          )
                        }
                        className="w-full text-left flex items-start justify-between gap-4 group"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                              {categoryMeta?.shortLabel || 'Geral'}
                            </span>
                            {faq.highlightBadge && (
                              <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200/80 text-amber-900 text-[10px] font-semibold">
                                {faq.highlightBadge}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-display font-bold text-stone-900 group-hover:text-amber-900 transition-colors">
                            {faq.question}
                          </h3>
                        </div>

                        <ChevronDown
                          className={`w-4 h-4 text-stone-500 shrink-0 mt-1 transition-transform ${
                            isExpanded ? 'rotate-180 text-amber-700' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="mt-3 pl-0 sm:pl-1 space-y-3">
                          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed bg-stone-50/90 border border-stone-200/80 rounded-xl p-4">
                            {faq.answer}
                          </p>
                          {faq.actionTargetSection && faq.actionLabel && (
                            <div>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeStoreSection?.(
                                    faq.actionTargetSection!
                                  )
                                }
                                className="px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                              >
                                <span>{faq.actionLabel}</span>
                                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bloco Integrado de Canais de Suporte & Atendimento Direto */}
          <div
            id="canais-suporte-ilu"
            className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 scroll-mt-24"
          >
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold text-amber-800">
                Suporte Personalizado · Secretaria &amp; Apoio ao Aluno
              </p>
              <h2 className="text-lg font-display font-bold text-stone-900">
                Ainda tem alguma dúvida ou precisa de apoio na inscrição?
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                A nossa equipa de suporte ({siteContent.locationAddress}) está disponível por WhatsApp e telefone ({siteContent.whatsappContact}) ou e-mail (suporte@iluacademy.ao) de Segunda a Sábado.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onOpenSupportModal && (
                <button
                  type="button"
                  onClick={onOpenSupportModal}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>Abrir Suporte WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                </button>
              )}
              <a
                href="mailto:suporte@iluacademy.ao"
                className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition-colors"
              >
                Enviar E-mail
              </a>
            </div>
          </div>
        </section>
      )}

      <PlanVideoLightboxModal
        plan={expandedVideoPlan}
        onClose={() => setExpandedVideoPlan(null)}
        onSelectPlan={(selectedPlan) => handleQuickAdd(selectedPlan)}
      />
    </div>
  );
};
