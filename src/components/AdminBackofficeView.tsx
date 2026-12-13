import React, { useState } from 'react';
import {
  RefreshCw,
  Users,
  BellRing,
  CheckCircle2,
  Database,
  Plus,
  Lock,
  Send,
  ShieldCheck,
  ArrowLeft,
  UserCheck,
  Image as ImageIcon,
  FileEdit,
  UserPlus,
  Upload,
  Check,
  Trash2,
  Sliders,
  Eye,
  Clock,
  ExternalLink,
  Link2,
  Megaphone,
  Sparkles,
  Calendar,
  Handshake,
  Building2,
  MessageSquareQuote,
  Star,
  HelpCircle,
} from 'lucide-react';
import {
  formatKwanza,
  buildErpSyncPayload,
  buildErpCampaignPricingRules,
  calculateLateTuitionPenalty,
  evaluateAccessPermissions,
  canAccessBackofficeModule,
  normalizeSafeExternalUrl,
  buildWhatsAppExternalUrl,
  buildSocialProfileExternalUrl,
  evaluateCampaignScheduleStatus,
  INITIAL_GRADUATION_LEVELS,
  resolveStudentTurmaLabel,
  filterStudentsForBackoffice,
  addGraduationLevel,
  removeGraduationLevel,
  ERP_PROVIDER_PRESETS,
  CAROUSEL_COLOR_THEMES,
  resolveCarouselColorTheme,
  createPartnerInstitutionRecord,
  createStudentTestimonialRecord,
  FAQ_CATEGORIES,
  INITIAL_FAQ_ITEMS,
  createFaqItemRecord,
  getProductGalleryImages,
  hasActivePlanVideo,
  type BackofficeModuleId,
  type ErpSyncPayload,
  type ErpSyncType,
  type UserSessionAccount,
  type ProductItem,
  type PlanAgeGroup,
  type SiteInstitutionalContent,
  type ExternalPlatformLink,
  type CollaboratorAccount,
  type CollaboratorPermissions,
  type PromotionCampaignOption,
  type GraduationLevelDefinition,
  type CarouselColorThemeId,
  type PartnerInstitutionRecord,
  type StudentTestimonialRecord,
  type FaqCategoryId,
  type FaqItemRecord,
} from '../utils/academyLogic';
import {
  SITE_MEDIA_GALLERY_PRESETS,
  SITE_VIDEO_PRESETS,
  DEFAULT_ILU_LOGO_DATA_URL,
  TUITION_PACKAGES,
  INITIAL_PARTNER_INSTRUCTORS,
  INITIAL_PARTNER_INSTITUTIONS,
  INITIAL_STUDENT_TESTIMONIALS,
  type InstructorRecord,
  type StudentAttendanceRow,
  type ScheduledClassItem,
  type IluCarouselSlide,
} from '../data/seedData';
import { type OrderRecord } from './StudentAreaView';
import { ProductMultiImageEditor } from './ProductMultiImageEditor';
import { PlanVideoMediaEditor } from './PlanVideoMediaEditor';
import { CampaignSocialShareKit } from './CampaignSocialShareKit';

export interface ErpSyncAuditEntry {
  logId: string;
  syncType: ErpSyncType;
  recordsSynced: number;
  totalAmountKwanza: number;
  calungaEndpoint: string;
  status: 'sincronizado' | 'falha';
  createdAtLabel: string;
  checksum: string;
}

interface AdminBackofficeViewProps {
  session: UserSessionAccount | null;
  onOpenLogin: () => void;
  onQuickSwitchRole?: (role: 'aluno' | 'colaborador' | 'admin') => void;
  onImpersonateCollaborator?: (collab: CollaboratorAccount) => void;
  onReturnToFrontoffice?: () => void;
  // CMS Content & Images Props
  siteContent: SiteInstitutionalContent;
  onUpdateSiteContent: (patch: Partial<SiteInstitutionalContent>) => void;
  heroSlides: IluCarouselSlide[];
  effectiveHeroSlidesCount?: number;
  onUpdateHeroSlide: (slideId: string, patch: Partial<IluCarouselSlide>) => void;
  onAddHeroSlide: (newSlide: IluCarouselSlide) => void;
  onDeleteHeroSlide?: (slideId: string) => void;
  campaigns: PromotionCampaignOption[];
  onUpdateCampaign: (
    campaignId: string,
    patch: Partial<PromotionCampaignOption>
  ) => void;
  onAddCampaign: (newCampaign: PromotionCampaignOption) => void;
  onDeleteCampaign: (campaignId: string) => void;
  products: ProductItem[];
  onUpdateProduct: (productId: string, patch: Partial<ProductItem>) => void;
  onAddProduct: (newProduct: ProductItem) => void;
  schedule: ScheduledClassItem[];
  onUpdateScheduleCohort: (
    cohortId: string,
    patch: Partial<ScheduledClassItem>
  ) => void;
  // Collaborators & RBAC Access Props
  collaborators: CollaboratorAccount[];
  onAddCollaborator: (
    collab: Omit<CollaboratorAccount, 'id' | 'createdAtLabel'>
  ) => void;
  onUpdateCollaborator: (
    collabId: string,
    patch: Partial<CollaboratorAccount>
  ) => void;
  onDeleteCollaborator: (collabId: string) => void;
  // Academic, Treasury & ERP Props
  instructors: InstructorRecord[];
  onAddInstructor: (instructor: Omit<InstructorRecord, 'id'>) => void;
  onUpdateInstructor?: (
    instructorId: string,
    patch: Partial<InstructorRecord>
  ) => void;
  partnerInstructors?: InstructorRecord[];
  onAddPartnerInstructor?: (instructor: Omit<InstructorRecord, 'id'>) => void;
  onDeletePartnerInstructor?: (instructorId: string) => void;
  partnerInstitutions?: PartnerInstitutionRecord[];
  onAddPartnerInstitution?: (inst: PartnerInstitutionRecord) => void;
  onUpdatePartnerInstitution?: (
    instId: string,
    patch: Partial<PartnerInstitutionRecord>
  ) => void;
  onDeletePartnerInstitution?: (instId: string) => void;
  studentTestimonials?: StudentTestimonialRecord[];
  onAddStudentTestimonial?: (testimonial: StudentTestimonialRecord) => void;
  onToggleTestimonialApproval?: (testimonialId: string) => void;
  onToggleTestimonialHomeFeature?: (testimonialId: string) => void;
  onDeleteStudentTestimonial?: (testimonialId: string) => void;
  faqItems?: FaqItemRecord[];
  onAddFaqItem?: (faq: FaqItemRecord) => void;
  onToggleFaqItemPublished?: (faqId: string) => void;
  onDeleteFaqItem?: (faqId: string) => void;
  students: StudentAttendanceRow[];
  onUpdateStudent?: (
    studentId: string,
    patch: Partial<StudentAttendanceRow>
  ) => void;
  graduationLevels?: GraduationLevelDefinition[];
  onAddGraduationLevel?: (params: {
    label: string;
    category: GraduationLevelDefinition['category'];
  }) => void;
  onRemoveGraduationLevel?: (levelId: string) => void;
  onSendPaymentReminder: (studentId: string) => void;
  onSendBulkParentReports: () => void;
  orders: OrderRecord[];
  onMarkOrderPaid: (orderId: string) => void;
  erpSyncLogs: ErpSyncAuditEntry[];
  onTriggerCalungasoftSync: (payload: ErpSyncPayload) => void;
}

export const AdminBackofficeView: React.FC<AdminBackofficeViewProps> = ({
  session,
  onQuickSwitchRole,
  onImpersonateCollaborator,
  onReturnToFrontoffice,
  siteContent,
  onUpdateSiteContent,
  heroSlides,
  effectiveHeroSlidesCount,
  onUpdateHeroSlide,
  onAddHeroSlide,
  onDeleteHeroSlide,
  campaigns,
  onUpdateCampaign,
  onAddCampaign,
  onDeleteCampaign,
  products,
  onUpdateProduct,
  onAddProduct,
  schedule,
  onUpdateScheduleCohort,
  collaborators,
  onAddCollaborator,
  onUpdateCollaborator,
  onDeleteCollaborator,
  instructors,
  onAddInstructor,
  onUpdateInstructor,
  partnerInstructors = INITIAL_PARTNER_INSTRUCTORS,
  onAddPartnerInstructor,
  onDeletePartnerInstructor,
  partnerInstitutions = INITIAL_PARTNER_INSTITUTIONS,
  onAddPartnerInstitution,
  onUpdatePartnerInstitution,
  onDeletePartnerInstitution,
  studentTestimonials = INITIAL_STUDENT_TESTIMONIALS,
  onAddStudentTestimonial,
  onToggleTestimonialApproval,
  onToggleTestimonialHomeFeature,
  onDeleteStudentTestimonial,
  faqItems = INITIAL_FAQ_ITEMS,
  onAddFaqItem,
  onToggleFaqItemPublished,
  onDeleteFaqItem,
  students,
  onUpdateStudent,
  graduationLevels = INITIAL_GRADUATION_LEVELS,
  onAddGraduationLevel,
  onRemoveGraduationLevel,
  onSendPaymentReminder,
  onSendBulkParentReports,
  orders,
  onMarkOrderPaid,
  erpSyncLogs,
  onTriggerCalungasoftSync,
}) => {
  const [activeModule, setActiveModule] = useState<BackofficeModuleId>(
    'cms_conteudos_imagens'
  );

  // CMS Sub-section State
  const [cmsSectionTab, setCmsSectionTab] = useState<
    | 'catalogo_imagens'
    | 'carrossel_home'
    | 'textos_institucionais'
    | 'links_externos'
  >('catalogo_imagens');
  const [cmsCategoryFilter, setCmsCategoryFilter] = useState<
    'mensalidades' | 'servicos' | 'uniformes'
  >('mensalidades');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id || 'srv_02_baby_ballet'
  );
  const [selectedSlideId, setSelectedSlideId] = useState<string>(
    heroSlides[0]?.id || 'slide_1_manifesto_kilamba'
  );

  // Student Management Filters & Graduation Manager State
  const [studentTurmaFilter, setStudentTurmaFilter] = useState<string>('todas');
  const [studentModalityFilter, setStudentModalityFilter] =
    useState<string>('todas');
  const [studentGraduationFilter, setStudentGraduationFilter] =
    useState<string>('todas');
  const [studentSearchQuery, setStudentSearchQuery] = useState<string>('');
  const [isGraduationManagerOpen, setIsGraduationManagerOpen] =
    useState<boolean>(false);
  const [newGraduationLabel, setNewGraduationLabel] = useState<string>('');
  const [newGraduationCategory, setNewGraduationCategory] =
    useState<GraduationLevelDefinition['category']>('Capoeira');
  const [localGraduationLevels, setLocalGraduationLevels] = useState<
    GraduationLevelDefinition[]
  >(graduationLevels);
  const [studentAcademicFeedback, setStudentAcademicFeedback] = useState<
    string | null
  >(null);

  const effectiveGraduationLevels = onAddGraduationLevel
    ? graduationLevels
    : localGraduationLevels;

  const availableTurmaOptions = Array.from(
    new Set([
      ...schedule.map((c) => c.turmaLabel),
      ...students.map((s) => resolveStudentTurmaLabel(s)),
    ])
  ).filter(Boolean);

  const availableModalityOptions = Array.from(
    new Set([
      ...schedule.map((c) => c.modalityName),
      ...students.map((s) => s.modality),
    ])
  ).filter(Boolean);

  const availableGraduationOptions = Array.from(
    new Set([
      ...effectiveGraduationLevels.map((g) => g.label),
      ...students.map((s) => s.graduationCord),
    ])
  ).filter(Boolean);

  const filteredStudents = filterStudentsForBackoffice(students, {
    turmaFilter: studentTurmaFilter,
    modalityFilter: studentModalityFilter,
    graduationFilter: studentGraduationFilter,
    searchQuery: studentSearchQuery,
  });

  const handleCreateGraduationLevel = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newGraduationLabel.trim();
    if (!clean) return;
    if (onAddGraduationLevel) {
      onAddGraduationLevel({
        label: clean,
        category: newGraduationCategory,
      });
    } else {
      setLocalGraduationLevels((prev) =>
        addGraduationLevel(prev, {
          label: clean,
          category: newGraduationCategory,
        })
      );
    }
    setNewGraduationLabel('');
    setStudentAcademicFeedback(
      `Graduação "${clean}" (${newGraduationCategory}) adicionada à tabela oficial.`
    );
    setTimeout(() => setStudentAcademicFeedback(null), 3200);
  };

  const handleDeleteGraduationLevel = (level: GraduationLevelDefinition) => {
    if (onRemoveGraduationLevel) {
      onRemoveGraduationLevel(level.id);
    } else {
      setLocalGraduationLevels((prev) => removeGraduationLevel(prev, level.id));
    }
    setStudentAcademicFeedback(
      `Graduação "${level.label}" removida da lista.`
    );
    setTimeout(() => setStudentAcademicFeedback(null), 2800);
  };

  // Custom External Platform Links Form State
  const [newExtName, setNewExtName] = useState('');
  const [newExtUrl, setNewExtUrl] = useState('');
  const [newExtCategory, setNewExtCategory] =
    useState<ExternalPlatformLink['category']>('outro');
  const [newExtShowHeader, setNewExtShowHeader] = useState(false);
  const [newExtShowFooter, setNewExtShowFooter] = useState(true);
  const [extLinkFeedback, setExtLinkFeedback] = useState<string | null>(null);

  // Campaigns & Promotions Module State
  const editableCampaigns = campaigns.filter((c) => c.id !== 'nenhuma');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    editableCampaigns[0]?.id || 'lancamento'
  );
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);
  const [newCampName, setNewCampName] = useState('');
  const [newCampDiscount, setNewCampDiscount] = useState('25');
  const [newCampPromoCode, setNewCampPromoCode] = useState('');
  const [newCampStartsAt, setNewCampStartsAt] = useState('');
  const [newCampEndsAt, setNewCampEndsAt] = useState('');
  const [newCampHeadline, setNewCampHeadline] = useState('');
  const [newCampMessage, setNewCampMessage] = useState('');
  const [newCampCtaLabel, setNewCampCtaLabel] = useState('Aproveitar Promoção');
  const [newCampCtaTarget, setNewCampCtaTarget] = useState<
    '#planos-aulas' | '#pacotes-mensalidade' | '#artigos-loja' | 'external'
  >('#pacotes-mensalidade');
  const [newCampExternalUrl, setNewCampExternalUrl] = useState('');
  const [newCampPublishCarousel, setNewCampPublishCarousel] = useState(true);
  const [campaignFeedback, setCampaignFeedback] = useState<string | null>(null);

  const activeCampaign =
    editableCampaigns.find((c) => c.id === selectedCampaignId) ||
    editableCampaigns[0];
  const activeCampaignSchedule = activeCampaign
    ? evaluateCampaignScheduleStatus(activeCampaign)
    : null;
  const publishedCampaignsCount = editableCampaigns.filter(
    (c) =>
      Boolean(c.publishToCarousel) &&
      evaluateCampaignScheduleStatus(c).isLiveNow
  ).length;
  const scheduledCampaignsCount = editableCampaigns.filter(
    (c) => evaluateCampaignScheduleStatus(c).status === 'agendada'
  ).length;
  const socialQuickTargets = [
    {
      id: 'instagram',
      label: 'Instagram',
      url: buildSocialProfileExternalUrl('instagram', siteContent.instagramUrl),
    },
    {
      id: 'facebook',
      label: 'Facebook',
      url: buildSocialProfileExternalUrl('facebook', siteContent.facebookUrl),
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      url: buildSocialProfileExternalUrl('tiktok', siteContent.tiktokUrl),
    },
    {
      id: 'youtube',
      label: 'YouTube',
      url: buildSocialProfileExternalUrl('youtube', siteContent.youtubeUrl),
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      url: buildWhatsAppExternalUrl(
        siteContent,
        `Olá ${siteContent.brandName}, gostaria de saber mais sobre a campanha em destaque no site.`
      ),
    },
  ].filter((item): item is { id: string; label: string; url: string } =>
    Boolean(item.url)
  );

  // New Product Creation Modal/Drawer state inside CMS
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<
    'mensalidades' | 'servicos' | 'uniformes'
  >('mensalidades');
  const [newProdAgeGroup, setNewProdAgeGroup] =
    useState<PlanAgeGroup>('adultos');
  const [newProdPrice, setNewProdPrice] = useState('25000');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImageUrls, setNewProdImageUrls] = useState<string[]>([
    SITE_MEDIA_GALLERY_PRESETS[0].imageUrl,
  ]);
  const [newProdMediaType, setNewProdMediaType] = useState<'image' | 'video'>(
    'video'
  );
  const [newProdVideoUrl, setNewProdVideoUrl] = useState<string>(
    SITE_VIDEO_PRESETS[0].videoUrl
  );
  const [newProdVideoDuration, setNewProdVideoDuration] = useState<string>(
    SITE_VIDEO_PRESETS[0].durationLabel
  );
  const [newProdVideoExcerptCaption, setNewProdVideoExcerptCaption] =
    useState<string>(SITE_VIDEO_PRESETS[0].excerptCaption || '');

  // Collaborator Creation Form State
  const [newCollabName, setNewCollabName] = useState('');
  const [newCollabEmail, setNewCollabEmail] = useState('');
  const [newCollabRoleTitle, setNewCollabRoleTitle] = useState(
    'Gestor de Conteúdos & Atendimento'
  );
  const [newCollabRole, setNewCollabRole] = useState<'colaborador' | 'admin'>(
    'colaborador'
  );
  const [newCollabPerms, setNewCollabPerms] = useState<CollaboratorPermissions>({
    canManageSiteContent: true,
    canManageAttendanceAndClasses: true,
    canReconcileMulticaixaOrders: true,
    canViewStaffDirectory: true,
    canManageErpAndPayroll: false,
    canManageStaffAccess: false,
  });

  // ERP & Instructor Form State
  const [selectedSyncScope, setSelectedSyncScope] = useState<ErpSyncType>(
    'facturacao_multicaixa'
  );
  const erpProviderId = siteContent.erpProviderId || 'personalizado';
  const erpProviderPreset =
    ERP_PROVIDER_PRESETS.find((p) => p.id === erpProviderId) ||
    ERP_PROVIDER_PRESETS[0];
  const activeErpDisplayName =
    (siteContent.erpProviderName || '').trim() ||
    (erpProviderId !== 'personalizado'
      ? erpProviderPreset.name
      : 'ERP Externo (Em Aberto)');
  const erpApiUrl = siteContent.erpPortalUrl || '';
  const setErpApiUrl = (val: string) =>
    onUpdateSiteContent({ erpPortalUrl: val });
  const [erpCompanyNif, setErpCompanyNif] = useState('5409128310');
  const [autoParentReportDay, setAutoParentReportDay] = useState(
    'Dia 01 de cada mês às 08:00'
  );
  const [lastSyncPayload, setLastSyncPayload] =
    useState<ErpSyncPayload | null>(null);

  const [newInstName, setNewInstName] = useState('');
  const [newInstTitle, setNewInstTitle] = useState(
    'Professor — Capoeira & Acrobacia'
  );
  const [newInstSpecialty, setNewInstSpecialty] = useState(
    'Regional, Floreios e Maculelê'
  );
  const [newInstHonorarium, setNewInstHonorarium] = useState('190000');
  const [newInstBio, setNewInstBio] = useState('');
  const [newInstCredentials, setNewInstCredentials] = useState('');
  const [newInstPhotoUrl, setNewInstPhotoUrl] = useState('');

  // Sub-tab inside Module 6 (Corpo Docente, Parceiros, Testemunhos & FAQ)
  const [communityAdminTab, setCommunityAdminTab] = useState<
    | 'professores_ilu'
    | 'parceiros_instituicoes'
    | 'testemunhos_alunos'
    | 'faq_perguntas'
  >('professores_ilu');

  // Partner Instructor Form State
  const [newPartnerProfName, setNewPartnerProfName] = useState('');
  const [newPartnerProfTitle, setNewPartnerProfTitle] = useState(
    'Mestre / Professor Parceiro Convidado'
  );
  const [newPartnerProfOrigin, setNewPartnerProfOrigin] = useState(
    'Escola de Capoeira Rabo de Arraia'
  );
  const [newPartnerProfSpecialty, setNewPartnerProfSpecialty] = useState(
    'Rodas de Intercâmbio, Oficinas Técnicas & Batizados'
  );
  const [newPartnerProfBio, setNewPartnerProfBio] = useState('');

  // Partner Institution (Non-Client) Form State
  const [newPartnerInstName, setNewPartnerInstName] = useState('');
  const [newPartnerInstCategory, setNewPartnerInstCategory] = useState(
    'Escola Parceira de Capoeira & Cultura'
  );
  const [newPartnerInstFocus, setNewPartnerInstFocus] = useState(
    'Capoeira, Rodas Conjuntas & Preservação Cultural'
  );
  const [newPartnerInstLocation, setNewPartnerInstLocation] =
    useState('Luanda, Angola');
  const [newPartnerInstDesc, setNewPartnerInstDesc] = useState('');
  const [newPartnerInstScope, setNewPartnerInstScope] = useState(
    'Rodas de intercâmbio, presença em batizados e oficinas pedagógicas conjuntas.'
  );
  const [newPartnerInstFeatured, setNewPartnerInstFeatured] = useState(false);

  // Admin Testimonial Creation State
  const [adminTestName, setAdminTestName] = useState('');
  const [adminTestRole, setAdminTestRole] = useState(
    'Aluno(a) Adulto · Ilu Academy'
  );
  const [adminTestModality, setAdminTestModality] = useState(
    'Capoeira Adulto & Flexibilidade'
  );
  const [adminTestQuote, setAdminTestQuote] = useState('');
  const [adminTestBadge, setAdminTestBadge] = useState(
    'Experiência Verificada'
  );

  // Admin FAQ Creation State
  const [newFaqCategory, setNewFaqCategory] = useState<
    Exclude<FaqCategoryId, 'todas'>
  >('matriculas_pagamentos');
  const [newFaqQuestion, setNewFaqQuestion] = useState('');
  const [newFaqAnswer, setNewFaqAnswer] = useState('');
  const [newFaqBadge, setNewFaqBadge] = useState('');

  const [communityAdminFeedback, setCommunityAdminFeedback] = useState<
    string | null
  >(null);

  const permissions = evaluateAccessPermissions(session, collaborators);
  const currentModuleAccess = canAccessBackofficeModule(
    session,
    activeModule,
    collaborators
  );

  // Common users have zero knowledge of Backoffice; if rendered without permission, return null
  if (!permissions.canAccessBackoffice) {
    return null;
  }

  const totalRevenueKwanza = orders.reduce((acc, o) => acc + o.totalKwanza, 0);
  const totalPayrollKwanza = instructors.reduce(
    (acc, inst) => acc + inst.monthlyHonorariumKwanza,
    0
  );
  const pendingStudentsCount = students.filter(
    (s) => s.tuitionStatus !== 'regular'
  ).length;

  const filteredCmsProducts = products.filter((p) =>
    cmsCategoryFilter === 'uniformes'
      ? p.category === 'uniformes' || p.category === 'equipamentos'
      : p.category === cmsCategoryFilter
  );

  const activeCmsProduct =
    products.find((p) => p.id === selectedProductId) ||
    filteredCmsProducts[0] ||
    products[0];

  const linkedCohorts = schedule.filter(
    (c) =>
      c.serviceId === activeCmsProduct?.id ||
      (activeCmsProduct?.linkedModalityKey &&
        c.modalityKey === activeCmsProduct.linkedModalityKey)
  );

  const activeCmsSlide =
    heroSlides.find((s) => s.id === selectedSlideId) || heroSlides[0];

  const handleImageFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const createdId = `cms_item_${Date.now()}`;
    const cleanedNewImages = newProdImageUrls
      .map((u) => u.trim())
      .filter((u) => u.length > 0)
      .slice(0, 5);
    const finalImages =
      cleanedNewImages.length > 0
        ? cleanedNewImages
        : [SITE_MEDIA_GALLERY_PRESETS[0].imageUrl];

    const newItem: ProductItem = {
      id: createdId,
      sku: `ILU-CMS-${Date.now().toString().slice(-4)}`,
      name: newProdName.trim(),
      category: newProdCategory,
      categoryLabel:
        newProdCategory === 'mensalidades'
          ? newProdAgeGroup === 'criancas'
            ? 'Plano Infantil'
            : newProdAgeGroup === 'juvenis'
            ? 'Plano Juvenil'
            : 'Plano Adulto'
          : newProdCategory === 'servicos'
          ? 'Serviço & Experiência'
          : 'Uniformes & Treino',
      priceKwanza: Math.max(0, parseInt(newProdPrice, 10) || 25000),
      unitLabel: newProdCategory === 'mensalidades' ? 'mês' : 'unidade',
      description:
        newProdDesc.trim() ||
        'Prática de saúde, movimento e bem-estar na Ilu Academy.',
      imageUrl: finalImages[0],
      imageUrls: finalImages,
      mediaType:
        newProdCategory === 'mensalidades' ? newProdMediaType : 'image',
      videoUrl:
        newProdCategory === 'mensalidades' && newProdMediaType === 'video'
          ? newProdVideoUrl.trim() || undefined
          : undefined,
      videoDurationLabel:
        newProdCategory === 'mensalidades' && newProdMediaType === 'video'
          ? newProdVideoDuration.trim() || undefined
          : undefined,
      videoExcerptCaption:
        newProdCategory === 'mensalidades' && newProdMediaType === 'video'
          ? newProdVideoExcerptCaption.trim() || undefined
          : undefined,
      stockStatus: 'Disponível',
      ageGroup:
        newProdCategory === 'mensalidades' ? newProdAgeGroup : undefined,
      serviceClassification:
        newProdCategory === 'servicos' ? 'experiencia_avulso' : undefined,
    };
    onAddProduct(newItem);
    setSelectedProductId(createdId);
    setCmsCategoryFilter(newProdCategory);
    setNewProdName('');
    setNewProdDesc('');
    setNewProdImageUrls([SITE_MEDIA_GALLERY_PRESETS[0].imageUrl]);
    setNewProdMediaType('video');
    setNewProdVideoUrl(SITE_VIDEO_PRESETS[0].videoUrl);
    setNewProdVideoDuration(SITE_VIDEO_PRESETS[0].durationLabel);
    setNewProdVideoExcerptCaption(SITE_VIDEO_PRESETS[0].excerptCaption || '');
    setIsCreatingProduct(false);
  };

  const handleCreateCollaborator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permissions.canManageStaffAccess) return;
    if (!newCollabName.trim() || !newCollabEmail.trim()) return;

    const effectivePerms: CollaboratorPermissions =
      newCollabRole === 'admin'
        ? {
            canManageSiteContent: true,
            canManageAttendanceAndClasses: true,
            canReconcileMulticaixaOrders: true,
            canViewStaffDirectory: true,
            canManageErpAndPayroll: true,
            canManageStaffAccess: true,
          }
        : newCollabPerms;

    onAddCollaborator({
      name: newCollabName.trim(),
      email: newCollabEmail.trim().toLowerCase(),
      roleTitle: newCollabRoleTitle.trim() || 'Colaborador Operacional',
      role: newCollabRole,
      status: 'ativo',
      permissions: effectivePerms,
    });

    setNewCollabName('');
    setNewCollabEmail('');
  };

  const handleToggleCollabPermission = (
    collab: CollaboratorAccount,
    permKey: keyof CollaboratorPermissions
  ) => {
    if (!permissions.canManageStaffAccess) return;
    onUpdateCollaborator(collab.id, {
      permissions: {
        ...collab.permissions,
        [permKey]: !collab.permissions[permKey],
      },
    });
  };

  const handleRunErpSync = (overrideScope?: ErpSyncType) => {
    if (!permissions.canManageErpAndPayroll) return;
    const scope = overrideScope || selectedSyncScope;
    const campaignPricingRules =
      scope === 'campanhas_precos'
        ? buildErpCampaignPricingRules(editableCampaigns, TUITION_PACKAGES)
        : undefined;

    const recordsCount =
      scope === 'campanhas_precos'
        ? campaignPricingRules?.length ?? 0
        : scope === 'folha_professores'
          ? instructors.length
          : scope === 'facturacao_multicaixa'
            ? orders.length
            : students.length;

    const totalAmount =
      scope === 'campanhas_precos'
        ? (campaignPricingRules || []).reduce(
            (acc, rule) =>
              acc +
              (rule.samplePackagePricesKwanza[0]?.promotionalPriceKwanza ?? 0),
            0
          )
        : scope === 'folha_professores'
          ? totalPayrollKwanza
          : scope === 'facturacao_multicaixa'
            ? totalRevenueKwanza
            : students.reduce((acc, s) => acc + s.tuitionAmountKwanza, 0);

    const payload = buildErpSyncPayload({
      syncType: scope,
      recordsCount,
      totalAmountKwanza: totalAmount,
      providerId: erpProviderId,
      providerName: activeErpDisplayName,
      baseUrl: erpApiUrl,
      companyNif: erpCompanyNif,
      campaignPricingRules,
    });

    setLastSyncPayload(payload);
    onTriggerCalungasoftSync(payload);
    return payload;
  };

  const handleCreateInstructor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permissions.canManageErpAndPayroll || !newInstName.trim()) return;
    const honorarium = Math.max(
      50000,
      parseInt(newInstHonorarium, 10) || 180000
    );
    onAddInstructor({
      name: newInstName.trim(),
      title: newInstTitle.trim(),
      specialty: newInstSpecialty.trim(),
      activeClassesCount: 4,
      monthlyHonorariumKwanza: honorarium,
      erpStaffCode: `CAL-RH-00${instructors.length + 1}`,
      status: 'Ativo',
      affiliationType: 'professor_ilu',
      originInstitution: 'Ilu Academy — Corpo Docente Residente',
      credentialsLabel:
        newInstCredentials.trim() || 'Docente Certificado Ilu Academy',
      bio:
        newInstBio.trim() ||
        'Integra o corpo docente residente da Ilu Academy nas turmas regulares.',
      avatarOrPhotoUrl: newInstPhotoUrl.trim() || undefined,
    });
    setNewInstName('');
    setNewInstBio('');
    setNewInstCredentials('');
    setNewInstPhotoUrl('');
    setCommunityAdminFeedback(
      'Novo professor residente adicionado ao corpo docente da Ilu Academy.'
    );
  };

  const handleCreatePartnerInstructor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerProfName.trim()) return;
    onAddPartnerInstructor?.({
      name: newPartnerProfName.trim(),
      title: newPartnerProfTitle.trim() || 'Professor Parceiro Convidado',
      specialty:
        newPartnerProfSpecialty.trim() || 'Intercâmbio Técnico & Cultural',
      activeClassesCount: 2,
      monthlyHonorariumKwanza: 0,
      erpStaffCode: `PARC-EXT-00${partnerInstructors.length + 1}`,
      status: 'Convidado / Intercâmbio',
      affiliationType: 'professor_parceiro',
      originInstitution:
        newPartnerProfOrigin.trim() || 'Instituição Parceira Cultural',
      credentialsLabel: `Parceiro Convidado · ${
        newPartnerProfOrigin.trim() || 'Intercâmbio'
      }`,
      bio:
        newPartnerProfBio.trim() ||
        'Colabora em rodas conjuntas, oficinas sazonais e bancas de graduação da Ilu Academy.',
    });
    setNewPartnerProfName('');
    setNewPartnerProfBio('');
    setCommunityAdminFeedback(
      'Novo professor parceiro registado no separador Professores & Parceiros.'
    );
  };

  const handleCreatePartnerInstitution = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createPartnerInstitutionRecord({
      name: newPartnerInstName,
      categoryLabel: newPartnerInstCategory,
      disciplineFocus: newPartnerInstFocus,
      location: newPartnerInstLocation,
      description: newPartnerInstDesc,
      collaborationScope: newPartnerInstScope,
      featured: newPartnerInstFeatured,
    });
    if (!res.ok || !res.record) {
      setCommunityAdminFeedback(res.error || 'Verifique os dados da instituição.');
      return;
    }
    onAddPartnerInstitution?.(res.record);
    setNewPartnerInstName('');
    setNewPartnerInstDesc('');
    setNewPartnerInstFeatured(false);
    setCommunityAdminFeedback(
      `Instituição parceira não-cliente "${res.record.name}" adicionada com sucesso.`
    );
  };

  const handleCreateAdminTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createStudentTestimonialRecord({
      authorName: adminTestName,
      authorRoleLabel: adminTestRole,
      modalityLabel: adminTestModality,
      quote: adminTestQuote,
      rating: 5,
      highlightBadge: adminTestBadge,
      approved: true,
      featuredOnHome: true,
    });
    if (!res.ok || !res.record) {
      setCommunityAdminFeedback(res.error || 'Verifique os dados do testemunho.');
      return;
    }
    onAddStudentTestimonial?.(res.record);
    setAdminTestName('');
    setAdminTestQuote('');
    setCommunityAdminFeedback(
      `Testemunho de "${res.record.authorName}" publicado e destacado na Home.`
    );
  };

  const backofficeModules: {
    id: BackofficeModuleId;
    label: string;
    accessBadge: string;
    isLocked: boolean;
  }[] = [
    {
      id: 'cms_conteudos_imagens',
      label: '1. Conteúdos & Imagens do Site (CMS)',
      accessBadge: permissions.canManageSiteContent
        ? 'Editor CMS Ativo'
        : 'Sem Permissão CMS',
      isLocked: !permissions.canManageSiteContent,
    },
    {
      id: 'campanhas_promocoes',
      label: `2. Campanhas & Promoções → Carrossel (${publishedCampaignsCount} no ar)`,
      accessBadge: permissions.canManageSiteContent
        ? 'Carrossel & Descontos'
        : 'Sem Permissão CMS',
      isLocked: !permissions.canManageSiteContent,
    },
    {
      id: 'acessos_colaboradores',
      label: '3. Colaboradores & Definir Acessos',
      accessBadge: permissions.canManageStaffAccess
        ? 'Gestão de Acessos'
        : 'Exclusivo Admin',
      isLocked: !permissions.canManageStaffAccess,
    },
    {
      id: 'operacao_pedagogica',
      label: '4. Alunos, Assiduidade & Mensalidades',
      accessBadge: permissions.canManageAttendanceAndClasses
        ? 'Acesso Operacional'
        : 'Restrito',
      isLocked: !permissions.canManageAttendanceAndClasses,
    },
    {
      id: 'secretaria_tesouraria',
      label: '5. Secretaria & Referências Multicaixa',
      accessBadge: permissions.canReconcileMulticaixaOrders
        ? 'Secretaria Ativa'
        : 'Restrito',
      isLocked: !permissions.canReconcileMulticaixaOrders,
    },
    {
      id: 'corpo_docente_rh',
      label: '6. Corpo Docente, Parceiros & Testemunhos',
      accessBadge: permissions.canManageErpAndPayroll
        ? 'RH, Parceiros & Mural'
        : 'Gestão Comunidade',
      isLocked:
        !permissions.canViewStaffDirectory &&
        !permissions.canManageErpAndPayroll &&
        !permissions.canManageSiteContent,
    },
    {
      id: 'erp_acessos_admin',
      label: '7. Conector API ERP (Aberto)',
      accessBadge: 'Exclusivo Admin',
      isLocked: !permissions.canManageErpAndPayroll,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Staff Control Bar (Visible ONLY inside Backoffice for Admins & Collaborators) */}
      <div className="bg-stone-900 text-white rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`px-3 py-1 rounded-md text-xs font-bold inline-flex items-center gap-1.5 ${
              session?.role === 'admin'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {session?.role === 'admin'
                ? 'BACKOFFICE · PERFIL ADMINISTRADOR (ACESSO TOTAL)'
                : 'BACKOFFICE · PERFIL COLABORADOR (ACESSO PERSONALIZADO)'}
            </span>
          </span>
          <span className="text-xs text-stone-300">
            Sessão Ativa:{' '}
            <strong className="text-white">{session?.displayName}</strong> (
            {session?.email})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onQuickSwitchRole && (
            <div className="flex items-center gap-1.5 bg-stone-800 p-1 rounded-lg border border-stone-700 text-xs">
              <span className="px-2 text-stone-400 font-medium">
                Testar Vista:
              </span>
              <button
                type="button"
                onClick={() => onQuickSwitchRole('admin')}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  session?.role === 'admin'
                    ? 'bg-emerald-600 text-white'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                Administrador
              </button>
              <button
                type="button"
                onClick={() => onQuickSwitchRole('colaborador')}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  session?.role === 'colaborador'
                    ? 'bg-amber-600 text-white'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                Colaborador
              </button>
            </div>
          )}

          {onReturnToFrontoffice && (
            <button
              type="button"
              onClick={onReturnToFrontoffice}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Ver Site Atualizado (Loja Ilu)</span>
            </button>
          )}
        </div>
      </div>

      {/* Backoffice Header & Quick KPIs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
            Recurso Interno Exclusivo · Invisível para Utilizadores Comuns
          </p>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-stone-900">
            Backoffice — Gestão de Conteúdos, Imagens, Acessos &amp; Operação
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-3xl">
            Atualize textos, fotografias, preços, vagas e slides do site em tempo
            real, e crie ou defina permissões granulares para cada colaborador da
            Ilu Academy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <div className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs">
            <span className="text-stone-500">Catálogo Ativo:</span>{' '}
            <strong className="font-mono text-stone-900">
              {products.length} itens
            </strong>
          </div>
          <div className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs">
            <span className="text-stone-500">Equipa Backoffice:</span>{' '}
            <strong className="font-mono text-emerald-700">
              {collaborators.filter((c) => c.status === 'ativo').length} ativos
            </strong>
          </div>
          <div className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs">
            <span className="text-stone-500">Receita Multicaixa:</span>{' '}
            <strong className="font-mono text-stone-900">
              {permissions.canViewFinancialTotals
                ? formatKwanza(totalRevenueKwanza)
                : 'Restrito Admin'}
            </strong>
          </div>
        </div>
      </div>

      {/* Backoffice 6-Module Navigation Grid */}
      <div
        role="tablist"
        aria-label="Módulos do Backoffice com Controlo de Acesso"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
      >
        {backofficeModules.map((mod) => {
          const isSelected = activeModule === mod.id;
          return (
            <button
              key={mod.id}
              role="tab"
              aria-selected={isSelected}
              type="button"
              onClick={() => setActiveModule(mod.id)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                isSelected
                  ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                  : 'bg-white text-stone-900 border-stone-200 hover:border-stone-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                    isSelected
                      ? 'bg-amber-500/20 text-amber-300'
                      : mod.isLocked
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {mod.accessBadge}
                </span>
                {mod.isLocked && (
                  <Lock
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected ? 'text-amber-300' : 'text-amber-700'
                    }`}
                  />
                )}
              </div>
              <span className="text-xs font-bold leading-snug">{mod.label}</span>
            </button>
          );
        })}
      </div>

      {/* Guard if current collaborator has a specific module disabled */}
      {!currentModuleAccess.allowed ? (
        <section className="bg-white border-2 border-amber-600/40 rounded-xl p-7 space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-800 uppercase">
                Permissão Requerida: {currentModuleAccess.requiredRoleLabel}
              </p>
              <h2 className="text-lg font-display font-bold text-stone-900">
                Módulo Restrito para o Seu Perfil Atual
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {currentModuleAccess.restrictionReason}
              </p>
            </div>
          </div>

          {onQuickSwitchRole && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onQuickSwitchRole('admin')}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Alternar para Administrador (Desbloquear Todos os Módulos)</span>
              </button>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* =================================================================
              MODULE 1: CMS — CONTEÚDOS, TEXTOS & IMAGENS DO SITE
             ================================================================= */}
          {activeModule === 'cms_conteudos_imagens' && (
            <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800">
                    Gestão de Conteúdos &amp; Multimédia (CMS em Tempo Real)
                  </p>
                  <h2 className="text-lg font-display font-bold text-stone-900">
                    Atualizar Textos, Fotografias, Preços, Horários e Vagas do Site
                  </h2>
                </div>

                {/* CMS Sub-navigation */}
                <div className="flex flex-wrap items-center gap-1.5 bg-stone-100 p-1 rounded-lg">
                  {[
                    {
                      id: 'catalogo_imagens' as const,
                      label: 'Planos, Serviços & Uniformes (Imagens/Textos)',
                    },
                    {
                      id: 'carrossel_home' as const,
                      label: `Carrossel da Home (${heroSlides.length} Slides)`,
                    },
                    {
                      id: 'textos_institucionais' as const,
                      label: 'Identidade & Textos Globais',
                    },
                    {
                      id: 'links_externos' as const,
                      label: 'Links & Plataformas Externas',
                    },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setCmsSectionTab(sub.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                        cmsSectionTab === sub.id
                          ? 'bg-stone-900 text-white shadow-2xs'
                          : 'text-stone-700 hover:text-stone-900'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* SUB-TAB 1A: CATÁLOGO DE PLANOS, SERVIÇOS E UNIFORMES (TEXTOS, IMAGENS, HORÁRIOS & VAGAS) */}
              {cmsSectionTab === 'catalogo_imagens' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        {
                          id: 'mensalidades' as const,
                          label: `Planos de Aulas (${
                            products.filter((p) => p.category === 'mensalidades')
                              .length
                          })`,
                        },
                        {
                          id: 'servicos' as const,
                          label: `Experiências, Arrendamento & Sazonais (${
                            products.filter((p) => p.category === 'servicos')
                              .length
                          })`,
                        },
                        {
                          id: 'uniformes' as const,
                          label: `Uniformes & Equipamentos (${
                            products.filter(
                              (p) =>
                                p.category === 'uniformes' ||
                                p.category === 'equipamentos'
                            ).length
                          })`,
                        },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCmsCategoryFilter(cat.id);
                            const firstMatch = products.find((p) =>
                              cat.id === 'uniformes'
                                ? p.category === 'uniformes' ||
                                  p.category === 'equipamentos'
                                : p.category === cat.id
                            );
                            if (firstMatch) setSelectedProductId(firstMatch.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            cmsCategoryFilter === cat.id
                              ? 'bg-amber-700 text-white border-amber-700'
                              : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsCreatingProduct((prev) => !prev)}
                      className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        {isCreatingProduct
                          ? 'Fechar Criação'
                          : 'Adicionar Novo Plano / Artigo'}
                      </span>
                    </button>
                  </div>

                  {/* Create New Item Form */}
                  {isCreatingProduct && (
                    <form
                      onSubmit={handleCreateNewProduct}
                      className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-4"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                        Criar Novo Plano de Aula, Serviço ou Uniforme no Site
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <label
                            htmlFor="new-prod-name"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Título / Nome no Site
                          </label>
                          <input
                            id="new-prod-name"
                            type="text"
                            required
                            placeholder="Ex: Afro-Contemporâneo Avançado"
                            value={newProdName}
                            onChange={(e) => setNewProdName(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="new-prod-cat"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Secção do Site
                          </label>
                          <select
                            id="new-prod-cat"
                            value={newProdCategory}
                            onChange={(e) =>
                              setNewProdCategory(
                                e.target.value as
                                  | 'mensalidades'
                                  | 'servicos'
                                  | 'uniformes'
                              )
                            }
                            className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                          >
                            <option value="mensalidades">Planos de Aulas</option>
                            <option value="servicos">
                              Experiências / Arrendamento
                            </option>
                            <option value="uniformes">
                              Uniformes &amp; Equipamentos
                            </option>
                          </select>
                        </div>
                        {newProdCategory === 'mensalidades' && (
                          <div>
                            <label
                              htmlFor="new-prod-age"
                              className="block text-xs font-semibold text-stone-700 mb-1"
                            >
                              Categoria (Criança / Juvenil / Adulto)
                            </label>
                            <select
                              id="new-prod-age"
                              value={newProdAgeGroup}
                              onChange={(e) =>
                                setNewProdAgeGroup(
                                  e.target.value as PlanAgeGroup
                                )
                              }
                              className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                            >
                              <option value="criancas">Criança (Infantil)</option>
                              <option value="juvenis">Juvenil</option>
                              <option value="adultos">Adulto</option>
                            </select>
                          </div>
                        )}
                        <div>
                          <label
                            htmlFor="new-prod-price"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Valor (AKZ)
                          </label>
                          <input
                            id="new-prod-price"
                            type="number"
                            min={0}
                            required
                            value={newProdPrice}
                            onChange={(e) => setNewProdPrice(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-stone-300 rounded-lg"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor="new-prod-desc"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Descrição apresentada no cartão
                          </label>
                          <input
                            id="new-prod-desc"
                            type="text"
                            required
                            placeholder="Descrição concisa do artigo ou prática..."
                            value={newProdDesc}
                            onChange={(e) => setNewProdDesc(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                          />
                        </div>

                        {newProdCategory === 'mensalidades' && (
                          <PlanVideoMediaEditor
                            idPrefix="new-prod"
                            plan={{
                              id: 'new_prod_preview',
                              name: newProdName || 'Novo Plano de Aula',
                              categoryLabel: 'Plano de Aula',
                              priceKwanza: parseInt(newProdPrice, 10) || 25000,
                              description: newProdDesc,
                              imageUrl:
                                newProdImageUrls[0] ||
                                SITE_MEDIA_GALLERY_PRESETS[0].imageUrl,
                              mediaType: newProdMediaType,
                              videoUrl: newProdVideoUrl,
                              videoDurationLabel: newProdVideoDuration,
                              videoExcerptCaption: newProdVideoExcerptCaption,
                            }}
                            presets={SITE_VIDEO_PRESETS}
                            onChangeVideo={(patch) => {
                              setNewProdMediaType(patch.mediaType);
                              setNewProdVideoUrl(patch.videoUrl || '');
                              setNewProdVideoDuration(
                                patch.videoDurationLabel || ''
                              );
                              setNewProdVideoExcerptCaption(
                                patch.videoExcerptCaption || ''
                              );
                            }}
                            compact
                          />
                        )}

                        <ProductMultiImageEditor
                          idPrefix="new-prod"
                          productName={newProdName || 'Novo Artigo'}
                          images={newProdImageUrls}
                          presets={SITE_MEDIA_GALLERY_PRESETS}
                          onChangeImages={setNewProdImageUrls}
                          compact
                        />
                      </div>

                      <button
                        type="submit"
                        className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Publicar Novo Item no Site</span>
                      </button>
                    </form>
                  )}

                  {/* Two-Column CMS Editor: Left = Item List, Right = Live Editor & Image Manager */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column: Selectable Item List */}
                    <div className="lg:col-span-4 border border-stone-200 rounded-xl overflow-hidden bg-stone-50/50">
                      <div className="px-3.5 py-2.5 bg-stone-100 border-b border-stone-200 text-xs font-bold text-stone-700">
                        Selecione o Cartão / Conteúdo para Editar (
                        {filteredCmsProducts.length})
                      </div>
                      <div className="max-h-[460px] overflow-y-auto divide-y divide-stone-200/70">
                        {filteredCmsProducts.map((item) => {
                          const isSelected =
                            activeCmsProduct?.id === item.id;
                          const itemGallery = getProductGalleryImages(item);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedProductId(item.id)}
                              className={`w-full text-left p-3 flex items-center gap-3 transition-colors ${
                                isSelected
                                  ? 'bg-stone-900 text-white'
                                  : 'hover:bg-white text-stone-800'
                              }`}
                            >
                              <div className="relative shrink-0">
                                <img
                                  src={itemGallery[0] || item.imageUrl}
                                  alt={item.name}
                                  className="w-11 h-11 rounded-lg object-cover border border-stone-300/50 bg-stone-800"
                                />
                                {hasActivePlanVideo(item) ? (
                                  <span className="absolute -bottom-1 -right-1 px-1 py-0 text-[9px] font-mono font-bold bg-stone-900 text-amber-300 border border-amber-400/50 rounded">
                                    Excerto
                                  </span>
                                ) : itemGallery.length > 1 ? (
                                  <span className="absolute -bottom-1 -right-1 px-1 py-0 text-[9px] font-mono font-bold bg-amber-600 text-white rounded">
                                    {itemGallery.length}/5
                                  </span>
                                ) : null}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold truncate">
                                  {item.name}
                                </p>
                                <p
                                  className={`text-[11px] truncate ${
                                    isSelected
                                      ? 'text-amber-300'
                                      : 'text-stone-500'
                                  }`}
                                >
                                  {item.ageGroup === 'criancas'
                                    ? 'Categoria: Criança'
                                    : item.ageGroup === 'juvenis'
                                    ? 'Categoria: Juvenil'
                                    : item.ageGroup === 'adultos'
                                    ? 'Categoria: Adulto'
                                    : item.categoryLabel}{' '}
                                  · {formatKwanza(item.priceKwanza)}
                                  {hasActivePlanVideo(item)
                                    ? ' · Excerto de aula'
                                    : itemGallery.length > 1
                                    ? ` · ${itemGallery.length} fotos`
                                    : ''}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right Column: Live Content, Short Video, Image & Schedule Editor */}
                    {activeCmsProduct && (
                      <div className="lg:col-span-8 border border-stone-200 rounded-xl p-5 space-y-5 bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                          <div>
                            <span className="text-[11px] font-mono text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                              ID: {activeCmsProduct.id}
                            </span>
                            <h3 className="text-base font-display font-bold text-stone-900 mt-1">
                              Editar Conteúdo, Excerto de Aula &amp; Imagem: {activeCmsProduct.name}
                            </h3>
                          </div>
                          <span className="text-xs text-emerald-700 font-semibold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Alterações aplicadas em tempo real no site</span>
                          </span>
                        </div>

                        {/* Short Video Presentation Editor for Class Plans & Services */}
                        {(activeCmsProduct.category === 'mensalidades' ||
                          activeCmsProduct.category === 'servicos') && (
                          <PlanVideoMediaEditor
                            key={`video-${activeCmsProduct.id}`}
                            idPrefix="cms-product"
                            plan={activeCmsProduct}
                            presets={SITE_VIDEO_PRESETS}
                            onChangeVideo={(patch) =>
                              onUpdateProduct(activeCmsProduct.id, {
                                mediaType: patch.mediaType,
                                videoUrl: patch.videoUrl,
                                videoDurationLabel: patch.videoDurationLabel,
                                videoExcerptCaption: patch.videoExcerptCaption,
                              })
                            }
                          />
                        )}

                        {/* Multi-Image Live Card Preview + Poster / Up to 5 Photos Gallery Editor */}
                        <ProductMultiImageEditor
                          key={activeCmsProduct.id}
                          idPrefix="cms-product"
                          productName={activeCmsProduct.name}
                          images={getProductGalleryImages(activeCmsProduct)}
                          presets={SITE_MEDIA_GALLERY_PRESETS}
                          onChangeImages={(nextImages) =>
                            onUpdateProduct(activeCmsProduct.id, {
                              imageUrl: nextImages[0] || activeCmsProduct.imageUrl,
                              imageUrls: nextImages,
                            })
                          }
                        />

                        {/* Text & Category Fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2">
                            <label
                              htmlFor="cms-product-name"
                              className="block text-xs font-semibold text-stone-700 mb-1"
                            >
                              Título / Nome do Serviço ou Artigo
                            </label>
                            <input
                              id="cms-product-name"
                              type="text"
                              value={activeCmsProduct.name}
                              onChange={(e) =>
                                onUpdateProduct(activeCmsProduct.id, {
                                  name: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="cms-product-price"
                              className="block text-xs font-semibold text-stone-700 mb-1"
                            >
                              Preço / Mensalidade (AKZ)
                            </label>
                            <input
                              id="cms-product-price"
                              type="number"
                              min={0}
                              value={activeCmsProduct.priceKwanza}
                              onChange={(e) =>
                                onUpdateProduct(activeCmsProduct.id, {
                                  priceKwanza:
                                    parseInt(e.target.value, 10) || 0,
                                })
                              }
                              className="w-full px-3 py-2 text-xs font-mono font-bold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {activeCmsProduct.category === 'mensalidades' && (
                            <div>
                              <label
                                htmlFor="cms-product-agegroup"
                                className="block text-xs font-semibold text-stone-700 mb-1"
                              >
                                Categoria Etária (Criança, Juvenil ou Adulto)
                              </label>
                              <select
                                id="cms-product-agegroup"
                                value={activeCmsProduct.ageGroup || 'adultos'}
                                onChange={(e) =>
                                  onUpdateProduct(activeCmsProduct.id, {
                                    ageGroup: e.target.value as PlanAgeGroup,
                                  })
                                }
                                className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                              >
                                <option value="criancas">
                                  Categoria: Criança (3–10 anos)
                                </option>
                                <option value="juvenis">
                                  Categoria: Juvenil (9–15 anos)
                                </option>
                                <option value="adultos">
                                  Categoria: Adulto (+16 anos)
                                </option>
                              </select>
                            </div>
                          )}

                          <div
                            className={
                              activeCmsProduct.category === 'mensalidades'
                                ? ''
                                : 'sm:col-span-2'
                            }
                          >
                            <label
                              htmlFor="cms-product-catlabel"
                              className="block text-xs font-semibold text-stone-700 mb-1"
                            >
                              Etiqueta de Classificação
                            </label>
                            <input
                              id="cms-product-catlabel"
                              type="text"
                              value={activeCmsProduct.categoryLabel}
                              onChange={(e) =>
                                onUpdateProduct(activeCmsProduct.id, {
                                  categoryLabel: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="cms-product-description"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Descrição do Serviço / Artigo no Site
                          </label>
                          <textarea
                            id="cms-product-description"
                            rows={2}
                            value={activeCmsProduct.description}
                            onChange={(e) =>
                              onUpdateProduct(activeCmsProduct.id, {
                                description: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900 leading-relaxed"
                          />
                        </div>

                        {/* Associated Schedule & Vagas Editor for Class Plans */}
                        {linkedCohorts.length > 0 && (
                          <div className="pt-3 border-t border-stone-200 space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-bold text-stone-900 inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-amber-700" />
                                <span>
                                  Horários e Número de Vagas desta Modalidade (Lotação
                                  Máx. 10 Alunos)
                                </span>
                              </h4>
                            </div>

                            <div className="space-y-2">
                              {linkedCohorts.map((cohort) => {
                                const spotsLeft = Math.max(
                                  0,
                                  cohort.capacity - cohort.enrolledCount
                                );
                                return (
                                  <div
                                    key={cohort.id}
                                    className="p-3 rounded-lg bg-stone-50 border border-stone-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs"
                                  >
                                    <div className="sm:col-span-5">
                                      <label
                                        htmlFor={`cohort-days-${cohort.id}`}
                                        className="block text-[10px] font-semibold text-stone-500 mb-0.5"
                                      >
                                        Dias da Semana ({cohort.turmaLabel})
                                      </label>
                                      <input
                                        id={`cohort-days-${cohort.id}`}
                                        type="text"
                                        value={cohort.dayOfWeek}
                                        onChange={(e) =>
                                          onUpdateScheduleCohort(cohort.id, {
                                            dayOfWeek: e.target.value,
                                          })
                                        }
                                        className="w-full px-2.5 py-1 text-xs bg-white border border-stone-300 rounded"
                                      />
                                    </div>

                                    <div className="sm:col-span-3">
                                      <label
                                        htmlFor={`cohort-time-${cohort.id}`}
                                        className="block text-[10px] font-semibold text-stone-500 mb-0.5"
                                      >
                                        Horário
                                      </label>
                                      <input
                                        id={`cohort-time-${cohort.id}`}
                                        type="text"
                                        value={cohort.timeRange}
                                        onChange={(e) =>
                                          onUpdateScheduleCohort(cohort.id, {
                                            timeRange: e.target.value,
                                          })
                                        }
                                        className="w-full px-2.5 py-1 text-xs font-mono bg-white border border-stone-300 rounded"
                                      />
                                    </div>

                                    <div className="sm:col-span-4">
                                      <label
                                        htmlFor={`cohort-spots-${cohort.id}`}
                                        className="block text-[10px] font-semibold text-stone-500 mb-0.5"
                                      >
                                        Vagas Disponíveis ({spotsLeft} livres de{' '}
                                        {cohort.capacity})
                                      </label>
                                      <input
                                        id={`cohort-spots-${cohort.id}`}
                                        type="number"
                                        min={0}
                                        max={cohort.capacity}
                                        value={spotsLeft}
                                        onChange={(e) => {
                                          const desiredFree = Math.max(
                                            0,
                                            Math.min(
                                              cohort.capacity,
                                              parseInt(e.target.value, 10) || 0
                                            )
                                          );
                                          onUpdateScheduleCohort(cohort.id, {
                                            enrolledCount:
                                              cohort.capacity - desiredFree,
                                          });
                                        }}
                                        className="w-full px-2.5 py-1 text-xs font-mono font-bold bg-white border border-stone-300 rounded"
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUB-TAB 1B: CARROSSEL PRINCIPAL DA HOME (SLIDES DE VÍDEO E IMAGEM) */}
              {cmsSectionTab === 'carrossel_home' && (
                <div className="space-y-5">
                  <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-amber-950">
                      <Megaphone className="w-4 h-4 text-amber-800 shrink-0" />
                      <span>
                        O carrossel público exibe{' '}
                        <strong>
                          {effectiveHeroSlidesCount ?? heroSlides.length + publishedCampaignsCount}{' '}
                          slides
                        </strong>{' '}
                        ({publishedCampaignsCount} de Campanhas &amp; Promoções no topo +{' '}
                        {heroSlides.length} editoriais).
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule('campanhas_promocoes')}
                      className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-semibold rounded-lg transition-colors"
                    >
                      Gerir Campanhas &amp; Promoções
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {heroSlides.map((slide, idx) => (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setSelectedSlideId(slide.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            activeCmsSlide?.id === slide.id
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          Slide {idx + 1}: {slide.headline.slice(0, 26)}...
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const newSlideId = `slide_custom_${Date.now()}`;
                        onAddHeroSlide({
                          id: newSlideId,
                          mediaType: 'image',
                          mediaLabel: 'Novo Destaque Editorial · Ilu Academy',
                          kicker: 'Centralidade do Kilamba · CC Hokavango',
                          headline: 'Novo Destaque de Saúde & Bem-Estar Ilu.',
                          message:
                            'Mensagem personalizada criada no Backoffice para destacar novas turmas, eventos ou campanhas.',
                          imageUrl: SITE_MEDIA_GALLERY_PRESETS[0].imageUrl,
                          primaryCtaLabel: 'Explorar Planos de Aulas',
                          primaryCtaTarget: '#planos-aulas',
                        });
                        setSelectedSlideId(newSlideId);
                      }}
                      className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar Novo Slide ao Carrossel</span>
                    </button>
                  </div>

                  {activeCmsSlide && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border border-stone-200 rounded-xl p-5 bg-stone-50/50">
                      <div className="lg:col-span-5 space-y-3">
                        <div className="relative h-52 rounded-xl overflow-hidden bg-stone-900 border border-stone-300">
                          <img
                            src={activeCmsSlide.imageUrl}
                            alt={activeCmsSlide.headline}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/30" />
                          <div className="absolute bottom-3 inset-x-3 text-white space-y-1">
                            <p className="text-sm font-display font-bold leading-snug">
                              {activeCmsSlide.headline}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label
                            htmlFor="cms-slide-img"
                            className="block text-xs font-semibold text-stone-700"
                          >
                            Imagem / Capa do Slide
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              id="cms-slide-img"
                              type="text"
                              value={activeCmsSlide.imageUrl}
                              onChange={(e) =>
                                onUpdateHeroSlide(activeCmsSlide.id, {
                                  imageUrl: e.target.value,
                                })
                              }
                              className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-stone-300 rounded-lg"
                            />
                            <label className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                              <Upload className="w-3.5 h-3.5 text-amber-400" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleImageFileUpload(e, (dataUrl) =>
                                    onUpdateHeroSlide(activeCmsSlide.id, {
                                      imageUrl: dataUrl,
                                    })
                                  )
                                }
                              />
                            </label>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {SITE_MEDIA_GALLERY_PRESETS.map((preset) => (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() =>
                                  onUpdateHeroSlide(activeCmsSlide.id, {
                                    imageUrl: preset.imageUrl,
                                  })
                                }
                                className="px-2 py-1 bg-white hover:bg-stone-100 border border-stone-300 rounded text-[11px] font-semibold text-stone-700"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-7 space-y-4">
                        <div>
                          <label
                            htmlFor="cms-slide-cta"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Texto do Botão Principal (CTA)
                          </label>
                          <input
                            id="cms-slide-cta"
                            type="text"
                            value={activeCmsSlide.primaryCtaLabel}
                            onChange={(e) =>
                              onUpdateHeroSlide(activeCmsSlide.id, {
                                primaryCtaLabel: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="cms-slide-headline"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Título Principal do Slide (Headline)
                          </label>
                          <input
                            id="cms-slide-headline"
                            type="text"
                            value={activeCmsSlide.headline}
                            onChange={(e) =>
                              onUpdateHeroSlide(activeCmsSlide.id, {
                                headline: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-bold bg-white border border-stone-300 rounded-lg"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="cms-slide-message"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Mensagem / Texto Editorial do Slide
                          </label>
                          <textarea
                            id="cms-slide-message"
                            rows={3}
                            value={activeCmsSlide.message}
                            onChange={(e) =>
                              onUpdateHeroSlide(activeCmsSlide.id, {
                                message: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg leading-relaxed"
                          />
                        </div>

                        {/* Tonalidade Cromática do Slide no Carrossel */}
                        <div className="p-3.5 bg-white border border-stone-200 rounded-lg space-y-2">
                          <label className="block text-xs font-semibold text-stone-700">
                            Tonalidade do Slide no Carrossel
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {CAROUSEL_COLOR_THEMES.map((theme) => {
                              const currentThemeId = resolveCarouselColorTheme(
                                activeCmsSlide.colorTheme,
                                Boolean(activeCmsSlide.campaignId)
                              ).id;
                              const isSelected = currentThemeId === theme.id;
                              return (
                                <button
                                  key={theme.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateHeroSlide(activeCmsSlide.id, {
                                      colorTheme: theme.id as CarouselColorThemeId,
                                    })
                                  }
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-all ${
                                    isSelected
                                      ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                                  }`}
                                >
                                  <span
                                    className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                                    style={{ backgroundColor: theme.swatchHex }}
                                  />
                                  <span>{theme.shortLabel}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Destino do Botão Único (CTA) — Secção Interna ou Rede Social Direta */}
                        <div className="p-3.5 bg-white border border-stone-200 rounded-lg space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label
                                htmlFor="cms-slide-cta-target"
                                className="block text-xs font-semibold text-stone-700 mb-1"
                              >
                                Destino do Botão Único (CTA)
                              </label>
                              <select
                                id="cms-slide-cta-target"
                                value={activeCmsSlide.primaryCtaTarget}
                                onChange={(e) =>
                                  onUpdateHeroSlide(activeCmsSlide.id, {
                                    primaryCtaTarget: e.target.value as IluCarouselSlide['primaryCtaTarget'],
                                  })
                                }
                                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                              >
                                <option value="#planos-aulas">Secção: Planos de Aulas</option>
                                <option value="#pacotes-mensalidade">
                                  Secção: Pacotes Mensais &amp; Promoções
                                </option>
                                <option value="#artigos-loja">Secção: Artigos da Loja</option>
                                <option value="external">
                                  Link Direto: Rede Social ou Site Externo
                                </option>
                              </select>
                            </div>

                            {activeCmsSlide.primaryCtaTarget === 'external' && (
                              <div>
                                <label
                                  htmlFor="cms-slide-ext-url"
                                  className="block text-xs font-semibold text-stone-700 mb-1"
                                >
                                  URL da Rede Social / Destino Externo
                                </label>
                                <input
                                  id="cms-slide-ext-url"
                                  type="url"
                                  placeholder="https://www.instagram.com/..."
                                  value={activeCmsSlide.externalUrl || ''}
                                  onChange={(e) =>
                                    onUpdateHeroSlide(activeCmsSlide.id, {
                                      externalUrl: e.target.value,
                                    })
                                  }
                                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                                />
                              </div>
                            )}
                          </div>

                          {activeCmsSlide.primaryCtaTarget === 'external' &&
                            socialQuickTargets.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] text-stone-500 mr-1">
                                  Preencher rede social configurada:
                                </span>
                                {socialQuickTargets.map((soc) => (
                                  <button
                                    key={soc.id}
                                    type="button"
                                    onClick={() =>
                                      onUpdateHeroSlide(activeCmsSlide.id, {
                                        primaryCtaTarget: 'external',
                                        externalUrl: soc.url,
                                      })
                                    }
                                    className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded text-[11px] font-semibold"
                                  >
                                    {soc.label}
                                  </button>
                                ))}
                              </div>
                            )}

                          {onDeleteHeroSlide && heroSlides.length > 1 && (
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextSlide = heroSlides.find(
                                    (s) => s.id !== activeCmsSlide.id
                                  );
                                  onDeleteHeroSlide(activeCmsSlide.id);
                                  if (nextSlide) setSelectedSlideId(nextSlide.id);
                                }}
                                className="px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 border border-red-200 rounded-lg inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Remover Este Slide</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUB-TAB 1C: IDENTIDADE & TEXTOS INSTITUCIONAIS GLOBAIS DO SITE */}
              {cmsSectionTab === 'textos_institucionais' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* Logótipo da Ilu (À Esquerda no Menu Principal Horizontal) */}
                  <div className="md:col-span-2 p-4 bg-stone-50 border border-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={siteContent.brandLogoUrl || DEFAULT_ILU_LOGO_DATA_URL}
                        alt={siteContent.brandName}
                        className="h-16 w-auto max-w-[180px] object-contain shrink-0"
                      />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-stone-900">
                          Logótipo da Ilu (Menu Principal Horizontal à Esquerda)
                        </p>
                        <p className="text-[11px] text-stone-600">
                          Carregue o ficheiro de imagem do logo oficial da Ilu ou cole um URL de imagem.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 flex-1 sm:max-w-md">
                      <input
                        id="cms-brand-logo-url"
                        type="text"
                        value={siteContent.brandLogoUrl}
                        onChange={(e) =>
                          onUpdateSiteContent({ brandLogoUrl: e.target.value })
                        }
                        placeholder="URL do Logótipo da Ilu..."
                        className="flex-1 min-w-[180px] px-3 py-1.5 text-xs font-mono bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                      <label className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5 text-amber-400" />
                        <span>Inserir Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e, (dataUrl) =>
                              onUpdateSiteContent({ brandLogoUrl: dataUrl })
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSiteContent({
                            brandLogoUrl: DEFAULT_ILU_LOGO_DATA_URL,
                          })
                        }
                        className="px-2.5 py-1.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 text-xs font-semibold rounded-lg shrink-0"
                      >
                        Padrão Ilu
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cms-brand-name"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Nome da Marca / Academia (Cabeçalho)
                    </label>
                    <input
                      id="cms-brand-name"
                      type="text"
                      value={siteContent.brandName}
                      onChange={(e) =>
                        onUpdateSiteContent({ brandName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-bold bg-stone-50 border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-brand-tagline"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Assinatura Institucional (Rodapé)
                    </label>
                    <input
                      id="cms-brand-tagline"
                      type="text"
                      value={siteContent.brandTagline}
                      onChange={(e) =>
                        onUpdateSiteContent({ brandTagline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-location-address"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Morada &amp; Localização Oficial
                    </label>
                    <input
                      id="cms-location-address"
                      type="text"
                      value={siteContent.locationAddress}
                      onChange={(e) =>
                        onUpdateSiteContent({ locationAddress: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-whatsapp-contact"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Número Oficial de WhatsApp (Suporte &amp; Secretaria)
                    </label>
                    <input
                      id="cms-whatsapp-contact"
                      type="tel"
                      placeholder="+244 9XX XXX XXX"
                      value={siteContent.whatsappContact}
                      onChange={(e) => {
                        const rawPhone = e.target.value;
                        const digits = rawPhone.replace(/\D/g, '');
                        onUpdateSiteContent({
                          whatsappContact: rawPhone,
                          ...(digits.length >= 9
                            ? { whatsappUrl: `https://wa.me/${digits}` }
                            : {}),
                        });
                      }}
                      className="w-full px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-pillars-heading"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Título da Secção Pilares de Saúde &amp; Bem-Estar
                    </label>
                    <input
                      id="cms-pillars-heading"
                      type="text"
                      value={siteContent.pillarsHeading}
                      onChange={(e) =>
                        onUpdateSiteContent({ pillarsHeading: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cms-plans-heading"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Título Principal da Secção Planos de Aulas
                    </label>
                    <input
                      id="cms-plans-heading"
                      type="text"
                      value={siteContent.plansHeading}
                      onChange={(e) =>
                        onUpdateSiteContent({ plansHeading: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div className="md:col-span-2 pt-3 border-t border-stone-200 space-y-3">
                    <div>
                      <label
                        htmlFor="cms-community-title"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Título da Secção de Apresentação da Ilu (Comunidade)
                      </label>
                      <input
                        id="cms-community-title"
                        type="text"
                        value={
                          siteContent.communityPresentationTitle ||
                          'A Nossa Proposta para a Comunidade'
                        }
                        onChange={(e) =>
                          onUpdateSiteContent({
                            communityPresentationTitle: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cms-community-text"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Texto de Apresentação / Proposta para a Comunidade
                      </label>
                      <textarea
                        id="cms-community-text"
                        rows={3}
                        value={
                          siteContent.communityPresentationText ||
                          'A Ilu Academy é uma comunidade que proporciona saúde e bem-estar ao corpo e à mente por via da dança, capoeira e condicionamento físico.'
                        }
                        onChange={(e) =>
                          onUpdateSiteContent({
                            communityPresentationText: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                      />
                    </div>
                  </div>

                  {/* Redes Sociais Oficiais — Edição Rápida (@utilizador ou Link Completo) */}
                  <div className="md:col-span-2 pt-3 border-t border-stone-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-bold text-stone-900">
                          Redes Sociais Oficiais (pode escrever apenas o @utilizador ou colar o link completo)
                        </h3>
                        <p className="text-[11px] text-stone-500">
                          Os ícones no cabeçalho e rodapé atualizam-se automaticamente. Deixe vazio para ocultar uma rede social.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCmsSectionTab('links_externos')}
                        className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0 transition-colors self-start sm:self-auto"
                      >
                        <Link2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Mais Links Externos (Maps &amp; ERP)</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {[
                        {
                          id: 'cms-inst-instagram',
                          network: 'instagram' as const,
                          label: 'Instagram',
                          field: 'instagramUrl' as const,
                          value: siteContent.instagramUrl,
                          placeholder: '@ilu.academy.ao ou https://...',
                        },
                        {
                          id: 'cms-inst-facebook',
                          network: 'facebook' as const,
                          label: 'Facebook',
                          field: 'facebookUrl' as const,
                          value: siteContent.facebookUrl,
                          placeholder: 'iluacademy.ao ou https://...',
                        },
                        {
                          id: 'cms-inst-tiktok',
                          network: 'tiktok' as const,
                          label: 'TikTok',
                          field: 'tiktokUrl' as const,
                          value: siteContent.tiktokUrl,
                          placeholder: '@ilu.academy.ao ou https://...',
                        },
                        {
                          id: 'cms-inst-youtube',
                          network: 'youtube' as const,
                          label: 'YouTube',
                          field: 'youtubeUrl' as const,
                          value: siteContent.youtubeUrl,
                          placeholder: '@iluacademy ou https://...',
                        },
                        {
                          id: 'cms-inst-linkedin',
                          network: 'linkedin' as const,
                          label: 'LinkedIn (opcional)',
                          field: 'linkedinUrl' as const,
                          value: siteContent.linkedinUrl || '',
                          placeholder: 'ilu-academy ou https://...',
                        },
                      ].map((soc) => {
                        const resolvedUrl = buildSocialProfileExternalUrl(
                          soc.network,
                          soc.value
                        );
                        return (
                          <div key={soc.id} className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={soc.id}
                                className="text-[11px] font-semibold text-stone-700"
                              >
                                {soc.label}
                              </label>
                              <span
                                className={`text-[10px] font-semibold ${
                                  resolvedUrl
                                    ? 'text-emerald-700'
                                    : 'text-stone-400'
                                }`}
                              >
                                {resolvedUrl ? 'Ativo' : 'Oculto'}
                              </span>
                            </div>
                            <input
                              id={soc.id}
                              type="text"
                              value={soc.value}
                              placeholder={soc.placeholder}
                              onChange={(e) =>
                                onUpdateSiteContent({
                                  [soc.field]: e.target.value,
                                })
                              }
                              onBlur={(e) => {
                                const formatted = buildSocialProfileExternalUrl(
                                  soc.network,
                                  e.target.value
                                );
                                if (formatted && formatted !== e.target.value) {
                                  onUpdateSiteContent({
                                    [soc.field]: formatted,
                                  });
                                }
                              }}
                              className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 1D: GESTÃO CENTRALIZADA DE TODOS OS LINKS DE PLATAFORMAS EXTERNAS */}
              {cmsSectionTab === 'links_externos' && (
                <div className="space-y-6 pt-2">
                  <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                        <Link2 className="w-4 h-4 text-amber-700" />
                        <span>Central de Links de Plataformas Externas</span>
                      </p>
                      <p className="text-[11px] text-stone-600">
                        Todos os links externos apresentados no site (cabeçalho, rodapé, suporte WhatsApp, localização e ERP) são definidos aqui. Nas redes sociais basta digitar o <strong>@utilizador</strong> ou colar o link completo; deixe vazio para ocultar automaticamente no site público.
                      </p>
                    </div>
                  </div>

                  {/* Redes Sociais Oficiais */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                      1. Redes Sociais Oficiais (@utilizador ou URL completo)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        {
                          id: 'cms-ext-instagram',
                          network: 'instagram' as const,
                          label: 'Instagram Oficial',
                          field: 'instagramUrl' as const,
                          value: siteContent.instagramUrl,
                          placeholder: '@ilu.academy.ao ou https://www.instagram.com/ilu.academy.ao',
                        },
                        {
                          id: 'cms-ext-facebook',
                          network: 'facebook' as const,
                          label: 'Facebook Oficial',
                          field: 'facebookUrl' as const,
                          value: siteContent.facebookUrl,
                          placeholder: 'iluacademy.ao ou https://www.facebook.com/iluacademy.ao',
                        },
                        {
                          id: 'cms-ext-tiktok',
                          network: 'tiktok' as const,
                          label: 'TikTok Oficial',
                          field: 'tiktokUrl' as const,
                          value: siteContent.tiktokUrl,
                          placeholder: '@ilu.academy.ao ou https://www.tiktok.com/@ilu.academy.ao',
                        },
                        {
                          id: 'cms-ext-youtube',
                          network: 'youtube' as const,
                          label: 'YouTube Oficial',
                          field: 'youtubeUrl' as const,
                          value: siteContent.youtubeUrl,
                          placeholder: '@iluacademy ou https://www.youtube.com/@iluacademy',
                        },
                        {
                          id: 'cms-ext-linkedin',
                          network: 'linkedin' as const,
                          label: 'LinkedIn Corporativo (opcional)',
                          field: 'linkedinUrl' as const,
                          value: siteContent.linkedinUrl || '',
                          placeholder: 'ilu-academy ou https://www.linkedin.com/company/ilu-academy',
                        },
                      ].map((item) => {
                        const resolvedUrl = buildSocialProfileExternalUrl(
                          item.network,
                          item.value
                        );
                        const isValid = Boolean(resolvedUrl);
                        const hasText = item.value.trim().length > 0;
                        return (
                          <div
                            key={item.id}
                            className="p-3 bg-white border border-stone-200 rounded-lg space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={item.id}
                                className="text-[11px] font-semibold text-stone-800"
                              >
                                {item.label}
                              </label>
                              <span
                                className={`text-[10px] font-semibold ${
                                  isValid
                                    ? 'text-emerald-700'
                                    : hasText
                                    ? 'text-red-700'
                                    : 'text-stone-400'
                                }`}
                              >
                                {isValid
                                  ? 'Ativo no site'
                                  : hasText
                                  ? 'Formato inválido'
                                  : 'Oculto (vazio)'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input
                                id={item.id}
                                type="text"
                                value={item.value}
                                placeholder={item.placeholder}
                                onChange={(e) =>
                                  onUpdateSiteContent({
                                    [item.field]: e.target.value,
                                  })
                                }
                                onBlur={(e) => {
                                  const formatted = buildSocialProfileExternalUrl(
                                    item.network,
                                    e.target.value
                                  );
                                  if (formatted && formatted !== e.target.value) {
                                    onUpdateSiteContent({
                                      [item.field]: formatted,
                                    });
                                  }
                                }}
                                className="flex-1 px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                              />
                              {hasText && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateSiteContent({ [item.field]: '' })
                                  }
                                  className="px-2 py-1.5 text-[11px] text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-lg border border-stone-200"
                                  title="Remover link"
                                >
                                  Limpar
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Atendimento, Localização & Integrações Externas */}
                  <div className="space-y-3 pt-4 border-t border-stone-200">
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                      2. Atendimento, Localização &amp; Integrações Externas
                    </h3>
                    <div className="p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="cms-ext-whatsapp-number"
                          className="text-[11px] font-semibold text-stone-900"
                        >
                          Número de WhatsApp Oficial (atualiza automaticamente o link wa.me)
                        </label>
                        <span className="text-[10px] font-semibold text-emerald-800">
                          Exibido no Suporte &amp; Rodapé
                        </span>
                      </div>
                      <input
                        id="cms-ext-whatsapp-number"
                        type="tel"
                        placeholder="+244 923 410 882"
                        value={siteContent.whatsappContact}
                        onChange={(e) => {
                          const rawPhone = e.target.value;
                          const digits = rawPhone.replace(/\D/g, '');
                          onUpdateSiteContent({
                            whatsappContact: rawPhone,
                            ...(digits.length >= 9
                              ? { whatsappUrl: `https://wa.me/${digits}` }
                              : {}),
                          });
                        }}
                        className="w-full sm:w-80 px-2.5 py-1.5 text-xs font-mono bg-white border border-emerald-300 rounded-lg text-stone-900"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        {
                          id: 'cms-ext-whatsapp',
                          label: 'Link Direto WhatsApp (Suporte & Secretaria)',
                          field: 'whatsappUrl' as const,
                          value: siteContent.whatsappUrl || '',
                          placeholder: 'https://wa.me/244923410882',
                        },
                        {
                          id: 'cms-ext-maps',
                          label: 'Link Google Maps (Localização da Academia)',
                          field: 'googleMapsUrl' as const,
                          value: siteContent.googleMapsUrl || '',
                          placeholder:
                            'https://maps.google.com/?q=Centralidade+do+Kilamba+Luanda',
                        },
                        {
                          id: 'cms-ext-erp',
                          label: 'URL Plataforma Externa ERP (Qualquer ERP / Em Aberto)',
                          field: 'erpPortalUrl' as const,
                          value: siteContent.erpPortalUrl || '',
                          placeholder: erpProviderPreset.defaultApiPlaceholder,
                        },
                        {
                          id: 'cms-ext-payment',
                          label: 'Link Portal de Pagamentos / Multicaixa (opcional)',
                          field: 'paymentPortalUrl' as const,
                          value: siteContent.paymentPortalUrl || '',
                          placeholder: 'https://...',
                        },
                      ].map((item) => {
                        const isValid = Boolean(normalizeSafeExternalUrl(item.value));
                        const hasText = item.value.trim().length > 0;
                        return (
                          <div
                            key={item.id}
                            className="p-3 bg-white border border-stone-200 rounded-lg space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={item.id}
                                className="text-[11px] font-semibold text-stone-800"
                              >
                                {item.label}
                              </label>
                              <span
                                className={`text-[10px] font-semibold ${
                                  isValid
                                    ? 'text-emerald-700'
                                    : hasText
                                    ? 'text-red-700'
                                    : 'text-stone-400'
                                }`}
                              >
                                {isValid
                                  ? 'Configurado'
                                  : hasText
                                  ? 'Use https://...'
                                  : 'Não definido'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input
                                id={item.id}
                                type="url"
                                value={item.value}
                                placeholder={item.placeholder}
                                onChange={(e) =>
                                  onUpdateSiteContent({
                                    [item.field]: e.target.value,
                                  })
                                }
                                className="flex-1 px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                              />
                              {hasText && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateSiteContent({ [item.field]: '' })
                                  }
                                  className="px-2 py-1.5 text-[11px] text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-lg border border-stone-200"
                                >
                                  Limpar
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Outras Plataformas Externas Personalizadas */}
                  <div className="space-y-3 pt-4 border-t border-stone-200">
                    <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                      3. Outras Plataformas Externas Personalizadas
                    </h3>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const cleanName = newExtName.trim();
                        const safeUrl = normalizeSafeExternalUrl(newExtUrl);
                        if (!cleanName || !safeUrl) {
                          setExtLinkFeedback(
                            'Indique um nome e um URL válido iniciado por https://.'
                          );
                          return;
                        }
                        const current = siteContent.customExternalLinks || [];
                        onUpdateSiteContent({
                          customExternalLinks: [
                            ...current,
                            {
                              id: `ext_${Date.now()}`,
                              name: cleanName,
                              url: safeUrl,
                              category: newExtCategory,
                              showInHeader: newExtShowHeader,
                              showInFooter: newExtShowFooter,
                            },
                          ],
                        });
                        setNewExtName('');
                        setNewExtUrl('');
                        setExtLinkFeedback(
                          `Link externo "${cleanName}" adicionado e publicado no site.`
                        );
                      }}
                      className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3"
                    >
                      {extLinkFeedback && (
                        <p className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                          {extLinkFeedback}
                        </p>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label
                            htmlFor="new-ext-name"
                            className="block text-[11px] font-semibold text-stone-700 mb-1"
                          >
                            Nome da Plataforma *
                          </label>
                          <input
                            id="new-ext-name"
                            type="text"
                            required
                            placeholder="Ex: Spotify Ilu, Linktree, Formulário..."
                            value={newExtName}
                            onChange={(e) => setNewExtName(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="new-ext-url"
                            className="block text-[11px] font-semibold text-stone-700 mb-1"
                          >
                            URL Externo (https://...) *
                          </label>
                          <input
                            id="new-ext-url"
                            type="url"
                            required
                            placeholder="https://..."
                            value={newExtUrl}
                            onChange={(e) => setNewExtUrl(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="new-ext-category"
                            className="block text-[11px] font-semibold text-stone-700 mb-1"
                          >
                            Categoria
                          </label>
                          <select
                            id="new-ext-category"
                            value={newExtCategory}
                            onChange={(e) =>
                              setNewExtCategory(
                                e.target.value as ExternalPlatformLink['category']
                              )
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                          >
                            <option value="rede_social">Rede Social</option>
                            <option value="atendimento">Atendimento</option>
                            <option value="localizacao">Localização</option>
                            <option value="pagamento_erp">Pagamento / ERP</option>
                            <option value="outro">Outra Plataforma</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-4 text-xs text-stone-700">
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newExtShowFooter}
                              onChange={(e) =>
                                setNewExtShowFooter(e.target.checked)
                              }
                            />
                            <span>Mostrar no Rodapé</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newExtShowHeader}
                              onChange={(e) =>
                                setNewExtShowHeader(e.target.checked)
                              }
                            />
                            <span>Mostrar no Cabeçalho</span>
                          </label>
                        </div>

                        <button
                          type="submit"
                          className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar Plataforma Externa</span>
                        </button>
                      </div>
                    </form>

                    {(siteContent.customExternalLinks || []).length > 0 && (
                      <div className="space-y-2">
                        {(siteContent.customExternalLinks || []).map((link) => (
                          <div
                            key={link.id}
                            className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white border border-stone-200 rounded-lg text-xs"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <p className="font-semibold text-stone-900 flex items-center gap-1.5">
                                <span>{link.name}</span>
                                <a
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-amber-800 hover:underline inline-flex items-center gap-0.5 font-normal text-[11px]"
                                >
                                  <span className="truncate max-w-[260px]">
                                    {link.url}
                                  </span>
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                </a>
                              </p>
                              <p className="text-[11px] text-stone-500">
                                {link.showInHeader ? 'Cabeçalho' : ''}
                                {link.showInHeader && link.showInFooter ? ' · ' : ''}
                                {link.showInFooter ? 'Rodapé' : ''}
                                {!link.showInHeader && !link.showInFooter
                                  ? 'Apenas Backoffice'
                                  : ''}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSiteContent({
                                  customExternalLinks: (
                                    siteContent.customExternalLinks || []
                                  ).filter((item) => item.id !== link.id),
                                })
                              }
                              className="px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 border border-red-200 rounded-lg inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remover</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* =================================================================
              MODULE 2: CAMPANHAS & PROMOÇÕES → PUBLICAÇÃO NO CARROSSEL DA HOME
             ================================================================= */}
          {activeModule === 'campanhas_promocoes' && (
            <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800 inline-flex items-center gap-1.5">
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Campanhas, Descontos &amp; Destaque Direto no Carrossel</span>
                  </p>
                  <h2 className="text-lg font-display font-bold text-stone-900">
                    Campanhas &amp; Promoções Ilu Academy
                  </h2>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Crie, ative e publique campanhas promocionais diretamente no Carrossel da
                    página principal com botão único para os Planos, Loja ou Redes Sociais.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCreatingCampaign((prev) => !prev)}
                    className="px-3.5 py-2 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isCreatingCampaign ? 'Fechar Formulário' : 'Nova Campanha'}</span>
                  </button>
                  {permissions.canManageErpAndPayroll && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSyncScope('campanhas_precos');
                        const payload = handleRunErpSync('campanhas_precos');
                        if (payload) {
                          setCampaignFeedback(
                            `Tabela de ${payload.recordsCount} campanhas/preços promocionais sincronizada com ${payload.providerName} (${payload.endpoint} · ${payload.checksum}).`
                          );
                        }
                      }}
                      className="px-3.5 py-2 bg-white hover:bg-stone-100 text-stone-900 border border-stone-300 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-amber-700" />
                      <span>Sincronizar Preços c/ ERP</span>
                    </button>
                  )}
                  {onReturnToFrontoffice && (
                    <button
                      type="button"
                      onClick={onReturnToFrontoffice}
                      className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                      <span>Ver Carrossel no Site</span>
                    </button>
                  )}
                </div>
              </div>

              {campaignFeedback && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 font-medium flex items-center justify-between">
                  <span>{campaignFeedback}</span>
                  <button
                    type="button"
                    onClick={() => setCampaignFeedback(null)}
                    className="text-emerald-700 hover:underline font-semibold"
                  >
                    Fechar
                  </button>
                </div>
              )}

              {/* Create New Campaign Form */}
              {isCreatingCampaign && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleanName = newCampName.trim();
                    if (!cleanName) return;
                    if (newCampStartsAt && newCampEndsAt && newCampEndsAt < newCampStartsAt) {
                      setCampaignFeedback(
                        'A data de fim não pode ser anterior à data de início da campanha.'
                      );
                      return;
                    }
                    const discount = Math.max(
                      0,
                      Math.min(100, parseFloat(newCampDiscount) || 0)
                    );
                    const id = `camp_${Date.now()}`;
                    const safeExt = normalizeSafeExternalUrl(newCampExternalUrl);
                    const createdCampaign: PromotionCampaignOption = {
                      id,
                      name: cleanName,
                      discountPercent: discount,
                      scopeDescription:
                        'sobre o pacote seleccionado · campanha criada no Backoffice',
                      isActive: true,
                      publishToCarousel: newCampPublishCarousel,
                      promoCode: newCampPromoCode.trim().toUpperCase() || undefined,
                      startsAt: newCampStartsAt || undefined,
                      endsAt: newCampEndsAt || undefined,
                      headline:
                        newCampHeadline.trim() ||
                        (discount > 0
                          ? `${cleanName} — ${discount}% de Desconto.`
                          : cleanName),
                      carouselMessage:
                        newCampMessage.trim() ||
                        `Aproveite a campanha ${cleanName} na Ilu Academy na Centralidade do Kilamba.`,
                      ctaLabel: newCampCtaLabel.trim() || 'Aproveitar Campanha',
                      ctaTarget:
                        newCampCtaTarget === 'external' && safeExt
                          ? 'external'
                          : newCampCtaTarget === 'external'
                            ? '#pacotes-mensalidade'
                            : newCampCtaTarget,
                      externalUrl:
                        newCampCtaTarget === 'external' && safeExt ? safeExt : undefined,
                      imageUrl: SITE_MEDIA_GALLERY_PRESETS[0].imageUrl,
                    };
                    onAddCampaign(createdCampaign);
                    const createdSchedule = evaluateCampaignScheduleStatus(createdCampaign);
                    setSelectedCampaignId(id);
                    setIsCreatingCampaign(false);
                    setNewCampName('');
                    setNewCampPromoCode('');
                    setNewCampStartsAt('');
                    setNewCampEndsAt('');
                    setNewCampHeadline('');
                    setNewCampMessage('');
                    setNewCampExternalUrl('');
                    setCampaignFeedback(
                      newCampPublishCarousel
                        ? createdSchedule.status === 'agendada'
                          ? `Campanha "${cleanName}" agendada (${createdSchedule.periodLabel}) — entrará automaticamente no Carrossel na data de início.`
                          : `Campanha "${cleanName}" criada e publicada imediatamente no Carrossel da Home.`
                        : `Campanha "${cleanName}" criada com sucesso.`
                    );
                  }}
                  className="p-5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-display font-bold text-stone-900">
                      Criar Nova Campanha / Promoção
                    </h3>
                    <span className="text-[11px] font-semibold text-amber-900">
                      Ativação e saída automáticas no Carrossel conforme as datas
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="sm:col-span-2 lg:col-span-1">
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Nome da Campanha *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex.: Regresso às Aulas"
                        value={newCampName}
                        onChange={(e) => setNewCampName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Desconto (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={0.5}
                        value={newCampDiscount}
                        onChange={(e) => setNewCampDiscount(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Código Promocional
                      </label>
                      <input
                        type="text"
                        placeholder="Ex.: ILU25"
                        value={newCampPromoCode}
                        onChange={(e) => setNewCampPromoCode(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono uppercase bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="new-camp-starts-at"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Data de Início
                      </label>
                      <input
                        id="new-camp-starts-at"
                        type="date"
                        value={newCampStartsAt}
                        onChange={(e) => setNewCampStartsAt(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="new-camp-ends-at"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Data de Fim
                      </label>
                      <input
                        id="new-camp-ends-at"
                        type="date"
                        min={newCampStartsAt || undefined}
                        value={newCampEndsAt}
                        onChange={(e) => setNewCampEndsAt(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Título de Destaque no Carrossel
                      </label>
                      <input
                        type="text"
                        placeholder="Ex.: Regresso às Aulas — 25% de Desconto em Todas as Modalidades"
                        value={newCampHeadline}
                        onChange={(e) => setNewCampHeadline(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Texto do Botão Único (CTA)
                        </label>
                        <input
                          type="text"
                          value={newCampCtaLabel}
                          onChange={(e) => setNewCampCtaLabel(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Destino do Botão
                        </label>
                        <select
                          value={newCampCtaTarget}
                          onChange={(e) =>
                            setNewCampCtaTarget(
                              e.target.value as
                                | '#planos-aulas'
                                | '#pacotes-mensalidade'
                                | '#artigos-loja'
                                | 'external'
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                        >
                          <option value="#pacotes-mensalidade">
                            Planos &amp; Pacotes (aplica desconto)
                          </option>
                          <option value="#planos-aulas">Catálogo de Planos</option>
                          <option value="#artigos-loja">Artigos da Loja</option>
                          <option value="external">Rede Social / Link Externo</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {newCampCtaTarget === 'external' && (
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-700">
                        URL da Rede Social / Destino Externo
                      </label>
                      <input
                        type="url"
                        placeholder="https://www.instagram.com/..."
                        value={newCampExternalUrl}
                        onChange={(e) => setNewCampExternalUrl(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                      />
                      {socialQuickTargets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-stone-500">Usar link direto:</span>
                          {socialQuickTargets.map((soc) => (
                            <button
                              key={soc.id}
                              type="button"
                              onClick={() => setNewCampExternalUrl(soc.url)}
                              className="px-2 py-1 bg-white hover:bg-stone-100 border border-stone-300 rounded text-[11px] font-semibold text-stone-800"
                            >
                              {soc.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Mensagem Promocional no Carrossel
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Descreva os benefícios e condições da campanha..."
                      value={newCampMessage}
                      onChange={(e) => setNewCampMessage(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newCampPublishCarousel}
                        onChange={(e) => setNewCampPublishCarousel(e.target.checked)}
                        className="rounded border-stone-300 accent-amber-700"
                      />
                      <span>Publicar imediatamente como destaque no Carrossel da Home</span>
                    </label>

                    <button
                      type="submit"
                      className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 text-amber-400" />
                      <span>Guardar Campanha</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Split Layout: Campaigns List + Live Editor & Carousel Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Campaigns Selector & Quick Carousel Toggle */}
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-stone-800">
                      Campanhas Configuradas ({editableCampaigns.length})
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {publishedCampaignsCount} no ar
                      {scheduledCampaignsCount > 0
                        ? ` · ${scheduledCampaignsCount} agend.`
                        : ''}
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
                    {editableCampaigns.map((camp) => {
                      const isSelected = activeCampaign?.id === camp.id;
                      const campSchedule = evaluateCampaignScheduleStatus(camp);
                      const isLiveCarousel =
                        campSchedule.isLiveNow && Boolean(camp.publishToCarousel);
                      const isScheduledForCarousel =
                        campSchedule.status === 'agendada' &&
                        Boolean(camp.publishToCarousel);
                      return (
                        <div
                          key={camp.id}
                          onClick={() => setSelectedCampaignId(camp.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedCampaignId(camp.id);
                            }
                          }}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                            isSelected
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-stone-50/70 text-stone-900 border-stone-200 hover:border-stone-400'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{camp.name}</p>
                              <p
                                className={`text-[11px] truncate ${
                                  isSelected ? 'text-stone-300' : 'text-stone-500'
                                }`}
                              >
                                {campSchedule.periodLabel}
                                {camp.promoCode ? ` · ${camp.promoCode}` : ''}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold shrink-0 ${
                                isSelected
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              -{camp.discountPercent}%
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                                isLiveCarousel
                                  ? isSelected
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-emerald-500/20 text-emerald-800'
                                  : isScheduledForCarousel
                                    ? isSelected
                                      ? 'bg-amber-500/20 text-amber-300'
                                      : 'bg-amber-100 text-amber-900'
                                    : campSchedule.status === 'expirada'
                                      ? 'bg-red-100 text-red-800'
                                      : campSchedule.status === 'inativa'
                                        ? 'bg-stone-200 text-stone-600'
                                        : isSelected
                                          ? 'bg-stone-800 text-stone-300'
                                          : 'bg-stone-200/80 text-stone-700'
                              }`}
                            >
                              {isLiveCarousel
                                ? 'No Carrossel Agora'
                                : isScheduledForCarousel
                                  ? `Agendada · Carrossel`
                                  : campSchedule.status === 'expirada'
                                    ? 'Expirada'
                                    : campSchedule.status === 'inativa'
                                      ? campSchedule.statusLabel
                                      : 'Apenas no Simulador'}
                            </span>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const nextPublish = !camp.publishToCarousel;
                                onUpdateCampaign(camp.id, {
                                  publishToCarousel: nextPublish,
                                  isActive: nextPublish ? true : camp.isActive,
                                });
                                setCampaignFeedback(
                                  nextPublish
                                    ? campSchedule.status === 'agendada'
                                      ? `"${camp.name}" programada para entrar no Carrossel em ${campSchedule.periodLabel}.`
                                      : `"${camp.name}" publicada em destaque no Carrossel da Home.`
                                    : `"${camp.name}" removida do Carrossel da Home.`
                                );
                              }}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                                camp.publishToCarousel
                                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                                  : isSelected
                                    ? 'bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700'
                                    : 'bg-white hover:bg-stone-100 text-stone-800 border border-stone-300'
                              }`}
                            >
                              {camp.publishToCarousel
                                ? 'Retirar do Carrossel'
                                : 'Enviar p/ Carrossel'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: Live Campaign Editor & Hero Carousel Preview */}
                {activeCampaign && (
                  <div className="lg:col-span-7 border border-stone-200 rounded-xl p-5 bg-stone-50/50 space-y-5">
                    {/* Live Carousel Card Preview */}
                    <div className="rounded-xl overflow-hidden bg-stone-900 text-white border border-stone-800 grid grid-cols-1 sm:grid-cols-12">
                      <div className="sm:col-span-7 p-4 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-semibold text-amber-400 inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>
                              Pré-visualização no Carrossel · -{activeCampaign.discountPercent}%
                              {activeCampaign.promoCode ? ` · ${activeCampaign.promoCode}` : ''}
                            </span>
                          </span>
                          <h3 className="text-sm font-display font-bold leading-snug">
                            {activeCampaign.headline ||
                              `${activeCampaign.name} — ${activeCampaign.discountPercent}% de Desconto.`}
                          </h3>
                          <p className="text-[11px] text-stone-300 line-clamp-2 leading-relaxed">
                            {activeCampaign.carouselMessage || activeCampaign.scopeDescription}
                          </p>
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white text-[11px] font-semibold rounded-lg">
                            <span>{activeCampaign.ctaLabel || 'Aproveitar Campanha'}</span>
                            {activeCampaign.ctaTarget === 'external' && (
                              <ExternalLink className="w-3 h-3" />
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="sm:col-span-5 relative min-h-[130px] bg-stone-950">
                        <img
                          src={
                            activeCampaign.imageUrl || SITE_MEDIA_GALLERY_PRESETS[0].imageUrl
                          }
                          alt={activeCampaign.name}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                      </div>
                    </div>

                    {/* Status & Carousel Publish Toggles */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="p-3 bg-white border border-stone-200 rounded-lg flex items-center justify-between gap-3 cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-stone-900">Campanha Ativa</p>
                          <p className="text-[11px] text-stone-500">
                            Disponível no simulador de planos
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={activeCampaign.isActive !== false}
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, {
                              isActive: e.target.checked,
                              publishToCarousel: e.target.checked
                                ? activeCampaign.publishToCarousel
                                : false,
                            })
                          }
                          className="w-4 h-4 accent-emerald-700"
                        />
                      </label>

                      <label className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg flex items-center justify-between gap-3 cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-amber-950">
                            Publicar no Carrossel da Home
                          </p>
                          <p className="text-[11px] text-amber-800">
                            Culmina como slide em destaque no topo
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={
                            activeCampaign.isActive !== false &&
                            Boolean(activeCampaign.publishToCarousel)
                          }
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, {
                              publishToCarousel: e.target.checked,
                              isActive: e.target.checked ? true : activeCampaign.isActive,
                            })
                          }
                          className="w-4 h-4 accent-amber-700"
                        />
                      </label>
                    </div>

                    {/* Core Campaign Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Nome da Campanha
                        </label>
                        <input
                          type="text"
                          value={activeCampaign.name}
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, { name: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Desconto (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={activeCampaign.discountPercent}
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, {
                              discountPercent: Math.max(
                                0,
                                Math.min(100, parseFloat(e.target.value) || 0)
                              ),
                            })
                          }
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Código Promocional
                        </label>
                        <input
                          type="text"
                          placeholder="Ex.: ILU40"
                          value={activeCampaign.promoCode || ''}
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, {
                              promoCode: e.target.value.toUpperCase(),
                            })
                          }
                          className="w-full px-3 py-2 text-xs font-mono uppercase bg-white border border-stone-300 rounded-lg"
                        />
                      </div>
                    </div>

                    {/* Programmed Start & End Dates Schedule Block */}
                    <div className="p-3.5 bg-white border border-stone-200 rounded-lg space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-stone-900 inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-amber-700" />
                          <span>Programação de Datas (Início e Fim)</span>
                        </span>
                        {activeCampaignSchedule && (
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                              !activeCampaignSchedule.isDateRangeValid ||
                              activeCampaignSchedule.status === 'expirada'
                                ? 'bg-red-100 text-red-800'
                                : activeCampaignSchedule.status === 'agendada'
                                  ? 'bg-amber-100 text-amber-900'
                                  : activeCampaignSchedule.status === 'ativa_agora'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-stone-200 text-stone-600'
                            }`}
                          >
                            {activeCampaignSchedule.statusLabel}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="edit-camp-starts-at"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Data de Início
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="edit-camp-starts-at"
                              type="date"
                              value={activeCampaign.startsAt || ''}
                              onChange={(e) =>
                                onUpdateCampaign(activeCampaign.id, {
                                  startsAt: e.target.value || undefined,
                                })
                              }
                              className="flex-1 px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                            />
                            {activeCampaign.startsAt && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateCampaign(activeCampaign.id, {
                                    startsAt: undefined,
                                  })
                                }
                                className="px-2 py-2 text-[11px] text-stone-500 hover:text-stone-900 border border-stone-200 rounded-lg"
                              >
                                Limpar
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="edit-camp-ends-at"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Data de Fim
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id="edit-camp-ends-at"
                              type="date"
                              min={activeCampaign.startsAt || undefined}
                              value={activeCampaign.endsAt || ''}
                              onChange={(e) =>
                                onUpdateCampaign(activeCampaign.id, {
                                  endsAt: e.target.value || undefined,
                                })
                              }
                              className="flex-1 px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                            />
                            {activeCampaign.endsAt && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateCampaign(activeCampaign.id, {
                                    endsAt: undefined,
                                  })
                                }
                                className="px-2 py-2 text-[11px] text-stone-500 hover:text-stone-900 border border-stone-200 rounded-lg"
                              >
                                Limpar
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {activeCampaignSchedule && !activeCampaignSchedule.isDateRangeValid ? (
                        <p className="text-[11px] font-semibold text-red-700">
                          Atenção: a data de fim é anterior à data de início. Corrija as datas
                          para ativar a campanha no carrossel.
                        </p>
                      ) : (
                        <p className="text-[11px] text-stone-500">
                          A campanha entra automaticamente no carrossel e no simulador na Data de
                          Início e sai automaticamente após a Data de Fim.
                        </p>
                      )}
                    </div>

                    {/* Carousel Copy Fields */}
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Título no Carrossel (Headline)
                        </label>
                        <input
                          type="text"
                          value={activeCampaign.headline || ''}
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, {
                              headline: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-xs font-bold bg-white border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Mensagem Promocional no Carrossel
                        </label>
                        <textarea
                          rows={2}
                          value={activeCampaign.carouselMessage || ''}
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, {
                              carouselMessage: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg leading-relaxed"
                        />
                      </div>

                      {/* Tonalidade Viva da Campanha no Carrossel */}
                      <div className="p-3 bg-white border border-stone-200 rounded-lg space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="block text-xs font-semibold text-stone-700">
                            Tonalidade da Campanha no Carrossel (Tom Vivo de Destaque)
                          </label>
                          <span className="text-[11px] text-stone-500">
                            Destaca a campanha face aos slides institucionais
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {CAROUSEL_COLOR_THEMES.map((theme) => {
                            const currentThemeId = resolveCarouselColorTheme(
                              activeCampaign.colorTheme,
                              true
                            ).id;
                            const isSelected = currentThemeId === theme.id;
                            return (
                              <button
                                key={theme.id}
                                type="button"
                                onClick={() =>
                                  onUpdateCampaign(activeCampaign.id, {
                                    colorTheme: theme.id as CarouselColorThemeId,
                                  })
                                }
                                className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-all ${
                                  isSelected
                                    ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                                }`}
                              >
                                <span
                                  className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                                  style={{ backgroundColor: theme.swatchHex }}
                                />
                                <span>{theme.shortLabel}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Single CTA + Direct Social Link Destination */}
                    <div className="p-3.5 bg-white border border-stone-200 rounded-lg space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Texto do Botão Único (CTA)
                          </label>
                          <input
                            type="text"
                            value={activeCampaign.ctaLabel || ''}
                            onChange={(e) =>
                              onUpdateCampaign(activeCampaign.id, {
                                ctaLabel: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Destino do Botão
                          </label>
                          <select
                            value={activeCampaign.ctaTarget || '#pacotes-mensalidade'}
                            onChange={(e) =>
                              onUpdateCampaign(activeCampaign.id, {
                                ctaTarget: e.target.value as PromotionCampaignOption['ctaTarget'],
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                          >
                            <option value="#pacotes-mensalidade">
                              Pacotes Mensais (pré-seleciona esta campanha)
                            </option>
                            <option value="#planos-aulas">Planos de Aulas</option>
                            <option value="#artigos-loja">Artigos da Loja</option>
                            <option value="external">
                              Link Direto: Rede Social ou Site Externo
                            </option>
                          </select>
                        </div>
                      </div>

                      {activeCampaign.ctaTarget === 'external' && (
                        <div className="space-y-2">
                          <label className="block text-xs font-semibold text-stone-700">
                            URL da Rede Social / Destino Externo
                          </label>
                          <input
                            type="url"
                            placeholder="https://www.instagram.com/..."
                            value={activeCampaign.externalUrl || ''}
                            onChange={(e) =>
                              onUpdateCampaign(activeCampaign.id, {
                                externalUrl: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg"
                          />
                          {socialQuickTargets.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] text-stone-500">
                                Ligar diretamente à rede social:
                              </span>
                              {socialQuickTargets.map((soc) => (
                                <button
                                  key={soc.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateCampaign(activeCampaign.id, {
                                      ctaTarget: 'external',
                                      externalUrl: soc.url,
                                    })
                                  }
                                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded text-[11px] font-semibold"
                                >
                                  {soc.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Campaign Banner Image */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-700">
                        Imagem da Campanha no Carrossel
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={activeCampaign.imageUrl || ''}
                          onChange={(e) =>
                            onUpdateCampaign(activeCampaign.id, {
                              imageUrl: e.target.value,
                            })
                          }
                          className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-stone-300 rounded-lg"
                        />
                        <label className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                          <Upload className="w-3.5 h-3.5 text-amber-400" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageFileUpload(e, (dataUrl) =>
                                onUpdateCampaign(activeCampaign.id, {
                                  imageUrl: dataUrl,
                                })
                              )
                            }
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {SITE_MEDIA_GALLERY_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() =>
                                onUpdateCampaign(activeCampaign.id, {
                                  imageUrl: preset.imageUrl,
                                })
                              }
                              className="px-2 py-1 bg-white hover:bg-stone-100 border border-stone-300 rounded text-[11px] font-semibold text-stone-700"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const nextCamp = editableCampaigns.find(
                              (c) => c.id !== activeCampaign.id
                            );
                            onDeleteCampaign(activeCampaign.id);
                            if (nextCamp) setSelectedCampaignId(nextCamp.id);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 border border-red-200 rounded-lg inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Eliminar Campanha</span>
                        </button>
                      </div>
                    </div>

                    {/* Social Media Quick Share Kit (Instagram, Facebook, WhatsApp, TikTok) */}
                    <CampaignSocialShareKit
                      campaign={activeCampaign}
                      siteContent={siteContent}
                    />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* =================================================================
              MODULE 3: CRIAR E DEFINIR ACESSOS A COLABORADORES (RBAC)
             ================================================================= */}
          {activeModule === 'acessos_colaboradores' && (
            <div className="space-y-6">
              {/* Create New Collaborator & Define Access Permissions */}
              <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold text-amber-800">
                      Gestão de Equipa &amp; Controlo de Acessos (RBAC)
                    </p>
                    <h2 className="text-lg font-display font-bold text-stone-900">
                      Criar Novo Colaborador e Definir Permissões no Backoffice
                    </h2>
                  </div>
                  <UserPlus className="w-5 h-5 text-amber-700" />
                </div>

                <form onSubmit={handleCreateCollaborator} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label
                        htmlFor="collab-name-input"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Nome do Colaborador
                      </label>
                      <input
                        id="collab-name-input"
                        type="text"
                        required
                        placeholder="Ex: Paulo Kassoma (Comunicação)"
                        value={newCollabName}
                        onChange={(e) => setNewCollabName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="collab-email-input"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        E-mail de Acesso (Login)
                      </label>
                      <input
                        id="collab-email-input"
                        type="email"
                        required
                        placeholder="Ex: paulo.cms@ilu.ao"
                        value={newCollabEmail}
                        onChange={(e) => setNewCollabEmail(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="collab-title-input"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Função / Departamento
                      </label>
                      <input
                        id="collab-title-input"
                        type="text"
                        required
                        value={newCollabRoleTitle}
                        onChange={(e) => setNewCollabRoleTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="collab-role-select"
                        className="block text-xs font-semibold text-stone-700 mb-1"
                      >
                        Nível de Perfil
                      </label>
                      <select
                        id="collab-role-select"
                        value={newCollabRole}
                        onChange={(e) =>
                          setNewCollabRole(
                            e.target.value as 'colaborador' | 'admin'
                          )
                        }
                        className="w-full px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                      >
                        <option value="colaborador">
                          Colaborador (Permissões Definidas Abaixo)
                        </option>
                        <option value="admin">
                          Co-Administrador (Acesso Total)
                        </option>
                      </select>
                    </div>
                  </div>

                  {newCollabRole === 'colaborador' && (
                    <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-2.5">
                      <p className="text-xs font-bold text-stone-800 inline-flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-amber-700" />
                        <span>
                          Definir Acessos deste Colaborador aos Módulos do
                          Backoffice:
                        </span>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                        {[
                          {
                            key: 'canManageSiteContent' as const,
                            label: 'Conteúdos & Imagens do Site (CMS)',
                          },
                          {
                            key: 'canManageAttendanceAndClasses' as const,
                            label: 'Alunos, Assiduidade & Vagas',
                          },
                          {
                            key: 'canReconcileMulticaixaOrders' as const,
                            label: 'Secretaria & Pagamentos Multicaixa',
                          },
                          {
                            key: 'canViewStaffDirectory' as const,
                            label: 'Consultar Corpo Docente',
                          },
                          {
                            key: 'canManageErpAndPayroll' as const,
                            label: 'Folha Salarial & Conector ERP',
                          },
                          {
                            key: 'canManageStaffAccess' as const,
                            label: 'Criar & Gerir Acessos de Colaboradores',
                          },
                        ].map((perm) => (
                          <label
                            key={perm.key}
                            className="flex items-center gap-2 p-2 rounded-lg bg-white border border-stone-200 cursor-pointer hover:border-amber-600"
                          >
                            <input
                              type="checkbox"
                              checked={newCollabPerms[perm.key]}
                              onChange={() =>
                                setNewCollabPerms((prev) => ({
                                  ...prev,
                                  [perm.key]: !prev[perm.key],
                                }))
                              }
                              className="rounded text-amber-700"
                            />
                            <span className="font-medium text-stone-800">
                              {perm.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Criar Conta de Colaborador e Ativar Acessos</span>
                  </button>
                </form>
              </section>

              {/* Active Collaborators & Granular Permission Matrix */}
              <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <h3 className="text-base font-display font-bold text-stone-900">
                      Colaboradores Registados &amp; Matriz de Permissões ({collaborators.length})
                    </h3>
                    <p className="text-xs text-stone-500">
                      Ative ou desative permissões individualmente. Colaboradores
                      suspensos perdem acesso e visibilidade do Backoffice.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto border border-stone-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 font-semibold text-stone-600">
                        <th className="py-3 px-4">Colaborador / E-mail</th>
                        <th className="py-3 px-4">Perfil &amp; Estado</th>
                        <th className="py-3 px-3 text-center">
                          CMS (Conteúdos/Fotos)
                        </th>
                        <th className="py-3 px-3 text-center">
                          Alunos &amp; Vagas
                        </th>
                        <th className="py-3 px-3 text-center">
                          Secretaria Multicaixa
                        </th>
                        <th className="py-3 px-3 text-center">
                          Folha &amp; ERP
                        </th>
                        <th className="py-3 px-4 text-right">
                          Controlo de Acesso
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {collaborators.map((collab) => {
                        const isPrimaryAdmin =
                          collab.email === 'alsoncomboio@gmail.com';
                        return (
                          <tr
                            key={collab.id}
                            className={`hover:bg-stone-50/80 ${
                              collab.status === 'suspenso' ? 'opacity-60' : ''
                            }`}
                          >
                            <td className="py-3 px-4">
                              <p className="font-bold text-stone-900">
                                {collab.name}
                              </p>
                              <p className="font-mono text-stone-500">
                                {collab.email}
                              </p>
                              <p className="text-[11px] text-stone-500">
                                {collab.roleTitle}
                              </p>
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex flex-col items-start gap-1">
                                <span
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                    collab.role === 'admin'
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-amber-100 text-amber-900'
                                  }`}
                                >
                                  {collab.role === 'admin'
                                    ? 'Administrador'
                                    : 'Colaborador'}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    collab.status === 'ativo'
                                      ? 'text-emerald-700'
                                      : 'text-red-700'
                                  }`}
                                >
                                  ●{' '}
                                  {collab.status === 'ativo'
                                    ? 'Acesso Ativo'
                                    : 'Acesso Suspenso'}
                                </span>
                              </div>
                            </td>

                            {(
                              [
                                'canManageSiteContent',
                                'canManageAttendanceAndClasses',
                                'canReconcileMulticaixaOrders',
                                'canManageErpAndPayroll',
                              ] as const
                            ).map((permKey) => (
                              <td
                                key={permKey}
                                className="py-3 px-3 text-center"
                              >
                                <input
                                  type="checkbox"
                                  aria-label={`${permKey} para ${collab.name}`}
                                  disabled={isPrimaryAdmin}
                                  checked={collab.permissions[permKey]}
                                  onChange={() =>
                                    handleToggleCollabPermission(collab, permKey)
                                  }
                                  className="w-4 h-4 rounded text-amber-700 cursor-pointer"
                                />
                              </td>
                            ))}

                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                {onImpersonateCollaborator &&
                                  collab.status === 'ativo' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onImpersonateCollaborator(collab)
                                      }
                                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded font-semibold text-[11px]"
                                      title="Simular vista do Backoffice com as permissões deste colaborador"
                                    >
                                      Testar Acesso
                                    </button>
                                  )}

                                {!isPrimaryAdmin && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateCollaborator(collab.id, {
                                          status:
                                            collab.status === 'ativo'
                                              ? 'suspenso'
                                              : 'ativo',
                                        })
                                      }
                                      className={`px-2.5 py-1 rounded font-semibold text-[11px] ${
                                        collab.status === 'ativo'
                                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                                          : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
                                      }`}
                                    >
                                      {collab.status === 'ativo'
                                        ? 'Suspender'
                                        : 'Reativar'}
                                    </button>

                                    <button
                                      type="button"
                                      aria-label={`Remover colaborador ${collab.name}`}
                                      onClick={() =>
                                        onDeleteCollaborator(collab.id)
                                      }
                                      className="p-1 text-red-700 hover:bg-red-50 rounded"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* =================================================================
              MODULE 3: Operação Pedagógica, Assiduidade & Mensalidades
             ================================================================= */}
          {activeModule === 'operacao_pedagogica' && (
            <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800">
                    Módulo 3 · Operação Pedagógica, Turmas, Modalidades &amp; Graduações
                  </p>
                  <h2 className="text-lg font-display font-bold text-stone-900">
                    Gestão de Alunos, Turmas, Graduações, Assiduidade &amp; Controlo de Mora
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsGraduationManagerOpen((prev) => !prev)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors border ${
                      isGraduationManagerOpen
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>
                      {isGraduationManagerOpen
                        ? 'Fechar Gestor de Graduações'
                        : `Gerir Graduações (${effectiveGraduationLevels.length})`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onSendBulkParentReports}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5 text-amber-700" />
                    <span>Relatórios aos Pais (Lote)</span>
                  </button>
                  <span className="text-xs font-mono text-emerald-700 font-semibold">
                    {filteredStudents.length} / {students.length} praticantes
                  </span>
                </div>
              </div>

              {studentAcademicFeedback && (
                <div
                  role="status"
                  className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium px-3.5 py-2 rounded-lg flex items-center justify-between"
                >
                  <span>{studentAcademicFeedback}</span>
                  <button
                    type="button"
                    onClick={() => setStudentAcademicFeedback(null)}
                    className="text-emerald-700 hover:text-emerald-950 font-semibold"
                  >
                    Fechar
                  </button>
                </div>
              )}

              {/* Painel de Gestão de Graduações (Capoeira, Ballet & Danças) */}
              {isGraduationManagerOpen && (
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">
                        Tabela Oficial de Graduações &amp; Níveis Pedagógicos
                      </h3>
                      <p className="text-xs text-stone-600">
                        Adicione ou remova cordas de Capoeira e níveis técnicos de Ballet e Danças para atribuir diretamente na coluna Graduação dos alunos.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleCreateGraduationLevel}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                  >
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Designação da Graduação / Corda / Nível
                      </label>
                      <input
                        type="text"
                        value={newGraduationLabel}
                        onChange={(e) => setNewGraduationLabel(e.target.value)}
                        placeholder="Ex.: Corda Azul e Verde — Monitor ou Nível IV — Solista"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-600"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Família Pedagógica
                      </label>
                      <select
                        value={newGraduationCategory}
                        onChange={(e) =>
                          setNewGraduationCategory(
                            e.target.value as GraduationLevelDefinition['category']
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-amber-600"
                      >
                        <option value="Capoeira">Capoeira (Cordas)</option>
                        <option value="Ballet & Contemporâneo">
                          Ballet &amp; Contemporâneo
                        </option>
                        <option value="Danças Urbanas & Ritmos">
                          Danças Urbanas &amp; Ritmos
                        </option>
                        <option value="Geral">Geral</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        className="w-full px-3 py-1.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar</span>
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                    {effectiveGraduationLevels.map((lvl) => (
                      <div
                        key={lvl.id}
                        className="bg-white border border-stone-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-900 truncate">
                            {lvl.label}
                          </p>
                          <p className="text-[10px] text-amber-800 font-medium">
                            {lvl.category}
                          </p>
                        </div>
                        {effectiveGraduationLevels.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteGraduationLevel(lvl)}
                            title={`Remover graduação ${lvl.label}`}
                            aria-label={`Remover graduação ${lvl.label}`}
                            className="p-1 text-stone-400 hover:text-red-600 rounded transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-700 align-top">
                      <th className="py-2.5 px-3.5 min-w-[200px]">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="filter-student-search"
                            className="block font-semibold text-stone-700"
                          >
                            Praticante / Código QR
                          </label>
                          <input
                            id="filter-student-search"
                            type="text"
                            value={studentSearchQuery}
                            onChange={(e) => setStudentSearchQuery(e.target.value)}
                            placeholder="Filtrar nome ou código..."
                            className="w-full px-2 py-1 text-[11px] font-normal bg-white border border-stone-300 rounded-md focus:outline-none focus:border-amber-600"
                          />
                        </div>
                      </th>
                      <th className="py-2.5 px-3.5 min-w-[165px]">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="filter-student-turma"
                            className="block font-semibold text-stone-700"
                          >
                            Turma
                          </label>
                          <select
                            id="filter-student-turma"
                            value={studentTurmaFilter}
                            onChange={(e) => setStudentTurmaFilter(e.target.value)}
                            className="w-full px-2 py-1 text-[11px] font-medium bg-white border border-stone-300 rounded-md focus:outline-none focus:border-amber-600"
                          >
                            <option value="todas">Todas as Turmas</option>
                            {availableTurmaOptions.map((turma) => (
                              <option key={turma} value={turma}>
                                {turma}
                              </option>
                            ))}
                          </select>
                        </div>
                      </th>
                      <th className="py-2.5 px-3.5 min-w-[175px]">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="filter-student-modalidade"
                            className="block font-semibold text-stone-700"
                          >
                            Modalidade
                          </label>
                          <select
                            id="filter-student-modalidade"
                            value={studentModalityFilter}
                            onChange={(e) => setStudentModalityFilter(e.target.value)}
                            className="w-full px-2 py-1 text-[11px] font-medium bg-white border border-stone-300 rounded-md focus:outline-none focus:border-amber-600"
                          >
                            <option value="todas">Todas as Modalidades</option>
                            {availableModalityOptions.map((mod) => (
                              <option key={mod} value={mod}>
                                {mod}
                              </option>
                            ))}
                          </select>
                        </div>
                      </th>
                      <th className="py-2.5 px-3.5 min-w-[195px]">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="filter-student-graduacao"
                            className="block font-semibold text-stone-700"
                          >
                            Graduação
                          </label>
                          <select
                            id="filter-student-graduacao"
                            value={studentGraduationFilter}
                            onChange={(e) => setStudentGraduationFilter(e.target.value)}
                            className="w-full px-2 py-1 text-[11px] font-medium bg-white border border-stone-300 rounded-md focus:outline-none focus:border-amber-600"
                          >
                            <option value="todas">Todas as Graduações</option>
                            {availableGraduationOptions.map((grad) => (
                              <option key={grad} value={grad}>
                                {grad}
                              </option>
                            ))}
                          </select>
                        </div>
                      </th>
                      <th className="py-2.5 px-3.5 text-right">Frequência</th>
                      <th className="py-2.5 px-3.5 text-right">
                        Mensalidade &amp; Mora
                      </th>
                      <th className="py-2.5 px-3.5">Estado Tesouraria</th>
                      <th className="py-2.5 px-3.5 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <span>Ações Operacionais</span>
                          {(studentTurmaFilter !== 'todas' ||
                            studentModalityFilter !== 'todas' ||
                            studentGraduationFilter !== 'todas' ||
                            studentSearchQuery.trim() !== '') && (
                            <button
                              type="button"
                              onClick={() => {
                                setStudentTurmaFilter('todas');
                                setStudentModalityFilter('todas');
                                setStudentGraduationFilter('todas');
                                setStudentSearchQuery('');
                              }}
                              className="px-2 py-0.5 text-[10px] font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded transition-colors"
                            >
                              Limpar Filtros
                            </button>
                          )}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-xs">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-8 px-4 text-center text-stone-500"
                        >
                          Nenhum praticante encontrado para os filtros selecionados (Turma, Modalidade ou Graduação).
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((stu) => {
                        const rate = Math.round(
                          (stu.sessionsAttended / stu.sessionsTotal) * 100
                        );
                        const penaltyBreakdown = calculateLateTuitionPenalty(
                          stu.tuitionAmountKwanza,
                          stu.daysOverdue ?? 0
                        );
                        const currentTurma = resolveStudentTurmaLabel(stu);
                        return (
                          <tr key={stu.id} className="hover:bg-stone-50/80">
                            <td className="py-3 px-3.5">
                              <p className="font-semibold text-stone-900">
                                {stu.studentName}
                              </p>
                              <p className="font-mono text-stone-500 tabular-nums">
                                {stu.studentCode} · Enc.: {stu.parentName}
                              </p>
                              {stu.insuranceStatusLabel && (
                                <p className="text-[11px] text-amber-800 mt-0.5">
                                  {stu.insuranceStatusLabel}
                                </p>
                              )}
                            </td>

                            {/* Coluna Independente: Turma */}
                            <td className="py-3 px-3.5">
                              <select
                                aria-label={`Turma de ${stu.studentName}`}
                                value={currentTurma}
                                onChange={(e) => {
                                  const nextTurma = e.target.value;
                                  onUpdateStudent?.(stu.id, { turma: nextTurma });
                                  setStudentAcademicFeedback(
                                    `Turma de ${stu.studentName} atualizada para "${nextTurma}".`
                                  );
                                  setTimeout(
                                    () => setStudentAcademicFeedback(null),
                                    2800
                                  );
                                }}
                                className="w-full min-w-[145px] px-2 py-1 text-xs font-medium text-stone-800 bg-stone-50 hover:bg-white border border-stone-200 rounded-md focus:outline-none focus:border-amber-600"
                              >
                                {availableTurmaOptions.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </td>

                            {/* Coluna Independente: Modalidade */}
                            <td className="py-3 px-3.5">
                              <select
                                aria-label={`Modalidade de ${stu.studentName}`}
                                value={stu.modality}
                                onChange={(e) => {
                                  const nextMod = e.target.value;
                                  onUpdateStudent?.(stu.id, {
                                    modality: nextMod,
                                  });
                                  setStudentAcademicFeedback(
                                    `Modalidade de ${stu.studentName} atualizada para "${nextMod}".`
                                  );
                                  setTimeout(
                                    () => setStudentAcademicFeedback(null),
                                    2800
                                  );
                                }}
                                className="w-full min-w-[165px] px-2 py-1 text-xs font-medium text-stone-800 bg-stone-50 hover:bg-white border border-stone-200 rounded-md focus:outline-none focus:border-amber-600"
                              >
                                {availableModalityOptions.map((m) => (
                                  <option key={m} value={m}>
                                    {m}
                                  </option>
                                ))}
                              </select>
                            </td>

                            {/* Coluna Independente: Graduação (Gerível) */}
                            <td className="py-3 px-3.5">
                              <select
                                aria-label={`Graduação de ${stu.studentName}`}
                                value={stu.graduationCord}
                                onChange={(e) => {
                                  const nextGrad = e.target.value;
                                  onUpdateStudent?.(stu.id, {
                                    graduationCord: nextGrad,
                                  });
                                  setStudentAcademicFeedback(
                                    `Graduação de ${stu.studentName} atualizada para "${nextGrad}".`
                                  );
                                  setTimeout(
                                    () => setStudentAcademicFeedback(null),
                                    2800
                                  );
                                }}
                                className="w-full min-w-[185px] px-2 py-1 text-xs font-semibold text-amber-900 bg-amber-50/70 hover:bg-amber-50 border border-amber-200 rounded-md focus:outline-none focus:border-amber-600"
                              >
                                {availableGraduationOptions.map((g) => (
                                  <option key={g} value={g}>
                                    {g}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="py-3 px-3.5 text-right font-mono tabular-nums">
                              <span className="font-semibold text-stone-900">
                                {rate}%
                              </span>{' '}
                              ({stu.sessionsAttended}/{stu.sessionsTotal})
                            </td>
                            <td className="py-3 px-3.5 text-right font-mono font-semibold text-stone-900 tabular-nums">
                              <div>
                                {formatKwanza(penaltyBreakdown.totalDueKwanza)}
                              </div>
                              {penaltyBreakdown.isPenaltyApplied && (
                                <div className="text-[11px] text-red-700 font-normal">
                                  Base {formatKwanza(stu.tuitionAmountKwanza)} +
                                  Mora &gt;5d (
                                  {formatKwanza(penaltyBreakdown.penaltyKwanza)})
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3.5">
                              <span
                                className={`font-semibold ${
                                  stu.tuitionStatus === 'regular'
                                    ? 'text-emerald-700'
                                    : stu.tuitionStatus === 'pendente'
                                    ? 'text-amber-700'
                                    : 'text-red-700'
                                }`}
                              >
                                {stu.tuitionStatus === 'regular'
                                  ? 'Regularizada'
                                  : stu.tuitionStatus === 'pendente'
                                  ? `Pendente (${penaltyBreakdown.daysOverdue}d ≤ 5d · Sem mora)`
                                  : `Em Atraso ${penaltyBreakdown.daysOverdue} dias (> 5d: +5.000 Kz)`}
                              </span>
                              {stu.reminderSentAt && (
                                <p className="text-stone-500">
                                  Lembrete enviado: {stu.reminderSentAt}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => onSendPaymentReminder(stu.id)}
                                className="px-3 py-1.5 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                              >
                                <BellRing className="w-3.5 h-3.5 text-amber-400" />
                                <span>Enviar Lembrete Multicaixa</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* =================================================================
              MODULE 4: Secretaria & Reconciliação de Referências Multicaixa
             ================================================================= */}
          {activeModule === 'secretaria_tesouraria' && (
            <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800">
                    Módulo 4 · Atendimento de Secretaria &amp; Tesouraria
                  </p>
                  <h2 className="text-lg font-display font-bold text-stone-900">
                    Reconciliação de Inscrições, Mensalidades e Uniformes
                  </h2>
                </div>
                <span className="text-xs font-mono text-stone-500">
                  Entidade Multicaixa 00842 · PayPay AO · Transferência IBAN
                </span>
              </div>

              <div className="divide-y divide-stone-100">
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-stone-500 tabular-nums">
                        <span>Ent. {ord.multicaixaEntity}</span>
                        <span>·</span>
                        <span>Ref. {ord.multicaixaReference}</span>
                        <span>·</span>
                        <span>{ord.erpInvoiceRef}</span>
                      </div>
                      <p className="text-sm font-semibold text-stone-900">
                        {ord.customerName}
                      </p>
                      <p className="text-xs text-stone-600">
                        {ord.itemsSummary}
                      </p>
                      <p className="text-[11px] text-stone-400">
                        Emitido: {ord.createdAtLabel}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <p className="text-sm font-mono font-bold text-stone-900 tabular-nums">
                        {formatKwanza(ord.totalKwanza)}
                      </p>
                      {ord.status === 'pago' ? (
                        <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Liquidado no
                          Multicaixa
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onMarkOrderPaid(ord.orderId)}
                          className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition-colors"
                        >
                          Confirmar Liquidação Multicaixa
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* =================================================================
              MODULE 5: Corpo Docente, Parceiros (Não-Clientes) & Testemunhos
             ================================================================= */}
          {activeModule === 'corpo_docente_rh' && (
            <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800">
                    Módulo 6 · Corpo Docente da Ilu, Professores Parceiros,
                    Instituições Não-Clientes &amp; Testemunhos
                  </p>
                  <h2 className="text-lg font-display font-bold text-stone-900">
                    Gestão de Professores, Parceiros Culturais e Voz dos Alunos
                  </h2>
                </div>
                <Users className="w-5 h-5 text-amber-700" />
              </div>

              {/* Sub-navegação interna do Módulo 6 */}
              <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
                {[
                  {
                    id: 'professores_ilu' as const,
                    label: `Professores da Ilu & Folha (${instructors.length})`,
                  },
                  {
                    id: 'parceiros_instituicoes' as const,
                    label: `Professores Parceiros (${partnerInstructors.length}) & Instituições (${partnerInstitutions.length})`,
                  },
                  {
                    id: 'testemunhos_alunos' as const,
                    label: `Testemunhos & Destaque Home (${studentTestimonials.length})`,
                  },
                  {
                    id: 'faq_perguntas' as const,
                    label: `Perguntas Frequentes / FAQ (${faqItems.length})`,
                  },
                ].map((sub) => {
                  const isSubActive = communityAdminTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setCommunityAdminTab(sub.id);
                        setCommunityAdminFeedback(null);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        isSubActive
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {communityAdminFeedback && (
                <div
                  role="status"
                  className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold"
                >
                  {communityAdminFeedback}
                </div>
              )}

              {/* SUB-ABA 1: PROFESSORES DA ILU & FOLHA SALARIAL */}
              {communityAdminTab === 'professores_ilu' && (
                <div className="space-y-6">
                  <div className="divide-y divide-stone-100">
                    {instructors.map((inst) => (
                      <div
                        key={inst.id}
                        className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                            <span className="font-mono tabular-nums">
                              {inst.erpStaffCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{inst.title}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 font-medium">
                              {inst.status}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-stone-900">
                            {inst.name}
                          </p>
                          <p className="text-xs text-stone-600">
                            {inst.specialty}
                          </p>
                          {inst.bio && (
                            <p className="text-[11px] text-stone-500 italic">
                              {inst.bio}
                            </p>
                          )}
                          {onUpdateInstructor && (
                            <div className="pt-2 flex flex-wrap items-center gap-2">
                              <input
                                type="url"
                                placeholder="URL de fotografia do professor (opcional)"
                                value={inst.avatarOrPhotoUrl || ''}
                                onChange={(e) =>
                                  onUpdateInstructor(inst.id, {
                                    avatarOrPhotoUrl: e.target.value,
                                  })
                                }
                                className="px-2.5 py-1 text-[11px] bg-stone-50 border border-stone-300 rounded text-stone-800 w-64"
                              />
                            </div>
                          )}
                        </div>

                        <div className="text-left lg:text-right shrink-0">
                          {permissions.canManageErpAndPayroll ? (
                            <p className="text-sm font-mono font-bold text-stone-900 tabular-nums">
                              {formatKwanza(inst.monthlyHonorariumKwanza)}
                            </p>
                          ) : (
                            <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded inline-flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              <span>Honorário Restrito a Admin</span>
                            </span>
                          )}
                          <p className="text-xs text-stone-500 font-mono tabular-nums mt-0.5">
                            {inst.activeClassesCount} turmas semanais
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {permissions.canManageErpAndPayroll ? (
                    <form
                      onSubmit={handleCreateInstructor}
                      className="pt-5 border-t border-stone-200 space-y-4"
                    >
                      <h3 className="text-sm font-display font-bold text-stone-900">
                        Registar Novo Professor Residente Ilu Academy
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="inst-name-input"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Nome Completo &amp; Apelido
                          </label>
                          <input
                            id="inst-name-input"
                            type="text"
                            required
                            placeholder="Ex: Prof.ª Jandira (Garça)"
                            value={newInstName}
                            onChange={(e) => setNewInstName(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="inst-title-input"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Cargo / Modalidade
                          </label>
                          <input
                            id="inst-title-input"
                            type="text"
                            required
                            value={newInstTitle}
                            onChange={(e) => setNewInstTitle(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="inst-spec-input"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Especialidade Técnica
                          </label>
                          <input
                            id="inst-spec-input"
                            type="text"
                            required
                            value={newInstSpecialty}
                            onChange={(e) => setNewInstSpecialty(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="inst-hon-input"
                            className="block text-xs font-semibold text-stone-700 mb-1"
                          >
                            Honorário Mensal (Kz)
                          </label>
                          <input
                            id="inst-hon-input"
                            type="number"
                            min={50000}
                            required
                            value={newInstHonorarium}
                            onChange={(e) => setNewInstHonorarium(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Credenciais / Experiência
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: +12 anos de ensino certificado"
                            value={newInstCredentials}
                            onChange={(e) =>
                              setNewInstCredentials(e.target.value)
                            }
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Biografia Curta
                          </label>
                          <input
                            type="text"
                            placeholder="Resumo pedagógico para o cartão público..."
                            value={newInstBio}
                            onChange={(e) => setNewInstBio(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar Docente e Sincronizar Folha</span>
                      </button>
                    </form>
                  ) : (
                    <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-start gap-2.5">
                        <Lock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-stone-900">
                            Folha Salarial e Contratação Restritas ao Administrador
                          </p>
                          <p className="text-stone-600">
                            O perfil Colaborador pode consultar o corpo docente e
                            as turmas ativas, mas a visualização de honorários
                            requer permissão de Administrador.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUB-ABA 2: PROFESSORES PARCEIROS & INSTITUIÇÕES PARCEIRAS (NÃO-CLIENTES) */}
              {communityAdminTab === 'parceiros_instituicoes' && (
                <div className="space-y-8">
                  {/* A. Professores Parceiros & Convidados */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                      <h3 className="text-sm font-display font-bold text-stone-900 inline-flex items-center gap-1.5">
                        <Handshake className="w-4 h-4 text-amber-700" />
                        <span>
                          Professores Parceiros &amp; Mestres Convidados (
                          {partnerInstructors.length})
                        </span>
                      </h3>
                      <span className="text-xs text-stone-500">
                        Intercâmbio em rodas, batizados e oficinas
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {partnerInstructors.map((pProf) => (
                        <div
                          key={pProf.id}
                          className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded bg-stone-900 text-amber-200 text-[10px] font-bold">
                              {pProf.originInstitution || 'Parceiro Cultural'}
                            </span>
                            <p className="text-sm font-bold text-stone-900">
                              {pProf.name}
                            </p>
                            <p className="text-xs text-amber-800 font-medium">
                              {pProf.title}
                            </p>
                            <p className="text-[11px] text-stone-600">
                              {pProf.specialty}
                            </p>
                          </div>
                          {onDeletePartnerInstructor &&
                            partnerInstructors.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  onDeletePartnerInstructor(pProf.id)
                                }
                                className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-1 self-start"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Remover Professor Parceiro</span>
                              </button>
                            )}
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={handleCreatePartnerInstructor}
                      className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3"
                    >
                      <h4 className="text-xs font-bold text-stone-900">
                        Adicionar Professor Parceiro / Mestre Convidado
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Nome (ex: Mestre Arraia)"
                          value={newPartnerProfName}
                          onChange={(e) =>
                            setNewPartnerProfName(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Instituição de Origem (ex: Escola de Capoeira Rabo de Arraia)"
                          value={newPartnerProfOrigin}
                          onChange={(e) =>
                            setNewPartnerProfOrigin(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                        <input
                          type="text"
                          placeholder="Título / Função"
                          value={newPartnerProfTitle}
                          onChange={(e) =>
                            setNewPartnerProfTitle(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                        <input
                          type="text"
                          placeholder="Especialidade / Cooperação"
                          value={newPartnerProfSpecialty}
                          onChange={(e) =>
                            setNewPartnerProfSpecialty(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          placeholder="Breve nota biográfica de cooperação com a Ilu Academy..."
                          value={newPartnerProfBio}
                          onChange={(e) => setNewPartnerProfBio(e.target.value)}
                          className="flex-1 px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Registar Professor Parceiro</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* B. Instituições Parceiras (Não-Clientes) */}
                  <div className="space-y-4 pt-4 border-t border-stone-200">
                    <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                      <h3 className="text-sm font-display font-bold text-stone-900 inline-flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-amber-700" />
                        <span>
                          Instituições Parceiras Não-Clientes (
                          {partnerInstitutions.length})
                        </span>
                      </h3>
                      <span className="text-xs text-stone-500">
                        Ex.: Escola de Capoeira Rabo de Arraia, Coletivos Culturais
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {partnerInstitutions.map((inst) => (
                        <div
                          key={inst.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                            inst.featured
                              ? 'border-amber-500 bg-amber-50/40'
                              : 'border-stone-200 bg-white'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                {inst.categoryLabel}
                              </span>
                              {inst.featured && (
                                <span className="px-2 py-0.5 rounded bg-amber-800 text-white text-[10px] font-bold">
                                  Em Destaque
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-bold text-stone-900">
                              {inst.name}
                            </p>
                            <p className="text-xs text-stone-600 line-clamp-2">
                              {inst.description}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                            {onUpdatePartnerInstitution && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdatePartnerInstitution(inst.id, {
                                    featured: !inst.featured,
                                  })
                                }
                                className="text-[11px] font-semibold text-amber-800 hover:underline"
                              >
                                {inst.featured
                                  ? 'Remover Destaque'
                                  : 'Destacar Parceiro'}
                              </button>
                            )}
                            {onDeletePartnerInstitution &&
                              partnerInstitutions.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onDeletePartnerInstitution(inst.id)
                                  }
                                  className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Remover</span>
                                </button>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={handleCreatePartnerInstitution}
                      className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3"
                    >
                      <h4 className="text-xs font-bold text-stone-900">
                        Cadastrar Nova Instituição Parceira (Não-Cliente)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Nome da Escola / Instituição"
                          value={newPartnerInstName}
                          onChange={(e) =>
                            setNewPartnerInstName(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                        <input
                          type="text"
                          placeholder="Categoria (ex: Escola Parceira de Capoeira)"
                          value={newPartnerInstCategory}
                          onChange={(e) =>
                            setNewPartnerInstCategory(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                        <input
                          type="text"
                          placeholder="Localização (ex: Luanda, Angola)"
                          value={newPartnerInstLocation}
                          onChange={(e) =>
                            setNewPartnerInstLocation(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Descrição da instituição parceira..."
                          value={newPartnerInstDesc}
                          onChange={(e) =>
                            setNewPartnerInstDesc(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                        <input
                          type="text"
                          placeholder="Âmbito de cooperação (ex: Rodas conjuntas, batizados...)"
                          value={newPartnerInstScope}
                          onChange={(e) =>
                            setNewPartnerInstScope(e.target.value)
                          }
                          className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700">
                          <input
                            type="checkbox"
                            checked={newPartnerInstFeatured}
                            onChange={(e) =>
                              setNewPartnerInstFeatured(e.target.checked)
                            }
                            className="rounded border-stone-300"
                          />
                          <span>
                            Destacar como Instituição Parceira Principal
                          </span>
                        </label>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar Instituição Parceira</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* SUB-ABA 3: MODERAÇÃO & DESTAQUE DE TESTEMUNHOS DE ALUNOS */}
              {communityAdminTab === 'testemunhos_alunos' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {studentTestimonials.map((item) => {
                      const isApproved = item.approved !== false;
                      const isFeaturedHome = item.featuredOnHome !== false;

                      return (
                        <div
                          key={item.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                            isApproved
                              ? 'bg-white border-stone-200'
                              : 'bg-stone-100/80 border-stone-300 opacity-75'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1 text-amber-600">
                                {Array.from({ length: item.rating }).map(
                                  (_, idx) => (
                                    <Star
                                      key={idx}
                                      className="w-3.5 h-3.5 fill-amber-600"
                                    />
                                  )
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    isApproved
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-stone-200 text-stone-600'
                                  }`}
                                >
                                  {isApproved ? 'Visível no Site' : 'Oculto'}
                                </span>
                                {isFeaturedHome && isApproved && (
                                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                                    Destaque na Home
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-xs text-stone-700 italic">
                              &ldquo;{item.quote}&rdquo;
                            </p>

                            <div>
                              <p className="text-xs font-bold text-stone-900">
                                {item.authorName}
                              </p>
                              <p className="text-[11px] text-stone-500">
                                {item.authorRoleLabel} · {item.modalityLabel}
                              </p>
                            </div>
                          </div>

                          <div className="pt-2.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              {onToggleTestimonialApproval && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onToggleTestimonialApproval(item.id)
                                  }
                                  className="text-[11px] font-semibold text-stone-700 hover:text-stone-950 hover:underline"
                                >
                                  {isApproved ? 'Ocultar' : 'Aprovar / Publicar'}
                                </button>
                              )}
                              {onToggleTestimonialHomeFeature && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onToggleTestimonialHomeFeature(item.id)
                                  }
                                  className="text-[11px] font-semibold text-amber-800 hover:underline"
                                >
                                  {isFeaturedHome
                                    ? 'Remover da Home'
                                    : 'Destacar na Home'}
                                </button>
                              )}
                            </div>

                            {onDeleteStudentTestimonial &&
                              studentTestimonials.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onDeleteStudentTestimonial(item.id)
                                  }
                                  className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Eliminar</span>
                                </button>
                              )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleCreateAdminTestimonial}
                    className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3"
                  >
                    <h4 className="text-xs font-bold text-stone-900 inline-flex items-center gap-1.5">
                      <MessageSquareQuote className="w-3.5 h-3.5 text-amber-700" />
                      <span>
                        Registar Novo Testemunho Verificado (Aluno ou
                        Encarregado de Educação)
                      </span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Nome do Aluno / Encarregado"
                        value={adminTestName}
                        onChange={(e) => setAdminTestName(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                      <input
                        type="text"
                        placeholder="Perfil (ex: Aluna Adulta)"
                        value={adminTestRole}
                        onChange={(e) => setAdminTestRole(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                      <input
                        type="text"
                        placeholder="Modalidade"
                        value={adminTestModality}
                        onChange={(e) => setAdminTestModality(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                      <input
                        type="text"
                        placeholder="Etiqueta de Destaque"
                        value={adminTestBadge}
                        onChange={(e) => setAdminTestBadge(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Depoimento completo do aluno ou encarregado (mín. 15 caracteres)..."
                        value={adminTestQuote}
                        onChange={(e) => setAdminTestQuote(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Publicar &amp; Destacar na Home</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* SUB-ABA 4: GESTÃO DE PERGUNTAS FREQUENTES (FAQ) */}
              {communityAdminTab === 'faq_perguntas' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {faqItems.map((faq) => {
                      const catLabel =
                        FAQ_CATEGORIES.find((c) => c.id === faq.category)
                          ?.shortLabel || 'Geral';

                      return (
                        <div
                          key={faq.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                            faq.published
                              ? 'bg-white border-stone-200'
                              : 'bg-stone-100/80 border-stone-300 opacity-75'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                {catLabel}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {faq.highlightBadge && (
                                  <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-semibold">
                                    {faq.highlightBadge}
                                  </span>
                                )}
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    faq.published
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-stone-200 text-stone-600'
                                  }`}
                                >
                                  {faq.published ? 'Publicado' : 'Oculto'}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs font-bold text-stone-900">
                              {faq.question}
                            </p>
                            <p className="text-xs text-stone-600 leading-relaxed">
                              {faq.answer}
                            </p>
                          </div>

                          <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                            {onToggleFaqItemPublished && (
                              <button
                                type="button"
                                onClick={() => onToggleFaqItemPublished(faq.id)}
                                className="text-[11px] font-semibold text-stone-700 hover:text-stone-950 hover:underline"
                              >
                                {faq.published
                                  ? 'Ocultar do FAQ'
                                  : 'Publicar no FAQ'}
                              </button>
                            )}
                            {onDeleteFaqItem && faqItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => onDeleteFaqItem(faq.id)}
                                className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Eliminar</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = createFaqItemRecord({
                        category: newFaqCategory,
                        question: newFaqQuestion,
                        answer: newFaqAnswer,
                        highlightBadge: newFaqBadge,
                        published: true,
                      });
                      if (!res.ok || !res.record) {
                        setCommunityAdminFeedback(
                          res.error || 'Verifique os dados da pergunta.'
                        );
                        return;
                      }
                      onAddFaqItem?.(res.record);
                      setNewFaqQuestion('');
                      setNewFaqAnswer('');
                      setNewFaqBadge('');
                      setCommunityAdminFeedback(
                        `Nova pergunta adicionada ao FAQ: "${res.record.question}"`
                      );
                    }}
                    className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3"
                  >
                    <h4 className="text-xs font-bold text-stone-900 inline-flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
                      <span>Adicionar Nova Pergunta Frequente (FAQ)</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={newFaqCategory}
                        onChange={(e) =>
                          setNewFaqCategory(
                            e.target.value as Exclude<FaqCategoryId, 'todas'>
                          )
                        }
                        className="px-3 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg text-stone-900"
                      >
                        {FAQ_CATEGORIES.filter((c) => c.id !== 'todas').map(
                          (cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          )
                        )}
                      </select>

                      <input
                        type="text"
                        required
                        placeholder="Pergunta (ex.: Como agendar aula experimental?)"
                        value={newFaqQuestion}
                        onChange={(e) => setNewFaqQuestion(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />

                      <input
                        type="text"
                        placeholder="Etiqueta opcional (ex.: Aula Experimental)"
                        value={newFaqBadge}
                        onChange={(e) => setNewFaqBadge(e.target.value)}
                        className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Resposta detalhada para alunos e encarregados de educação..."
                        value={newFaqAnswer}
                        onChange={(e) => setNewFaqAnswer(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Publicar no FAQ</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>
          )}

          {/* =================================================================
              MODULE 6: Conector API ERP Aberto (Multi-ERP)
             ================================================================= */}
          {activeModule === 'erp_acessos_admin' && (
            <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-amber-800 font-medium">
                    <Database className="w-4 h-4" />
                    <span>
                      Conector API ERP Aberto · {activeErpDisplayName}
                    </span>
                  </div>
                  <h2 className="text-lg font-display font-bold text-stone-900">
                    Integração Aberta de ERP, Facturação Multicaixa &amp; Folha
                    Salarial
                  </h2>
                  <p className="text-xs text-stone-500">
                    Compatível com Primavera, Sage, Odoo, PHC, SAP, Moloni,
                    Calungasoft ou qualquer ERP externo via API REST / Webhook.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    id="erp-sync-scope"
                    aria-label="Módulo de Sincronização ERP"
                    value={selectedSyncScope}
                    onChange={(e) =>
                      setSelectedSyncScope(e.target.value as ErpSyncType)
                    }
                    className="px-3 py-1.5 text-xs font-semibold bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  >
                    <option value="facturacao_multicaixa">
                      Facturação &amp; Referências Multicaixa
                    </option>
                    <option value="campanhas_precos">
                      Preços, Campanhas &amp; Promoções (Tabela + Datas)
                    </option>
                    <option value="folha_professores">
                      Folha Salarial de Professores (RH)
                    </option>
                    <option value="mensalidades_completo">
                      Reconciliação Geral de Mensalidades
                    </option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRunErpSync()}
                    className="px-4 py-1.5 text-xs font-semibold bg-amber-700 hover:bg-amber-600 text-white rounded-lg transition-colors inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Sincronizar Agora com {activeErpDisplayName}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label
                    htmlFor="erp-provider-select"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Sistema ERP / Faturação
                  </label>
                  <select
                    id="erp-provider-select"
                    value={erpProviderId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const preset = ERP_PROVIDER_PRESETS.find(
                        (p) => p.id === nextId
                      );
                      onUpdateSiteContent({
                        erpProviderId: nextId,
                        erpProviderName:
                          nextId === 'personalizado'
                            ? siteContent.erpProviderName || ''
                            : preset?.name || '',
                      });
                    }}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  >
                    {ERP_PROVIDER_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="erp-custom-name-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Nome do ERP (Editável / Em Aberto)
                  </label>
                  <input
                    id="erp-custom-name-input"
                    type="text"
                    placeholder="Ex: Primavera, Odoo, PHC, ERP Próprio..."
                    value={siteContent.erpProviderName || ''}
                    onChange={(e) =>
                      onUpdateSiteContent({ erpProviderName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="erp-endpoint-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Endpoint / URL Base da API ERP
                  </label>
                  <input
                    id="erp-endpoint-input"
                    type="url"
                    placeholder={erpProviderPreset.defaultApiPlaceholder}
                    value={erpApiUrl}
                    onChange={(e) => setErpApiUrl(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="erp-nif-input"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    NIF da Entidade no ERP
                  </label>
                  <input
                    id="erp-nif-input"
                    type="text"
                    value={erpCompanyNif}
                    onChange={(e) => setErpCompanyNif(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                  />
                </div>
              </div>

              <div className="max-w-md">
                <label
                  htmlFor="auto-report-schedule"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  Regra de Envio Mensal de Frequência aos Pais
                </label>
                <input
                  id="auto-report-schedule"
                  type="text"
                  value={autoParentReportDay}
                  onChange={(e) => setAutoParentReportDay(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-900"
                />
              </div>

              {lastSyncPayload && (
                <div className="p-4 bg-stone-900 text-stone-100 rounded-lg space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-400 font-mono">
                    <span>
                      POST {lastSyncPayload.baseUrl ? `${lastSyncPayload.baseUrl}` : ''}
                      {lastSyncPayload.endpoint} — 200 OK ({lastSyncPayload.providerName})
                    </span>
                    <span>Checksum: {lastSyncPayload.checksum}</span>
                  </div>
                  <pre className="text-xs font-mono text-stone-300 overflow-x-auto">
                    {JSON.stringify(lastSyncPayload, null, 2)}
                  </pre>
                </div>
              )}

              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-600">
                      <th className="py-2.5 px-4">ID Log</th>
                      <th className="py-2.5 px-4">Módulo ERP</th>
                      <th className="py-2.5 px-4">Endpoint API</th>
                      <th className="py-2.5 px-4 text-right">Registos</th>
                      <th className="py-2.5 px-4 text-right">
                        Volume Sincronizado
                      </th>
                      <th className="py-2.5 px-4">Data / Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-xs">
                    {erpSyncLogs.map((log) => (
                      <tr key={log.logId} className="hover:bg-stone-50/80">
                        <td className="py-2.5 px-4 font-mono text-stone-700 tabular-nums">
                          {log.logId}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-stone-900">
                          {log.syncType}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-stone-500">
                          {log.calungaEndpoint}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                          {log.recordsSynced}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono font-semibold text-stone-900 tabular-nums">
                          {formatKwanza(log.totalAmountKwanza)}
                        </td>
                        <td className="py-2.5 px-4 text-emerald-700 font-medium">
                          {log.createdAtLabel} · Sincronizado
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
