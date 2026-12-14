export const MAX_CLASS_CAPACITY = 10;

export const ENROLLMENT_FEE_KWANZA = 15000; // srv_19_inscricao (15.000 AKZ)
export const ANNUAL_INSURANCE_FEE_KWANZA = 18000; // srv_22_seguro (18.000 AKZ / Anual)
export const LATE_TUITION_PENALTY_KWANZA = 5000; // srv_20_atraso_mensalidade (5.000 AKZ)
export const LATE_TUITION_GRACE_DAYS = 5; // Penalização aplicada apenas para atraso > 5 dias

export type PlanAgeGroup = 'criancas' | 'juvenis' | 'adultos';

export type ServiceClassification =
  | 'experiencia_avulso'
  | 'taxa_matricula_seguro'
  | 'penalizacao_atraso'
  | 'arrendamento_espaco'
  | 'sazonal_exames_eventos';

export type EnrollmentRegimeType =
  | 'primeira_matricula'
  | 'renovacao_anual'
  | 'renovacao_mensal';

export type WellnessPillarId =
  | 'mobilidade_longevidade'
  | 'mente_expressao'
  | 'energia_vitalidade'
  | 'desenvolvimento_jovem';

export type StoreArticleSpecialty =
  | 'capoeira'
  | 'ballet'
  | 'danca_fitness'
  | 'instrumentos';

export interface StoreSpecialtyOption {
  id: StoreArticleSpecialty | 'todos';
  label: string;
  shortLabel: string;
  description: string;
}

export const STORE_ARTICLE_SPECIALTIES: StoreSpecialtyOption[] = [
  {
    id: 'todos',
    label: 'Todos os Artigos',
    shortLabel: 'Todos',
    description: 'Catálogo completo de vestuário, calçado e instrumentos',
  },
  {
    id: 'capoeira',
    label: 'Capoeira (Uniformes & Cordas)',
    shortLabel: 'Capoeira',
    description: 'Abadás, kits oficiais, t-shirts e cordas de graduação',
  },
  {
    id: 'ballet',
    label: 'Ballet & Contemporâneo',
    shortLabel: 'Ballet & Clássico',
    description: 'Sapatilhas, collants, body, fatos, saias e acessórios de coque',
  },
  {
    id: 'danca_fitness',
    label: 'Dança Urbana, High Heels & Fitness',
    shortLabel: 'Dança & Fitness',
    description: 'Ténis leves, tops anatómicos, meias antiderrapantes e toalhas',
  },
  {
    id: 'instrumentos',
    label: 'Instrumentos & Percussão',
    shortLabel: 'Instrumentos',
    description: 'Berimbaus (Gunga, Médio, Viola), Atabaque, Pandeiro e Agogó',
  },
];

export const MAX_PRODUCT_IMAGES = 5;

export interface ProductItem {
  id: string;
  codeNumber?: number;
  sku: string;
  name: string;
  category: 'mensalidades' | 'servicos' | 'uniformes' | 'equipamentos';
  categoryLabel: string;
  articleSpecialty?: StoreArticleSpecialty;
  priceKwanza: number;
  unitLabel?: string;
  billingCycle?: string;
  description: string;
  imageUrl: string;
  imageUrls?: string[];
  mediaType?: 'image' | 'video';
  videoUrl?: string;
  videoDurationLabel?: string;
  videoExcerptCaption?: string;
  stockStatus: string;
  customizable?: boolean;
  sizes?: string[];
  cordColors?: string[];
  linkedModalityKey?: string;
  ageGroup?: PlanAgeGroup;
  ageRangeLabel?: string;
  wellnessPillar?: WellnessPillarId;
  mindBodyBenefit?: string;
  serviceClassification?: ServiceClassification;
  seasonalPeriodLabel?: string;
  seasonalAllowedMonths?: number[];
}

export interface PlanVideoResolution {
  kind: 'none' | 'native' | 'youtube' | 'vimeo';
  src: string;
  embedUrl?: string;
  isValid: boolean;
  error?: string;
}

export function resolvePlanVideoMedia(videoUrl?: string): PlanVideoResolution {
  const raw = (videoUrl || '').trim();
  if (!raw) {
    return { kind: 'none', src: '', isValid: false };
  }

  const lower = raw.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    (lower.startsWith('data:') && !lower.startsWith('data:video/'))
  ) {
    return {
      kind: 'none',
      src: '',
      isValid: false,
      error: 'Formato de link de vídeo inválido ou não permitido.',
    };
  }

  // Local public assets, uploaded video blobs, or inline video data URLs
  if (
    raw.startsWith('/') ||
    lower.startsWith('blob:') ||
    lower.startsWith('data:video/')
  ) {
    return {
      kind: 'native',
      src: raw,
      isValid: true,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      kind: 'none',
      src: '',
      isValid: false,
      error: 'Introduza um link https:// válido, ficheiro .mp4/.webm ou link do YouTube/Vimeo.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      kind: 'none',
      src: '',
      isValid: false,
      error: 'Apenas links HTTP/HTTPS de vídeo são suportados.',
    };
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube (watch, shorts, embed, youtu.be)
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }

    if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        kind: 'youtube',
        src: raw,
        embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&rel=0&modestbranding=1&playsinline=1`,
        isValid: true,
      };
    }
    return {
      kind: 'none',
      src: '',
      isValid: false,
      error: 'Link do YouTube incompleto. Utilize o link completo do vídeo ou Short.',
    };
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const vimeoId = segments.find((s) => /^\d{5,15}$/.test(s)) || '';
    if (vimeoId) {
      return {
        kind: 'vimeo',
        src: raw,
        embedUrl: `https://player.vimeo.com/video/${vimeoId}?autoplay=1&muted=1&loop=1&playsinline=1`,
        isValid: true,
      };
    }
    return {
      kind: 'none',
      src: '',
      isValid: false,
      error: 'Link do Vimeo inválido.',
    };
  }

  // Direct MP4 / WebM / MOV / OGG or other HTTPS streaming video URL
  return {
    kind: 'native',
    src: parsed.toString(),
    isValid: true,
  };
}

export function hasActivePlanVideo(
  product: Pick<ProductItem, 'mediaType' | 'videoUrl'>
): boolean {
  if (product.mediaType === 'image') return false;
  const resolved = resolvePlanVideoMedia(product.videoUrl);
  return resolved.isValid && resolved.kind !== 'none';
}

export function getProductGalleryImages(
  product: Pick<ProductItem, 'imageUrl' | 'imageUrls'>
): string[] {
  const rawList =
    Array.isArray(product.imageUrls) && product.imageUrls.length > 0
      ? product.imageUrls
      : [product.imageUrl];
  const cleaned = rawList
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => u.length > 0)
    .slice(0, MAX_PRODUCT_IMAGES);

  if (cleaned.length > 0) {
    return cleaned;
  }
  const fallback = (product.imageUrl || '').trim();
  return fallback ? [fallback] : [];
}

export function addProductImage(
  currentImages: string[],
  newImageUrl: string
): { ok: boolean; images: string[]; error?: string } {
  const normalizedCurrent = currentImages
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => u.length > 0)
    .slice(0, MAX_PRODUCT_IMAGES);

  const cleanNew = (newImageUrl || '').trim();
  if (!cleanNew) {
    return {
      ok: false,
      images: normalizedCurrent,
      error: 'Introduza um URL válido ou carregue uma fotografia antes de adicionar.',
    };
  }

  if (normalizedCurrent.length >= MAX_PRODUCT_IMAGES) {
    return {
      ok: false,
      images: normalizedCurrent,
      error: `Limite máximo atingido: cada artigo suporta até ${MAX_PRODUCT_IMAGES} imagens.`,
    };
  }

  return {
    ok: true,
    images: [...normalizedCurrent, cleanNew],
  };
}

export function updateProductImageAt(
  currentImages: string[],
  index: number,
  nextUrl: string
): string[] {
  const normalized = currentImages.slice(0, MAX_PRODUCT_IMAGES);
  if (index < 0 || index >= normalized.length) {
    return normalized;
  }
  const clean = (nextUrl || '').trim();
  if (!clean) {
    return normalized;
  }
  return normalized.map((img, i) => (i === index ? clean : img));
}

export function removeProductImageAt(
  currentImages: string[],
  index: number
): { ok: boolean; images: string[]; error?: string } {
  const normalized = currentImages
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => u.length > 0)
    .slice(0, MAX_PRODUCT_IMAGES);

  if (normalized.length <= 1) {
    return {
      ok: false,
      images: normalized,
      error: 'O artigo deve manter pelo menos 1 imagem principal.',
    };
  }

  if (index < 0 || index >= normalized.length) {
    return {
      ok: false,
      images: normalized,
      error: 'Índice de imagem inválido.',
    };
  }

  return {
    ok: true,
    images: normalized.filter((_, i) => i !== index),
  };
}

export function setPrimaryProductImage(
  currentImages: string[],
  index: number
): string[] {
  const normalized = currentImages
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => u.length > 0)
    .slice(0, MAX_PRODUCT_IMAGES);

  if (index <= 0 || index >= normalized.length) {
    return normalized;
  }

  const chosen = normalized[index]!;
  return [chosen, ...normalized.filter((_, i) => i !== index)];
}

export function inferArticleSpecialty(product: ProductItem): StoreArticleSpecialty {
  if (product.articleSpecialty) return product.articleSpecialty;
  if (product.category === 'equipamentos') return 'instrumentos';
  const text = `${product.name} ${product.categoryLabel} ${product.description}`.toLowerCase();
  if (
    text.includes('abada') ||
    text.includes('abadá') ||
    text.includes('capoeira') ||
    text.includes('corda') ||
    text.includes('t-shirt')
  ) {
    return 'capoeira';
  }
  if (
    text.includes('ballet') ||
    text.includes('sapatilha') ||
    text.includes('collant') ||
    text.includes('skirt') ||
    text.includes('coque') ||
    text.includes('laço')
  ) {
    return 'ballet';
  }
  return 'danca_fitness';
}

export function filterStoreArticlesBySpecialty(
  articles: ProductItem[],
  specialty: StoreArticleSpecialty | 'todos'
): ProductItem[] {
  if (specialty === 'todos') return articles;
  return articles.filter((art) => inferArticleSpecialty(art) === specialty);
}

export function separatePlansAndArticles(catalog: ProductItem[]): {
  classPlans: ProductItem[];
  complementaryServices: ProductItem[];
  avulsoExperiences: ProductItem[];
  spaceRentalServices: ProductItem[];
  seasonalServices: ProductItem[];
  enrollmentAndPenaltyFees: ProductItem[];
  storeArticles: ProductItem[];
} {
  const services = catalog.filter((item) => item.category === 'servicos');

  const avulsoExperiences = services.filter(
    (item) =>
      item.serviceClassification === 'experiencia_avulso' ||
      item.id === 'srv_15_aula_avulso' ||
      item.id === 'srv_16_aula_privada' ||
      item.id === 'srv_17_aula_experimental'
  );

  const spaceRentalServices = services.filter(
    (item) =>
      item.serviceClassification === 'arrendamento_espaco' ||
      item.id === 'srv_18_arrendamento'
  );

  const seasonalServices = services.filter(
    (item) =>
      item.serviceClassification === 'sazonal_exames_eventos' ||
      item.id === 'srv_21_exames_eventos'
  );

  const enrollmentAndPenaltyFees = services.filter(
    (item) =>
      item.serviceClassification === 'taxa_matricula_seguro' ||
      item.serviceClassification === 'penalizacao_atraso' ||
      item.id === 'srv_19_inscricao' ||
      item.id === 'srv_20_atraso_mensalidade' ||
      item.id === 'srv_22_seguro'
  );

  return {
    classPlans: catalog.filter((item) => item.category === 'mensalidades'),
    complementaryServices: services,
    avulsoExperiences,
    spaceRentalServices,
    seasonalServices,
    enrollmentAndPenaltyFees,
    storeArticles: catalog.filter(
      (item) => item.category === 'uniformes' || item.category === 'equipamentos'
    ),
  };
}

export interface LateTuitionPenaltyBreakdown {
  baseTuitionKwanza: number;
  daysOverdue: number;
  graceDaysLimit: number;
  isPenaltyApplied: boolean;
  penaltyKwanza: number;
  totalDueKwanza: number;
  ruleExplanation: string;
}

export function calculateLateTuitionPenalty(
  baseTuitionKwanza: number,
  daysOverdue: number
): LateTuitionPenaltyBreakdown {
  const safeBase = Math.max(0, Math.round(baseTuitionKwanza));
  const safeDays = Math.max(0, Math.floor(daysOverdue));
  const isPenaltyApplied = safeDays > LATE_TUITION_GRACE_DAYS;
  const penaltyKwanza = isPenaltyApplied ? LATE_TUITION_PENALTY_KWANZA : 0;

  return {
    baseTuitionKwanza: safeBase,
    daysOverdue: safeDays,
    graceDaysLimit: LATE_TUITION_GRACE_DAYS,
    isPenaltyApplied,
    penaltyKwanza,
    totalDueKwanza: safeBase + penaltyKwanza,
    ruleExplanation: isPenaltyApplied
      ? `Atraso de ${safeDays} dias (> ${LATE_TUITION_GRACE_DAYS} dias): penalização automática de ${LATE_TUITION_PENALTY_KWANZA.toLocaleString('pt-AO')} AKZ aplicada.`
      : `Dentro do prazo de tolerância (${safeDays}/${LATE_TUITION_GRACE_DAYS} dias): sem penalização de mora.`,
  };
}

export interface SeasonalAvailabilityEvaluation {
  isSeasonal: boolean;
  isAvailable: boolean;
  monthNumber: number;
  periodLabel: string;
  allowedMonths: number[];
  statusBadge: string;
  statusMessage: string;
}

export function evaluateSeasonalServiceAvailability(
  service: ProductItem,
  monthNumber: number
): SeasonalAvailabilityEvaluation {
  const safeMonth = Math.max(1, Math.min(12, Math.floor(monthNumber)));
  const isSeasonal =
    service.serviceClassification === 'sazonal_exames_eventos' ||
    service.id === 'srv_21_exames_eventos';

  if (!isSeasonal) {
    return {
      isSeasonal: false,
      isAvailable: true,
      monthNumber: safeMonth,
      periodLabel: 'Disponível todo o ano',
      allowedMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      statusBadge: 'Disponível',
      statusMessage: 'Serviço regular disponível durante todo o ano letivo.',
    };
  }

  const allowedMonths =
    service.seasonalAllowedMonths && service.seasonalAllowedMonths.length > 0
      ? service.seasonalAllowedMonths
      : [7, 11, 12]; // Julho (Exames Semestrais) e Novembro-Dezembro (Batizado & Troca de Cordas)
  const periodLabel =
    service.seasonalPeriodLabel ||
    'Época Sazonal: Julho (Exames Intermédios) e Novembro–Dezembro (Batizado & Graduação Anual)';

  const isAvailable = allowedMonths.includes(safeMonth);

  return {
    isSeasonal: true,
    isAvailable,
    monthNumber: safeMonth,
    periodLabel,
    allowedMonths,
    statusBadge: isAvailable ? 'Época Sazonal Aberta' : 'Fora de Época Sazonal',
    statusMessage: isAvailable
      ? `Inscrições abertas para Exames & Eventos no período sazonal atual (${periodLabel}).`
      : `Exames e Eventos são sazonais e disponibilizados apenas no período específico (${periodLabel}).`,
  };
}

export function categorizePlansByAgeGroup(plans: ProductItem[]): {
  criancas: ProductItem[];
  juvenis: ProductItem[];
  adultos: ProductItem[];
} {
  return {
    criancas: plans.filter((p) => p.ageGroup === 'criancas'),
    juvenis: plans.filter((p) => p.ageGroup === 'juvenis'),
    adultos: plans.filter((p) => p.ageGroup === 'adultos'),
  };
}

export function filterPlansByWellnessPillar(
  plans: ProductItem[],
  pillar: WellnessPillarId | 'todos'
): ProductItem[] {
  if (pillar === 'todos') return plans;
  return plans.filter((p) => p.wellnessPillar === pillar);
}

export function getRecommendedUniformForPlan(
  plan: ProductItem,
  storeArticles: ProductItem[]
): ProductItem | null {
  if (plan.category !== 'mensalidades' || storeArticles.length === 0) {
    return null;
  }

  const key = plan.linkedModalityKey || '';
  let targetArticleId = 'art_02_tshirts';

  if (key.startsWith('capoeira')) {
    targetArticleId = 'art_04_kit_capoeira';
  } else if (key === 'baby_ballet' || key === 'ballet_infantil') {
    targetArticleId = 'art_10_fatos_ballet';
  } else if (
    key === 'kpop' ||
    key === 'hiphop' ||
    key === 'kuduro' ||
    key === 'condicionamento'
  ) {
    targetArticleId = 'art_07_tenis';
  } else if (key === 'flexibilidade') {
    targetArticleId = 'art_11_meias';
  } else if (
    key === 'contemporanea' ||
    key === 'high_heels' ||
    key === 'kizomba'
  ) {
    targetArticleId = 'art_12_top';
  }

  return (
    storeArticles.find((a) => a.id === targetArticleId) ||
    storeArticles[0] ||
    null
  );
}

export interface TurmaCohortSlot {
  id: string;
  serviceId: string;
  modalityKey: string;
  modalityName: string;
  turmaLabel: string;
  instructor: string;
  dayOfWeek: string;
  timeRange: string;
  studioRoom: string;
  level: string;
  monthlyPriceKwanza: number;
  capacity: number; // Always 10
  enrolledCount: number;
}

export interface ServiceTurmaResolution {
  serviceId: string;
  allCohorts: TurmaCohortSlot[];
  recommendedCohort: TurmaCohortSlot | null;
  isPrimaryFull: boolean;
  isAllFull: boolean;
  totalSpotsRemaining: number;
  scheduleSummaryLabel: string;
  lotacaoAlertLabel: string;
}

export function resolveTurmaAllocationForService(
  serviceId: string,
  allTurmas: TurmaCohortSlot[],
  modalityKey?: string
): ServiceTurmaResolution {
  const matching = allTurmas.filter(
    (t) =>
      t.serviceId === serviceId ||
      (modalityKey && t.modalityKey === modalityKey)
  );

  if (matching.length === 0) {
    return {
      serviceId,
      allCohorts: [],
      recommendedCohort: null,
      isPrimaryFull: false,
      isAllFull: false,
      totalSpotsRemaining: 0,
      scheduleSummaryLabel: 'Horário sob marcação na secretaria',
      lotacaoAlertLabel: 'Sem turma fixa associada',
    };
  }

  const availableCohorts = matching.filter((t) => t.enrolledCount < t.capacity);
  const primary = matching[0];
  const isPrimaryFull = primary.enrolledCount >= primary.capacity;
  const isAllFull = availableCohorts.length === 0;
  const recommendedCohort = availableCohorts[0] || null;
  const totalSpotsRemaining = matching.reduce(
    (sum, t) => sum + Math.max(0, t.capacity - t.enrolledCount),
    0
  );

  let scheduleSummaryLabel = '';
  let lotacaoAlertLabel = '';

  if (isAllFull) {
    scheduleSummaryLabel = `Todas as turmas lotadas (${primary.capacity}/${primary.capacity}) — Lista de espera`;
    lotacaoAlertLabel = `Lotação Esgotada (${primary.capacity}/${primary.capacity})`;
  } else if (isPrimaryFull && recommendedCohort) {
    const spots = recommendedCohort.capacity - recommendedCohort.enrolledCount;
    scheduleSummaryLabel = `${recommendedCohort.turmaLabel}: ${recommendedCohort.dayOfWeek} · ${recommendedCohort.timeRange}`;
    lotacaoAlertLabel = `${primary.turmaLabel} Lotada (${primary.enrolledCount}/${primary.capacity}) → Indicação automática: ${recommendedCohort.turmaLabel} (${recommendedCohort.enrolledCount}/${recommendedCohort.capacity} · ${spots} ${spots === 1 ? 'vaga' : 'vagas'})`;
  } else if (recommendedCohort) {
    const spots = recommendedCohort.capacity - recommendedCohort.enrolledCount;
    scheduleSummaryLabel = `${recommendedCohort.turmaLabel}: ${recommendedCohort.dayOfWeek} · ${recommendedCohort.timeRange}`;
    lotacaoAlertLabel = `${recommendedCohort.turmaLabel} Disponível (${recommendedCohort.enrolledCount}/${recommendedCohort.capacity} alunos · ${spots} ${spots === 1 ? 'vaga livre' : 'vagas livres'})`;
  }

  return {
    serviceId,
    allCohorts: matching,
    recommendedCohort,
    isPrimaryFull,
    isAllFull,
    totalSpotsRemaining,
    scheduleSummaryLabel,
    lotacaoAlertLabel,
  };
}

export function validatePackageModalitySelection(
  packageId: 'simples' | 'duplo' | 'livre',
  selectedServiceIds: string[]
): {
  valid: boolean;
  requiredCount: number;
  selectedCount: number;
  message: string;
} {
  const uniqueIds = Array.from(new Set(selectedServiceIds));
  if (packageId === 'simples') {
    const valid = uniqueIds.length === 1;
    return {
      valid,
      requiredCount: 1,
      selectedCount: uniqueIds.length,
      message: valid
        ? '1 modalidade selecionada para o Pacote Simples (2x/semana).'
        : 'O Pacote Simples requer exatamente 1 modalidade selecionada.',
    };
  }
  if (packageId === 'duplo') {
    const valid = uniqueIds.length === 2;
    return {
      valid,
      requiredCount: 2,
      selectedCount: uniqueIds.length,
      message: valid
        ? '2 modalidades selecionadas para o Pacote Duplo (4x/semana).'
        : `O Pacote Duplo requer 2 modalidades (selecionou ${uniqueIds.length} de 2).`,
    };
  }
  return {
    valid: uniqueIds.length >= 1,
    requiredCount: uniqueIds.length || 1,
    selectedCount: uniqueIds.length,
    message:
      'Pacote Livre Trânsito: acesso a todas as turmas com vagas disponíveis (máx. 10 alunos/turma).',
  };
}

export interface TuitionPackageOption {
  id: 'simples' | 'duplo' | 'livre';
  name: string;
  description: string;
  basePriceKwanza: number;
  requiredModalitiesCount: number;
}

export interface GroupDiscountTier {
  id: 'individual' | 'par' | 'tribo' | 'corporativo';
  name: string;
  description: string;
  discountPercent: number;
  referencePriceKwanza?: number;
}

export interface PaymentPeriodOption {
  id: 'mensal' | 'trimestral' | 'semestral' | 'anual';
  name: string;
  suspensionPolicy: string;
  monthsCount: number;
  discountPercent: number;
}

export type CarouselColorThemeId =
  | 'ilu_azul_acinzentado'
  | 'terracota_vivo'
  | 'ouro_solar'
  | 'esmeralda_vital'
  | 'indigo_nocturno';

export interface PromotionCampaignOption {
  id: string;
  name: string;
  scopeDescription: string;
  discountPercent: number;
  isActive?: boolean;
  publishToCarousel?: boolean;
  startsAt?: string;
  endsAt?: string;
  promoCode?: string;
  headline?: string;
  carouselMessage?: string;
  ctaLabel?: string;
  ctaTarget?: '#planos-aulas' | '#pacotes-mensalidade' | '#artigos-loja' | 'external';
  externalUrl?: string;
  imageUrl?: string;
  colorTheme?: CarouselColorThemeId;
}

export interface TuitionQuoteResult {
  baseMonthlyKwanza: number;
  monthsCount: number;
  grossTotalKwanza: number;
  groupDiscountPercent: number;
  periodDiscountPercent: number;
  campaignDiscountPercent: number;
  effectiveMonthlyKwanza: number;
  finalTotalKwanza: number;
  suspensionPolicy: string;
}

export function calculateTuitionPackageQuote(params: {
  baseMonthlyKwanza: number;
  monthsCount: number;
  groupDiscountPercent: number;
  periodDiscountPercent: number;
  campaignDiscountPercent?: number;
  suspensionPolicy?: string;
}): TuitionQuoteResult {
  const base = Math.max(0, params.baseMonthlyKwanza);
  const months = Math.max(1, params.monthsCount);
  const groupDisc = Math.max(0, Math.min(100, params.groupDiscountPercent));
  const periodDisc = Math.max(0, Math.min(100, params.periodDiscountPercent));
  const campaignDisc = Math.max(0, Math.min(100, params.campaignDiscountPercent || 0));

  // Apply group discount first (e.g., 25,000 * (1 - 0.05) = 23,750 AKZ for Par)
  const afterGroupMonthly = base * (1 - groupDisc / 100);
  // Apply payment periodicity discount (Mensal 0%, Trimestral 10%, Semestral 15%, Anual 20%)
  const afterPeriodMonthly = afterGroupMonthly * (1 - periodDisc / 100);
  // Apply campaign promotion on selected package if active
  const effectiveMonthly = Math.round(afterPeriodMonthly * (1 - campaignDisc / 100));
  const finalTotal = Math.round(effectiveMonthly * months);

  return {
    baseMonthlyKwanza: base,
    monthsCount: months,
    grossTotalKwanza: base * months,
    groupDiscountPercent: groupDisc,
    periodDiscountPercent: periodDisc,
    campaignDiscountPercent: campaignDisc,
    effectiveMonthlyKwanza: effectiveMonthly,
    finalTotalKwanza: finalTotal,
    suspensionPolicy: params.suspensionPolicy || 'Sem suspensão',
  };
}

export interface CartItem {
  cartItemId: string;
  product: ProductItem;
  quantity: number;
  selectedSize?: string;
  customNickname?: string;
  selectedCord?: string;
}

export interface MulticaixaReferenceData {
  entity: string;
  reference: string;
  formattedReference: string;
  amountKwanza: number;
  expiresAtIso: string;
  erpDraftNumber: string;
}

export interface AttendanceSummary {
  sessionsAttended: number;
  sessionsTotal: number;
  percentage: number;
  statusLabel: 'Excelente' | 'Regular' | 'Atenção Necessária';
  eligibleForBatizado: boolean;
}

export interface ErpProviderPreset {
  id: string;
  name: string;
  defaultApiPlaceholder: string;
  description: string;
}

export const ERP_PROVIDER_PRESETS: ErpProviderPreset[] = [
  {
    id: 'personalizado',
    name: 'Em aberto / Outro ERP (API REST ou Webhook)',
    defaultApiPlaceholder: 'https://api.seu-erp.co.ao/v1',
    description: 'Configure livremente qualquer software de faturação ou ERP certificado.',
  },
  {
    id: 'primavera',
    name: 'Primavera BSS / Cegid Primavera',
    defaultApiPlaceholder: 'https://api.primaverabss.com/v2',
    description: 'Integração standard de faturação, contabilidade e RH.',
  },
  {
    id: 'sage',
    name: 'Sage Business Cloud / Sage X3',
    defaultApiPlaceholder: 'https://api.sage.com/v3',
    description: 'Gestão contabilística, tesouraria e processamento salarial.',
  },
  {
    id: 'odoo',
    name: 'Odoo ERP',
    defaultApiPlaceholder: 'https://sua-instancia.odoo.com/api',
    description: 'ERP modular open-source (Faturação, CRM, Stock e RH).',
  },
  {
    id: 'phc',
    name: 'PHC CS / PHC GO',
    defaultApiPlaceholder: 'https://api.phcgo.net/v1',
    description: 'Software de gestão empresarial e faturação certificada.',
  },
  {
    id: 'sap',
    name: 'SAP Business One',
    defaultApiPlaceholder: 'https://sap-b1.empresa.ao:50000/b1s/v1',
    description: 'Service Layer REST para empresas e grupos institucionais.',
  },
  {
    id: 'moloni',
    name: 'Moloni / Faturação Certificada AGT',
    defaultApiPlaceholder: 'https://api.moloni.pt/v1',
    description: 'Faturação online leve com emissão de recibos e SAF-T.',
  },
  {
    id: 'calungasoft',
    name: 'Calungasoft ERP',
    defaultApiPlaceholder: 'https://api.calungasoft.co.ao/v2',
    description: 'Opção disponível caso a academia opte pelo Calungasoft.',
  },
];

export type ErpSyncType =
  | 'facturacao_multicaixa'
  | 'folha_professores'
  | 'mensalidades_completo'
  | 'campanhas_precos';

export interface ErpCampaignPricingRule {
  campaignId: string;
  name: string;
  promoCode?: string;
  discountPercent: number;
  startsAt?: string;
  endsAt?: string;
  scheduleStatus: CampaignScheduleStatus;
  publishedInCarousel: boolean;
  samplePackagePricesKwanza: {
    packageId: string;
    packageName: string;
    basePriceKwanza: number;
    promotionalPriceKwanza: number;
  }[];
}

export interface ErpSyncPayload {
  companyCode: string;
  providerId: string;
  providerName: string;
  erpVersion: string;
  baseUrl?: string;
  syncType: ErpSyncType;
  recordsCount: number;
  totalAmountKwanza: number;
  checksum: string;
  endpoint: string;
  timestampIso: string;
  campaignPricingRules?: ErpCampaignPricingRule[];
}

export type CalungasoftSyncPayload = ErpSyncPayload;

export type UserRole = 'aluno' | 'colaborador' | 'admin';

export type SocialAuthProviderId = 'google' | 'facebook' | 'instagram' | 'tiktok';

export type AuthMethodType = SocialAuthProviderId | 'credenciais';

export type InstitutionalVenuePreference = 'ilu' | 'parceiro';

export type InstitutionalActivityFrequency = 'pontual' | 'regular';

export const INSTITUTIONAL_WEEKLY_FREQUENCY_OPTIONS: {
  sessionsPerWeek: number;
  label: string;
  monthlyLabel: string;
}[] = [
  {
    sessionsPerWeek: 1,
    label: '1x por semana',
    monthlyLabel: '4 sessões / mês',
  },
  {
    sessionsPerWeek: 2,
    label: '2x por semana (Recomendado)',
    monthlyLabel: '8 sessões / mês',
  },
  {
    sessionsPerWeek: 3,
    label: '3x por semana',
    monthlyLabel: '12 sessões / mês',
  },
  {
    sessionsPerWeek: 5,
    label: '5x por semana (Seg a Sex)',
    monthlyLabel: '20 sessões / mês',
  },
];

export const INSTITUTIONAL_WEEKDAY_PRESETS = [
  'Segundas e Quartas',
  'Terças e Quintas',
  'Quartas e Sextas',
  'Segundas, Quartas e Sextas',
  'Terças, Quintas e Sábados',
  'Segunda a Sexta (Diário)',
  'Sábados',
] as const;

export interface InstitutionalPartnerProfile {
  organizationName: string;
  nif: string;
  province: string;
  locationAddress: string;
  venuePreference: InstitutionalVenuePreference;
  activityFrequency?: InstitutionalActivityFrequency;
  weeklySessionsCount?: number;
  preferredDaysLabel?: string;
  responsibleName: string;
  responsibleRole: string;
  phone: string;
  email: string;
}

export const ANGOLA_DATA_PROTECTION_LAW_REF =
  'Lei n.º 22/11, de 17 de Junho (Lei da Proteção de Dados Pessoais de Angola — APD)';

export interface LegalConsentRecord {
  acceptedDataProtectionPolicy: boolean;
  authorizedImageUsage: boolean;
  acceptedAtIso: string;
  legalFrameworkRef: string;
}

export interface UserSessionAccount {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  role: UserRole;
  studentId?: string;
  isEnrolled?: boolean;
  authMethod: AuthMethodType;
  socialHandle?: string;
  accountType?: 'particular' | 'institucional';
  institutionalProfile?: InstitutionalPartnerProfile;
  legalConsents?: LegalConsentRecord;
}

export const ANGOLA_PROVINCES = [
  'Luanda',
  'Benguela',
  'Huambo',
  'Huíla',
  'Cabinda',
  'Kwanza Sul',
  'Kwanza Norte',
  'Malanje',
  'Namibe',
  'Uíge',
  'Bengo',
  'Bié',
  'Cunene',
  'Lunda Norte',
  'Lunda Sul',
  'Moxico',
  'Zaire',
  'Cuando Cubango',
] as const;

export interface InstitutionalLogisticsQuote {
  venuePreference: InstitutionalVenuePreference;
  activityFrequency: InstitutionalActivityFrequency;
  weeklySessionsCount: number;
  monthlySessionsCount: number;
  province: string;
  isOutsideLuanda: boolean;
  transportCostKwanza: number;
  lodgingCostKwanza: number;
  totalAdditionalCostKwanza: number;
  daysCount: number;
  summaryLabel: string;
  requiresRoomManagerSlot: boolean;
}

export function calculateInstitutionalLogisticsCosts(params: {
  venuePreference: InstitutionalVenuePreference;
  province: string;
  daysCount?: number;
  activityFrequency?: InstitutionalActivityFrequency;
  weeklySessionsCount?: number;
}): InstitutionalLogisticsQuote {
  const safeProvince = (params.province || 'Luanda').trim();
  const isOutsideLuanda = safeProvince.toLowerCase() !== 'luanda';
  const activityFrequency: InstitutionalActivityFrequency =
    params.activityFrequency === 'regular' ? 'regular' : 'pontual';
  const weeklySessionsCount =
    activityFrequency === 'regular'
      ? Math.max(1, Math.min(6, Math.round(params.weeklySessionsCount ?? 2)))
      : 0;
  const monthlySessionsCount =
    activityFrequency === 'regular' ? weeklySessionsCount * 4 : 0;
  const safeDays =
    activityFrequency === 'regular'
      ? monthlySessionsCount
      : Math.max(1, Math.min(30, Math.round(params.daysCount ?? 1)));

  const cadenceText =
    activityFrequency === 'regular'
      ? `Regime Regular (${weeklySessionsCount}x/semana · ${monthlySessionsCount} sessões/mês)`
      : `Atividade Pontual (${safeDays} ${safeDays === 1 ? 'dia' : 'dias'})`;

  if (params.venuePreference === 'ilu') {
    return {
      venuePreference: 'ilu',
      activityFrequency,
      weeklySessionsCount,
      monthlySessionsCount,
      province: safeProvince,
      isOutsideLuanda: false,
      transportCostKwanza: 0,
      lodgingCostKwanza: 0,
      totalAdditionalCostKwanza: 0,
      daysCount: safeDays,
      summaryLabel: `${cadenceText} nas instalações da Ilu Academy (Kilamba · Bloco S, Loja 4) — sem custos adicionais de transporte ou estadia; sujeito ao Gestor de Sala.`,
      requiresRoomManagerSlot: true,
    };
  }

  if (!isOutsideLuanda) {
    const unitLocalTransport = activityFrequency === 'regular' ? 15000 : 25000;
    const localTransport = unitLocalTransport * safeDays;
    return {
      venuePreference: 'parceiro',
      activityFrequency,
      weeklySessionsCount,
      monthlySessionsCount,
      province: safeProvince,
      isOutsideLuanda: false,
      transportCostKwanza: localTransport,
      lodgingCostKwanza: 0,
      totalAdditionalCostKwanza: localTransport,
      daysCount: safeDays,
      summaryLabel: `${cadenceText} na instituição do parceiro em Luanda — inclui deslocação técnica da equipa (${formatKwanza(localTransport)} para ${safeDays} ${
        activityFrequency === 'regular'
          ? 'sessões/mês'
          : safeDays === 1
          ? 'dia'
          : 'dias'
      }), sem estadia.`,
      requiresRoomManagerSlot: false,
    };
  }

  // Fora de Luanda: transporte interprovincial + estadia/alimentação
  const interprovincialTransport =
    activityFrequency === 'regular' ? 140000 * 2 : 140000;
  const dailyLodgingAndPerDiem = 95000 * safeDays;
  const totalAdditional = interprovincialTransport + dailyLodgingAndPerDiem;

  return {
    venuePreference: 'parceiro',
    activityFrequency,
    weeklySessionsCount,
    monthlySessionsCount,
    province: safeProvince,
    isOutsideLuanda: true,
    transportCostKwanza: interprovincialTransport,
    lodgingCostKwanza: dailyLodgingAndPerDiem,
    totalAdditionalCostKwanza: totalAdditional,
    daysCount: safeDays,
    summaryLabel: `${cadenceText} na instituição do parceiro fora de Luanda (${safeProvince}) — acresce Transporte Interprovincial (${formatKwanza(interprovincialTransport)}) + Estadia & Alimentação (${safeDays} ${
      activityFrequency === 'regular'
        ? 'dias/mês'
        : safeDays === 1
        ? 'dia'
        : 'dias'
    }: ${formatKwanza(dailyLodgingAndPerDiem)}).`,
    requiresRoomManagerSlot: false,
  };
}

export function validateInstitutionalPartnerProfile(
  profile: Partial<InstitutionalPartnerProfile>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!profile.organizationName || profile.organizationName.trim().length < 2) {
    errors.push('Indique o nome da organização ou empresa.');
  }
  const cleanNif = (profile.nif || '').replace(/[^a-zA-Z0-9]/g, '');
  if (cleanNif.length < 9 || cleanNif.length > 15) {
    errors.push('Indique um NIF empresarial válido (9 a 15 caracteres).');
  }
  if (!profile.locationAddress || profile.locationAddress.trim().length < 3) {
    errors.push('Indique a localização / endereço da instituição.');
  }
  if (!profile.responsibleName || profile.responsibleName.trim().length < 2) {
    errors.push('Indique o nome do responsável institucional.');
  }
  if (!profile.phone || profile.phone.trim().length < 8) {
    errors.push('Indique o telefone / WhatsApp de contacto do responsável.');
  }
  if (
    !profile.email ||
    !profile.email.includes('@') ||
    !profile.email.includes('.')
  ) {
    errors.push('Indique um e-mail corporativo válido.');
  }
  return { valid: errors.length === 0, errors };
}

// ============================================================================
// GESTOR DE SALA UNIFICADO (PLANOS PERSONALIZADOS + ARRENDAMENTO / HORA + ILU)
// ============================================================================
export type RoomReservationServiceType =
  | 'plano_personalizado'
  | 'arrendamento'
  | 'parceria_ilu';

export interface RoomRentalTimeSlot {
  slotId: string;
  timeRange: string;
  roomName: string;
  allowedWeekdays: number[]; // 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb
}

export interface RoomReservation {
  id: string;
  dateIso: string; // YYYY-MM-DD
  slotId: string;
  timeRange: string;
  roomName: string;
  serviceType: RoomReservationServiceType;
  title: string;
  bookedByName: string;
  linkedCartItemId?: string;
  status: 'confirmado' | 'reservado_cesto';
}

export const STUDIO_ROOM_NAME = 'Estúdio Principal Ilu (Bloco S, Loja 4)';

// Horários oficiais de arrendamento / pausa técnica (alinhados com OFFICIAL_TIMETABLE_GRID)
export const OFFICIAL_ROOM_RENTAL_SLOTS: RoomRentalTimeSlot[] = [
  {
    slotId: '09:15-10:15',
    timeRange: '09:15 – 10:15',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [3], // Quartas: Pausa Técnica / Ensaios / Privadas
  },
  {
    slotId: '10:20-11:20',
    timeRange: '10:20 – 11:20',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [1, 2, 3, 4, 5],
  },
  {
    slotId: '11:30-12:30',
    timeRange: '11:30 – 12:30',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [1, 2, 3, 4, 5],
  },
  {
    slotId: '12:30-13:30',
    timeRange: '12:30 – 13:30',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [1, 2, 3, 4, 5, 6],
  },
  {
    slotId: '13:30-14:30',
    timeRange: '13:30 – 14:30',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [1, 2, 3, 4, 5, 6],
  },
  {
    slotId: '16:30-17:30',
    timeRange: '16:30 – 17:30',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [3], // Quartas: Pausa Técnica / Ensaios / Privadas
  },
  {
    slotId: '17:30-18:30',
    timeRange: '17:30 – 18:30',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [6], // Sábado tarde
  },
  {
    slotId: '18:30-19:30',
    timeRange: '18:30 – 19:30',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [6], // Sábado tarde
  },
  {
    slotId: '19:30-20:30',
    timeRange: '19:30 – 20:30',
    roomName: STUDIO_ROOM_NAME,
    allowedWeekdays: [6], // Sábado noite
  },
];

export function getWeekdayFromDateIso(dateIso: string): number {
  const parts = dateIso.split('-').map((n) => Number(n));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return 1;
  }
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
  return dt.getUTCDay(); // 0=Dom, 1=Seg .. 6=Sáb
}

export function getRentalSlotsForDate(dateIso: string): RoomRentalTimeSlot[] {
  const weekday = getWeekdayFromDateIso(dateIso);
  if (weekday === 0) {
    // Domingo: encerrado para arrendamento regular
    return [];
  }
  return OFFICIAL_ROOM_RENTAL_SLOTS.filter((slot) =>
    slot.allowedWeekdays.includes(weekday)
  );
}

export function getRoomServiceTypeLabel(type: RoomReservationServiceType): string {
  if (type === 'plano_personalizado') return 'Plano Personalizado';
  if (type === 'parceria_ilu') return 'Parceria Institucional (Ilu)';
  return 'Arrendamento / Hora';
}

export function checkRoomSlotConflicts(
  existingReservations: RoomReservation[],
  dateIso: string,
  requestedSlotIds: string[]
): {
  hasConflict: boolean;
  conflictingReservations: RoomReservation[];
  invalidSlots: string[];
  message: string;
} {
  const validSlotsForDate = getRentalSlotsForDate(dateIso);
  const validSlotIdSet = new Set(validSlotsForDate.map((s) => s.slotId));

  const invalidSlots = requestedSlotIds.filter((id) => !validSlotIdSet.has(id));
  if (invalidSlots.length > 0) {
    return {
      hasConflict: true,
      conflictingReservations: [],
      invalidSlots,
      message:
        validSlotsForDate.length === 0
          ? `A sala encontra-se encerrada ao domingo (${dateIso}). Escolha uma data de Segunda a Sábado.`
          : `Horário fora da janela oficial de arrendamento para ${dateIso}: ${invalidSlots.join(', ')}.`,
    };
  }

  const requestedSet = new Set(requestedSlotIds);
  const conflictingReservations = existingReservations.filter(
    (res) => res.dateIso === dateIso && requestedSet.has(res.slotId)
  );

  if (conflictingReservations.length > 0) {
    const details = conflictingReservations
      .map(
        (r) => `${r.timeRange} (${getRoomServiceTypeLabel(r.serviceType)})`
      )
      .join(', ');
    return {
      hasConflict: true,
      conflictingReservations,
      invalidSlots: [],
      message: `Sobre-arrendamento bloqueado pelo Gestor de Sala em ${dateIso}: o(s) horário(s) ${details} já estão ocupados.`,
    };
  }

  return {
    hasConflict: false,
    conflictingReservations: [],
    invalidSlots: [],
    message: 'Horário disponível no Gestor de Sala.',
  };
}

export function reserveRoomSlotsAtomically(params: {
  existingReservations: RoomReservation[];
  dateIso: string;
  slotIds: string[];
  serviceType: RoomReservationServiceType;
  title: string;
  bookedByName: string;
  linkedCartItemId?: string;
}): {
  ok: boolean;
  error?: string;
  created: RoomReservation[];
  updatedReservations: RoomReservation[];
} {
  const uniqueSlotIds = Array.from(new Set(params.slotIds));
  if (uniqueSlotIds.length === 0) {
    return {
      ok: false,
      error: 'Selecione pelo menos um horário disponível no Gestor de Sala.',
      created: [],
      updatedReservations: params.existingReservations,
    };
  }

  const check = checkRoomSlotConflicts(
    params.existingReservations,
    params.dateIso,
    uniqueSlotIds
  );
  if (check.hasConflict) {
    return {
      ok: false,
      error: check.message,
      created: [],
      updatedReservations: params.existingReservations,
    };
  }

  const validSlots = getRentalSlotsForDate(params.dateIso);
  const created: RoomReservation[] = uniqueSlotIds.map((slotId, idx) => {
    const slotMeta = validSlots.find((s) => s.slotId === slotId);
    return {
      id: `rm_${params.dateIso}_${slotId}_${Date.now()}_${idx}`,
      dateIso: params.dateIso,
      slotId,
      timeRange: slotMeta?.timeRange || slotId,
      roomName: slotMeta?.roomName || STUDIO_ROOM_NAME,
      serviceType: params.serviceType,
      title: params.title,
      bookedByName: params.bookedByName,
      linkedCartItemId: params.linkedCartItemId,
      status: params.linkedCartItemId ? 'reservado_cesto' : 'confirmado',
    };
  });

  return {
    ok: true,
    created,
    updatedReservations: [...params.existingReservations, ...created],
  };
}

export interface SocialAuthProviderMetadata {
  id: SocialAuthProviderId;
  name: string;
  loginLabel: string;
  registerLabel: string;
  oauthAuthorizeEndpoint: string;
  defaultScopes: string;
  placeholderHandleOrEmail: string;
  defaultDisplayName: string;
}

export const SOCIAL_AUTH_PROVIDERS: SocialAuthProviderMetadata[] = [
  {
    id: 'google',
    name: 'Google',
    loginLabel: 'Continuar com Google',
    registerLabel: 'Registar com Google',
    oauthAuthorizeEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    defaultScopes: 'openid email profile',
    placeholderHandleOrEmail: 'alsoncomboio@gmail.com',
    defaultDisplayName: 'Alson Comboio (Administrador · Google)',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    loginLabel: 'Continuar com Facebook',
    registerLabel: 'Registar com Facebook',
    oauthAuthorizeEndpoint: 'https://www.facebook.com/v19.0/dialog/oauth',
    defaultScopes: 'public_profile,email',
    placeholderHandleOrEmail: 'mateus.kassoma@facebook.com',
    defaultDisplayName: 'Mateus Kassoma (Facebook)',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    loginLabel: 'Continuar com Instagram',
    registerLabel: 'Registar com Instagram',
    oauthAuthorizeEndpoint: 'https://api.instagram.com/oauth/authorize',
    defaultScopes: 'user_profile,user_media',
    placeholderHandleOrEmail: '@kianda.ilu.dance',
    defaultDisplayName: 'Kianda Sebastião (@kianda.ilu.dance)',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    loginLabel: 'Continuar com TikTok',
    registerLabel: 'Registar com TikTok',
    oauthAuthorizeEndpoint: 'https://www.tiktok.com/v2/auth/authorize/',
    defaultScopes: 'user.info.basic,user.info.profile',
    placeholderHandleOrEmail: '@edmilson.kpop.ilu',
    defaultDisplayName: 'Edmilson Vicente (@edmilson.kpop.ilu)',
  },
];

export function buildSocialOAuthAuthorizationUrl(params: {
  provider: SocialAuthProviderId;
  redirectUri: string;
  clientId?: string;
  state?: string;
}): string {
  const meta =
    SOCIAL_AUTH_PROVIDERS.find((p) => p.id === params.provider) ||
    SOCIAL_AUTH_PROVIDERS[0];
  const safeClientId = params.clientId || `ilu_${params.provider}_client_id`;
  const safeState = params.state || `ilu_oauth_${params.provider}`;

  if (params.provider === 'tiktok') {
    const query = new URLSearchParams({
      client_key: safeClientId,
      redirect_uri: params.redirectUri,
      response_type: 'code',
      scope: meta.defaultScopes,
      state: safeState,
    });
    return `${meta.oauthAuthorizeEndpoint}?${query.toString()}`;
  }

  const query = new URLSearchParams({
    client_id: safeClientId,
    redirect_uri: params.redirectUri,
    response_type: 'code',
    scope: meta.defaultScopes,
    state: safeState,
  });
  return `${meta.oauthAuthorizeEndpoint}?${query.toString()}`;
}

export interface ExternalPlatformLink {
  id: string;
  name: string;
  url: string;
  category: 'rede_social' | 'atendimento' | 'localizacao' | 'pagamento_erp' | 'outro';
  showInHeader?: boolean;
  showInFooter?: boolean;
}

export interface SiteInstitutionalContent {
  brandName: string;
  brandLogoUrl: string;
  brandTagline: string;
  locationAddress: string;
  whatsappContact: string;
  pillarsHeading: string;
  plansHeading: string;
  plansSubheading: string;
  communityPresentationTitle?: string;
  communityPresentationText?: string;
  communityPresentationImageUrl?: string;
  defaultHeroImageUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  linkedinUrl?: string;
  whatsappUrl?: string;
  googleMapsUrl?: string;
  erpProviderId?: string;
  erpProviderName?: string;
  erpPortalUrl?: string;
  paymentPortalUrl?: string;
  customExternalLinks?: ExternalPlatformLink[];
}

export function normalizeSafeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildWhatsAppExternalUrl(
  siteContent: Pick<SiteInstitutionalContent, 'whatsappUrl' | 'whatsappContact'>,
  message?: string
): string | null {
  const configuredUrl = normalizeSafeExternalUrl(siteContent.whatsappUrl);
  const encodedMsg = message ? encodeURIComponent(message) : '';

  if (configuredUrl) {
    if (!encodedMsg) return configuredUrl;
    const separator = configuredUrl.includes('?') ? '&' : '?';
    return `${configuredUrl}${separator}text=${encodedMsg}`;
  }

  const digitsOnly = (siteContent.whatsappContact || '').replace(/\D/g, '');
  if (digitsOnly.length >= 9) {
    return encodedMsg
      ? `https://wa.me/${digitsOnly}?text=${encodedMsg}`
      : `https://wa.me/${digitsOnly}`;
  }

  return null;
}

export type SocialNetworkKey =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'youtube'
  | 'linkedin';

export function buildSocialProfileExternalUrl(
  network: SocialNetworkKey,
  rawInput?: string | null
): string | null {
  if (!rawInput) return null;
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Reject unsafe protocols immediately
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }

  // Already a full http/https URL
  if (/^https?:\/\//i.test(trimmed)) {
    return normalizeSafeExternalUrl(trimmed);
  }

  // Domain without scheme (e.g. www.instagram.com/ilu.academy or instagram.com/ilu)
  if (
    /^(www\.)?(instagram\.com|facebook\.com|fb\.com|tiktok\.com|youtube\.com|youtu\.be|linkedin\.com)\//i.test(
      trimmed
    )
  ) {
    return normalizeSafeExternalUrl(`https://${trimmed}`);
  }

  // Plain handle or page name (e.g. @ilu.academy.ao or ilu.academy.ao)
  const cleanHandle = trimmed.replace(/^@+/, '').replace(/^\/+/, '').replace(/\s+/g, '');
  if (!cleanHandle) return null;

  switch (network) {
    case 'instagram':
      return normalizeSafeExternalUrl(`https://www.instagram.com/${cleanHandle}`);
    case 'facebook':
      return normalizeSafeExternalUrl(`https://www.facebook.com/${cleanHandle}`);
    case 'tiktok':
      return normalizeSafeExternalUrl(`https://www.tiktok.com/@${cleanHandle}`);
    case 'youtube':
      if (/^(c|channel|user)\//i.test(cleanHandle)) {
        return normalizeSafeExternalUrl(`https://www.youtube.com/${cleanHandle}`);
      }
      return normalizeSafeExternalUrl(`https://www.youtube.com/@${cleanHandle}`);
    case 'linkedin':
      if (/^(company|in|school)\//i.test(cleanHandle)) {
        return normalizeSafeExternalUrl(`https://www.linkedin.com/${cleanHandle}`);
      }
      return normalizeSafeExternalUrl(
        `https://www.linkedin.com/company/${cleanHandle}`
      );
    default:
      return null;
  }
}

export interface CollaboratorPermissions {
  canManageSiteContent: boolean;
  canManageAttendanceAndClasses: boolean;
  canReconcileMulticaixaOrders: boolean;
  canViewStaffDirectory: boolean;
  canManageErpAndPayroll: boolean;
  canManageStaffAccess: boolean;
}

export interface CollaboratorAccount {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  role: 'colaborador' | 'admin';
  status: 'ativo' | 'suspenso';
  permissions: CollaboratorPermissions;
  createdAtLabel: string;
}

export type BackofficeModuleId =
  | 'cms_conteudos_imagens'
  | 'campanhas_promocoes'
  | 'acessos_colaboradores'
  | 'operacao_pedagogica'
  | 'secretaria_tesouraria'
  | 'corpo_docente_rh'
  | 'erp_acessos_admin';

export interface AccessPermissionMatrix {
  environmentScope:
    | 'frontoffice_apenas'
    | 'frontoffice_e_backoffice_operacional'
    | 'frontoffice_e_backoffice_total';
  backofficeTier:
    | 'bloqueado'
    | 'colaborador_operacional'
    | 'administrador_total';
  isBackofficeVisibleInUi: boolean;
  canAccessFrontoffice: boolean;
  canSelectProducts: boolean;
  canCompleteCheckout: boolean;
  canAccessStudentArea: boolean;
  canAccessBackoffice: boolean;
  canManageSiteContent: boolean;
  canManageAttendanceAndClasses: boolean;
  canReconcileMulticaixaOrders: boolean;
  canViewStaffDirectory: boolean;
  canViewFinancialTotals: boolean;
  canManageErpAndPayroll: boolean;
  canManageStaffAccess: boolean;
}

export const DEFAULT_ADMIN_GOOGLE_EMAIL = 'alsoncomboio@gmail.com';

export const DEFAULT_ADMIN_GOOGLE_SESSION: UserSessionAccount = {
  uid: 'usr_google_admin_alsoncomboio',
  email: DEFAULT_ADMIN_GOOGLE_EMAIL,
  displayName: 'Alson Comboio (Administrador · Google)',
  phone: '+244 923 410 882',
  role: 'admin',
  studentId: 'stu_01',
  authMethod: 'google',
};

export function resolveUserRoleFromEmail(
  email: string,
  authMethod?: AuthMethodType,
  collaborators?: CollaboratorAccount[]
): UserRole {
  const normalized = email.trim().toLowerCase();

  if (collaborators && collaborators.length > 0) {
    const matched = collaborators.find(
      (c) => c.email.trim().toLowerCase() === normalized
    );
    if (matched) {
      if (matched.status === 'suspenso') {
        return 'aluno';
      }
      return matched.role;
    }
  }

  if (
    normalized === DEFAULT_ADMIN_GOOGLE_EMAIL ||
    normalized === 'direcao@ginga.ao' ||
    normalized === 'admin@ilu.ao' ||
    normalized.endsWith('@admin.ginga.ao') ||
    normalized.endsWith('@admin.ilu.ao')
  ) {
    return 'admin';
  }
  if (
    normalized === 'mestre.kalunga@ginga.ao' ||
    normalized === 'secretaria@ginga.ao' ||
    normalized === 'secretaria@ilu.ao' ||
    normalized.endsWith('@colaborador.ginga.ao') ||
    normalized.endsWith('@colaborador.ilu.ao')
  ) {
    return 'colaborador';
  }
  if (authMethod === 'google' && !normalized.includes('@aluno')) {
    return 'admin';
  }
  return 'aluno';
}

export function createSocialUserSession(params: {
  provider: SocialAuthProviderId;
  mode: 'login' | 'logon';
  handleOrEmail?: string;
  displayName?: string;
  phone?: string;
  collaborators?: CollaboratorAccount[];
}): UserSessionAccount {
  const meta =
    SOCIAL_AUTH_PROVIDERS.find((p) => p.id === params.provider) ||
    SOCIAL_AUTH_PROVIDERS[0];

  const rawIdentifier = (params.handleOrEmail || meta.placeholderHandleOrEmail).trim();
  const isHandle = rawIdentifier.startsWith('@') || !rawIdentifier.includes('@');
  const cleanHandle = rawIdentifier.startsWith('@')
    ? rawIdentifier
    : isHandle
    ? `@${rawIdentifier}`
    : undefined;

  const normalizedEmail = isHandle
    ? `${rawIdentifier.replace(/^@/, '').toLowerCase().replace(/[^a-z0-9._-]/g, '')}@${params.provider}.ilu.ao`
    : rawIdentifier.toLowerCase();

  const role = resolveUserRoleFromEmail(
    normalizedEmail,
    params.provider,
    params.collaborators
  );

  const matchedCollaborator = params.collaborators?.find(
    (c) => c.email.trim().toLowerCase() === normalizedEmail
  );

  const resolvedDisplayName =
    params.displayName && params.displayName.trim().length > 0
      ? params.displayName.trim()
      : matchedCollaborator
      ? matchedCollaborator.name
      : params.provider === 'google' && normalizedEmail === DEFAULT_ADMIN_GOOGLE_EMAIL
      ? DEFAULT_ADMIN_GOOGLE_SESSION.displayName
      : cleanHandle
      ? `${meta.defaultDisplayName.split(' (')[0]} (${cleanHandle} · ${meta.name})`
      : meta.defaultDisplayName;

  const studentId =
    params.provider === 'instagram'
      ? 'stu_02'
      : params.provider === 'tiktok'
      ? 'stu_03'
      : 'stu_01';

  return {
    uid: `usr_${params.provider}_${normalizedEmail.replace(/[^a-z0-9]/g, '_').slice(0, 20)}`,
    email: normalizedEmail,
    displayName: resolvedDisplayName,
    phone: (params.phone && params.phone.trim()) || '+244 923 410 882',
    role,
    studentId,
    authMethod: params.provider,
    socialHandle: cleanHandle,
  };
}

export function evaluateAccessPermissions(
  session: UserSessionAccount | null,
  collaborators?: CollaboratorAccount[]
): AccessPermissionMatrix {
  if (!session) {
    return {
      environmentScope: 'frontoffice_apenas',
      backofficeTier: 'bloqueado',
      isBackofficeVisibleInUi: false,
      canAccessFrontoffice: true,
      canSelectProducts: true,
      canCompleteCheckout: false,
      canAccessStudentArea: false,
      canAccessBackoffice: false,
      canManageSiteContent: false,
      canManageAttendanceAndClasses: false,
      canReconcileMulticaixaOrders: false,
      canViewStaffDirectory: false,
      canViewFinancialTotals: false,
      canManageErpAndPayroll: false,
      canManageStaffAccess: false,
    };
  }

  const matchedCollab = collaborators?.find(
    (c) => c.email.trim().toLowerCase() === session.email.trim().toLowerCase()
  );

  // If collaborator is suspended, they lose all backoffice knowledge and access
  if (matchedCollab && matchedCollab.status === 'suspenso') {
    return {
      environmentScope: 'frontoffice_apenas',
      backofficeTier: 'bloqueado',
      isBackofficeVisibleInUi: false,
      canAccessFrontoffice: true,
      canSelectProducts: true,
      canCompleteCheckout: true,
      canAccessStudentArea: true,
      canAccessBackoffice: false,
      canManageSiteContent: false,
      canManageAttendanceAndClasses: false,
      canReconcileMulticaixaOrders: false,
      canViewStaffDirectory: false,
      canViewFinancialTotals: false,
      canManageErpAndPayroll: false,
      canManageStaffAccess: false,
    };
  }

  const effectiveRole = matchedCollab ? matchedCollab.role : session.role;
  const isStaff = effectiveRole === 'colaborador' || effectiveRole === 'admin';
  const isAdmin = effectiveRole === 'admin';
  const hasEnrolledStudentAccess =
    isStaff || (session.isEnrolled !== false && session.accountType !== 'institucional');

  if (!isStaff) {
    return {
      environmentScope: 'frontoffice_apenas',
      backofficeTier: 'bloqueado',
      isBackofficeVisibleInUi: false,
      canAccessFrontoffice: true,
      canSelectProducts: true,
      canCompleteCheckout: true,
      canAccessStudentArea: hasEnrolledStudentAccess,
      canAccessBackoffice: false,
      canManageSiteContent: false,
      canManageAttendanceAndClasses: false,
      canReconcileMulticaixaOrders: false,
      canViewStaffDirectory: false,
      canViewFinancialTotals: false,
      canManageErpAndPayroll: false,
      canManageStaffAccess: false,
    };
  }

  const customPerms = matchedCollab?.permissions;

  return {
    environmentScope: isAdmin
      ? 'frontoffice_e_backoffice_total'
      : 'frontoffice_e_backoffice_operacional',
    backofficeTier: isAdmin ? 'administrador_total' : 'colaborador_operacional',
    isBackofficeVisibleInUi: true,
    canAccessFrontoffice: true,
    canSelectProducts: true,
    canCompleteCheckout: true,
    canAccessStudentArea: true,
    canAccessBackoffice: true,
    canManageSiteContent: customPerms ? customPerms.canManageSiteContent : true,
    canManageAttendanceAndClasses: customPerms
      ? customPerms.canManageAttendanceAndClasses
      : true,
    canReconcileMulticaixaOrders: customPerms
      ? customPerms.canReconcileMulticaixaOrders
      : true,
    canViewStaffDirectory: customPerms
      ? customPerms.canViewStaffDirectory
      : true,
    canViewFinancialTotals: customPerms
      ? customPerms.canManageErpAndPayroll
      : isAdmin,
    canManageErpAndPayroll: customPerms
      ? customPerms.canManageErpAndPayroll
      : isAdmin,
    canManageStaffAccess: customPerms
      ? customPerms.canManageStaffAccess
      : isAdmin,
  };
}

export function canAccessBackofficeModule(
  session: UserSessionAccount | null,
  moduleId: BackofficeModuleId,
  collaborators?: CollaboratorAccount[]
): { allowed: boolean; requiredRoleLabel: string; restrictionReason: string } {
  const perms = evaluateAccessPermissions(session, collaborators);
  if (!perms.canAccessBackoffice) {
    return {
      allowed: false,
      requiredRoleLabel: 'Colaborador ou Administrador',
      restrictionReason:
        'Acesso reservado exclusivamente a Administradores e Colaboradores autorizados.',
    };
  }

  if (moduleId === 'cms_conteudos_imagens' || moduleId === 'campanhas_promocoes') {
    if (!perms.canManageSiteContent) {
      return {
        allowed: false,
        requiredRoleLabel: 'Permissão CMS (Conteúdos, Campanhas & Imagens)',
        restrictionReason:
          'O seu perfil de Colaborador não possui permissão ativa para alterar conteúdos, campanhas ou imagens do site. Solicite ao Administrador a ativação desta permissão.',
      };
    }
    return {
      allowed: true,
      requiredRoleLabel: 'Colaborador CMS ou Administrador',
      restrictionReason:
        moduleId === 'campanhas_promocoes'
          ? 'Acesso autorizado à gestão de campanhas, promoções e publicação no carrossel.'
          : 'Acesso autorizado à gestão de conteúdos e imagens do site.',
    };
  }

  if (moduleId === 'acessos_colaboradores') {
    if (!perms.canManageStaffAccess) {
      return {
        allowed: false,
        requiredRoleLabel: 'Administrador (Gestão de Acessos)',
        restrictionReason:
          'A criação de colaboradores e definição de permissões de acesso no Backoffice é restrita a Administradores.',
      };
    }
    return {
      allowed: true,
      requiredRoleLabel: 'Administrador',
      restrictionReason: 'Acesso total concedido à gestão de colaboradores e acessos.',
    };
  }

  if (moduleId === 'operacao_pedagogica') {
    if (!perms.canManageAttendanceAndClasses) {
      return {
        allowed: false,
        requiredRoleLabel: 'Permissão Operação Pedagógica',
        restrictionReason:
          'O seu perfil de Colaborador não tem permissão atribuída para gerir assiduidade e turmas.',
      };
    }
    return {
      allowed: true,
      requiredRoleLabel: 'Colaborador ou Administrador',
      restrictionReason: 'Acesso operacional concedido.',
    };
  }

  if (moduleId === 'secretaria_tesouraria') {
    if (!perms.canReconcileMulticaixaOrders) {
      return {
        allowed: false,
        requiredRoleLabel: 'Permissão Secretaria & Multicaixa',
        restrictionReason:
          'O seu perfil de Colaborador não tem permissão atribuída para reconciliação Multicaixa.',
      };
    }
    return {
      allowed: true,
      requiredRoleLabel: 'Colaborador ou Administrador',
      restrictionReason: 'Acesso à secretaria concedido.',
    };
  }

  if (moduleId === 'corpo_docente_rh') {
    if (!perms.canViewStaffDirectory && !perms.canManageErpAndPayroll) {
      return {
        allowed: false,
        requiredRoleLabel: 'Permissão Corpo Docente / RH',
        restrictionReason:
          'O seu perfil de Colaborador não tem permissão para consultar o diretório docente.',
      };
    }
    return {
      allowed: true,
      requiredRoleLabel: 'Colaborador ou Administrador',
      restrictionReason: 'Acesso concedido ao módulo de corpo docente.',
    };
  }

  if (moduleId === 'erp_acessos_admin') {
    if (!perms.canManageErpAndPayroll) {
      return {
        allowed: false,
        requiredRoleLabel: 'Administrador',
        restrictionReason:
          'Acesso restrito ao Perfil Administrador: Colaboradores não têm acesso ao Conector API ERP ou folha salarial global.',
      };
    }
    return {
      allowed: true,
      requiredRoleLabel: 'Administrador',
      restrictionReason: 'Acesso total concedido (Administrador).',
    };
  }

  return {
    allowed: true,
    requiredRoleLabel: 'Colaborador ou Administrador',
    restrictionReason: 'Acesso operacional concedido ao Backoffice.',
  };
}

export function updateSiteProductContent(
  catalog: ProductItem[],
  productId: string,
  patch: Partial<ProductItem>
): ProductItem[] {
  return catalog.map((item) => {
    if (item.id !== productId) return item;

    let nextImageUrls = item.imageUrls
      ? item.imageUrls
          .map((u) => (typeof u === 'string' ? u.trim() : ''))
          .filter((u) => u.length > 0)
          .slice(0, MAX_PRODUCT_IMAGES)
      : undefined;
    let nextPrimaryImage = item.imageUrl;

    if (patch.imageUrls !== undefined) {
      const sanitizedGallery = patch.imageUrls
        .map((u) => (typeof u === 'string' ? u.trim() : ''))
        .filter((u) => u.length > 0)
        .slice(0, MAX_PRODUCT_IMAGES);
      if (sanitizedGallery.length > 0) {
        nextImageUrls = sanitizedGallery;
        nextPrimaryImage = sanitizedGallery[0]!;
      }
    } else if (patch.imageUrl !== undefined) {
      const cleanPrimary = patch.imageUrl.trim() || item.imageUrl;
      nextPrimaryImage = cleanPrimary;
      if (nextImageUrls && nextImageUrls.length > 0) {
        nextImageUrls = [cleanPrimary, ...nextImageUrls.slice(1)].slice(
          0,
          MAX_PRODUCT_IMAGES
        );
      }
    }

    const nextVideoUrl =
      patch.videoUrl !== undefined
        ? patch.videoUrl.trim() || undefined
        : item.videoUrl;
    const nextMediaType: 'image' | 'video' | undefined =
      patch.mediaType !== undefined
        ? patch.mediaType
        : patch.videoUrl !== undefined
        ? nextVideoUrl
          ? 'video'
          : 'image'
        : item.mediaType;
    const nextVideoDurationLabel =
      patch.videoDurationLabel !== undefined
        ? patch.videoDurationLabel.trim() || undefined
        : item.videoDurationLabel;
    const nextVideoExcerptCaption =
      patch.videoExcerptCaption !== undefined
        ? patch.videoExcerptCaption.trim() || undefined
        : item.videoExcerptCaption;

    return {
      ...item,
      ...patch,
      name: patch.name !== undefined ? patch.name.trim() || item.name : item.name,
      description:
        patch.description !== undefined
          ? patch.description.trim() || item.description
          : item.description,
      imageUrl: nextPrimaryImage,
      imageUrls: nextImageUrls,
      mediaType: nextMediaType,
      videoUrl: nextVideoUrl,
      videoDurationLabel: nextVideoDurationLabel,
      videoExcerptCaption: nextVideoExcerptCaption,
      priceKwanza:
        patch.priceKwanza !== undefined && Number.isFinite(patch.priceKwanza)
          ? Math.max(0, Math.round(patch.priceKwanza))
          : item.priceKwanza,
    };
  });
}

export function updateHeroSlideContent<T extends { id: string }>(
  slides: T[],
  slideId: string,
  patch: Partial<T>
): T[] {
  return slides.map((slide) =>
    slide.id === slideId ? { ...slide, ...patch } : slide
  );
}

export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
export const ALLOWED_MODALITIES = [
  'Capoeira Regional',
  'Capoeira Angola',
  'Dança Afro-Contemporânea',
  'Semba & Kizomba',
  'Acrobacia & Maculelê',
  'Pacote Completo'
] as const;

export function formatKwanza(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safeAmount.toLocaleString('pt-AO')} AKZ`;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((acc, item) => {
    const customizationFee = item.customNickname && item.customNickname.trim().length > 0 ? 2500 : 0;
    const unitPrice = item.product.priceKwanza + customizationFee;
    return acc + unitPrice * Math.max(1, item.quantity);
  }, 0);
}

export type PaymentPeriodicityId = 'mensal' | 'trimestral' | 'semestral' | 'anual';

export interface UploadedIdentityDocument {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  previewUrl?: string;
}

export interface EnrolledStudentProfile {
  id: string;
  fullName: string;
  birthDate?: string;
  birthDateOrAge: string;
  documentId: string;
  studentBiCopy?: UploadedIdentityDocument | null;
  isMinor: boolean;
  guardianName?: string;
  guardianDocumentId?: string;
  guardianBirthDate?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  guardianRelation?: string;
  guardianBiCopy?: UploadedIdentityDocument | null;
}

export const MAX_IDENTITY_DOC_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IDENTITY_DOC_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export function calculateAgeFromBirthDate(birthDateIso?: string): number | null {
  if (!birthDateIso || !/^\d{4}-\d{2}-\d{2}$/.test(birthDateIso.trim())) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = birthDateIso.trim().split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!year || !month || !day || year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  if (age < 0 || age > 120) return null;
  return age;
}

export function validateIdentityDocumentFile(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  const mime = (file.type || '').toLowerCase();
  const extAllowed = /\.(jpe?g|png|webp|pdf)$/i.test(file.name || '');
  const isMimeAllowed = (ALLOWED_IDENTITY_DOC_MIME_TYPES as readonly string[]).includes(mime);
  if (!isMimeAllowed && !extAllowed) {
    return {
      valid: false,
      error: 'Formato não suportado. Carregue a cópia do BI em PDF, JPG, PNG ou WEBP.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'O ficheiro selecionado está vazio. Escolha uma cópia válida do BI.',
    };
  }
  if (file.size > MAX_IDENTITY_DOC_BYTES) {
    return {
      valid: false,
      error: 'A cópia do BI excede o limite de 5 MB. Reduza o tamanho do ficheiro e tente novamente.',
    };
  }
  return { valid: true };
}

export function resolveAutoGroupDiscountForCount(enrollmentsCount: number): {
  tierId: 'individual' | 'par' | 'tribo' | 'corporativo';
  tierLabel: string;
  discountPercent: number;
} {
  const count = Math.max(1, Math.floor(enrollmentsCount));
  if (count >= 10) {
    return { tierId: 'corporativo', tierLabel: 'Corporativo (10+ inscrições)', discountPercent: 10.0 };
  }
  if (count >= 3) {
    return { tierId: 'tribo', tierLabel: 'Tribo / Família (3+ inscrições)', discountPercent: 7.5 };
  }
  if (count === 2) {
    return { tierId: 'par', tierLabel: 'Par (2 inscrições)', discountPercent: 5.0 };
  }
  return { tierId: 'individual', tierLabel: 'Individual (1 inscrição)', discountPercent: 0.0 };
}

export function resolvePaymentPeriodConfig(periodId?: PaymentPeriodicityId): {
  periodId: PaymentPeriodicityId;
  periodLabel: string;
  monthsCount: number;
  discountPercent: number;
  suspensionPolicy: string;
} {
  if (periodId === 'trimestral') {
    return {
      periodId: 'trimestral',
      periodLabel: 'Trimestral (3 meses · -10%)',
      monthsCount: 3,
      discountPercent: 10.0,
      suspensionPolicy: 'Sem suspensão',
    };
  }
  if (periodId === 'semestral') {
    return {
      periodId: 'semestral',
      periodLabel: 'Semestral (6 meses · -15%)',
      monthsCount: 6,
      discountPercent: 15.0,
      suspensionPolicy: 'Suspensão por 15 dias',
    };
  }
  if (periodId === 'anual') {
    return {
      periodId: 'anual',
      periodLabel: 'Anual (12 meses · -20%)',
      monthsCount: 12,
      discountPercent: 20.0,
      suspensionPolicy: 'Suspensão por 30 dias',
    };
  }
  return {
    periodId: 'mensal',
    periodLabel: 'Mensal (1 mês · 0%)',
    monthsCount: 1,
    discountPercent: 0.0,
    suspensionPolicy: 'Sem suspensão',
  };
}

export function validateFirstEnrollmentProfiles(params: {
  enrollmentRegime: EnrollmentRegimeType;
  hasClassEnrollment: boolean;
  profiles: EnrolledStudentProfile[];
}): {
  valid: boolean;
  errors: string[];
} {
  if (!params.hasClassEnrollment || params.enrollmentRegime !== 'primeira_matricula') {
    return { valid: true, errors: [] };
  }

  const errors: string[] = [];
  if (!params.profiles || params.profiles.length === 0) {
    return {
      valid: false,
      errors: ['Para 1ª Matrícula é obrigatória a inserção dos dados de pelo menos 1 aluno.'],
    };
  }

  params.profiles.forEach((profile, index) => {
    const label = `Inscrição #${index + 1}`;
    if (!profile.fullName || profile.fullName.trim().length < 3) {
      errors.push(`${label}: O nome completo do aluno é obrigatório.`);
    }
    if (!profile.birthDateOrAge || profile.birthDateOrAge.trim().length < 1) {
      errors.push(`${label}: A data de nascimento ou idade do aluno é obrigatória.`);
    }
    if (!profile.documentId || profile.documentId.trim().length < 3) {
      errors.push(`${label}: O Nº de BI / Cédula ou Passaporte do aluno é obrigatório.`);
    }
    if (profile.isMinor) {
      if (!profile.guardianName || profile.guardianName.trim().length < 3) {
        errors.push(
          `${label} (Aluno Menor): O nome completo do Encarregado de Educação é obrigatório.`
        );
      }
      if (!profile.guardianPhone || profile.guardianPhone.trim().length < 6) {
        errors.push(
          `${label} (Aluno Menor): O telemóvel / WhatsApp do Encarregado de Educação é obrigatório.`
        );
      }
      if (
        !profile.guardianEmail ||
        profile.guardianEmail.trim().length < 5 ||
        !profile.guardianEmail.includes('@')
      ) {
        errors.push(
          `${label} (Aluno Menor): O e-mail do Encarregado de Educação é obrigatório.`
        );
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCheckoutEnrollmentProfiles(params: {
  enrollmentRegime: EnrollmentRegimeType;
  hasClassEnrollment: boolean;
  profiles: EnrolledStudentProfile[];
}): {
  valid: boolean;
  errors: string[];
} {
  if (!params.hasClassEnrollment) {
    return { valid: true, errors: [] };
  }

  const isFirstEnrollment = params.enrollmentRegime === 'primeira_matricula';
  const actionLabel = isFirstEnrollment ? 'Inscrição' : 'Renovação';
  const errors: string[] = [];

  if (!params.profiles || params.profiles.length === 0) {
    return {
      valid: false,
      errors: [`É obrigatório registar os dados de pelo menos 1 aluno para a ${actionLabel.toLowerCase()}.`],
    };
  }

  params.profiles.forEach((profile, index) => {
    const label = `${actionLabel} · Aluno #${index + 1}`;
    const studentAge = calculateAgeFromBirthDate(profile.birthDate);

    if (!profile.fullName || profile.fullName.trim().length < 3) {
      errors.push(`${label}: O nome completo do aluno é obrigatório.`);
    }
    if (!profile.documentId || profile.documentId.trim().length < 4) {
      errors.push(`${label}: O n.º do BI / Cédula do aluno é obrigatório.`);
    }
    if (!profile.birthDate || studentAge === null) {
      errors.push(`${label}: Indique uma data de nascimento válida para o aluno.`);
    } else if (!profile.isMinor && studentAge < 18) {
      errors.push(
        `${label}: A data de nascimento indica ${studentAge} anos (menor de idade). Selecione "Aluno Menor (< 18 anos)" e preencha os dados do Encarregado responsável.`
      );
    }

    if (isFirstEnrollment && !profile.studentBiCopy) {
      errors.push(`${label}: Carregue a cópia do BI / Cédula do aluno.`);
    }

    if (profile.isMinor) {
      const guardianAge = calculateAgeFromBirthDate(profile.guardianBirthDate);

      if (!profile.guardianName || profile.guardianName.trim().length < 3) {
        errors.push(
          `${label} (Aluno Menor): O nome completo do Encarregado responsável é obrigatório.`
        );
      }
      if (!profile.guardianDocumentId || profile.guardianDocumentId.trim().length < 4) {
        errors.push(
          `${label} (Aluno Menor): O n.º do BI do Encarregado responsável é obrigatório.`
        );
      }
      if (!profile.guardianBirthDate || guardianAge === null) {
        errors.push(
          `${label} (Aluno Menor): A data de nascimento do Encarregado responsável é obrigatória.`
        );
      } else if (guardianAge < 18) {
        errors.push(
          `${label} (Aluno Menor): O Encarregado responsável pela inscrição deve ter pelo menos 18 anos.`
        );
      }
      if (!profile.guardianPhone || profile.guardianPhone.trim().length < 6) {
        errors.push(
          `${label} (Aluno Menor): O telemóvel / WhatsApp do Encarregado responsável é obrigatório.`
        );
      }
      if (
        !profile.guardianEmail ||
        profile.guardianEmail.trim().length < 5 ||
        !profile.guardianEmail.includes('@')
      ) {
        errors.push(
          `${label} (Aluno Menor): O e-mail do Encarregado responsável é obrigatório.`
        );
      }
      if (isFirstEnrollment && !profile.guardianBiCopy) {
        errors.push(
          `${label} (Aluno Menor): Carregue a cópia do BI do Encarregado responsável pela inscrição.`
        );
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

export interface EnrollmentCheckoutBreakdown {
  itemsSubtotalKwanza: number;
  classItemsBaseMonthlyKwanza: number;
  nonClassItemsSubtotalKwanza: number;
  hasClassEnrollment: boolean;
  hasOnlyNonEnrollmentItems: boolean;
  enrollmentRegime: EnrollmentRegimeType;
  enrollmentsCount: number;
  paymentPeriodId: PaymentPeriodicityId;
  paymentMonthsCount: number;
  periodDiscountPercent: number;
  groupDiscountTierLabel: string;
  groupDiscountPercent: number;
  effectiveTuitionTotalKwanza: number;
  scheduledSavingsKwanza: number;
  enrollmentFeeKwanza: number;
  annualInsuranceFeeKwanza: number;
  daysOverdue: number;
  latePenaltyKwanza: number;
  totalKwanza: number;
  associatedFeesSummary: string[];
  autoRenewalScheduleSummary: string;
}

export function calculateEnrollmentCheckoutBreakdown(params: {
  items: CartItem[];
  enrollmentRegime: EnrollmentRegimeType;
  daysOverdue?: number;
  paymentPeriodId?: PaymentPeriodicityId;
  enrollmentsCount?: number;
}): EnrollmentCheckoutBreakdown {
  const classItems = params.items.filter(
    (item) => item.product.category === 'mensalidades'
  );
  const nonClassItems = params.items.filter(
    (item) => item.product.category !== 'mensalidades'
  );

  const classItemsBaseMonthlyKwanza = calculateCartSubtotal(classItems);
  const nonClassItemsSubtotalKwanza = calculateCartSubtotal(nonClassItems);

  // A class enrollment is present ONLY when at least one item belongs to category === 'mensalidades'
  const hasClassEnrollment = classItems.length > 0;
  const safeDaysOverdue = Math.max(0, Math.floor(params.daysOverdue ?? 0));

  // Count how many class enrollments are being processed (either explicit enrollmentsCount or sum of class item quantities)
  const totalClassItemUnits = classItems.reduce(
    (sum, item) => sum + Math.max(1, item.quantity),
    0
  );
  const enrollmentsCount = hasClassEnrollment
    ? Math.max(1, Math.floor(params.enrollmentsCount ?? totalClassItemUnits))
    : 1;

  // Check if any class item in cart is already a pre-configured multi-month package from the simulator
  const hasPreconfiguredSimulatorPackage = classItems.some((item) =>
    item.product.id.startsWith('pkg_')
  );

  const periodCfg = resolvePaymentPeriodConfig(params.paymentPeriodId);
  const groupCfg = resolveAutoGroupDiscountForCount(enrollmentsCount);

  let effectiveTuitionTotalKwanza = classItemsBaseMonthlyKwanza;
  let scheduledSavingsKwanza = 0;

  if (hasClassEnrollment) {
    if (hasPreconfiguredSimulatorPackage && !params.paymentPeriodId && params.enrollmentsCount === undefined) {
      // Preserve exact simulator package total if no checkout period/group override was requested
      effectiveTuitionTotalKwanza = classItemsBaseMonthlyKwanza;
    } else {
      // Scale base monthly tuition if user added multiple student profiles beyond cart item quantity
      const perEnrollmentMonthlyBase =
        totalClassItemUnits > 0
          ? classItemsBaseMonthlyKwanza / totalClassItemUnits
          : classItemsBaseMonthlyKwanza;
      const effectiveStudentsCount = Math.max(totalClassItemUnits, enrollmentsCount);
      const grossMonthlyForAll = Math.round(perEnrollmentMonthlyBase * effectiveStudentsCount);
      const grossPeriodTotal = grossMonthlyForAll * periodCfg.monthsCount;

      const afterGroupMonthly = grossMonthlyForAll * (1 - groupCfg.discountPercent / 100);
      const afterPeriodMonthly = Math.round(
        afterGroupMonthly * (1 - periodCfg.discountPercent / 100)
      );
      effectiveTuitionTotalKwanza = Math.round(afterPeriodMonthly * periodCfg.monthsCount);
      scheduledSavingsKwanza = Math.max(0, grossPeriodTotal - effectiveTuitionTotalKwanza);
    }
  }

  const itemsSubtotalKwanza = effectiveTuitionTotalKwanza + nonClassItemsSubtotalKwanza;

  let enrollmentFeeKwanza = 0;
  let annualInsuranceFeeKwanza = 0;
  let latePenaltyKwanza = 0;
  const associatedFeesSummary: string[] = [];

  if (hasClassEnrollment) {
    if (groupCfg.discountPercent > 0) {
      associatedFeesSummary.push(
        `Desconto Múltiplas Inscrições — ${groupCfg.tierLabel} (-${groupCfg.discountPercent}%)`
      );
    }
    if (periodCfg.discountPercent > 0) {
      associatedFeesSummary.push(
        `Ciclo ${periodCfg.periodLabel} (${periodCfg.suspensionPolicy})`
      );
    }

    if (params.enrollmentRegime === 'primeira_matricula') {
      enrollmentFeeKwanza = ENROLLMENT_FEE_KWANZA * enrollmentsCount;
      annualInsuranceFeeKwanza = ANNUAL_INSURANCE_FEE_KWANZA * enrollmentsCount;
      associatedFeesSummary.push(
        `Taxa de Inscrição (${enrollmentsCount}x ${formatKwanza(ENROLLMENT_FEE_KWANZA)} = ${formatKwanza(enrollmentFeeKwanza)})`,
        `Seguro Desportivo Anual — 1ª Matrícula (${enrollmentsCount}x ${formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)} = ${formatKwanza(annualInsuranceFeeKwanza)})`
      );
    } else if (params.enrollmentRegime === 'renovacao_anual') {
      enrollmentFeeKwanza = 0;
      annualInsuranceFeeKwanza = ANNUAL_INSURANCE_FEE_KWANZA * enrollmentsCount;
      associatedFeesSummary.push(
        `Renovação do Seguro Anual após 1 Ano (${enrollmentsCount}x ${formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)} = ${formatKwanza(annualInsuranceFeeKwanza)})`
      );
    }

    if (
      params.enrollmentRegime !== 'primeira_matricula' &&
      safeDaysOverdue > LATE_TUITION_GRACE_DAYS
    ) {
      latePenaltyKwanza = LATE_TUITION_PENALTY_KWANZA;
      associatedFeesSummary.push(
        `Penalização por Atraso na Mensalidade (${safeDaysOverdue} dias > ${LATE_TUITION_GRACE_DAYS} dias: +${formatKwanza(LATE_TUITION_PENALTY_KWANZA)})`
      );
    }
  }

  const totalKwanza =
    itemsSubtotalKwanza +
    enrollmentFeeKwanza +
    annualInsuranceFeeKwanza +
    latePenaltyKwanza;

  const autoRenewalScheduleSummary =
    'Cobrança automatizada ativa: renovação de mensalidade conforme a periodicidade escolhida e renovação automática do Seguro Desportivo Anual (18.000 AKZ) a cada 12 meses.';

  return {
    itemsSubtotalKwanza,
    classItemsBaseMonthlyKwanza,
    nonClassItemsSubtotalKwanza,
    hasClassEnrollment,
    hasOnlyNonEnrollmentItems: params.items.length > 0 && !hasClassEnrollment,
    enrollmentRegime: params.enrollmentRegime,
    enrollmentsCount,
    paymentPeriodId: periodCfg.periodId,
    paymentMonthsCount: periodCfg.monthsCount,
    periodDiscountPercent: periodCfg.discountPercent,
    groupDiscountTierLabel: groupCfg.tierLabel,
    groupDiscountPercent: groupCfg.discountPercent,
    effectiveTuitionTotalKwanza,
    scheduledSavingsKwanza,
    enrollmentFeeKwanza,
    annualInsuranceFeeKwanza,
    daysOverdue: safeDaysOverdue,
    latePenaltyKwanza,
    totalKwanza,
    associatedFeesSummary,
    autoRenewalScheduleSummary,
  };
}

export interface TuitionPeriodRenewalQuote {
  periodId: PaymentPeriodicityId;
  periodLabel: string;
  monthsCount: number;
  periodDiscountPercent: number;
  enrollmentsCount: number;
  groupDiscountPercent: number;
  groupTierLabel: string;
  baseMonthlyKwanza: number;
  grossTuitionKwanza: number;
  discountedTuitionKwanza: number;
  savingsKwanza: number;
  includeAnnualInsuranceRenewal: boolean;
  annualInsuranceFeeKwanza: number;
  daysOverdue: number;
  latePenaltyKwanza: number;
  totalDueKwanza: number;
  suspensionPolicy: string;
}

export function calculateTuitionPeriodRenewalQuote(params: {
  baseMonthlyKwanza: number;
  periodId: PaymentPeriodicityId;
  enrollmentsCount?: number;
  includeAnnualInsuranceRenewal?: boolean;
  daysOverdue?: number;
}): TuitionPeriodRenewalQuote {
  const baseMonthly = Math.max(0, Math.round(params.baseMonthlyKwanza));
  const count = Math.max(1, Math.floor(params.enrollmentsCount ?? 1));
  const periodCfg = resolvePaymentPeriodConfig(params.periodId);
  const groupCfg = resolveAutoGroupDiscountForCount(count);

  const grossMonthlyAll = baseMonthly * count;
  const grossTuitionKwanza = grossMonthlyAll * periodCfg.monthsCount;

  const afterGroupMonthly = grossMonthlyAll * (1 - groupCfg.discountPercent / 100);
  const effectiveMonthlyAll = Math.round(
    afterGroupMonthly * (1 - periodCfg.discountPercent / 100)
  );
  const discountedTuitionKwanza = effectiveMonthlyAll * periodCfg.monthsCount;
  const savingsKwanza = Math.max(0, grossTuitionKwanza - discountedTuitionKwanza);

  const includeInsurance = Boolean(params.includeAnnualInsuranceRenewal);
  const annualInsuranceFeeKwanza = includeInsurance
    ? ANNUAL_INSURANCE_FEE_KWANZA * count
    : 0;

  const penaltyEval = calculateLateTuitionPenalty(
    discountedTuitionKwanza,
    params.daysOverdue ?? 0
  );

  return {
    periodId: periodCfg.periodId,
    periodLabel: periodCfg.periodLabel,
    monthsCount: periodCfg.monthsCount,
    periodDiscountPercent: periodCfg.discountPercent,
    enrollmentsCount: count,
    groupDiscountPercent: groupCfg.discountPercent,
    groupTierLabel: groupCfg.tierLabel,
    baseMonthlyKwanza: baseMonthly,
    grossTuitionKwanza,
    discountedTuitionKwanza,
    savingsKwanza,
    includeAnnualInsuranceRenewal: includeInsurance,
    annualInsuranceFeeKwanza,
    daysOverdue: penaltyEval.daysOverdue,
    latePenaltyKwanza: penaltyEval.penaltyKwanza,
    totalDueKwanza:
      discountedTuitionKwanza + annualInsuranceFeeKwanza + penaltyEval.penaltyKwanza,
    suspensionPolicy: periodCfg.suspensionPolicy,
  };
}

export function generateMulticaixaReference(orderSeed: string, amountKwanza: number): MulticaixaReferenceData {
  const cleanSeed = orderSeed.replace(/[^0-9]/g, '');
  const padded = (cleanSeed + '849201736').slice(0, 9);
  const formattedReference = `${padded.slice(0, 3)} ${padded.slice(3, 6)} ${padded.slice(6, 9)}`;
  const erpSuffix = padded.slice(0, 5);
  const expires = new Date(Date.now() + 48 * 3600 * 1000).toISOString();

  return {
    entity: '00842',
    reference: padded,
    formattedReference,
    amountKwanza: Math.round(amountKwanza),
    expiresAtIso: expires,
    erpDraftNumber: `FT CAL-2026/${erpSuffix}`
  };
}

export function computeAttendanceSummary(sessionsAttended: number, sessionsTotal: number): AttendanceSummary {
  const safeTotal = Math.max(1, sessionsTotal);
  const safeAttended = Math.min(safeTotal, Math.max(0, sessionsAttended));
  const percentage = Math.round((safeAttended / safeTotal) * 100);

  let statusLabel: AttendanceSummary['statusLabel'] = 'Regular';
  if (percentage >= 85) {
    statusLabel = 'Excelente';
  } else if (percentage < 70) {
    statusLabel = 'Atenção Necessária';
  }

  return {
    sessionsAttended: safeAttended,
    sessionsTotal: safeTotal,
    percentage,
    statusLabel,
    eligibleForBatizado: percentage >= 75
  };
}

export function buildStudentQrPayload(params: {
  studentCode: string;
  displayName: string;
  graduationCord: string;
  tuitionStatus: 'regular' | 'pendente' | 'atrasado';
}): string {
  const accessAllowed = params.tuitionStatus !== 'atrasado';
  return JSON.stringify({
    issuer: 'GINGA_RITMO_ACADEMIA',
    code: params.studentCode.slice(0, 40),
    student: params.displayName.slice(0, 100),
    cord: params.graduationCord.slice(0, 80),
    tuition: params.tuitionStatus,
    gateAccess: accessAllowed ? 'AUTORIZADO' : 'BLOQUEADO_TESOURARIA'
  });
}

export function buildErpCampaignPricingRules(
  campaigns: PromotionCampaignOption[],
  packages: Pick<TuitionPackageOption, 'id' | 'name' | 'basePriceKwanza'>[],
  referenceDate: Date = new Date()
): ErpCampaignPricingRule[] {
  return campaigns
    .filter((c) => c.id !== 'nenhuma')
    .map((camp) => {
      const safeDiscount = Math.max(0, Math.min(100, Number(camp.discountPercent) || 0));
      const scheduleEval = evaluateCampaignScheduleStatus(camp, referenceDate);
      return {
        campaignId: camp.id,
        name: camp.name,
        promoCode: camp.promoCode || undefined,
        discountPercent: safeDiscount,
        startsAt: camp.startsAt || undefined,
        endsAt: camp.endsAt || undefined,
        scheduleStatus: scheduleEval.status,
        publishedInCarousel: Boolean(camp.publishToCarousel) && scheduleEval.isLiveNow,
        samplePackagePricesKwanza: packages.map((pkg) => ({
          packageId: pkg.id,
          packageName: pkg.name,
          basePriceKwanza: pkg.basePriceKwanza,
          promotionalPriceKwanza: Math.round(
            pkg.basePriceKwanza * (1 - safeDiscount / 100)
          ),
        })),
      };
    });
}

export function buildErpSyncPayload(params: {
  syncType: ErpSyncType;
  recordsCount: number;
  totalAmountKwanza: number;
  providerId?: string;
  providerName?: string;
  baseUrl?: string;
  companyNif?: string;
  timestampIso?: string;
  campaignPricingRules?: ErpCampaignPricingRule[];
}): ErpSyncPayload {
  const providerId = (params.providerId || 'personalizado').trim() || 'personalizado';
  const matchedPreset = ERP_PROVIDER_PRESETS.find((p) => p.id === providerId);
  const providerName =
    (params.providerName || '').trim() ||
    (providerId !== 'personalizado' && matchedPreset
      ? matchedPreset.name
      : 'ERP Externo (API Aberta)');

  const slug = providerId.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'erp';
  const baseSegment = slug === 'personalizado' ? 'erp' : slug;
  const endpointMap: Record<ErpSyncType, string> = {
    facturacao_multicaixa: `/api/v2/${baseSegment}/billing/multicaixa-sync`,
    folha_professores: `/api/v2/${baseSegment}/hr/payroll-export`,
    mensalidades_completo: `/api/v2/${baseSegment}/ledger/tuitions-reconcile`,
    campanhas_precos: `/api/v2/${baseSegment}/pricing/campaigns-sync`,
  };

  const ts = params.timestampIso || new Date().toISOString();
  const prefix =
    providerId === 'personalizado'
      ? 'ERP'
      : slug.slice(0, 3).toUpperCase();
  const checksum = `${prefix}-${params.syncType.slice(0, 3).toUpperCase()}-${params.recordsCount}-${Math.round(params.totalAmountKwanza)}`;

  return {
    companyCode: params.companyNif ? `ILU-AO-${params.companyNif}` : 'ILU-AO-540912',
    providerId,
    providerName,
    erpVersion: `${providerName} · API REST`,
    baseUrl: params.baseUrl?.trim() || undefined,
    syncType: params.syncType,
    recordsCount: Math.max(0, Math.min(100000, params.recordsCount)),
    totalAmountKwanza: Math.max(0, Math.min(1000000000, Math.round(params.totalAmountKwanza))),
    checksum,
    endpoint: endpointMap[params.syncType],
    timestampIso: ts,
    ...(params.campaignPricingRules
      ? { campaignPricingRules: params.campaignPricingRules }
      : {}),
  };
}

export function buildCalungasoftSyncPayload(params: {
  syncType: ErpSyncType;
  recordsCount: number;
  totalAmountKwanza: number;
  timestampIso?: string;
}): ErpSyncPayload {
  return buildErpSyncPayload({
    ...params,
    providerId: 'calungasoft',
  });
}

// Security Rules Blueprint Evaluator (mirrors firestore.rules for TDD verification)
export interface RuleAuthContext {
  uid: string;
  email: string;
  emailVerified: boolean;
  isTrustedAdminDocPresent?: boolean;
  isTrustedCollaboratorDocPresent?: boolean;
}

export function evaluateFirestoreRuleCheck(params: {
  collection: 'users' | 'userPrivate' | 'orders' | 'bookings' | 'erpSyncLogs';
  operation: 'get' | 'list' | 'create' | 'update';
  docId: string;
  auth: RuleAuthContext | null;
  incomingData?: Record<string, unknown>;
  existingData?: Record<string, unknown>;
  parentUserExists?: boolean;
  serverTimeIso?: string;
}): { allowed: boolean; reason: string } {
  const {
    collection,
    operation,
    docId,
    auth,
    incomingData,
    existingData,
    parentUserExists = true,
    serverTimeIso = '2026-11-17T04:00:00.000Z'
  } = params;

  if (!auth) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Unauthenticated request' };
  }

  const isVerified = auth.emailVerified === true;
  const isAdmin =
    isVerified && (auth.isTrustedAdminDocPresent === true || auth.email === 'alsoncomboio@gmail.com');
  const isCollaborator =
    isVerified &&
    (auth.isTrustedCollaboratorDocPresent === true ||
      auth.email === 'mestre.kalunga@ginga.ao' ||
      auth.email === 'secretaria@ginga.ao');
  const isBackofficeStaff = isAdmin || isCollaborator;
  const isValidDocId = typeof docId === 'string' && docId.length >= 1 && docId.length <= 128 && ID_REGEX.test(docId);

  if (operation !== 'list' && !isValidDocId) {
    return { allowed: false, reason: 'PERMISSION_DENIED: Invalid document ID (ID Poisoning Guard)' };
  }

  if (collection === 'users') {
    if (operation === 'get') {
      if (auth.uid === docId || isBackofficeStaff) return { allowed: true, reason: 'OK' };
      return { allowed: false, reason: 'PERMISSION_DENIED: Cannot read another user profile' };
    }
    if (operation === 'create') {
      if (!isVerified) return { allowed: false, reason: 'PERMISSION_DENIED: Email not verified' };
      if (!incomingData) return { allowed: false, reason: 'PERMISSION_DENIED: Missing payload' };
      const allowedKeys = ['uid', 'displayName', 'studentCode', 'graduationCord', 'modality', 'tuitionStatus', 'createdAt', 'updatedAt'];
      const keys = Object.keys(incomingData);
      if (keys.length !== allowedKeys.length || !keys.every((k) => allowedKeys.includes(k))) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Shadow field or missing key on UserProfile' };
      }
      if (incomingData.uid !== auth.uid || incomingData.uid !== docId) {
        return { allowed: false, reason: 'PERMISSION_DENIED: UID mismatch' };
      }
      if (incomingData.createdAt !== serverTimeIso || incomingData.updatedAt !== serverTimeIso) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Timestamp forgery' };
      }
      return { allowed: true, reason: 'OK' };
    }
  }

  if (collection === 'userPrivate') {
    if (!parentUserExists) {
      return { allowed: false, reason: 'PERMISSION_DENIED: Master Gate failed (parent user missing)' };
    }
    if (operation === 'get') {
      if (auth.uid === docId || isAdmin) return { allowed: true, reason: 'OK' };
      return { allowed: false, reason: 'PERMISSION_DENIED: Cross-user PII read blocked' };
    }
    if (operation === 'create') {
      if (!isVerified || auth.uid !== docId) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Unauthorized private info creation' };
      }
      return { allowed: true, reason: 'OK' };
    }
  }

  if (collection === 'orders') {
    if (operation === 'list') {
      if (existingData && existingData.userId === auth.uid) {
        return { allowed: true, reason: 'OK' };
      }
      return { allowed: false, reason: 'PERMISSION_DENIED: Unfiltered list query blocked by Query Enforcer' };
    }
    if (operation === 'create') {
      if (!isVerified || !incomingData) return { allowed: false, reason: 'PERMISSION_DENIED: Unverified or empty' };
      if (!parentUserExists) return { allowed: false, reason: 'PERMISSION_DENIED: Parent user does not exist' };
      const allowedKeys = [
        'orderId', 'userId', 'customerName', 'itemsSummary', 'totalKwanza',
        'multicaixaEntity', 'multicaixaReference', 'status', 'erpInvoiceRef', 'createdAt', 'updatedAt'
      ];
      const keys = Object.keys(incomingData);
      if (keys.length !== allowedKeys.length || !keys.every((k) => allowedKeys.includes(k))) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Invalid keys on Order' };
      }
      if (incomingData.userId !== auth.uid) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Identity spoofing on Order' };
      }
      if (typeof incomingData.itemsSummary !== 'string' || incomingData.itemsSummary.length > 500) {
        return { allowed: false, reason: 'PERMISSION_DENIED: itemsSummary exceeds 500 chars' };
      }
      if (incomingData.createdAt !== serverTimeIso || incomingData.updatedAt !== serverTimeIso) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Forged timestamp on Order' };
      }
      return { allowed: true, reason: 'OK' };
    }
    if (operation === 'update') {
      if (!isVerified || !incomingData || !existingData) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Missing state' };
      }
      if (incomingData.totalKwanza !== existingData.totalKwanza) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Price tampering blocked' };
      }
      if (!isAdmin && existingData.status !== 'aguardando_pagamento') {
        return { allowed: false, reason: 'PERMISSION_DENIED: Terminal state lock active' };
      }
      return { allowed: true, reason: 'OK' };
    }
  }

  if (collection === 'bookings') {
    if (operation === 'create') {
      if (!isVerified || !incomingData) return { allowed: false, reason: 'PERMISSION_DENIED' };
      if (incomingData.userId !== auth.uid) {
        return { allowed: false, reason: 'PERMISSION_DENIED: Identity spoofing on Booking' };
      }
      return { allowed: true, reason: 'OK' };
    }
  }

  if (collection === 'erpSyncLogs') {
    if (!isAdmin) {
      return { allowed: false, reason: 'PERMISSION_DENIED: ERP Sync logs restricted to verified Admins' };
    }
    return { allowed: true, reason: 'OK' };
  }

  return { allowed: false, reason: 'PERMISSION_DENIED: Default deny' };
}

export interface CampaignCarouselSlideShape {
  id: string;
  mediaType: 'video' | 'image';
  mediaLabel: string;
  videoDurationLabel?: string;
  kicker: string;
  headline: string;
  message: string;
  imageUrl: string;
  primaryCtaLabel: string;
  primaryCtaTarget:
    | '#planos-aulas'
    | '#pacotes-mensalidade'
    | '#artigos-loja'
    | 'external';
  externalUrl?: string;
  campaignId?: string;
  colorTheme?: CarouselColorThemeId;
}

export interface CarouselColorThemePreset {
  id: CarouselColorThemeId;
  label: string;
  shortLabel: string;
  swatchHex: string;
  containerClasses: string;
  messageClasses: string;
  ctaClasses: string;
  activeDotClasses: string;
  inactiveDotClasses: string;
  dividerClasses: string;
}

export const CAROUSEL_COLOR_THEMES: CarouselColorThemePreset[] = [
  {
    id: 'terracota_vivo',
    label: 'Coral & Terracota Vivo (Campanha de Abertura / Destaque)',
    shortLabel: 'Coral & Terracota Vivo',
    swatchHex: '#D9481E',
    containerClasses:
      'bg-gradient-to-br from-[#8F2812] via-[#B83918] to-[#6E1D0D] text-white border-[#C94A29]/60',
    messageClasses: 'text-orange-50/95',
    ctaClasses:
      'bg-white hover:bg-orange-50 text-[#8F2812] font-bold shadow-sm',
    activeDotClasses: 'w-9 bg-white',
    inactiveDotClasses: 'w-3 bg-white/35 hover:bg-white/60',
    dividerClasses: 'border-white/20',
  },
  {
    id: 'ouro_solar',
    label: 'Âmbar & Ouro Solar (Promoção / Evento)',
    shortLabel: 'Ouro Solar Vivo',
    swatchHex: '#D97706',
    containerClasses:
      'bg-gradient-to-br from-[#78350F] via-[#B45309] to-[#451A03] text-white border-[#D97706]/50',
    messageClasses: 'text-amber-50/95',
    ctaClasses:
      'bg-[#FBBF24] hover:bg-[#F59E0B] text-[#1C1917] font-bold shadow-sm',
    activeDotClasses: 'w-9 bg-[#FBBF24]',
    inactiveDotClasses: 'w-3 bg-white/30 hover:bg-white/55',
    dividerClasses: 'border-white/20',
  },
  {
    id: 'esmeralda_vital',
    label: 'Esmeralda & Turquesa (Vitalidade / Saúde)',
    shortLabel: 'Esmeralda Vital',
    swatchHex: '#0D9488',
    containerClasses:
      'bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#042F2E] text-white border-[#14B8A6]/45',
    messageClasses: 'text-teal-50/95',
    ctaClasses:
      'bg-[#2DD4BF] hover:bg-[#14B8A6] text-[#042F2E] font-bold shadow-sm',
    activeDotClasses: 'w-9 bg-[#2DD4BF]',
    inactiveDotClasses: 'w-3 bg-white/30 hover:bg-white/55',
    dividerClasses: 'border-white/20',
  },
  {
    id: 'indigo_nocturno',
    label: 'Índigo & Violeta Vivo (Espetáculo / Gala)',
    shortLabel: 'Índigo Vibrante',
    swatchHex: '#4F46E5',
    containerClasses:
      'bg-gradient-to-br from-[#1E1B4B] via-[#3730A3] to-[#172554] text-white border-[#6366F1]/50',
    messageClasses: 'text-indigo-100/95',
    ctaClasses:
      'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#0F172A] font-bold shadow-sm',
    activeDotClasses: 'w-9 bg-[#38BDF8]',
    inactiveDotClasses: 'w-3 bg-white/30 hover:bg-white/55',
    dividerClasses: 'border-white/20',
  },
  {
    id: 'ilu_azul_acinzentado',
    label: 'Azul Acinzentado Ilu (Identidade Institucional)',
    shortLabel: 'Azul Acinzentado Ilu',
    swatchHex: '#476B87',
    containerClasses: 'bg-stone-900 text-stone-100 border-stone-800',
    messageClasses: 'text-stone-300',
    ctaClasses: 'bg-amber-600 hover:bg-amber-500 text-white font-semibold shadow-xs',
    activeDotClasses: 'w-9 bg-amber-500',
    inactiveDotClasses: 'w-3 bg-stone-700 hover:bg-stone-500',
    dividerClasses: 'border-stone-800/90',
  },
];

export function resolveCarouselColorTheme(
  themeId?: CarouselColorThemeId,
  isCampaignSlide: boolean = false
): CarouselColorThemePreset {
  if (themeId) {
    const matched = CAROUSEL_COLOR_THEMES.find((t) => t.id === themeId);
    if (matched) return matched;
  }
  const fallbackId: CarouselColorThemeId = isCampaignSlide
    ? 'terracota_vivo'
    : 'ilu_azul_acinzentado';
  return (
    CAROUSEL_COLOR_THEMES.find((t) => t.id === fallbackId) ||
    CAROUSEL_COLOR_THEMES[CAROUSEL_COLOR_THEMES.length - 1]
  );
}

export type CampaignScheduleStatus =
  | 'ativa_agora'
  | 'agendada'
  | 'expirada'
  | 'inativa';

export interface CampaignScheduleEvaluation {
  status: CampaignScheduleStatus;
  isLiveNow: boolean;
  isDateRangeValid: boolean;
  periodLabel: string;
  statusLabel: string;
}

const ISO_DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatIsoDatePt(isoDate?: string): string {
  const trimmed = (isoDate || '').trim();
  if (!trimmed) return '';
  if (ISO_DATE_ONLY_REGEX.test(trimmed)) {
    const [y, m, d] = trimmed.split('-');
    return `${d}/${m}/${y}`;
  }
  return trimmed;
}

export function evaluateCampaignScheduleStatus(
  campaign: PromotionCampaignOption,
  referenceDate: Date = new Date()
): CampaignScheduleEvaluation {
  const startsRaw = (campaign.startsAt || '').trim();
  const endsRaw = (campaign.endsAt || '').trim();
  const hasIsoStart = ISO_DATE_ONLY_REGEX.test(startsRaw);
  const hasIsoEnd = ISO_DATE_ONLY_REGEX.test(endsRaw);
  const todayIso = toLocalIsoDate(referenceDate);

  const isDateRangeValid = !(hasIsoStart && hasIsoEnd && endsRaw < startsRaw);

  let periodLabel = 'Sem período programado';
  if (startsRaw && endsRaw) {
    periodLabel = `${formatIsoDatePt(startsRaw)} – ${formatIsoDatePt(endsRaw)}`;
  } else if (startsRaw) {
    periodLabel = `A partir de ${formatIsoDatePt(startsRaw)}`;
  } else if (endsRaw) {
    periodLabel = `Até ${formatIsoDatePt(endsRaw)}`;
  }

  if (campaign.isActive === false) {
    return {
      status: 'inativa',
      isLiveNow: false,
      isDateRangeValid,
      periodLabel,
      statusLabel: 'Inativa',
    };
  }

  if (!isDateRangeValid) {
    return {
      status: 'inativa',
      isLiveNow: false,
      isDateRangeValid: false,
      periodLabel,
      statusLabel: 'Datas inválidas',
    };
  }

  if (hasIsoStart && todayIso < startsRaw) {
    return {
      status: 'agendada',
      isLiveNow: false,
      isDateRangeValid: true,
      periodLabel,
      statusLabel: `Agendada (${formatIsoDatePt(startsRaw)})`,
    };
  }

  if (hasIsoEnd && todayIso > endsRaw) {
    return {
      status: 'expirada',
      isLiveNow: false,
      isDateRangeValid: true,
      periodLabel,
      statusLabel: `Expirada (${formatIsoDatePt(endsRaw)})`,
    };
  }

  return {
    status: 'ativa_agora',
    isLiveNow: true,
    isDateRangeValid: true,
    periodLabel,
    statusLabel: 'Em Vigor',
  };
}

export function buildCarouselSlideFromCampaign(
  campaign: PromotionCampaignOption,
  fallbackImageUrl: string
): CampaignCarouselSlideShape {
  const safeDiscount = Math.max(0, Math.min(100, Number(campaign.discountPercent) || 0));
  const scheduleEval = evaluateCampaignScheduleStatus(campaign);
  const dateSuffix =
    campaign.startsAt || campaign.endsAt ? ` · ${scheduleEval.periodLabel}` : '';
  const promoSuffix = campaign.promoCode ? ` · Código ${campaign.promoCode}` : '';
  const safeExternal = normalizeSafeExternalUrl(campaign.externalUrl);
  const resolvedTarget =
    campaign.ctaTarget === 'external' && safeExternal
      ? 'external'
      : campaign.ctaTarget === '#artigos-loja' ||
          campaign.ctaTarget === '#planos-aulas' ||
          campaign.ctaTarget === '#pacotes-mensalidade'
        ? campaign.ctaTarget
        : '#pacotes-mensalidade';

  return {
    id: `slide_campaign_${campaign.id}`,
    campaignId: campaign.id,
    mediaType: 'image',
    mediaLabel:
      safeDiscount > 0
        ? `Campanha Promocional · -${safeDiscount}%`
        : 'Campanha Especial · Ilu Academy',
    kicker: `Campanha & Promoção${safeDiscount > 0 ? ` · -${safeDiscount}%` : ''}${promoSuffix}${dateSuffix}`,
    headline:
      campaign.headline?.trim() ||
      (safeDiscount > 0
        ? `${campaign.name} — ${safeDiscount}% de Desconto.`
        : campaign.name),
    message:
      campaign.carouselMessage?.trim() ||
      campaign.scopeDescription ||
      'Campanha promocional oficial da Ilu Academy disponível por tempo limitado.',
    imageUrl: campaign.imageUrl?.trim() || fallbackImageUrl,
    primaryCtaLabel:
      campaign.ctaLabel?.trim() ||
      (safeDiscount > 0 ? `Aproveitar -${safeDiscount}%` : 'Ver Campanha'),
    primaryCtaTarget: resolvedTarget,
    externalUrl: resolvedTarget === 'external' ? safeExternal || undefined : undefined,
    colorTheme: campaign.colorTheme || 'terracota_vivo',
  };
}

export function mergeCampaignsIntoHeroSlides<T extends CampaignCarouselSlideShape>(
  baseSlides: T[],
  campaigns: PromotionCampaignOption[],
  fallbackImageUrl: string,
  referenceDate: Date = new Date()
): T[] {
  const publishedCampaignSlides = campaigns
    .filter(
      (c) =>
        c.id !== 'nenhuma' &&
        Boolean(c.publishToCarousel) &&
        evaluateCampaignScheduleStatus(c, referenceDate).isLiveNow
    )
    .map((c) => buildCarouselSlideFromCampaign(c, fallbackImageUrl) as T);

  const nonCampaignBaseSlides = baseSlides.filter((s) => !s.campaignId);
  return [...publishedCampaignSlides, ...nonCampaignBaseSlides];
}

// ============================================================================
// GESTÃO DE ALUNOS (BACKOFFICE): TURMAS, MODALIDADE, GRADUAÇÕES & FILTROS
// ============================================================================

export interface GraduationLevelDefinition {
  id: string;
  label: string;
  category: 'Capoeira' | 'Ballet & Contemporâneo' | 'Danças Urbanas & Ritmos' | 'Geral';
  orderIndex: number;
}

export const INITIAL_GRADUATION_LEVELS: GraduationLevelDefinition[] = [
  {
    id: 'grad_cap_crua',
    label: 'Corda Crua — Iniciante (Batizado)',
    category: 'Capoeira',
    orderIndex: 1,
  },
  {
    id: 'grad_cap_crua_amarela',
    label: 'Corda Crua e Amarela — Transformação',
    category: 'Capoeira',
    orderIndex: 2,
  },
  {
    id: 'grad_cap_amarela',
    label: 'Corda Amarela — Aluno',
    category: 'Capoeira',
    orderIndex: 3,
  },
  {
    id: 'grad_cap_verde_amarela',
    label: 'Corda Verde e Amarela — Aluno Graduado',
    category: 'Capoeira',
    orderIndex: 4,
  },
  {
    id: 'grad_cap_azul',
    label: 'Corda Azul — Graduado',
    category: 'Capoeira',
    orderIndex: 5,
  },
  {
    id: 'grad_cap_instrutor',
    label: 'Corda Verde, Amarela e Azul — Instrutor',
    category: 'Capoeira',
    orderIndex: 6,
  },
  {
    id: 'grad_ballet_ini',
    label: 'Nível I — Iniciação Clássica',
    category: 'Ballet & Contemporâneo',
    orderIndex: 7,
  },
  {
    id: 'grad_ballet_inter',
    label: 'Nível II — Intermédio Clássico',
    category: 'Ballet & Contemporâneo',
    orderIndex: 8,
  },
  {
    id: 'grad_ballet_avanc',
    label: 'Nível III — Avançado & Pontas',
    category: 'Ballet & Contemporâneo',
    orderIndex: 9,
  },
  {
    id: 'grad_urb_base',
    label: 'Nível Base — Ritmo & Coordenação',
    category: 'Danças Urbanas & Ritmos',
    orderIndex: 10,
  },
  {
    id: 'grad_urb_coreo',
    label: 'Coreografia Avançada — Performance',
    category: 'Danças Urbanas & Ritmos',
    orderIndex: 11,
  },
];

export interface StudentAcademicFilterShape {
  id: string;
  studentName?: string;
  studentCode?: string;
  turma?: string;
  modality: string;
  graduationCord: string;
}

export function resolveStudentTurmaLabel(student: {
  turma?: string;
  modality?: string;
  graduationCord?: string;
}): string {
  if (student.turma && student.turma.trim()) {
    return student.turma.trim();
  }
  const mod = student.modality || '';
  if (/turma\s*2/i.test(mod)) return 'Turma 2 (Qua/Sáb)';
  if (/turma\s*1/i.test(mod)) return 'Turma 1 (Seg/Qui)';
  if (/capoeira\s*juvenil/i.test(mod)) return 'Turma Juvenil (Ter/Sex)';
  if (/capoeira\s*kids/i.test(mod)) return 'Turma Kids (Ter/Sex)';
  if (/ballet\s*infantil/i.test(mod)) return 'Turma 1 (Seg/Qui)';
  if (/pacote\s*livre/i.test(mod)) return 'Turma Adulto (Ter/Sex + Roda Sáb)';
  return 'Turma 1 (Seg/Qui)';
}

export function filterStudentsForBackoffice<T extends StudentAcademicFilterShape>(
  students: T[],
  filters: {
    turmaFilter?: string;
    modalityFilter?: string;
    graduationFilter?: string;
    searchQuery?: string;
  }
): T[] {
  const turmaVal = (filters.turmaFilter || 'todas').trim();
  const modVal = (filters.modalityFilter || 'todas').trim();
  const gradVal = (filters.graduationFilter || 'todas').trim();
  const query = (filters.searchQuery || '').trim().toLowerCase();

  return students.filter((stu) => {
    const resolvedTurma = resolveStudentTurmaLabel(stu);
    if (turmaVal !== 'todas' && resolvedTurma !== turmaVal) {
      return false;
    }
    if (modVal !== 'todas' && stu.modality !== modVal) {
      return false;
    }
    if (gradVal !== 'todas' && stu.graduationCord !== gradVal) {
      return false;
    }
    if (query) {
      const hay = `${stu.studentName || ''} ${stu.studentCode || ''} ${resolvedTurma} ${stu.modality} ${stu.graduationCord}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function addGraduationLevel(
  levels: GraduationLevelDefinition[],
  params: {
    label: string;
    category: GraduationLevelDefinition['category'];
  }
): GraduationLevelDefinition[] {
  const cleanLabel = params.label.trim();
  if (!cleanLabel) return levels;
  if (levels.some((l) => l.label.toLowerCase() === cleanLabel.toLowerCase())) {
    return levels;
  }
  const nextOrder =
    levels.reduce((max, l) => Math.max(max, l.orderIndex), 0) + 1;
  const created: GraduationLevelDefinition = {
    id: `grad_${Date.now()}_${nextOrder}`,
    label: cleanLabel,
    category: params.category,
    orderIndex: nextOrder,
  };
  return [...levels, created];
}

export function removeGraduationLevel(
  levels: GraduationLevelDefinition[],
  levelId: string
): GraduationLevelDefinition[] {
  if (levels.length <= 1) return levels;
  return levels.filter((l) => l.id !== levelId);
}

export function updateStudentAcademicRecord<T extends StudentAcademicFilterShape>(
  students: T[],
  studentId: string,
  patch: Partial<Pick<T, 'turma' | 'modality' | 'graduationCord'>>
): T[] {
  return students.map((stu) => {
    if (stu.id !== studentId) return stu;
    return {
      ...stu,
      ...(patch.turma !== undefined ? { turma: patch.turma.trim() } : {}),
      ...(patch.modality !== undefined ? { modality: patch.modality.trim() } : {}),
      ...(patch.graduationCord !== undefined
        ? { graduationCord: patch.graduationCord.trim() }
        : {}),
    };
  });
}

export type CommunitySectionFilter =
  | 'todos'
  | 'professores_ilu'
  | 'professores_parceiros'
  | 'instituicoes_parceiras';

export type InstructorAffiliationType = 'professor_ilu' | 'professor_parceiro';

export interface PartnerInstitutionRecord {
  id: string;
  name: string;
  categoryLabel: string;
  disciplineFocus: string;
  location: string;
  description: string;
  collaborationScope: string;
  nonClientRelationBadge: string;
  featured?: boolean;
  sinceLabel?: string;
  logoOrImageUrl?: string;
}

export interface StudentTestimonialRecord {
  id: string;
  authorName: string;
  authorRoleLabel: string;
  modalityLabel: string;
  quote: string;
  rating: number;
  dateLabel: string;
  highlightBadge?: string;
  approved?: boolean;
  featuredOnHome?: boolean;
}

export function partitionInstructorsByAffiliation<
  T extends { affiliationType?: InstructorAffiliationType }
>(instructors: T[]): {
  residentIluInstructors: T[];
  partnerInstructors: T[];
} {
  const residentIluInstructors: T[] = [];
  const partnerInstructors: T[] = [];

  for (const inst of instructors) {
    if (inst.affiliationType === 'professor_parceiro') {
      partnerInstructors.push(inst);
    } else {
      residentIluInstructors.push(inst);
    }
  }

  return {
    residentIluInstructors,
    partnerInstructors,
  };
}

export function createStudentTestimonialRecord(params: {
  authorName: string;
  authorRoleLabel: string;
  modalityLabel: string;
  quote: string;
  rating?: number;
  highlightBadge?: string;
  approved?: boolean;
  featuredOnHome?: boolean;
}): { ok: boolean; error?: string; record?: StudentTestimonialRecord } {
  const cleanName = (params.authorName || '').trim();
  const cleanRole = (params.authorRoleLabel || '').trim() || 'Aluno(a) Ilu Academy';
  const cleanModality = (params.modalityLabel || '').trim() || 'Saúde & Bem-Estar';
  const cleanQuote = (params.quote || '').trim();

  if (cleanName.length < 2) {
    return {
      ok: false,
      error: 'Indique o nome do aluno ou encarregado de educação (mínimo 2 caracteres).',
    };
  }

  if (cleanQuote.length < 15) {
    return {
      ok: false,
      error: 'Escreva um breve testemunho com pelo menos 15 caracteres.',
    };
  }

  const safeRating = Math.max(1, Math.min(5, Math.round(params.rating ?? 5)));

  return {
    ok: true,
    record: {
      id: `test_${Date.now()}`,
      authorName: cleanName,
      authorRoleLabel: cleanRole,
      modalityLabel: cleanModality,
      quote: cleanQuote,
      rating: safeRating,
      dateLabel: 'Dez 2026',
      highlightBadge: params.highlightBadge?.trim() || 'Experiência Verificada',
      approved: params.approved ?? true,
      featuredOnHome: params.featuredOnHome ?? true,
    },
  };
}

export interface InstructorScheduleLinkage<
  TSchedule extends {
    id: string;
    serviceId?: string;
    title: string;
    instructor: string;
    dayOfWeek: string;
    timeRange: string;
    turmaLabel?: string;
    capacity: number;
    enrolledCount: number;
  }
> {
  instructorShortName: string;
  matchingClasses: TSchedule[];
  matchingPlans: ProductItem[];
  totalAvailableSpots: number;
  nextSessionSummary: string;
}

export function resolveInstructorClassesAndPlans<
  TSchedule extends {
    id: string;
    serviceId?: string;
    title: string;
    instructor: string;
    dayOfWeek: string;
    timeRange: string;
    turmaLabel?: string;
    capacity: number;
    enrolledCount: number;
  }
>(
  instructor: {
    name: string;
    specialty?: string;
    affiliationType?: InstructorAffiliationType;
    originInstitution?: string;
  },
  schedule: TSchedule[],
  catalog: ProductItem[]
): InstructorScheduleLinkage<TSchedule> {
  // Extract core name before parentheses (e.g., "Mestre Kalunga (António Mateus)" -> "Mestre Kalunga")
  const instructorShortName = (instructor.name.split('(')[0] || instructor.name).trim();
  const normalizedShort = instructorShortName.toLowerCase();

  // Tokenize significant words (>= 4 chars) to match schedule.instructor
  const significantTokens = normalizedShort
    .split(/\s+/)
    .map((w) => w.replace(/[^a-záàâãéêíóôõúç]/gi, ''))
    .filter(
      (w) =>
        w.length >= 4 &&
        !['prof', 'profa', 'mestre', 'contramestre'].includes(w)
    );

  let matchingClasses = schedule.filter((item) => {
    const schedInst = (item.instructor || '').toLowerCase();
    if (schedInst.includes(normalizedShort)) return true;
    return significantTokens.some((tok) => schedInst.includes(tok));
  });

  // For partner instructors (visiting masters/choreographers), link them to relevant collaborative classes (e.g. Roda de Sábado / Capoeira / Contemporâneo / Percussão)
  if (matchingClasses.length === 0 && instructor.affiliationType === 'professor_parceiro') {
    const specText = `${instructor.name} ${instructor.specialty || ''} ${instructor.originInstitution || ''}`.toLowerCase();
    if (specText.includes('capoeira') || specText.includes('arraia') || specText.includes('roda')) {
      matchingClasses = schedule.filter((item) =>
        /capoeira|roda/i.test(`${item.title} ${item.turmaLabel || ''}`)
      ).slice(0, 3);
    } else if (specText.includes('contempor') || specText.includes('danca') || specText.includes('dança')) {
      matchingClasses = schedule.filter((item) =>
        /contempor/i.test(item.title)
      ).slice(0, 2);
    } else if (specText.includes('berimbau') || specText.includes('percuss') || specText.includes('ritmo')) {
      matchingClasses = schedule.filter((item) =>
        /capoeira/i.test(item.title)
      ).slice(0, 2);
    }
  }

  const serviceIdSet = new Set(
    matchingClasses.map((c) => c.serviceId).filter(Boolean) as string[]
  );
  const matchingPlans = catalog.filter(
    (p) => p.category === 'mensalidades' && serviceIdSet.has(p.id)
  );

  const totalAvailableSpots = matchingClasses.reduce(
    (sum, c) => sum + Math.max(0, c.capacity - c.enrolledCount),
    0
  );

  const firstClass = matchingClasses[0];
  const nextSessionSummary = firstClass
    ? instructor.affiliationType === 'professor_parceiro'
      ? `Próximo Intercâmbio / Roda: ${firstClass.dayOfWeek} (${firstClass.timeRange})`
      : `Próxima Aula: ${firstClass.dayOfWeek} (${firstClass.timeRange}) · ${firstClass.title}`
    : 'Agenda Sazonal de Oficinas & Eventos Ilu';

  return {
    instructorShortName,
    matchingClasses,
    matchingPlans,
    totalAvailableSpots,
    nextSessionSummary,
  };
}

export function getHomeFeaturedTestimonials(
  testimonials: StudentTestimonialRecord[],
  maxCount = 3
): StudentTestimonialRecord[] {
  const approvedList = testimonials.filter((t) => t.approved !== false);
  const featured = approvedList.filter((t) => t.featuredOnHome !== false);
  const source = featured.length > 0 ? featured : approvedList;
  return source.slice(0, Math.max(1, maxCount));
}

export function createPartnerInstitutionRecord(params: {
  name: string;
  categoryLabel: string;
  disciplineFocus: string;
  location: string;
  description: string;
  collaborationScope: string;
  featured?: boolean;
  sinceLabel?: string;
  logoOrImageUrl?: string;
}): { ok: boolean; error?: string; record?: PartnerInstitutionRecord } {
  const cleanName = (params.name || '').trim();
  const cleanDesc = (params.description || '').trim();
  const cleanScope = (params.collaborationScope || '').trim();

  if (cleanName.length < 3) {
    return {
      ok: false,
      error: 'Indique o nome da instituição parceira (mínimo 3 caracteres).',
    };
  }
  if (cleanDesc.length < 10) {
    return {
      ok: false,
      error: 'Indique uma breve descrição institucional (mínimo 10 caracteres).',
    };
  }

  return {
    ok: true,
    record: {
      id: `inst_parc_${Date.now()}`,
      name: cleanName,
      categoryLabel:
        (params.categoryLabel || '').trim() ||
        'Escola / Instituição Parceira Cultural',
      disciplineFocus:
        (params.disciplineFocus || '').trim() ||
        'Intercâmbio Pedagógico & Cultural',
      location: (params.location || '').trim() || 'Luanda, Angola',
      description: cleanDesc,
      collaborationScope:
        cleanScope ||
        'Cooperação em rodas, oficinas técnicas, mostras e eventos culturais conjuntos.',
      nonClientRelationBadge:
        'Instituição Parceira Cultural & Pedagógica (Não-Cliente)',
      featured: Boolean(params.featured),
      sinceLabel: (params.sinceLabel || '').trim() || 'Parceria Cultural Ativa',
      logoOrImageUrl: params.logoOrImageUrl?.trim() || undefined,
    },
  };
}

export function toggleTestimonialApproval(
  testimonials: StudentTestimonialRecord[],
  testimonialId: string
): StudentTestimonialRecord[] {
  return testimonials.map((t) =>
    t.id === testimonialId
      ? { ...t, approved: t.approved === false ? true : false }
      : t
  );
}

export function toggleTestimonialHomeFeature(
  testimonials: StudentTestimonialRecord[],
  testimonialId: string
): StudentTestimonialRecord[] {
  return testimonials.map((t) =>
    t.id === testimonialId
      ? { ...t, featuredOnHome: t.featuredOnHome === false ? true : false }
      : t
  );
}

// ============================================================================
// FAQ (PERGUNTAS FREQUENTES) — CATEGORIAS, SEED DATA & FILTRAGEM
// ============================================================================

export type FaqCategoryId =
  | 'todas'
  | 'matriculas_pagamentos'
  | 'aulas_modalidades'
  | 'uniformes_graduacao'
  | 'servicos_parcerias';

export interface FaqCategoryMeta {
  id: FaqCategoryId;
  label: string;
  shortLabel: string;
}

export const FAQ_CATEGORIES: FaqCategoryMeta[] = [
  {
    id: 'todas',
    label: 'Todas as Perguntas',
    shortLabel: 'Todas',
  },
  {
    id: 'matriculas_pagamentos',
    label: 'Matrículas, Seguro & Pagamentos',
    shortLabel: 'Matrículas & Pagamentos',
  },
  {
    id: 'aulas_modalidades',
    label: 'Aulas, Horários & Modalidades',
    shortLabel: 'Aulas & Modalidades',
  },
  {
    id: 'uniformes_graduacao',
    label: 'Uniformes, Loja & Graduação',
    shortLabel: 'Uniformes & Graduação',
  },
  {
    id: 'servicos_parcerias',
    label: 'Arrendamento & Parcerias',
    shortLabel: 'Arrendamento & Parcerias',
  },
];

export interface FaqItemRecord {
  id: string;
  category: Exclude<FaqCategoryId, 'todas'>;
  question: string;
  answer: string;
  highlightBadge?: string;
  actionTargetSection?:
    | 'planos'
    | 'arrendamento'
    | 'uniformes'
    | 'comunidade'
    | 'testemunhos';
  actionLabel?: string;
  published: boolean;
}

export const INITIAL_FAQ_ITEMS: FaqItemRecord[] = [
  {
    id: 'faq_01',
    category: 'matriculas_pagamentos',
    question:
      'Como funcionam a 1.ª Matrícula (15.000 AKZ) e o Seguro Desportivo Anual (18.000 AKZ)?',
    answer:
      'No momento da 1.ª matrícula num plano regular de aulas, são aplicados automaticamente a Taxa de Inscrição única (15.000 AKZ) e o Seguro Desportivo Anual obrigatório (18.000 AKZ por aluno). O seguro é válido por 12 meses e renova-se anualmente para garantir cobertura em todas as aulas, treinos e eventos oficiais da Ilu Academy.',
    highlightBadge: '1.ª Matrícula & Seguro',
    actionTargetSection: 'planos',
    actionLabel: 'Ver Planos de Aulas',
    published: true,
  },
  {
    id: 'faq_02',
    category: 'matriculas_pagamentos',
    question:
      'Posso realizar uma aula avulsa ou experimental sem pagar taxa de matrícula?',
    answer:
      'Sim. As aulas avulsas (diárias) estão isentas da taxa de 1.ª matrícula e do seguro anual, permitindo experimentar uma modalidade antes de formalizar a inscrição regular.',
    highlightBadge: 'Isento de Matrícula',
    actionTargetSection: 'planos',
    actionLabel: 'Explorar Modalidades',
    published: true,
  },
  {
    id: 'faq_03',
    category: 'matriculas_pagamentos',
    question:
      'Quais são os descontos para planos trimestrais, semestrais, anuais e inscrições familiares?',
    answer:
      'A Ilu Academy atribui descontos progressivos por periodicidade: Trimestral (-10%, com direito a 15 dias de suspensão), Semestral (-15%, com 30 dias de suspensão) e Anual (-20%, com 45 dias de suspensão). Adicionalmente, inscrições em conjunto acumulam desconto de grupo: Par (2 alunos: -5%), Família (3 a 4 alunos: -10%) e Grupo (5+ alunos: -15%).',
    highlightBadge: 'Até -20% + Desconto Grupo',
    actionTargetSection: 'planos',
    actionLabel: 'Simular Mensalidade',
    published: true,
  },
  {
    id: 'faq_04',
    category: 'matriculas_pagamentos',
    question:
      'Como é feito o pagamento das mensalidades e qual o prazo antes de multa?',
    answer:
      'Os pagamentos são processados por Referência Multicaixa (Entidade 00842) gerada automaticamente no checkout ou na Área do Aluno. Existe uma tolerância de 5 dias após o vencimento; ultrapassado esse período, aplica-se a taxa regulamentar de atraso de 5.000 AKZ.',
    highlightBadge: 'Multicaixa · 5 dias tolerância',
    published: true,
  },
  {
    id: 'faq_05',
    category: 'aulas_modalidades',
    question:
      'Quais são as faixas etárias das turmas e qual o limite de alunos por sala?',
    answer:
      'Os programas organizam-se em três categorias: Infantis (3 aos 10 anos), Juvenis (9 aos 15 anos) e Adultos (+16 anos). Para assegurar acompanhamento pedagógico rigoroso e segurança, cada turma regular tem lotação máxima de 10 alunos. Quando a Turma 1 atinge 10/10 vagas, o sistema encaminha automaticamente novas inscrições para a Turma 2.',
    highlightBadge: 'Máx. 10 alunos/turma',
    actionTargetSection: 'planos',
    actionLabel: 'Consultar Turmas e Vagas',
    published: true,
  },
  {
    id: 'faq_06',
    category: 'aulas_modalidades',
    question:
      'Qual a diferença entre os pacotes Simples, Duplo e Livre?',
    answer:
      'O Pacote Simples (25.000 AKZ/mês) contempla 1 modalidade à escolha; o Pacote Duplo (40.000 AKZ/mês) permite combinar 2 modalidades; e o Passe Livre Ilu (50.000 AKZ/mês) garante acesso transversal às modalidades compatíveis com a faixa etária do aluno.',
    highlightBadge: 'Simples · Duplo · Livre',
    actionTargetSection: 'planos',
    actionLabel: 'Comparar Pacotes',
    published: true,
  },
  {
    id: 'faq_07',
    category: 'aulas_modalidades',
    question:
      'Como funcionam os Planos Personalizados (1-on-1)?',
    answer:
      'Nos Planos Personalizados (disponíveis no menu Planos de Aulas), o aluno escolhe o acompanhamento individual (1-on-1) ou em pequeno grupo privado e reserva os seus blocos horários diretamente no Gestor de Sala Unificado, que valida em tempo real a disponibilidade do estúdio.',
    highlightBadge: 'Aulas 1-on-1',
    actionTargetSection: 'planos',
    actionLabel: 'Configurar Plano Personalizado',
    published: true,
  },
  {
    id: 'faq_08',
    category: 'uniformes_graduacao',
    question:
      'O uniforme oficial é obrigatório nas aulas e nos exames de graduação?',
    answer:
      'Sim. O uso do fardamento correspondente à modalidade (ex: abadá e t-shirt oficial na Capoeira, collant/malha no Ballet e Dança, ou vestuário técnico no Yoga/Fitness) é indispensável para a prática diária e obrigatório nos Exames Sazonais de Graduação, Batizados e Troca de Cordas. Todos os artigos podem ser adquiridos na Loja com opção de bordado personalizado do apelido.',
    highlightBadge: 'Fardamento & Bordado',
    actionTargetSection: 'uniformes',
    actionLabel: 'Visitar Loja Oficial',
    published: true,
  },
  {
    id: 'faq_09',
    category: 'servicos_parcerias',
    question:
      'Como funciona o Arrendamento do Estúdio à hora e os protocolos de Parceria Institucional?',
    answer:
      'Na secção Serviços, instrutores independentes, companhias artísticas e produtores podem reservar o estúdio da Ilu Academy à hora através do calendário sincronizado com o Gestor de Sala. Já escolas, colégios, embaixadas e empresas podem submeter propostas de Parceria Institucional (regular ou pontual, dentro ou fora de Luanda) com cálculo automático de logística.',
    highlightBadge: 'Estúdio & Protocolos',
    actionTargetSection: 'arrendamento',
    actionLabel: 'Ver Serviços e Arrendamento',
    published: true,
  },
];

export function filterFaqItems(
  items: FaqItemRecord[],
  category: FaqCategoryId = 'todas',
  searchQuery = '',
  includeUnpublished = false
): FaqItemRecord[] {
  const normalizedQuery = (searchQuery || '').trim().toLowerCase();

  return items.filter((item) => {
    if (!includeUnpublished && !item.published) {
      return false;
    }
    if (category !== 'todas' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = `${item.question} ${item.answer} ${item.highlightBadge || ''}`.toLowerCase();
    return searchable.includes(normalizedQuery);
  });
}

export function createFaqItemRecord(params: {
  category: Exclude<FaqCategoryId, 'todas'>;
  question: string;
  answer: string;
  highlightBadge?: string;
  published?: boolean;
}): { ok: boolean; error?: string; record?: FaqItemRecord } {
  const cleanQuestion = (params.question || '').trim();
  const cleanAnswer = (params.answer || '').trim();

  if (cleanQuestion.length < 8) {
    return {
      ok: false,
      error: 'A pergunta do FAQ deve ter pelo menos 8 caracteres.',
    };
  }
  if (cleanAnswer.length < 15) {
    return {
      ok: false,
      error: 'A resposta do FAQ deve ser clara e ter pelo menos 15 caracteres.',
    };
  }

  return {
    ok: true,
    record: {
      id: `faq_${Date.now()}`,
      category: params.category || 'matriculas_pagamentos',
      question: cleanQuestion,
      answer: cleanAnswer,
      highlightBadge: params.highlightBadge?.trim() || undefined,
      published: params.published ?? true,
    },
  };
}

export function toggleFaqItemPublished(
  items: FaqItemRecord[],
  faqId: string
): FaqItemRecord[] {
  return items.map((item) =>
    item.id === faqId ? { ...item, published: !item.published } : item
  );
}

export function validateLegalConsents(params: {
  acceptedDataProtectionPolicy: boolean;
  authorizedImageUsage: boolean;
  acceptedAtIso?: string;
}): { valid: boolean; error?: string; record?: LegalConsentRecord } {
  if (!params.acceptedDataProtectionPolicy) {
    return {
      valid: false,
      error:
        'Para prosseguir, é obrigatório aceitar as Políticas de Privacidade e Utilização de Dados Pessoais nos termos da legislação angolana (Lei n.º 22/11, de 17 de Junho).',
    };
  }

  return {
    valid: true,
    record: {
      acceptedDataProtectionPolicy: true,
      authorizedImageUsage: Boolean(params.authorizedImageUsage),
      acceptedAtIso: params.acceptedAtIso || new Date().toISOString(),
      legalFrameworkRef: ANGOLA_DATA_PROTECTION_LAW_REF,
    },
  };
}

// ============================================================================
// KIT DE PARTILHA RÁPIDA PARA REDES SOCIAIS (CAMPANHAS & PROMOÇÕES)
// ============================================================================

export type SocialSharePlatform = 'instagram' | 'facebook' | 'whatsapp' | 'tiktok';

export interface CampaignSocialShareKit {
  campaignId: string;
  campaignUrl: string;
  imageUrl: string;
  periodLabel: string;
  hashtags: string[];
  captions: Record<SocialSharePlatform, string>;
  shareIntents: {
    whatsappUrl: string;
    facebookShareUrl: string;
    instagramProfileUrl: string;
    tiktokProfileUrl: string;
  };
}

function buildCampaignHashtags(campaign: PromotionCampaignOption): string[] {
  const tags: string[] = [
    '#IluAcademy',
    '#Kilamba',
    '#Luanda',
    '#Angola',
    '#DancaAngola',
    '#CapoeiraAngola',
    '#BemEstar',
  ];

  const cleanNameSlug = (campaign.name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .trim();

  if (cleanNameSlug.length >= 3 && cleanNameSlug.length <= 28) {
    tags.unshift(`#${cleanNameSlug}`);
  }

  if ((campaign.discountPercent || 0) > 0) {
    tags.push('#PromocaoLuanda');
  }

  return Array.from(new Set(tags));
}

export function buildCampaignShareUrl(
  campaign: PromotionCampaignOption,
  baseSiteUrl = 'https://iluacademy.ao'
): string {
  if (campaign.ctaTarget === 'external' && campaign.externalUrl) {
    const safeExternal = normalizeSafeExternalUrl(campaign.externalUrl);
    if (safeExternal) {
      return safeExternal;
    }
  }

  const normalizedBase =
    normalizeSafeExternalUrl(baseSiteUrl) || 'https://iluacademy.ao';
  const baseWithoutHash = normalizedBase
    .split('#')[0]
    .split('?')[0]
    .replace(/\/+$/, '');
  const anchor =
    campaign.ctaTarget && campaign.ctaTarget.startsWith('#')
      ? campaign.ctaTarget
      : '#pacotes-mensalidade';

  const queryParams = new URLSearchParams();
  if (campaign.id && campaign.id !== 'nenhuma') {
    queryParams.set('campanha', campaign.id);
  }
  const cleanPromo = (campaign.promoCode || '').trim().toUpperCase();
  if (cleanPromo) {
    queryParams.set('promo', cleanPromo);
  }

  const queryString = queryParams.toString();
  return `${baseWithoutHash}/${queryString ? `?${queryString}` : ''}${anchor}`;
}

export function buildCampaignSocialShareKit(
  campaign: PromotionCampaignOption,
  siteContent: Pick<
    SiteInstitutionalContent,
    | 'brandName'
    | 'locationAddress'
    | 'whatsappContact'
    | 'instagramUrl'
    | 'facebookUrl'
    | 'tiktokUrl'
  >,
  baseSiteUrl = 'https://iluacademy.ao',
  referenceDate: Date = new Date()
): CampaignSocialShareKit {
  const academyName = (siteContent.brandName || 'Ilu Academy').trim();
  const location = (
    siteContent.locationAddress || 'Centralidade do Kilamba, Luanda'
  ).trim();
  const whatsappDisplay = (siteContent.whatsappContact || '').trim();
  const safeDiscount = Math.max(
    0,
    Math.min(100, Number(campaign.discountPercent) || 0)
  );
  const cleanPromo = (campaign.promoCode || '').trim().toUpperCase();
  const headline =
    (campaign.headline || '').trim() ||
    (safeDiscount > 0
      ? `${campaign.name} — ${safeDiscount}% de Desconto`
      : campaign.name || 'Campanha Ilu Academy');
  const message =
    (campaign.carouselMessage || '').trim() ||
    `Aproveite a campanha ${campaign.name} na ${academyName}.`;
  const ctaLabel = (campaign.ctaLabel || '').trim() || 'Garantir a minha vaga';

  const scheduleEval = evaluateCampaignScheduleStatus(campaign, referenceDate);
  const hasExplicitDates = Boolean(campaign.startsAt || campaign.endsAt);
  const periodLine = hasExplicitDates
    ? `Validade: ${scheduleEval.periodLabel}`
    : '';
  const discountLine =
    safeDiscount > 0 ? `Desconto especial: ${safeDiscount}% OFF` : '';
  const promoLine = cleanPromo ? `Código promocional: ${cleanPromo}` : '';
  const whatsappContactLine = whatsappDisplay
    ? `WhatsApp: ${whatsappDisplay}`
    : '';

  const campaignUrl = buildCampaignShareUrl(campaign, baseSiteUrl);
  const hashtags = buildCampaignHashtags(campaign);
  const hashtagLine = hashtags.join(' ');
  const shortHashtags = hashtags.slice(0, 5).join(' ');

  const compactLines = (lines: string[]) =>
    lines
      .filter((line, idx, arr) => {
        if (line !== '') return true;
        return idx > 0 && arr[idx - 1] !== '';
      })
      .join('\n')
      .trim();

  const instagramCaption = compactLines([
    headline,
    '',
    message,
    '',
    discountLine ? `✨ ${discountLine}` : '',
    promoLine ? `🏷️ ${promoLine}` : '',
    periodLine ? `📅 ${periodLine}` : '',
    `📍 ${location}`,
    whatsappContactLine ? `📲 ${whatsappContactLine}` : '',
    `👉 ${ctaLabel}: ${campaignUrl}`,
    '',
    hashtagLine,
  ]);

  const facebookCaption = compactLines([
    headline,
    '',
    message,
    '',
    [discountLine, promoLine, periodLine].filter(Boolean).join(' · '),
    `Localização: ${location}`,
    whatsappContactLine,
    `${ctaLabel}: ${campaignUrl}`,
    '',
    hashtagLine,
  ]);

  const whatsappCaption = compactLines([
    `*${headline}* — ${academyName}`,
    '',
    message,
    '',
    discountLine ? `• *${discountLine}*` : '',
    promoLine ? `• Código: *${cleanPromo}*` : '',
    periodLine ? `• ${periodLine}` : '',
    `• Local: ${location}`,
    '',
    `👉 ${ctaLabel}: ${campaignUrl}`,
  ]);

  const tiktokHook =
    safeDiscount > 0
      ? `${headline} (-${safeDiscount}%) na ${academyName}!`
      : `${headline} na ${academyName}!`;
  const tiktokCaption = compactLines([
    tiktokHook,
    message,
    [promoLine, periodLine].filter(Boolean).join(' · '),
    `Link na bio: ${campaignUrl}`,
    shortHashtags,
  ]);

  const captions: Record<SocialSharePlatform, string> = {
    instagram: instagramCaption,
    facebook: facebookCaption,
    whatsapp: whatsappCaption,
    tiktok: tiktokCaption,
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    captions.whatsapp
  )}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    campaignUrl
  )}&quote=${encodeURIComponent(captions.facebook)}`;
  const instagramProfileUrl =
    buildSocialProfileExternalUrl('instagram', siteContent.instagramUrl) ||
    'https://www.instagram.com/';
  const tiktokProfileUrl =
    buildSocialProfileExternalUrl('tiktok', siteContent.tiktokUrl) ||
    'https://www.tiktok.com/';

  return {
    campaignId: campaign.id,
    campaignUrl,
    imageUrl: (campaign.imageUrl || '').trim(),
    periodLabel: scheduleEval.periodLabel,
    hashtags,
    captions,
    shareIntents: {
      whatsappUrl,
      facebookShareUrl,
      instagramProfileUrl,
      tiktokProfileUrl,
    },
  };
}

// ============================================================================
// SEO DINÂMICO, CANONICAL URL & DADOS ESTRUTURADOS SCHEMA.ORG (JSON-LD)
// ============================================================================

export type SeoActiveViewSection =
  | 'ilu'
  | 'planos'
  | 'arrendamento'
  | 'uniformes'
  | 'comunidade'
  | 'testemunhos'
  | 'faq'
  | 'agendamento'
  | 'aluno'
  | 'admin';

export interface SeoViewMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImageUrl: string;
  robots: 'index, follow' | 'noindex, nofollow';
  structuredData: Record<string, unknown>;
}

export function buildSeoMetadataForView(params: {
  section: SeoActiveViewSection;
  siteContent: Pick<
    SiteInstitutionalContent,
    | 'brandName'
    | 'locationAddress'
    | 'whatsappContact'
    | 'instagramUrl'
    | 'facebookUrl'
    | 'tiktokUrl'
    | 'youtubeUrl'
    | 'linkedinUrl'
  >;
  faqItems?: FaqItemRecord[];
  pageOrigin?: string;
  pagePathname?: string;
}): SeoViewMetadata {
  const brand = (params.siteContent.brandName || 'Ilu Academy').trim();
  const safeOrigin =
    normalizeSafeExternalUrl(params.pageOrigin || 'https://iluacademy.ao')?.replace(
      /\/+$/,
      ''
    ) || 'https://iluacademy.ao';
  const cleanPath = (params.pagePathname || '/').startsWith('/')
    ? params.pagePathname || '/'
    : `/${params.pagePathname}`;
  const canonicalUrl = `${safeOrigin}${cleanPath}`;
  const ogImageUrl = `${safeOrigin}/og-cover.jpg`;
  const logoUrl = `${safeOrigin}/ilu-logo-search.png`;

  const sectionCopy: Record<
    SeoActiveViewSection,
    { title: string; description: string; robots: 'index, follow' | 'noindex, nofollow' }
  > = {
    ilu: {
      title: `${brand} — Dança, Capoeira & Bem-Estar no Kilamba, Luanda`,
      description:
        'Aulas de Ballet, Capoeira, Kizomba, Danças Urbanas e Flexibilidade na Centralidade do Kilamba, Luanda. Turmas de 10 alunos, loja oficial e matrícula online.',
      robots: 'index, follow',
    },
    planos: {
      title: `Planos de Aulas & Mensalidades — ${brand} (Kilamba)`,
      description:
        'Consulte os planos Infantis, Juvenis e Adultos de Ballet, Capoeira, Kizomba, Hip-Hop e Flexibilidade na Ilu Academy em Luanda com descontos familiares.',
      robots: 'index, follow',
    },
    arrendamento: {
      title: `Serviços, Arrendamento de Estúdio & Parcerias — ${brand}`,
      description:
        'Reserve o estúdio da Ilu Academy à hora na Centralidade do Kilamba ou solicite protocolos de parceria institucional para escolas, empresas e eventos.',
      robots: 'index, follow',
    },
    uniformes: {
      title: `Loja Oficial de Uniformes, Calçado & Instrumentos — ${brand}`,
      description:
        'Compre uniformes oficiais de Capoeira, Ballet e Dança, sapatilhas e instrumentos artesanais na Loja da Ilu Academy em Luanda com opção de bordado.',
      robots: 'index, follow',
    },
    comunidade: {
      title: `Professores, Mestres & Instituições Parceiras — ${brand}`,
      description:
        'Conheça o corpo docente residente da Ilu Academy, professores convidados e instituições culturais parceiras em Luanda, Angola.',
      robots: 'index, follow',
    },
    testemunhos: {
      title: `Testemunhos de Alunos & Famílias — ${brand} Luanda`,
      description:
        'Leia experiências reais de alunos e encarregados de educação sobre aulas de Dança, Capoeira e Saúde & Bem-Estar na Ilu Academy no Kilamba.',
      robots: 'index, follow',
    },
    faq: {
      title: `Perguntas Frequentes (FAQ) — ${brand} Kilamba, Luanda`,
      description:
        'Esclareça dúvidas sobre 1.ª matrícula, seguro desportivo, mensalidades Multicaixa, limite de 10 alunos por turma, uniformes e arrendamento de estúdio.',
      robots: 'index, follow',
    },
    agendamento: {
      title: `Agenda de Aulas & Reservas — ${brand}`,
      description:
        'Consulte os horários semanais das turmas de Dança, Capoeira e Mobilidade na Ilu Academy na Centralidade do Kilamba e reserve a sua vaga online.',
      robots: 'index, follow',
    },
    aluno: {
      title: `Área do Aluno — ${brand}`,
      description:
        'Aceda ao seu cartão digital QR Code, assiduidade, graduações e pagamentos de mensalidades na Ilu Academy.',
      robots: 'noindex, nofollow',
    },
    admin: {
      title: `Backoffice de Gestão — ${brand}`,
      description: 'Painel administrativo reservado à equipa da Ilu Academy.',
      robots: 'noindex, nofollow',
    },
  };

  const chosen = sectionCopy[params.section] || sectionCopy.ilu;

  const sameAs = [
    buildSocialProfileExternalUrl('instagram', params.siteContent.instagramUrl),
    buildSocialProfileExternalUrl('facebook', params.siteContent.facebookUrl),
    buildSocialProfileExternalUrl('tiktok', params.siteContent.tiktokUrl),
    buildSocialProfileExternalUrl('youtube', params.siteContent.youtubeUrl),
    buildSocialProfileExternalUrl('linkedin', params.siteContent.linkedinUrl),
  ].filter(Boolean) as string[];

  const publishedFaqs = (params.faqItems || INITIAL_FAQ_ITEMS)
    .filter((f) => f.published !== false)
    .slice(0, 10);

  const structuredData: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${safeOrigin}/#website`,
        url: `${safeOrigin}/`,
        name: brand,
        alternateName: ['Iluacademy', 'ILU Academy'],
        inLanguage: 'pt-AO',
        publisher: {
          '@id': `${safeOrigin}/#organization`,
        },
      },
      {
        '@type': ['Organization', 'SportsActivityLocation'],
        '@id': `${safeOrigin}/#organization`,
        name: brand,
        alternateName: 'Iluacademy',
        url: canonicalUrl,
        description: chosen.description,
        logo: {
          '@type': 'ImageObject',
          '@id': `${safeOrigin}/#logo`,
          url: logoUrl,
          contentUrl: logoUrl,
          width: 512,
          height: 512,
          caption: `Logótipo oficial da ${brand}`,
        },
        image: [logoUrl, ogImageUrl],
        telephone: (params.siteContent.whatsappContact || '+244 923 410 882').trim(),
        priceRange: '25.000 AKZ - 50.000 AKZ',
        address: {
          '@type': 'PostalAddress',
          streetAddress:
            (params.siteContent.locationAddress || '').trim() ||
            'Centralidade do Kilamba, Centro Comercial Hokavango, Bloco S, Loja 4',
          addressLocality: 'Luanda',
          addressCountry: 'AO',
        },
        areaServed: {
          '@type': 'City',
          name: 'Luanda',
        },
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      ...(publishedFaqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: publishedFaqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return {
    title: chosen.title,
    description: chosen.description,
    canonicalUrl,
    ogImageUrl,
    robots: chosen.robots,
    structuredData,
  };
}



