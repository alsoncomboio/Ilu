import {
  MAX_CLASS_CAPACITY,
  DEFAULT_ADMIN_GOOGLE_EMAIL,
  STUDIO_ROOM_NAME,
  type ProductItem,
  type TuitionPackageOption,
  type GroupDiscountTier,
  type PaymentPeriodOption,
  type PromotionCampaignOption,
  type TurmaCohortSlot,
  type SiteInstitutionalContent,
  type CollaboratorAccount,
  type RoomReservation,
  type CarouselColorThemeId,
  type InstructorAffiliationType,
  type PartnerInstitutionRecord,
  type StudentTestimonialRecord,
} from '../utils/academyLogic';

export const ILU_STUDIO_SPACE_IMAGE_URL =
  '/assets/aistudio/espaco_ilu_parede_central.jpg';
export const HERO_IMAGE_URL =
  '/src/assets/images/ilu_studio_capoeira_adulto_1797031170936.jpg';
export const RDA_CAPOEIRA_LOGO_URL =
  '/assets/aistudio/logo_rda_transparent.png';
export const LOJA_ABADA_RDA_IMAGE_URL =
  '/src/assets/images/loja_abada_rda_1797030799938.jpg';
export const LOJA_TSHIRT_RDA_IMAGE_URL =
  '/src/assets/images/loja_tshirt_rda_1797030799429.jpg';
export const LOJA_KIT_CAPOEIRA_RDA_IMAGE_URL =
  '/src/assets/images/loja_kit_capoeira_rda_1797030801369.jpg';
export const UNIFORM_IMAGE_URL = LOJA_KIT_CAPOEIRA_RDA_IMAGE_URL;
export const INSTRUMENTS_IMAGE_URL =
  '/src/assets/images/product_berimbau_pandeiro_1794918069096.jpg';
export const DANCE_GEAR_IMAGE_URL =
  '/src/assets/images/product_sapatilhas_treino_1794918069837.jpg';

// 14 Imagens Únicas Inseridas no Espaço Real da Ilu Academy por Categoria (Infantil, Juvenil, Adulto)
export const AULA_BABY_BALLET_IMAGE_URL =
  '/src/assets/images/ilu_studio_baby_ballet_1797031131433.jpg';
export const AULA_BALLET_INFANTIL_IMAGE_URL =
  '/src/assets/images/ilu_studio_ballet_infantil_1797031133516.jpg';
export const AULA_CAPOEIRA_KIDS_IMAGE_URL =
  '/src/assets/images/ilu_studio_capoeira_kids_1797031133666.jpg';
export const AULA_KPOP_TEENS_IMAGE_URL =
  '/src/assets/images/ilu_studio_kpop_teens_1797031137197.jpg';
export const AULA_HIPHOP_TEENS_IMAGE_URL =
  '/src/assets/images/ilu_studio_hiphop_teens_1797031137821.jpg';
export const AULA_CAPOEIRA_JUVENIL_IMAGE_URL =
  '/src/assets/images/ilu_studio_capoeira_juvenil_1797031138286.jpg';
export const AULA_FLEXIBILIDADE_IMAGE_URL =
  '/src/assets/images/ilu_studio_flexibilidade_1797031164070.jpg';
export const AULA_CONTEMPORANEA_IMAGE_URL =
  '/src/assets/images/ilu_studio_contemporanea_1797031166878.jpg';
export const AULA_HIGH_HEELS_IMAGE_URL =
  '/src/assets/images/ilu_studio_high_heels_1797031138430.jpg';
export const AULA_CONDICIONAMENTO_IMAGE_URL =
  '/src/assets/images/ilu_studio_condicionamento_1797031166875.jpg';
export const AULA_CAPOEIRA_MATINAL_IMAGE_URL =
  '/src/assets/images/ilu_studio_capoeira_matinal_1797031167461.jpg';
export const AULA_KUDURO_IMAGE_URL =
  '/src/assets/images/ilu_studio_kuduro_afrohouse_1797031169621.jpg';
export const AULA_CAPOEIRA_ADULTO_IMAGE_URL =
  '/src/assets/images/ilu_studio_capoeira_adulto_1797031170936.jpg';
export const AULA_KIZOMBA_IMAGE_URL =
  '/src/assets/images/ilu_studio_kizomba_1797031173180.jpg';

export const SITE_MEDIA_GALLERY_PRESETS: {
  id: string;
  label: string;
  imageUrl: string;
}[] = [
  {
    id: 'img_espaco_ilu_sala_oficial',
    label: 'Espaço Oficial: Sala Ilu Academy (Parede Central)',
    imageUrl: ILU_STUDIO_SPACE_IMAGE_URL,
  },
  {
    id: 'img_aula_baby_ballet',
    label: 'Infantil: Baby Ballet (3–5 anos)',
    imageUrl: AULA_BABY_BALLET_IMAGE_URL,
  },
  {
    id: 'img_aula_ballet_infantil',
    label: 'Infantil: Ballet Infantil (6–10 anos)',
    imageUrl: AULA_BALLET_INFANTIL_IMAGE_URL,
  },
  {
    id: 'img_aula_capoeira_kids',
    label: 'Infantil: Capoeira Kids (4–8 anos)',
    imageUrl: AULA_CAPOEIRA_KIDS_IMAGE_URL,
  },
  {
    id: 'img_aula_kpop_teens',
    label: 'Juvenil: K-Pop Teens (11–15 anos)',
    imageUrl: AULA_KPOP_TEENS_IMAGE_URL,
  },
  {
    id: 'img_aula_hiphop_teens',
    label: 'Juvenil: Hip-Hop Street (11–15 anos)',
    imageUrl: AULA_HIPHOP_TEENS_IMAGE_URL,
  },
  {
    id: 'img_aula_capoeira_juvenil',
    label: 'Juvenil: Capoeira Juvenil (9–15 anos)',
    imageUrl: AULA_CAPOEIRA_JUVENIL_IMAGE_URL,
  },
  {
    id: 'img_aula_flexibilidade',
    label: 'Adulto: Flexibilidade & Mobilidade',
    imageUrl: AULA_FLEXIBILIDADE_IMAGE_URL,
  },
  {
    id: 'img_aula_contemporanea',
    label: 'Adulto: Dança Contemporânea',
    imageUrl: AULA_CONTEMPORANEA_IMAGE_URL,
  },
  {
    id: 'img_aula_high_heels',
    label: 'Adulto: High Heels Dance',
    imageUrl: AULA_HIGH_HEELS_IMAGE_URL,
  },
  {
    id: 'img_aula_condicionamento',
    label: 'Adulto: Condicionamento Físico',
    imageUrl: AULA_CONDICIONAMENTO_IMAGE_URL,
  },
  {
    id: 'img_aula_capoeira_matinal',
    label: 'Adulto: Capoeira Treino Matinal',
    imageUrl: AULA_CAPOEIRA_MATINAL_IMAGE_URL,
  },
  {
    id: 'img_aula_kuduro',
    label: 'Adulto: Kuduro & Afrohouse',
    imageUrl: AULA_KUDURO_IMAGE_URL,
  },
  {
    id: 'img_aula_capoeira_adulto',
    label: 'Adulto: Roda & Capoeira Geral',
    imageUrl: AULA_CAPOEIRA_ADULTO_IMAGE_URL,
  },
  {
    id: 'img_aula_kizomba',
    label: 'Adulto: Kizomba a Par',
    imageUrl: AULA_KIZOMBA_IMAGE_URL,
  },
  {
    id: 'img_sapatilhas_treino',
    label: 'Boutique: Equipamento Ballet & Dança',
    imageUrl: DANCE_GEAR_IMAGE_URL,
  },
  {
    id: 'img_abada_uniforme',
    label: 'Boutique: Abadá Oficial Rabo de Arraia',
    imageUrl: LOJA_ABADA_RDA_IMAGE_URL,
  },
  {
    id: 'img_tshirt_capoeira_rda',
    label: 'Boutique: T-shirt Oficial Rabo de Arraia',
    imageUrl: LOJA_TSHIRT_RDA_IMAGE_URL,
  },
  {
    id: 'img_kit_capoeira_rda',
    label: 'Boutique: Kit Completo Capoeira Rabo de Arraia',
    imageUrl: LOJA_KIT_CAPOEIRA_RDA_IMAGE_URL,
  },
  {
    id: 'img_logo_rda_capoeira',
    label: 'Emblema Oficial: Rabo de Arraia Capoeira (Sem Fundo)',
    imageUrl: RDA_CAPOEIRA_LOGO_URL,
  },
  {
    id: 'img_berimbau_pandeiro',
    label: 'Boutique: Instrumentos & Roda',
    imageUrl: INSTRUMENTS_IMAGE_URL,
  },
];

// 14 Vídeos Únicos de Excertos de Aulas (sem repetição entre planos)
export const EXCERTO_VIDEO_BABY_BALLET_URL = '/assets/videos/excerto_baby_ballet.mp4';
export const EXCERTO_VIDEO_BALLET_INFANTIL_URL = '/assets/videos/excerto_ballet_infantil.mp4';
export const EXCERTO_VIDEO_CAPOEIRA_KIDS_URL = '/assets/videos/excerto_capoeira_kids.mp4';
export const EXCERTO_VIDEO_KPOP_TEENS_URL = '/assets/videos/excerto_kpop_teens.mp4';
export const EXCERTO_VIDEO_HIPHOP_TEENS_URL = '/assets/videos/excerto_hiphop_teens.mp4';
export const EXCERTO_VIDEO_CAPOEIRA_JUVENIL_URL = '/assets/videos/excerto_capoeira_juvenil.mp4';
export const EXCERTO_VIDEO_FLEXIBILIDADE_URL = '/assets/videos/excerto_flexibilidade.mp4';
export const EXCERTO_VIDEO_CONTEMPORANEA_URL = '/assets/videos/excerto_contemporanea.mp4';
export const EXCERTO_VIDEO_HIGH_HEELS_URL = '/assets/videos/excerto_high_heels.mp4';
export const EXCERTO_VIDEO_CONDICIONAMENTO_URL = '/assets/videos/excerto_condicionamento.mp4';
export const EXCERTO_VIDEO_CAPOEIRA_MATINAL_URL = '/assets/videos/excerto_capoeira_matinal.mp4';
export const EXCERTO_VIDEO_KUDURO_URL = '/assets/videos/excerto_kuduro_afrohouse.mp4';
export const EXCERTO_VIDEO_CAPOEIRA_ADULTO_URL = '/assets/videos/excerto_capoeira_adulto.mp4';
export const EXCERTO_VIDEO_KIZOMBA_URL = '/assets/videos/excerto_kizomba.mp4';

export const SITE_VIDEO_PRESETS: {
  id: string;
  label: string;
  durationLabel: string;
  excerptCaption: string;
  videoUrl: string;
  posterUrl: string;
}[] = [
  {
    id: 'vid_excerto_baby_ballet',
    label: 'Infantil · Baby Ballet (3–5a)',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: roda lúdica de mãos dadas, pontas de pés e musicalidade na primeira infância.',
    videoUrl: EXCERTO_VIDEO_BABY_BALLET_URL,
    posterUrl: AULA_BABY_BALLET_IMAGE_URL,
  },
  {
    id: 'vid_excerto_ballet_infantil',
    label: 'Infantil · Ballet (6–10a)',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: alinhamento postural, posições de braços e correção individual com a professora.',
    videoUrl: EXCERTO_VIDEO_BALLET_INFANTIL_URL,
    posterUrl: AULA_BALLET_INFANTIL_IMAGE_URL,
  },
  {
    id: 'vid_excerto_capoeira_kids',
    label: 'Infantil · Capoeira Kids (4–8a)',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: aú lúdico, ginga infantil e musicalidade ao som do berimbau.',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_KIDS_URL,
    posterUrl: AULA_CAPOEIRA_KIDS_IMAGE_URL,
  },
  {
    id: 'vid_excerto_kpop_teens',
    label: 'Juvenil · K-Pop Teens (11–15a)',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: coreografia K-Pop sincronizada em turma juvenil frente ao espelho.',
    videoUrl: EXCERTO_VIDEO_KPOP_TEENS_URL,
    posterUrl: AULA_KPOP_TEENS_IMAGE_URL,
  },
  {
    id: 'vid_excerto_hiphop_teens',
    label: 'Juvenil · Hip-Hop Street (11–15a)',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: groove urbano, footwork e sequência de street dance para adolescentes.',
    videoUrl: EXCERTO_VIDEO_HIPHOP_TEENS_URL,
    posterUrl: AULA_HIPHOP_TEENS_IMAGE_URL,
  },
  {
    id: 'vid_excerto_capoeira_juvenil',
    label: 'Juvenil · Capoeira (9–15a)',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: armada, esquiva baixa e jogo em dupla com disciplina juvenil.',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_JUVENIL_URL,
    posterUrl: AULA_CAPOEIRA_JUVENIL_IMAGE_URL,
  },
  {
    id: 'vid_excerto_flexibilidade',
    label: 'Adulto · Flexibilidade',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: abertura articular, alongamento guiado e respiração consciente.',
    videoUrl: EXCERTO_VIDEO_FLEXIBILIDADE_URL,
    posterUrl: AULA_FLEXIBILIDADE_IMAGE_URL,
  },
  {
    id: 'vid_excerto_contemporanea',
    label: 'Adulto · Contemporânea',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: movimento fluido, giros expressivos e consciência corporal ao ritmo de percussão.',
    videoUrl: EXCERTO_VIDEO_CONTEMPORANEA_URL,
    posterUrl: AULA_CONTEMPORANEA_IMAGE_URL,
  },
  {
    id: 'vid_excerto_high_heels',
    label: 'Adulto · High Heels Dance',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: caminhada em saltos, alinhamento corporal e coreografia sincronizada ao espelho.',
    videoUrl: EXCERTO_VIDEO_HIGH_HEELS_URL,
    posterUrl: AULA_HIGH_HEELS_IMAGE_URL,
  },
  {
    id: 'vid_excerto_condicionamento',
    label: 'Adulto · Condicionamento',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: circuito funcional de agachamentos, passadas e força de core com treinador.',
    videoUrl: EXCERTO_VIDEO_CONDICIONAMENTO_URL,
    posterUrl: AULA_CONDICIONAMENTO_IMAGE_URL,
  },
  {
    id: 'vid_excerto_capoeira_matinal',
    label: 'Adulto · Capoeira Matinal',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: treino técnico matinal com saltos, reflexos e sequência de golpes em estúdio.',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_MATINAL_URL,
    posterUrl: AULA_CAPOEIRA_MATINAL_IMAGE_URL,
  },
  {
    id: 'vid_excerto_kuduro',
    label: 'Adulto · Kuduro & Afrohouse',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: energia de estúdio, footwork rápido e coreografia coletiva angolana.',
    videoUrl: EXCERTO_VIDEO_KUDURO_URL,
    posterUrl: AULA_KUDURO_IMAGE_URL,
  },
  {
    id: 'vid_excerto_capoeira_adulto',
    label: 'Adulto · Capoeira Geral / Roda',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: roda tradicional com berimbau, pandeiro, atabaque e jogo fluido entre alunos.',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_ADULTO_URL,
    posterUrl: AULA_CAPOEIRA_ADULTO_IMAGE_URL,
  },
  {
    id: 'vid_excerto_kizomba',
    label: 'Adulto · Kizomba a Par',
    durationLabel: '0:08',
    excerptCaption: 'Excerto da aula: condução suave, musicalidade angolana e conexão a par em ambiente acolhedor.',
    videoUrl: EXCERTO_VIDEO_KIZOMBA_URL,
    posterUrl: AULA_KIZOMBA_IMAGE_URL,
  },
];

export const DEFAULT_ILU_LOGO_DATA_URL =
  '/assets/aistudio/ilu_logo_transparent.png';

export const INITIAL_SITE_CONTENT: SiteInstitutionalContent = {
  brandName: 'Ilu Academy',
  brandLogoUrl: DEFAULT_ILU_LOGO_DATA_URL,
  brandTagline: 'Ilu Academy — Lifestyle, Saúde & Bem-Estar (Corpo & Mente)',
  locationAddress:
    'Centralidade do Kilamba · Centro Comercial Hokavango (Bloco S, Loja 4) · Dança, Capoeira & Mobilidade Consciente',
  whatsappContact: '+244 923 410 882',
  pillarsHeading: 'Programa de Saúde & Bem-Estar',
  plansHeading: 'Planos de Saúde & Bem-Estar - Infantis, Juvenis e Adultos',
  plansSubheading: 'Adesão & Pacotes Regulares · Turmas de 10 Alunos',
  communityPresentationTitle: 'A Nossa Proposta para a Comunidade',
  communityPresentationText:
    'A Ilu Academy é uma comunidade que proporciona saúde e bem-estar ao corpo e à mente por via da dança, capoeira e condicionamento físico.',
  communityPresentationImageUrl: ILU_STUDIO_SPACE_IMAGE_URL,
  defaultHeroImageUrl: HERO_IMAGE_URL,
  instagramUrl: 'https://www.instagram.com/ilu.academy.ao',
  facebookUrl: 'https://www.facebook.com/iluacademy.ao',
  tiktokUrl: 'https://www.tiktok.com/@ilu.academy.ao',
  youtubeUrl: 'https://www.youtube.com/@iluacademy',
  linkedinUrl: '',
  whatsappUrl: 'https://wa.me/244923410882',
  googleMapsUrl: 'https://maps.google.com/?q=Centralidade+do+Kilamba+Luanda+Angola',
  erpProviderId: 'personalizado',
  erpProviderName: '',
  erpPortalUrl: '',
  paymentPortalUrl: '',
  customExternalLinks: [],
};

export const INITIAL_COLLABORATORS: CollaboratorAccount[] = [
  {
    id: 'collab_admin_01',
    name: 'Alson Comboio (Direção Geral)',
    email: DEFAULT_ADMIN_GOOGLE_EMAIL,
    roleTitle: 'Administrador Geral & Diretor Executivo',
    role: 'admin',
    status: 'ativo',
    permissions: {
      canManageSiteContent: true,
      canManageAttendanceAndClasses: true,
      canReconcileMulticaixaOrders: true,
      canViewStaffDirectory: true,
      canManageErpAndPayroll: true,
      canManageStaffAccess: true,
    },
    createdAtLabel: 'Conta Principal (Google)',
  },
  {
    id: 'collab_staff_02',
    name: 'Mestre Kalunga (António Mateus)',
    email: 'mestre.kalunga@ginga.ao',
    roleTitle: 'Coordenador Técnico & Pedagógico',
    role: 'colaborador',
    status: 'ativo',
    permissions: {
      canManageSiteContent: true,
      canManageAttendanceAndClasses: true,
      canReconcileMulticaixaOrders: true,
      canViewStaffDirectory: true,
      canManageErpAndPayroll: false,
      canManageStaffAccess: false,
    },
    createdAtLabel: '01 Nov 2026',
  },
  {
    id: 'collab_staff_03',
    name: 'Carla Mendes (Secretaria & Comunicação)',
    email: 'secretaria@ilu.ao',
    roleTitle: 'Atendimento, Tesouraria & Conteúdos do Site',
    role: 'colaborador',
    status: 'ativo',
    permissions: {
      canManageSiteContent: true,
      canManageAttendanceAndClasses: false,
      canReconcileMulticaixaOrders: true,
      canViewStaffDirectory: true,
      canManageErpAndPayroll: false,
      canManageStaffAccess: false,
    },
    createdAtLabel: '10 Nov 2026',
  },
];

export interface IluCarouselSlide {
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

export const ILU_HERO_CAROUSEL_SLIDES: IluCarouselSlide[] = [
  {
    id: 'slide_1_manifesto_kilamba',
    mediaType: 'video',
    mediaLabel: 'Vídeo Institucional · Ilu Academy Kilamba',
    videoDurationLabel: '01:45 · HD',
    kicker: 'Ilu Academy · Corpo & Mente',
    headline: 'Vitalidade, Equilíbrio e Bem-Estar para Corpo e Mente.',
    message:
      'A Ilu Academy é o seu destino de vitalidade, equilíbrio e bem-estar na Centralidade do Kilamba, no Centro Comercial Hokavango (Bloco S, Loja 4). Mais do que uma academia, somos uma comunidade dedicada a um estilo de vida activo e inspirador, onde a elegância da dança e a energia ancestral da capoeira se fundem para transformar o seu corpo e mente. Encontre a sua melhor versão por via de Baby Ballet, Ballet Infantil, Dança Contemporânea, High Heels Dance, Street Dance, K-Pop, treinos de flexibilidade e Capoeira.',
    imageUrl: ILU_STUDIO_SPACE_IMAGE_URL,
    primaryCtaLabel: 'Explorar Planos de Aulas',
    primaryCtaTarget: '#planos-aulas',
  },
  {
    id: 'slide_2_idades_turmas',
    mediaType: 'image',
    mediaLabel: 'Fotografia Estúdio · Formação por Faixa Etária',
    kicker: 'Crianças · Juvenis · Adultos · Máx. 10 Alunos/Turma',
    headline: 'Crescimento Saudável, Postura e Energia em Todas as Idades.',
    message:
      'Turmas exclusivas limitadas a 10 alunos para acompanhamento próximo de cada praticante. Do Baby Ballet (3 aos 5 anos), Ballet Infantil e Capoeira Kids às turmas Juvenis de K-Pop, Street Dance (Hip-Hop) e programas de longevidade para Adultos.',
    imageUrl: AULA_BABY_BALLET_IMAGE_URL,
    primaryCtaLabel: 'Ver Planos por Idade',
    primaryCtaTarget: '#planos-aulas',
  },
  {
    id: 'slide_3_video_pacotes',
    mediaType: 'video',
    mediaLabel: 'Vídeo Aula & Roda · Rotina Corpo e Mente',
    videoDurationLabel: '01:15 · HD',
    kicker: 'Pacotes Simples, Duplo & Livre Trânsito',
    headline: 'Combine Modalidades e Transforme a Sua Rotina Semanal.',
    message:
      'Personalize o seu plano mensal escolhendo 1 modalidade (Pacote Simples), 2 modalidades (Pacote Duplo) ou Livre Trânsito com indicação imediata de horário conforme a lotação das turmas e descontos para Pares (-5%) e Famílias/Tribo (-7,5%).',
    imageUrl: AULA_CONTEMPORANEA_IMAGE_URL,
    primaryCtaLabel: 'Selecionar Pacote Mensal',
    primaryCtaTarget: '#pacotes-mensalidade',
  },
  {
    id: 'slide_4_uniformes_boutique',
    mediaType: 'image',
    mediaLabel: 'Galeria Boutique · Uniformes & Equipamentos',
    kicker: 'Uniformes Personalizados & Instrumentos Oficiais',
    headline: 'Vista a Identidade da Comunidade Ilu Academy.',
    message:
      'Adquira online ou no Centro Comercial Hokavango (Bloco S, Loja 4) os uniformes oficiais de Capoeira com bordado personalizado, fatos e sapatilhas de Ballet, vestuário de treino e instrumentos tradicionais com pagamento por Referência Multicaixa.',
    imageUrl: UNIFORM_IMAGE_URL,
    primaryCtaLabel: 'Explorar Uniformes',
    primaryCtaTarget: '#artigos-loja',
  },
];

// TABELA OFICIAL DE PACOTES, DESCONTOS DE GRUPO, PAGAMENTO & PROMOÇÕES
export const TUITION_PACKAGES: TuitionPackageOption[] = [
  {
    id: 'simples',
    name: 'Simples',
    description: '1 modalidade 2x semana',
    basePriceKwanza: 25000,
    requiredModalitiesCount: 1,
  },
  {
    id: 'duplo',
    name: 'Duplo',
    description: '2 modalidades 4x semana',
    basePriceKwanza: 40000,
    requiredModalitiesCount: 2,
  },
  {
    id: 'livre',
    name: 'Livre',
    description: 'Livre trânsito',
    basePriceKwanza: 50000,
    requiredModalitiesCount: 14,
  },
];

export const GROUP_DISCOUNT_TIERS: GroupDiscountTier[] = [
  {
    id: 'individual',
    name: 'Individual',
    description: 'Uma pessoa',
    discountPercent: 0.0,
    referencePriceKwanza: 25000,
  },
  {
    id: 'par',
    name: 'Par',
    description: 'Duas pessoas',
    discountPercent: 5.0,
    referencePriceKwanza: 23750,
  },
  {
    id: 'tribo',
    name: 'Tribo',
    description: 'Desconto três ou mais pessoas',
    discountPercent: 7.5,
  },
  {
    id: 'corporativo',
    name: 'Corporativo',
    description: 'Descontos para mais de 10',
    discountPercent: 10.0,
  },
];

export const PAYMENT_PERIOD_OPTIONS: PaymentPeriodOption[] = [
  {
    id: 'mensal',
    name: 'Mensal',
    suspensionPolicy: 'Sem suspensão',
    monthsCount: 1,
    discountPercent: 0.0,
  },
  {
    id: 'trimestral',
    name: 'Trimestral (corrido)',
    suspensionPolicy: 'Sem suspensão',
    monthsCount: 3,
    discountPercent: 10.0,
  },
  {
    id: 'semestral',
    name: 'Semestral (corrido)',
    suspensionPolicy: 'Suspensão por 15 dias',
    monthsCount: 6,
    discountPercent: 15.0,
  },
  {
    id: 'anual',
    name: 'Anual (corrido)',
    suspensionPolicy: 'Suspensão por 30 dias',
    monthsCount: 12,
    discountPercent: 20.0,
  },
];

export const PROMOTION_CAMPAIGNS: PromotionCampaignOption[] = [
  {
    id: 'nenhuma',
    name: 'Tarifa Normal (Sem Campanha)',
    scopeDescription: 'Preço base da tabela',
    discountPercent: 0.0,
    isActive: true,
    publishToCarousel: false,
  },
  {
    id: 'lancamento',
    name: 'Lançamento/abertura',
    scopeDescription: 'sobre o pacote seleccionado · definido em campanha',
    discountPercent: 40.0,
    isActive: true,
    publishToCarousel: true,
    startsAt: '2026-01-01',
    endsAt: '2026-12-31',
    promoCode: 'ILU40',
    headline: 'Campanha de Abertura Ilu — 40% de Desconto em Planos Mensais.',
    carouselMessage:
      'Celebre a abertura da Ilu Academy na Centralidade do Kilamba com 40% de desconto no seu pacote de dança ou capoeira. Vagas limitadas a 10 alunos por turma.',
    ctaLabel: 'Aproveitar 40% de Desconto',
    ctaTarget: '#pacotes-mensalidade',
    imageUrl: HERO_IMAGE_URL,
    colorTheme: 'terracota_vivo',
  },
  {
    id: 'natal',
    name: 'Natal',
    scopeDescription: 'sobre o pacote seleccionado · definido em campanha',
    discountPercent: 35.0,
    isActive: true,
    publishToCarousel: false,
    promoCode: 'NATAL35',
    headline: 'Especial de Natal Ilu — 35% de Desconto em Mensalidades.',
    carouselMessage:
      'Ofereça vitalidade, dança e capoeira neste Natal com 35% de desconto sobre o pacote selecionado para crianças, juvenis e adultos.',
    ctaLabel: 'Ver Oferta de Natal',
    ctaTarget: '#pacotes-mensalidade',
    imageUrl: DANCE_GEAR_IMAGE_URL,
  },
  {
    id: 'namorados',
    name: 'Dia dos namorados',
    scopeDescription: 'sobre o pacote seleccionado · definido em campanha',
    discountPercent: 30.0,
    isActive: true,
    publishToCarousel: false,
    promoCode: 'PAR30',
    headline: 'Dia dos Namorados — Treine em Par com 30% de Desconto.',
    carouselMessage:
      'Celebre o movimento a dois na Ilu Academy com 30% de desconto na campanha especial do Dia dos Namorados.',
    ctaLabel: 'Aproveitar Campanha',
    ctaTarget: '#pacotes-mensalidade',
    imageUrl: DANCE_GEAR_IMAGE_URL,
  },
  {
    id: 'efemeredes',
    name: 'Efeméredes (dança, capoeira artes)',
    scopeDescription: 'sobre o pacote seleccionado · definido em campanha',
    discountPercent: 30.0,
    isActive: true,
    publishToCarousel: false,
    promoCode: 'ARTES30',
    headline: 'Efemérides Culturais — 30% de Desconto em Dança & Capoeira.',
    carouselMessage:
      'Assinale as grandes datas da dança, capoeira e artes com 30% de desconto em pacotes mensais na Ilu Academy.',
    ctaLabel: 'Explorar Campanha',
    ctaTarget: '#pacotes-mensalidade',
    imageUrl: INSTRUMENTS_IMAGE_URL,
  },
  {
    id: 'cacimbo',
    name: 'Cacimbo',
    scopeDescription: 'sobre o pacote seleccionado · definido em campanha',
    discountPercent: 30.0,
    isActive: true,
    publishToCarousel: false,
    promoCode: 'CACIMBO30',
    headline: 'Temporada de Cacimbo — Mantenha a Energia com 30% de Desconto.',
    carouselMessage:
      'Aqueça o seu Cacimbo com aulas regulares de flexibilidade, ballet, street dance, k-pop e capoeira com 30% de desconto.',
    ctaLabel: 'Ver Planos com Desconto',
    ctaTarget: '#pacotes-mensalidade',
    imageUrl: HERO_IMAGE_URL,
  },
  {
    id: 'verao',
    name: 'Verão',
    scopeDescription: 'sobre o pacote seleccionado · definido em campanha',
    discountPercent: 30.0,
    isActive: true,
    publishToCarousel: false,
    promoCode: 'VERAO30',
    headline: 'Campanha de Verão Ilu — 30% de Desconto nos Pacotes.',
    carouselMessage:
      'Aproveite o ritmo do Verão no Kilamba com 30% de desconto em planos mensais e pacotes combinados.',
    ctaLabel: 'Aproveitar Verão Ilu',
    ctaTarget: '#pacotes-mensalidade',
    imageUrl: UNIFORM_IMAGE_URL,
  },
  {
    id: 'aniversario_ilu',
    name: 'Aniversário Ilu',
    scopeDescription: 'sobre o pacote seleccionado · definido em campanha',
    discountPercent: 50.0,
    isActive: true,
    publishToCarousel: false,
    promoCode: 'ILU50',
    headline: 'Aniversário Ilu Academy — 50% de Desconto Especial!',
    carouselMessage:
      'Comemore o Aniversário da Ilu Academy com a nossa maior campanha do ano: 50% de desconto sobre o pacote selecionado.',
    ctaLabel: 'Garantir 50% de Desconto',
    ctaTarget: '#pacotes-mensalidade',
    imageUrl: HERO_IMAGE_URL,
  },
];

// TABELA OFICIAL DE 22 SERVIÇOS (N 1 a 22) + 21 ARTIGOS DA LOJA (Nº 1 a 21)
export const CATALOG_PRODUCTS: ProductItem[] = [
  // --- SERVIÇOS 1 a 14: MENSALIDADES DE MODALIDADES (mês) ---
  {
    id: 'srv_01_flexibilidade',
    codeNumber: 1,
    sku: 'SRV-001',
    name: 'Flexibilidade & Mobilidade Turma 1',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Jovens & Adultos (+16 anos)',
    wellnessPillar: 'mobilidade_longevidade',
    mindBodyBenefit: 'Corpo & Mente: Libertação de tensões, postura e longevidade articular',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'flexibilidade',
    billingCycle: '25 000 AKZ / mês · Turma 1 (Seg/Qui 08:00) ou Turma 2 (Qua 08:00 / Sáb 07:00)',
    description:
      'Prática consciente de amplitude articular, respiração e alongamento ativo para descomprimir o corpo e restaurar a postura.',
    imageUrl: AULA_FLEXIBILIDADE_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_FLEXIBILIDADE_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: abertura de anca, respiração e mobilidade assistida pela instrutora.',
    stockStatus: 'Turma 1 Lotada (10/10) · Vagas Turma 2',
  },
  {
    id: 'srv_02_contemporanea',
    codeNumber: 2,
    sku: 'SRV-002',
    name: 'Dança Contemporânea (Noite)',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Jovens & Adultos (+16 anos)',
    wellnessPillar: 'mente_expressao',
    mindBodyBenefit: 'Corpo & Mente: Fluidez emocional, redução do stress e consciência corporal',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'contemporanea',
    billingCycle: '25 000 AKZ / mês · Segundas e Quintas (09:15 – 10:15)',
    description:
      'Movimento orgânico, respiração e presença mental através da técnica contemporânea e expressão corporal.',
    imageUrl: AULA_CONTEMPORANEA_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_CONTEMPORANEA_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: movimento fluido, giros expressivos e consciência corporal ao ritmo de percussão.',
    stockStatus: 'Vagas Abertas',
  },
  {
    id: 'srv_03_baby_ballet',
    codeNumber: 3,
    sku: 'SRV-003',
    name: 'Baby Ballet (3 aos 5 anos)',
    category: 'mensalidades',
    categoryLabel: 'Crianças',
    ageGroup: 'criancas',
    ageRangeLabel: '3 aos 5 anos',
    wellnessPillar: 'desenvolvimento_jovem',
    mindBodyBenefit: 'Desenvolvimento: Psicomotricidade, equilíbrio emocional e musicalidade',
    priceKwanza: 30000,
    unitLabel: 'mês',
    linkedModalityKey: 'baby_ballet',
    billingCycle: '30 000 AKZ / mês · Segundas e Quintas (15:15 – 16:15)',
    description:
      'Despertar corporal lúdico, coordenação motora, postura saudável e criatividade para a primeira infância.',
    imageUrl: AULA_BABY_BALLET_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_BABY_BALLET_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: roda lúdica de mãos dadas, pontas de pés e musicalidade na primeira infância.',
    stockStatus: 'Turma Infantil',
  },
  {
    id: 'srv_04_ballet_infantil',
    codeNumber: 4,
    sku: 'SRV-004',
    name: 'Ballet Infantil (6 aos 10 anos)',
    category: 'mensalidades',
    categoryLabel: 'Crianças',
    ageGroup: 'criancas',
    ageRangeLabel: '6 aos 10 anos',
    wellnessPillar: 'desenvolvimento_jovem',
    mindBodyBenefit: 'Desenvolvimento: Alinhamento postural, foco mental e autoestima',
    priceKwanza: 30000,
    unitLabel: 'mês',
    linkedModalityKey: 'ballet_infantil',
    billingCycle: '30 000 AKZ / mês · Turma 1 (Seg/Qui 16:30) ou Turma 2 (Qua 15:15 / Sáb 10:20)',
    description:
      'Educação postural, concentração, graça e disciplina positiva através do ballet clássico dos 6 aos 10 anos.',
    imageUrl: AULA_BALLET_INFANTIL_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_BALLET_INFANTIL_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: alinhamento postural, posições de braços e correção individual com a professora.',
    stockStatus: 'Turma 1 Lotada (10/10) · Vagas Turma 2',
  },
  {
    id: 'srv_05_kpop_teens',
    codeNumber: 5,
    sku: 'SRV-005',
    name: 'K-Pop (Teens) Turma 1',
    category: 'mensalidades',
    categoryLabel: 'Juvenis',
    ageGroup: 'juvenis',
    ageRangeLabel: '11 aos 15 anos',
    wellnessPillar: 'desenvolvimento_jovem',
    mindBodyBenefit: 'Bem-Estar Juvenil: Socialização saudável, cardio ativo e confiança',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'kpop',
    billingCycle: '25 000 AKZ / mês · Turma 1 (Seg/Qui 17:50) ou Turma 2 (Qua 17:50 / Sáb 11:30)',
    description:
      'Vida ativa longe dos ecrãs: coordenação rítmica, espírito de equipa e vitalidade para adolescentes.',
    imageUrl: AULA_KPOP_TEENS_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_KPOP_TEENS_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: coreografia K-Pop sincronizada em turma juvenil frente ao espelho.',
    stockStatus: 'Turma 1 Lotada (10/10) · Vagas Turma 2',
  },
  {
    id: 'srv_06_hiphop_teens',
    codeNumber: 6,
    sku: 'SRV-006',
    name: 'Hip-hop teens',
    category: 'mensalidades',
    categoryLabel: 'Juvenis',
    ageGroup: 'juvenis',
    ageRangeLabel: '11 aos 15 anos',
    wellnessPillar: 'desenvolvimento_jovem',
    mindBodyBenefit: 'Bem-Estar Juvenil: Libertação de energia, ritmo e expressão autêntica',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'hiphop',
    billingCycle: '25 000 AKZ / mês · Segundas e Quintas (19:00 – 20:00)',
    description:
      'Cultura urbana saudável, agilidade física, criatividade e bem-estar mental para jovens.',
    imageUrl: AULA_HIPHOP_TEENS_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_HIPHOP_TEENS_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: groove urbano, footwork e sequência de street dance para adolescentes.',
    stockStatus: 'Vagas Abertas',
  },
  {
    id: 'srv_07_high_heels',
    codeNumber: 7,
    sku: 'SRV-007',
    name: 'High Heels Dance (Turma 1)',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Adultos (+16 anos)',
    wellnessPillar: 'mente_expressao',
    mindBodyBenefit: 'Corpo & Mente: Autoconfiança, fortalecimento do core e presença',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'high_heels',
    billingCycle: '25 000 AKZ / mês · Turma 1 (Seg/Qui 20:10) ou Turma 2 (Qua 19:00 / Sáb 08:00)',
    description:
      'Empoderamento pessoal, equilíbrio postural, tonificação muscular e expressão confiante.',
    imageUrl: AULA_HIGH_HEELS_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_HIGH_HEELS_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: caminhada em saltos, alinhamento corporal e coreografia sincronizada ao espelho.',
    stockStatus: 'Turmas 1 e 2',
  },
  {
    id: 'srv_08_condicionamento',
    codeNumber: 8,
    sku: 'SRV-008',
    name: 'Condicionamento Físico',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Jovens & Adultos (+16 anos)',
    wellnessPillar: 'mobilidade_longevidade',
    mindBodyBenefit: 'Corpo & Mente: Saúde cardiovascular, endorfinas e resistência funcional',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'condicionamento',
    billingCycle: '25 000 AKZ / mês · Terças e Sextas (Manhã 08:00 ou Noite 20:10)',
    description:
      'Treino funcional metabólico para vitalidade diária, força muscular, clareza mental e prevenção de lesões.',
    imageUrl: AULA_CONDICIONAMENTO_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_CONDICIONAMENTO_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: circuito funcional de agachamentos, passadas e força de core com treinador.',
    stockStatus: 'Manhã e Noite',
  },
  {
    id: 'srv_09_capoeira_matinal',
    codeNumber: 9,
    sku: 'SRV-009',
    name: 'Capoeira (Treino Técnico Matinal)',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Jovens & Adultos (+16 anos)',
    wellnessPillar: 'energia_vitalidade',
    mindBodyBenefit: 'Corpo & Mente: Foco matinal, agilidade, equilíbrio e energia para o dia',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'capoeira_matinal',
    billingCycle: '25 000 AKZ / mês · Terças e Sextas (09:15 – 10:15)',
    description:
      'Despertar ativo de corpo e mente através da ginga, mobilidade dinâmica, reflexos e musicalidade.',
    imageUrl: AULA_CAPOEIRA_MATINAL_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_MATINAL_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: treino técnico matinal com saltos, reflexos e sequência de golpes em estúdio.',
    stockStatus: 'Vagas Abertas',
  },
  {
    id: 'srv_10_capoeira_kids',
    codeNumber: 10,
    sku: 'SRV-010',
    name: 'Capoeira Kids (4 aos 8 anos)',
    category: 'mensalidades',
    categoryLabel: 'Crianças',
    ageGroup: 'criancas',
    ageRangeLabel: '4 aos 8 anos',
    wellnessPillar: 'desenvolvimento_jovem',
    mindBodyBenefit: 'Desenvolvimento: Coordenação global, respeito, musicalidade e alegria',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'capoeira_kids',
    billingCycle: '25 000 AKZ / mês · Terças e Sextas (15:15 – 16:15)',
    description:
      'Desenvolvimento integral infantil unindo movimento acrobático seguro, instrumentos e valores de equipa.',
    imageUrl: AULA_CAPOEIRA_KIDS_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_KIDS_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: aú lúdico, ginga infantil e musicalidade ao som do berimbau.',
    stockStatus: 'Relatório Parental Incluído',
  },
  {
    id: 'srv_11_capoeira_juvenil',
    codeNumber: 11,
    sku: 'SRV-011',
    name: 'Capoeira Juvenil (9 aos 15 anos)',
    category: 'mensalidades',
    categoryLabel: 'Juvenis',
    ageGroup: 'juvenis',
    ageRangeLabel: '9 aos 15 anos',
    wellnessPillar: 'desenvolvimento_jovem',
    mindBodyBenefit: 'Bem-Estar Juvenil: Autodomínio, foco, vigor físico e pertença comunitária',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'capoeira_juvenil',
    billingCycle: '25 000 AKZ / mês · Terças e Sextas (16:30 – 17:30)',
    description:
      'Saúde física e emocional para jovens dos 9 aos 15 anos através da arte marcial, música e disciplina.',
    imageUrl: AULA_CAPOEIRA_JUVENIL_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_JUVENIL_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: armada, esquiva baixa e jogo em dupla com disciplina juvenil.',
    stockStatus: 'Relatório Parental Incluído',
  },
  {
    id: 'srv_12_kuduro_afrohouse',
    codeNumber: 12,
    sku: 'SRV-012',
    name: 'Kuduro - Afrohouse',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Jovens & Adultos (+16 anos)',
    wellnessPillar: 'energia_vitalidade',
    mindBodyBenefit: 'Corpo & Mente: Descarga de stress, cardio intenso e alegria coletiva',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'kuduro',
    billingCycle: '25 000 AKZ / mês · Terças e Sextas (17:50 – 18:50)',
    description:
      'Alta queima calórica, libertação de endorfinas e conexão com as raízes rítmicas angolanas.',
    imageUrl: AULA_KUDURO_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_KUDURO_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: passos de Afrohouse e Kuduro em ritmo elevado com a turma.',
    stockStatus: 'Vagas Abertas',
  },
  {
    id: 'srv_13_capoeira_adulto',
    codeNumber: 13,
    sku: 'SRV-013',
    name: 'Capoeira Geral / Adulto',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Jovens & Adultos (+16 anos)',
    wellnessPillar: 'energia_vitalidade',
    mindBodyBenefit: 'Corpo & Mente: Força funcional, presença mental na roda e espírito de tribo',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'capoeira_adulto',
    billingCycle: '25 000 AKZ / mês · Terças e Sextas (19:00 – 20:00) + Roda Sábado',
    description:
      'Prática holística que integra condicionamento físico, destreza mental, música ao vivo e filosofia de vida.',
    imageUrl: AULA_CAPOEIRA_ADULTO_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_CAPOEIRA_ADULTO_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: roda tradicional com berimbau, atabaque e jogo fluido entre alunos.',
    stockStatus: 'Recomendado',
  },
  {
    id: 'srv_14_kizomba',
    codeNumber: 14,
    sku: 'SRV-014',
    name: 'Kizoma',
    category: 'mensalidades',
    categoryLabel: 'Adultos',
    ageGroup: 'adultos',
    ageRangeLabel: 'Adultos (+16 anos)',
    wellnessPillar: 'mente_expressao',
    mindBodyBenefit: 'Corpo & Mente: Conexão humana, escuta ativa, descontração e bem-estar social',
    priceKwanza: 25000,
    unitLabel: 'mês',
    linkedModalityKey: 'kizomba',
    billingCycle: '25 000 AKZ / mês · Quartas (20:10 – 21:10) e Sábados (09:15 – 10:15)',
    description:
      'Harmonia entre corpo e mente através da dança a par, musicalidade angolana e desconexão da rotina.',
    imageUrl: AULA_KIZOMBA_IMAGE_URL,
    mediaType: 'video',
    videoUrl: EXCERTO_VIDEO_KIZOMBA_URL,
    videoDurationLabel: '0:08',
    videoExcerptCaption:
      'Excerto da aula: prática de Kizomba a par com condução, tempo e musicalidade.',
    stockStatus: 'Individual ou Par (-5%)',
  },

  // --- SERVIÇOS 15 a 22: EXPERIÊNCIAS AVULSO, ARRENDAMENTO, INSCRIÇÃO/SEGURO, MORA & SAZONAIS ---
  {
    id: 'srv_15_aula_avulso',
    codeNumber: 15,
    sku: 'SRV-015',
    name: 'Aula avulso',
    category: 'servicos',
    categoryLabel: 'Experiência Avulso (hora)',
    serviceClassification: 'experiencia_avulso',
    priceKwanza: 10000,
    unitLabel: 'hora',
    billingCycle: '10 000 AKZ / hora · Sem Taxa de Inscrição',
    description:
      'Acesso individual a 1 sessão de treino de qualquer modalidade com vagas disponíveis (máx. 10 alunos/turma). Isento de taxa de inscrição.',
    imageUrl: HERO_IMAGE_URL,
    stockStatus: 'Isento de Inscrição',
  },
  {
    id: 'srv_16_aula_privada',
    codeNumber: 16,
    sku: 'SRV-016',
    name: 'Aula privada',
    category: 'servicos',
    categoryLabel: 'Experiência Avulso Personalizada (hora)',
    serviceClassification: 'experiencia_avulso',
    priceKwanza: 35000,
    unitLabel: 'hora',
    billingCycle: '35 000 AKZ / hora · Seg a Qua (10:20 – 15:00) · Sem Inscrição',
    description:
      'Sessão exclusiva individual com Mestre ou Professor nos horários dedicados a aulas privadas. Experiência avulsa isenta de taxa de inscrição.',
    imageUrl: HERO_IMAGE_URL,
    stockStatus: 'Isento de Inscrição',
  },
  {
    id: 'srv_17_aula_experimental',
    codeNumber: 17,
    sku: 'SRV-017',
    name: 'Aula experimental',
    category: 'servicos',
    categoryLabel: 'Primeira Experiência Avulso (hora)',
    serviceClassification: 'experiencia_avulso',
    priceKwanza: 4000,
    unitLabel: 'hora',
    billingCycle: '4 000 AKZ / hora · Sem Taxa de Inscrição',
    description:
      'Aula experimental avulsa para conhecer a metodologia de Dança ou Capoeira da Ilu Academy antes de efetuar a matrícula.',
    imageUrl: HERO_IMAGE_URL,
    stockStatus: 'Isento de Inscrição',
  },
  {
    id: 'srv_18_arrendamento',
    codeNumber: 18,
    sku: 'SRV-018',
    name: 'Arrendamento de Espaço',
    category: 'servicos',
    categoryLabel: 'Classificação Própria · Aluguer de Estúdio (hora)',
    serviceClassification: 'arrendamento_espaco',
    priceKwanza: 31250,
    unitLabel: 'hora',
    billingCycle: '31 250 AKZ / hora · Seg a Qua (10:20 – 15:00) e Fins de Semana',
    description:
      'Serviço independente de arrendamento de sala espelhada, piso flutuante e som profissional no Centro Comercial Hokavango (Bloco S, Loja 4) para ensaios, workshops, gravações e bem-estar corporativo.',
    imageUrl: ILU_STUDIO_SPACE_IMAGE_URL,
    stockStatus: 'Serviço Independente',
  },
  {
    id: 'srv_19_inscricao',
    codeNumber: 19,
    sku: 'SRV-019',
    name: 'Inscrição (1ª Matrícula)',
    category: 'servicos',
    categoryLabel: 'Associada à Inscrição em Plano de Aulas (unit)',
    serviceClassification: 'taxa_matricula_seguro',
    priceKwanza: 15000,
    unitLabel: 'unit',
    billingCycle: '15 000 AKZ / unit · Associada automaticamente à 1ª Matrícula',
    description:
      'Valor da inscrição associado obrigatoriamente sempre que se trata de uma nova inscrição num Plano de Aulas (não aplicável a experiências avulso ou arrendamento).',
    imageUrl: HERO_IMAGE_URL,
    stockStatus: 'Associado à Inscrição',
  },
  {
    id: 'srv_20_atraso_mensalidade',
    codeNumber: 20,
    sku: 'SRV-020',
    name: 'Penalização por Atraso na Mensalidade (> 5 dias)',
    category: 'servicos',
    categoryLabel: 'Penalização Automática de Mora > 5 Dias (mês)',
    serviceClassification: 'penalizacao_atraso',
    priceKwanza: 5000,
    unitLabel: 'mês',
    billingCycle: '5 000 AKZ / mês · Aplicada automaticamente após 5 dias de atraso',
    description:
      'Penalização associada exclusivamente ao atraso de pagamento da mensalidade superior a 5 dias após a data limite.',
    imageUrl: HERO_IMAGE_URL,
    stockStatus: 'Mora > 5 Dias',
  },
  {
    id: 'srv_21_exames_eventos',
    codeNumber: 21,
    sku: 'SRV-021',
    name: 'Exames e Eventos Sazonais',
    category: 'servicos',
    categoryLabel: 'Serviço Sazonal · Graduação & Batizado (Unit)',
    serviceClassification: 'sazonal_exames_eventos',
    seasonalPeriodLabel: 'Julho (Exames Semestrais) e Novembro–Dezembro (Batizado & Graduação Anual)',
    seasonalAllowedMonths: [7, 11, 12],
    priceKwanza: 25000,
    unitLabel: 'Unit',
    billingCycle: '25 000 AKZ / Unit · Disponível apenas na Época Sazonal (Julho e Nov–Dez)',
    description:
      'Inscrição sazonal para exames de troca de corda, avaliação técnica de dança, Batizado Anual e espetáculos oficiais, disponibilizada apenas no período específico do calendário.',
    imageUrl: HERO_IMAGE_URL,
    stockStatus: 'Sazonal (Jul e Nov–Dez)',
  },
  {
    id: 'srv_22_seguro',
    codeNumber: 22,
    sku: 'SRV-022',
    name: 'Seguro Desportivo Anual',
    category: 'servicos',
    categoryLabel: 'Anual · 1ª Matrícula ou Renovação Após 1 Ano',
    serviceClassification: 'taxa_matricula_seguro',
    priceKwanza: 18000,
    unitLabel: 'Anual',
    billingCycle: '18 000 AKZ / Anual · 1ª Matrícula ou Renovação após 12 meses',
    description:
      'Seguro desportivo anual associado à primeira matrícula ou à renovação anual após um ano de prática na Ilu Academy.',
    imageUrl: HERO_IMAGE_URL,
    stockStatus: 'Validade 12 Meses',
  },

  // --- ARTIGOS DA LOJA 1 a 15: UNIFORMES & VESTUÁRIO (Unt) ---
  {
    id: 'art_01_abada',
    codeNumber: 1,
    sku: 'ART-001',
    name: 'Abada',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 1 · Uniforme (Unt)',
    articleSpecialty: 'capoeira',
    priceKwanza: 20000,
    unitLabel: 'Unt',
    billingCycle: '20 000 AKZ / Unt',
    description:
      'Calça Abadá oficial em helanca reforçada com o emblema oficial Rabo de Arraia Capoeira (Mestre Balu) para treinos e rodas.',
    imageUrl: LOJA_ABADA_RDA_IMAGE_URL,
    imageUrls: [LOJA_ABADA_RDA_IMAGE_URL, RDA_CAPOEIRA_LOGO_URL],
    stockStatus: 'Personalizável',
    customizable: true,
    sizes: ['4-6 Anos', '8-10 Anos', '12-14 Anos', 'S', 'M', 'L', 'XL'],
    cordColors: ['Corda Crua', 'Corda Amarela', 'Corda Laranja', 'Corda Azul', 'Corda Verde'],
  },
  {
    id: 'art_02_tshirts',
    codeNumber: 2,
    sku: 'ART-002',
    name: 'T-shirts',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 2 · Uniforme (Unt)',
    articleSpecialty: 'capoeira',
    priceKwanza: 6000,
    unitLabel: 'Unt',
    billingCycle: '6 000 AKZ / Unt',
    description:
      'T-shirt oficial de Capoeira em algodão respirável com o emblema estampado Rabo de Arraia Capoeira (Mestre Balu).',
    imageUrl: LOJA_TSHIRT_RDA_IMAGE_URL,
    imageUrls: [LOJA_TSHIRT_RDA_IMAGE_URL, RDA_CAPOEIRA_LOGO_URL],
    stockStatus: 'Em Stock',
    customizable: true,
    sizes: ['Infantil', 'XS', 'S', 'M', 'L', 'XL'],
    cordColors: ['Branca Oficial', 'Preta Estúdio'],
  },
  {
    id: 'art_03_corda',
    codeNumber: 3,
    sku: 'ART-003',
    name: 'Corda',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 3 · Graduação (Unt)',
    articleSpecialty: 'capoeira',
    priceKwanza: 2500,
    unitLabel: 'Unt',
    billingCycle: '2 500 AKZ / Unt',
    description: 'Corda oficial de graduação de Capoeira entrançada artesanalmente.',
    imageUrl: LOJA_KIT_CAPOEIRA_RDA_IMAGE_URL,
    imageUrls: [LOJA_KIT_CAPOEIRA_RDA_IMAGE_URL, RDA_CAPOEIRA_LOGO_URL],
    stockStatus: 'Em Stock',
    customizable: true,
    sizes: ['Infantil', 'Adulto Padrão'],
    cordColors: [
      'Corda Crua (Iniciante)',
      'Corda Amarela',
      'Corda Laranja',
      'Corda Azul (Graduado)',
      'Corda Verde e Amarela',
    ],
  },
  {
    id: 'art_04_kit_capoeira',
    codeNumber: 4,
    sku: 'ART-004',
    name: 'kit - uniforme capoeira',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 4 · Kit Completo (Unt)',
    articleSpecialty: 'capoeira',
    priceKwanza: 25000,
    unitLabel: 'Unt',
    billingCycle: '25 000 AKZ / Unt (Poupe 3 500 AKZ)',
    description:
      'Kit completo de uniforme oficial Rabo de Arraia Capoeira (Abadá + T-shirt com emblema oficial + Corda) com opção de bordar apelido.',
    imageUrl: LOJA_KIT_CAPOEIRA_RDA_IMAGE_URL,
    imageUrls: [
      LOJA_KIT_CAPOEIRA_RDA_IMAGE_URL,
      LOJA_ABADA_RDA_IMAGE_URL,
      LOJA_TSHIRT_RDA_IMAGE_URL,
      RDA_CAPOEIRA_LOGO_URL,
    ],
    stockStatus: 'Mais Vendido',
    customizable: true,
    sizes: ['4-6 Anos', '8-10 Anos', '12-14 Anos', 'S', 'M', 'L', 'XL'],
    cordColors: [
      'Corda Crua (Iniciante)',
      'Corda Amarela',
      'Corda Laranja',
      'Corda Azul (Graduado)',
      'Corda Verde e Amarela',
    ],
  },
  {
    id: 'art_05_sapatilhas',
    codeNumber: 5,
    sku: 'ART-005',
    name: 'Sapatilhas',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 5 · Calçado Dança (Unt)',
    articleSpecialty: 'ballet',
    priceKwanza: 35000,
    unitLabel: 'Unt',
    billingCycle: '35 000 AKZ / Unt',
    description: 'Sapatilhas de meia-ponta de sola flexível para Ballet Clássico e Contemporâneo.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
    sizes: ['26', '28', '30', '32', '34', '36', '38', '40'],
  },
  {
    id: 'art_06_collants',
    codeNumber: 6,
    sku: 'ART-006',
    name: 'Collants',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 6 · Vestuário Ballet (Unt)',
    articleSpecialty: 'ballet',
    priceKwanza: 15000,
    unitLabel: 'Unt',
    billingCycle: '15 000 AKZ / Unt',
    description: 'Collants elásticos de alta durabilidade para aulas de Baby Ballet e Ballet Infantil.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
    sizes: ['3-5 Anos', '6-8 Anos', '9-12 Anos', 'S', 'M', 'L'],
  },
  {
    id: 'art_07_tenis',
    codeNumber: 7,
    sku: 'ART-007',
    name: 'Tenis',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 7 · Calçado Urbano (Unt)',
    articleSpecialty: 'danca_fitness',
    priceKwanza: 25000,
    unitLabel: 'Unt',
    billingCycle: '25 000 AKZ / Unt',
    description:
      'Ténis leves com amortecimento de impacto para Hip-Hop Teens, K-Pop, Kuduro-Afrohouse e Condicionamento.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
    sizes: ['35', '36', '37', '38', '39', '40', '41', '42', '43'],
  },
  {
    id: 'art_08_toalhas',
    codeNumber: 8,
    sku: 'ART-008',
    name: 'Toalhas',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 8 · Acessório Treino (Unt)',
    articleSpecialty: 'danca_fitness',
    priceKwanza: 20000,
    unitLabel: 'Unt',
    billingCycle: '20 000 AKZ / Unt',
    description: 'Toalha desportiva absorvente em algodão felpudo com bordado oficial da academia.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
  },
  {
    id: 'art_09_body_ballet',
    codeNumber: 9,
    sku: 'ART-009',
    name: 'Body Ballet',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 9 · Vestuário Ballet (Unt)',
    articleSpecialty: 'ballet',
    priceKwanza: 15000,
    unitLabel: 'Unt',
    billingCycle: '15 000 AKZ / Unt',
    description: 'Maillot / Body clássico de alças para Baby Ballet, Ballet Infantil e Flexibilidade.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
    sizes: ['3-5 Anos', '6-8 Anos', '9-10 Anos', 'XS', 'S', 'M'],
  },
  {
    id: 'art_10_fatos_ballet',
    codeNumber: 10,
    sku: 'ART-010',
    name: 'Fatos de Ballet',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 10 · Traje Completo (Unt)',
    articleSpecialty: 'ballet',
    priceKwanza: 35000,
    unitLabel: 'Unt',
    billingCycle: '35 000 AKZ / Unt',
    description: 'Fato completo de Ballet Clássico (Body + Tutu/Saia + Collants) para aulas e espetáculos.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
    sizes: ['3-5 Anos', '6-8 Anos', '9-10 Anos'],
  },
  {
    id: 'art_11_meias',
    codeNumber: 11,
    sku: 'ART-011',
    name: 'Meias',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 11 · Vestuário (Unt)',
    articleSpecialty: 'danca_fitness',
    priceKwanza: 6000,
    unitLabel: 'Unt',
    billingCycle: '6 000 AKZ / Unt',
    description: 'Meias desportivas antiderrapantes para Flexibilidade, Mobilidade e Dança Contemporânea.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
  },
  {
    id: 'art_12_top',
    codeNumber: 12,
    sku: 'ART-012',
    name: 'Top',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 12 · Vestuário Dança (Unt)',
    articleSpecialty: 'danca_fitness',
    priceKwanza: 12000,
    unitLabel: 'Unt',
    billingCycle: '12 000 AKZ / Unt',
    description: 'Top desportivo de suporte anatómico para Dança Contemporânea, High Heels e Condicionamento.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
    sizes: ['XS', 'S', 'M', 'L'],
  },
  {
    id: 'art_13_skirt',
    codeNumber: 13,
    sku: 'ART-013',
    name: 'Skirt',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 13 · Vestuário Ballet (Unt)',
    articleSpecialty: 'ballet',
    priceKwanza: 12000,
    unitLabel: 'Unt',
    billingCycle: '12 000 AKZ / Unt',
    description: 'Saia fluida de chiffon para aulas de Ballet Infantil e Baby Ballet.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
    sizes: ['Infantil P', 'Infantil M', 'Infantil G', 'Adulto'],
  },
  {
    id: 'art_14_laco_cabelo',
    codeNumber: 14,
    sku: 'ART-014',
    name: 'Laço do cabalo',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 14 · Acessório Ballet (Unt)',
    articleSpecialty: 'ballet',
    priceKwanza: 2000,
    unitLabel: 'Unt',
    billingCycle: '2 000 AKZ / Unt',
    description: 'Laço acetinado regulamentar para acabamento do coque de Ballet.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
  },
  {
    id: 'art_15_rede_coque',
    codeNumber: 15,
    sku: 'ART-015',
    name: 'Rede para Coque',
    category: 'uniformes',
    categoryLabel: 'Artigo Nº 15 · Acessório Ballet (Unt)',
    articleSpecialty: 'ballet',
    priceKwanza: 2500,
    unitLabel: 'Unt',
    billingCycle: '2 500 AKZ / Unt',
    description: 'Rede invisível resistente para fixação perfeita do coque nas aulas de Ballet.',
    imageUrl: DANCE_GEAR_IMAGE_URL,
    stockStatus: 'Em Stock',
  },

  // --- ARTIGOS DA LOJA 16 a 21: INSTRUMENTOS & EQUIPAMENTOS (Unt) ---
  {
    id: 'art_16_berimbau_gunga',
    codeNumber: 16,
    sku: 'ART-016',
    name: 'Berimbau Gunga',
    category: 'equipamentos',
    categoryLabel: 'Artigo Nº 16 · Instrumento (Unt)',
    articleSpecialty: 'instrumentos',
    priceKwanza: 15000,
    unitLabel: 'Unt',
    billingCycle: '15 000 AKZ / Unt',
    description:
      'Berimbau Gunga (som grave de marcação da roda) em verga de biriba com cabaça grande, baqueta, dobrão e caxixi.',
    imageUrl: INSTRUMENTS_IMAGE_URL,
    stockStatus: 'Artesanal · Em Stock',
  },
  {
    id: 'art_17_berimbau_medio',
    codeNumber: 17,
    sku: 'ART-017',
    name: 'Berimbau Médio',
    category: 'equipamentos',
    categoryLabel: 'Artigo Nº 17 · Instrumento (Unt)',
    articleSpecialty: 'instrumentos',
    priceKwanza: 15000,
    unitLabel: 'Unt',
    billingCycle: '15 000 AKZ / Unt',
    description:
      'Berimbau Médio (inversão do toque do Gunga) completo em madeira biriba selecionada com cabaça afinada.',
    imageUrl: INSTRUMENTS_IMAGE_URL,
    stockStatus: 'Artesanal · Em Stock',
  },
  {
    id: 'art_18_berimbau_viola',
    codeNumber: 18,
    sku: 'ART-018',
    name: 'Berimbau Viola',
    category: 'equipamentos',
    categoryLabel: 'Artigo Nº 18 · Instrumento (Unt)',
    articleSpecialty: 'instrumentos',
    priceKwanza: 15000,
    unitLabel: 'Unt',
    billingCycle: '15 000 AKZ / Unt',
    description:
      'Berimbau Viola (som agudo para repiques e improvisos na bateria) completo com caxixi, baqueta e dobrão.',
    imageUrl: INSTRUMENTS_IMAGE_URL,
    stockStatus: 'Artesanal · Em Stock',
  },
  {
    id: 'art_19_atabaque',
    codeNumber: 19,
    sku: 'ART-019',
    name: 'Atabaque',
    category: 'equipamentos',
    categoryLabel: 'Artigo Nº 19 · Percussão (Unt)',
    articleSpecialty: 'instrumentos',
    priceKwanza: 300000,
    unitLabel: 'Unt',
    billingCycle: '300 000 AKZ / Unt',
    description:
      'Atabaque profissional em madeira nobre ripada com couraça natural, cordas de afinação com cunhas e suporte.',
    imageUrl: INSTRUMENTS_IMAGE_URL,
    stockStatus: 'Série Mestre',
  },
  {
    id: 'art_20_pandeiro',
    codeNumber: 20,
    sku: 'ART-020',
    name: 'Pandeiro',
    category: 'equipamentos',
    categoryLabel: 'Artigo Nº 20 · Percussão (Unt)',
    articleSpecialty: 'instrumentos',
    priceKwanza: 200000,
    unitLabel: 'Unt',
    billingCycle: '200 000 AKZ / Unt',
    description:
      'Pandeiro profissional de couro natural com platinelas de latão martelado e chave de afinação.',
    imageUrl: INSTRUMENTS_IMAGE_URL,
    stockStatus: 'Série Mestre',
  },
  {
    id: 'art_21_agogo',
    codeNumber: 21,
    sku: 'ART-021',
    name: 'Agogó',
    category: 'equipamentos',
    categoryLabel: 'Artigo Nº 21 · Percussão (Unt)',
    articleSpecialty: 'instrumentos',
    priceKwanza: 60000,
    unitLabel: 'Unt',
    billingCycle: '60 000 AKZ / Unt',
    description: 'Agogó duplo tradicional para acompanhamento da bateria de Capoeira e Samba de Roda.',
    imageUrl: INSTRUMENTS_IMAGE_URL,
    stockStatus: 'Em Stock',
  },
];

// TABELA OFICIAL DE HORÁRIOS SEMANAL (07:00 às 21:10)
export interface OfficialTimetableRow {
  timeSlot: string;
  segundasQuintas: string;
  tercasSextas: string;
  quartas: string;
  sabados: string;
}

export const OFFICIAL_TIMETABLE_GRID: OfficialTimetableRow[] = [
  {
    timeSlot: '07:00 - 08:00',
    segundasQuintas: '—',
    tercasSextas: '—',
    quartas: '—',
    sabados: 'Flexibilidade Intensiva',
  },
  {
    timeSlot: '08:00 – 09:00',
    segundasQuintas: 'Flexibilidade & Mobilidade Turma 1',
    tercasSextas: 'Condicionamento Físico',
    quartas: 'Flexibilidade & Mobilidade Turma 2',
    sabados: 'High Heels Dance (Turma 2)',
  },
  {
    timeSlot: '09:15 – 10:15',
    segundasQuintas: 'Dança Contemporânea (Noite)',
    tercasSextas: 'Capoeira (Treino Técnico Matinal)',
    quartas: 'Pausa Técnica / Ensaios / Privadas',
    sabados: 'Kizomba',
  },
  {
    timeSlot: '10:20 - 11:20',
    segundasQuintas: 'Pausa Técnica / Ensaios / Privadas',
    tercasSextas: 'Pausa Técnica / Ensaios / Privadas',
    quartas: 'Pausa Técnica / Ensaios / Privadas',
    sabados: 'Ballet Infantil (6 aos 10 anos) Turma 2 (10:20-11:20)',
  },
  {
    timeSlot: '11:30 – 12:30',
    segundasQuintas: 'Pausa Técnica / Ensaios / Privadas',
    tercasSextas: 'Pausa Técnica / Ensaios / Privadas',
    quartas: 'Pausa Técnica / Ensaios / Privadas',
    sabados: 'K-Pop (teens) turma 2',
  },
  {
    timeSlot: '12:30 – 15:00',
    segundasQuintas: 'Pausa Técnica / Ensaios / Privadas',
    tercasSextas: 'Pausa Técnica / Ensaios / Privadas',
    quartas: 'Pausa Técnica / Ensaios / Privadas',
    sabados: '—',
  },
  {
    timeSlot: '15:15 – 16:15',
    segundasQuintas: 'Baby Ballet (3 aos 5 anos)',
    tercasSextas: 'Capoeira Kids (4 aos 8 anos)',
    quartas: 'Ballet Infantil (6 aos 10 anos) Turma 2',
    sabados: 'Especial - Roda/workshop',
  },
  {
    timeSlot: '16:30 – 17:30',
    segundasQuintas: 'Ballet Infantil (6 aos 10 anos)',
    tercasSextas: 'Capoeira Juvenil (9 aos 15 anos)',
    quartas: 'Pausa Técnica / Ensaios / Privadas',
    sabados: 'Especial - Roda/workshop',
  },
  {
    timeSlot: '17:50 – 18:50',
    segundasQuintas: 'K-Pop (Teens) Turma 1',
    tercasSextas: 'Kuduro - Afrohouse',
    quartas: 'K-Pop (teens) turma 2',
    sabados: '—',
  },
  {
    timeSlot: '19:00 – 20:00',
    segundasQuintas: 'Hip-hop teens',
    tercasSextas: 'Capoeira Geral / Adulto',
    quartas: 'High Heels Dance (Turma 2)',
    sabados: '—',
  },
  {
    timeSlot: '20:10 – 21:10',
    segundasQuintas: 'High Heels Dance (Turma 1)',
    tercasSextas: 'Condicionamento Físico',
    quartas: 'Kizoma',
    sabados: '—',
  },
];

export interface ScheduledClassItem extends TurmaCohortSlot {
  title: string;
  modality:
    | 'Capoeira'
    | 'Ballet & Contemporâneo'
    | 'Danças Urbanas & Teens'
    | 'Ritmos Angolanos & High Heels'
    | 'Flexibilidade & Condicionamento';
}

// LOTAÇÃO OFICIAL POR TURMA = 10 ELEMENTOS (MAX_CLASS_CAPACITY = 10)
export const INITIAL_SCHEDULE: ScheduledClassItem[] = [
  // 1. Flexibilidade & Mobilidade (Turma 1 Lotada 10/10 -> Indica Turma 2)
  {
    id: 'cls_flex_t1',
    serviceId: 'srv_01_flexibilidade',
    modalityKey: 'flexibilidade',
    modalityName: 'Flexibilidade & Mobilidade',
    turmaLabel: 'Turma 1 (Seg/Qui)',
    title: 'Flexibilidade & Mobilidade Turma 1',
    modality: 'Flexibilidade & Condicionamento',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Segundas e Quintas',
    timeRange: '08:00 – 09:00',
    studioRoom: 'Estúdio Espelhado 01',
    level: 'Turma 1 · Lotação Máx. 10',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 10, // Turma 1 lotada (10/10) -> redireciona p/ Turma 2
  },
  {
    id: 'cls_flex_t2',
    serviceId: 'srv_01_flexibilidade',
    modalityKey: 'flexibilidade',
    modalityName: 'Flexibilidade & Mobilidade',
    turmaLabel: 'Turma 2 (Qua/Sáb)',
    title: 'Flexibilidade & Mobilidade Turma 2 + Intensiva',
    modality: 'Flexibilidade & Condicionamento',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Quartas (08:00 – 09:00) e Sábados (07:00 – 08:00)',
    timeRange: '08:00 – 09:00 / 07:00 – 08:00',
    studioRoom: 'Estúdio Espelhado 01',
    level: 'Turma 2 · Vagas Disponíveis',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 6, // 4 vagas disponíveis
  },

  // 2. Dança Contemporânea
  {
    id: 'cls_contemp_t1',
    serviceId: 'srv_02_contemporanea',
    modalityKey: 'contemporanea',
    modalityName: 'Dança Contemporânea (Noite)',
    turmaLabel: 'Turma 1 (Seg/Qui)',
    title: 'Dança Contemporânea (Noite)',
    modality: 'Ballet & Contemporâneo',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Segundas e Quintas',
    timeRange: '09:15 – 10:15',
    studioRoom: 'Estúdio Espelhado 01',
    level: 'Jovens & Adultos',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 7,
  },

  // 3. Baby Ballet (3 aos 5 anos)
  {
    id: 'cls_baby_ballet_t1',
    serviceId: 'srv_03_baby_ballet',
    modalityKey: 'baby_ballet',
    modalityName: 'Baby Ballet (3 aos 5 anos)',
    turmaLabel: 'Turma 1 (Seg/Qui)',
    title: 'Baby Ballet (3 aos 5 anos)',
    modality: 'Ballet & Contemporâneo',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Segundas e Quintas',
    timeRange: '15:15 – 16:15',
    studioRoom: 'Estúdio Ballet Clássico',
    level: 'Infantil (3 aos 5 anos)',
    monthlyPriceKwanza: 30000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 8,
  },

  // 4. Ballet Infantil (6 aos 10 anos) (Turma 1 Lotada 10/10 -> Indica Turma 2)
  {
    id: 'cls_ballet_inf_t1',
    serviceId: 'srv_04_ballet_infantil',
    modalityKey: 'ballet_infantil',
    modalityName: 'Ballet Infantil (6 aos 10 anos)',
    turmaLabel: 'Turma 1 (Seg/Qui)',
    title: 'Ballet Infantil (6 aos 10 anos) — Turma 1',
    modality: 'Ballet & Contemporâneo',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Segundas e Quintas',
    timeRange: '16:30 – 17:30',
    studioRoom: 'Estúdio Ballet Clássico',
    level: 'Turma 1 · Infantil (6–10 anos)',
    monthlyPriceKwanza: 30000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 10, // Turma 1 Lotada (10/10) -> redireciona p/ Turma 2
  },
  {
    id: 'cls_ballet_inf_t2',
    serviceId: 'srv_04_ballet_infantil',
    modalityKey: 'ballet_infantil',
    modalityName: 'Ballet Infantil (6 aos 10 anos)',
    turmaLabel: 'Turma 2 (Qua/Sáb)',
    title: 'Ballet Infantil (6 aos 10 anos) — Turma 2',
    modality: 'Ballet & Contemporâneo',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Quartas (15:15 – 16:15) e Sábados (10:20 – 11:20)',
    timeRange: '15:15 – 16:15 / 10:20 – 11:20',
    studioRoom: 'Estúdio Ballet Clássico',
    level: 'Turma 2 · Infantil (6–10 anos)',
    monthlyPriceKwanza: 30000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 5, // 5 vagas livres
  },

  // 5. K-Pop (Teens) (Turma 1 Lotada 10/10 -> Indica Turma 2)
  {
    id: 'cls_kpop_t1',
    serviceId: 'srv_05_kpop_teens',
    modalityKey: 'kpop',
    modalityName: 'K-Pop (Teens)',
    turmaLabel: 'Turma 1 (Seg/Qui)',
    title: 'K-Pop (Teens) Turma 1',
    modality: 'Danças Urbanas & Teens',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Segundas e Quintas',
    timeRange: '17:50 – 18:50',
    studioRoom: 'Estúdio Espelhado 02',
    level: 'Turma 1 · Teens',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 10, // Turma 1 Lotada (10/10) -> redireciona p/ Turma 2
  },
  {
    id: 'cls_kpop_t2',
    serviceId: 'srv_05_kpop_teens',
    modalityKey: 'kpop',
    modalityName: 'K-Pop (Teens)',
    turmaLabel: 'Turma 2 (Qua/Sáb)',
    title: 'K-Pop (Teens) Turma 2',
    modality: 'Danças Urbanas & Teens',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Quartas (17:50 – 18:50) e Sábados (11:30 – 12:30)',
    timeRange: '17:50 – 18:50 / 11:30 – 12:30',
    studioRoom: 'Estúdio Espelhado 02',
    level: 'Turma 2 · Teens',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 6, // 4 vagas livres
  },

  // 6. Hip-hop teens
  {
    id: 'cls_hiphop_t1',
    serviceId: 'srv_06_hiphop_teens',
    modalityKey: 'hiphop',
    modalityName: 'Hip-hop teens',
    turmaLabel: 'Turma 1 (Seg/Qui)',
    title: 'Hip-hop teens',
    modality: 'Danças Urbanas & Teens',
    instructor: 'Prof. Domingos Cazenga',
    dayOfWeek: 'Segundas e Quintas',
    timeRange: '19:00 – 20:00',
    studioRoom: 'Estúdio Espelhado 02',
    level: 'Teens',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 8,
  },

  // 7. High Heels Dance (Turma 1 & Turma 2)
  {
    id: 'cls_heels_t1',
    serviceId: 'srv_07_high_heels',
    modalityKey: 'high_heels',
    modalityName: 'High Heels Dance',
    turmaLabel: 'Turma 1 (Seg/Qui)',
    title: 'High Heels Dance (Turma 1)',
    modality: 'Ritmos Angolanos & High Heels',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Segundas e Quintas',
    timeRange: '20:10 – 21:10',
    studioRoom: 'Estúdio Espelhado 01',
    level: 'Turma 1 · Adultos',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 9,
  },
  {
    id: 'cls_heels_t2',
    serviceId: 'srv_07_high_heels',
    modalityKey: 'high_heels',
    modalityName: 'High Heels Dance',
    turmaLabel: 'Turma 2 (Qua/Sáb)',
    title: 'High Heels Dance (Turma 2)',
    modality: 'Ritmos Angolanos & High Heels',
    instructor: 'Prof.ª Nayara Muhongo',
    dayOfWeek: 'Quartas (19:00 – 20:00) e Sábados (08:00 – 09:00)',
    timeRange: '19:00 – 20:00 / 08:00 – 09:00',
    studioRoom: 'Estúdio Espelhado 01',
    level: 'Turma 2 · Adultos',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 5,
  },

  // 8. Condicionamento Físico (Manhã e Noite)
  {
    id: 'cls_cond_t1',
    serviceId: 'srv_08_condicionamento',
    modalityKey: 'condicionamento',
    modalityName: 'Condicionamento Físico',
    turmaLabel: 'Turma Manhã (Ter/Sex)',
    title: 'Condicionamento Físico — Turma Manhã',
    modality: 'Flexibilidade & Condicionamento',
    instructor: 'Mestre Kalunga',
    dayOfWeek: 'Terças e Sextas',
    timeRange: '08:00 – 09:00',
    studioRoom: 'Salão Principal',
    level: 'Manhã · Geral',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 7,
  },
  {
    id: 'cls_cond_t2',
    serviceId: 'srv_08_condicionamento',
    modalityKey: 'condicionamento',
    modalityName: 'Condicionamento Físico',
    turmaLabel: 'Turma Noite (Ter/Sex)',
    title: 'Condicionamento Físico — Turma Noite',
    modality: 'Flexibilidade & Condicionamento',
    instructor: 'Mestre Kalunga',
    dayOfWeek: 'Terças e Sextas',
    timeRange: '20:10 – 21:10',
    studioRoom: 'Salão Principal',
    level: 'Noite · Geral',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 8,
  },

  // 9. Capoeira Matinal
  {
    id: 'cls_cap_matinal_t1',
    serviceId: 'srv_09_capoeira_matinal',
    modalityKey: 'capoeira_matinal',
    modalityName: 'Capoeira (Treino Técnico Matinal)',
    turmaLabel: 'Turma Matinal (Ter/Sex)',
    title: 'Capoeira (Treino Técnico Matinal)',
    modality: 'Capoeira',
    instructor: 'Mestre Kalunga',
    dayOfWeek: 'Terças e Sextas',
    timeRange: '09:15 – 10:15',
    studioRoom: 'Salão Principal',
    level: 'Iniciantes & Graduados',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 6,
  },

  // 10. Capoeira Kids (4 aos 8 anos)
  {
    id: 'cls_cap_kids_t1',
    serviceId: 'srv_10_capoeira_kids',
    modalityKey: 'capoeira_kids',
    modalityName: 'Capoeira Kids (4 aos 8 anos)',
    turmaLabel: 'Turma Kids (Ter/Sex)',
    title: 'Capoeira Kids (4 aos 8 anos)',
    modality: 'Capoeira',
    instructor: 'Contramestre Benguela',
    dayOfWeek: 'Terças e Sextas',
    timeRange: '15:15 – 16:15',
    studioRoom: 'Salão Principal',
    level: 'Infantil (4 aos 8 anos)',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 8,
  },

  // 11. Capoeira Juvenil (9 aos 15 anos)
  {
    id: 'cls_ter_1630_cap_juv',
    serviceId: 'srv_11_capoeira_juvenil',
    modalityKey: 'capoeira_juvenil',
    modalityName: 'Capoeira Juvenil (9 aos 15 anos)',
    turmaLabel: 'Turma Juvenil (Ter/Sex)',
    title: 'Capoeira Juvenil (9 aos 15 anos)',
    modality: 'Capoeira',
    instructor: 'Mestre Kalunga',
    dayOfWeek: 'Terças e Sextas',
    timeRange: '16:30 – 17:30',
    studioRoom: 'Salão Principal',
    level: 'Juvenil (9 aos 15 anos)',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 7,
  },

  // 12. Kuduro - Afrohouse
  {
    id: 'cls_kuduro_t1',
    serviceId: 'srv_12_kuduro_afrohouse',
    modalityKey: 'kuduro',
    modalityName: 'Kuduro - Afrohouse',
    turmaLabel: 'Turma 1 (Ter/Sex)',
    title: 'Kuduro - Afrohouse',
    modality: 'Ritmos Angolanos & High Heels',
    instructor: 'Prof. Domingos Cazenga',
    dayOfWeek: 'Terças e Sextas',
    timeRange: '17:50 – 18:50',
    studioRoom: 'Estúdio Espelhado 02',
    level: 'Jovens & Adultos',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 8,
  },

  // 13. Capoeira Geral / Adulto
  {
    id: 'cls_cap_adulto_t1',
    serviceId: 'srv_13_capoeira_adulto',
    modalityKey: 'capoeira_adulto',
    modalityName: 'Capoeira Geral / Adulto',
    turmaLabel: 'Turma Adulto (Ter/Sex + Roda Sáb)',
    title: 'Capoeira Geral / Adulto',
    modality: 'Capoeira',
    instructor: 'Mestre Kalunga',
    dayOfWeek: 'Terças e Sextas (19:00 – 20:00) + Roda Sábado (15:15)',
    timeRange: '19:00 – 20:00',
    studioRoom: 'Salão Principal',
    level: 'Geral / Adulto',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 9,
  },

  // 14. Kizomba
  {
    id: 'cls_kizomba_t1',
    serviceId: 'srv_14_kizomba',
    modalityKey: 'kizomba',
    modalityName: 'Kizoma',
    turmaLabel: 'Turma 1 (Qua/Sáb)',
    title: 'Kizoma / Kizomba',
    modality: 'Ritmos Angolanos & High Heels',
    instructor: 'Prof. Domingos Cazenga',
    dayOfWeek: 'Quartas (20:10 – 21:10) e Sábados (09:15 – 10:15)',
    timeRange: '20:10 – 21:10 / 09:15 – 10:15',
    studioRoom: 'Estúdio Espelhado 02',
    level: 'Individual ou Par',
    monthlyPriceKwanza: 25000,
    capacity: MAX_CLASS_CAPACITY,
    enrolledCount: 7,
  },
];

export interface StudentAttendanceRow {
  id: string;
  studentName: string;
  studentCode: string;
  ageGroup: 'Juvenil (9–15 anos)' | 'Adulto';
  turma: string;
  modality: string;
  graduationCord: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  monthLabel: string;
  sessionsAttended: number;
  sessionsTotal: number;
  lastCheckIn: string;
  tuitionStatus: 'regular' | 'pendente' | 'atrasado';
  tuitionDueDate: string;
  tuitionAmountKwanza: number;
  daysOverdue?: number;
  insuranceStatusLabel?: string;
  parentReportSentAt?: string;
  reminderSentAt?: string;
  progressNotes: string;
}

export const INITIAL_STUDENTS_ATTENDANCE: StudentAttendanceRow[] = [
  {
    id: 'stu_01',
    studentName: 'Mateus Kassoma ("Relâmpago")',
    studentCode: 'GR-2026-089',
    ageGroup: 'Juvenil (9–15 anos)',
    turma: 'Turma Juvenil (Ter/Sex)',
    modality: 'Capoeira Juvenil (9 aos 15 anos)',
    graduationCord: 'Corda Verde e Amarela — Aluno Graduado',
    parentName: 'Eng.º Sebastião Kassoma',
    parentEmail: 'sebastiao.kassoma@familia.ao',
    parentPhone: '+244 923 410 882',
    monthLabel: 'Novembro 2026',
    sessionsAttended: 19,
    sessionsTotal: 20,
    lastCheckIn: 'Hoje, 16:25 via QR Portaria',
    tuitionStatus: 'regular',
    tuitionDueDate: '05/12/2026',
    tuitionAmountKwanza: 25000,
    daysOverdue: 0,
    insuranceStatusLabel: 'Seguro Anual Ativo (válido até Out/2027)',
    parentReportSentAt: '01/11/2026 às 08:30',
    progressNotes:
      'Domínio excelente do toque de São Bento Grande de Regional e evolução notável na meia-lua de compasso nas aulas de Terça e Sexta (16:30 – 17:30).',
  },
  {
    id: 'stu_02',
    studentName: 'Kianda Sebastião ("Andorinha")',
    studentCode: 'GR-2026-114',
    ageGroup: 'Juvenil (9–15 anos)',
    turma: 'Turma 1 (Seg/Qui)',
    modality: 'Ballet Infantil (6 aos 10 anos)',
    graduationCord: 'Nível II — Intermédio Clássico',
    parentName: 'Dr.ª Helena Sebastião',
    parentEmail: 'helena.sebastiao@clinica.ao',
    parentPhone: '+244 924 889 103',
    monthLabel: 'Novembro 2026',
    sessionsAttended: 17,
    sessionsTotal: 20,
    lastCheckIn: 'Ontem, 16:28 via QR Portaria',
    tuitionStatus: 'pendente',
    tuitionDueDate: '17/11/2026',
    tuitionAmountKwanza: 30000,
    daysOverdue: 3, // 3 dias (<= 5 dias de tolerância: isento da penalização de 5.000 AKZ)
    insuranceStatusLabel: 'Seguro Anual Ativo (válido até Set/2027)',
    progressNotes:
      'Excelente postura clássica no centro e evolução técnica nas aulas de Segundas e Quintas (16:30 – 17:30).',
  },
  {
    id: 'stu_03',
    studentName: 'Edmilson Vicente ("Trovão")',
    studentCode: 'GR-2026-142',
    ageGroup: 'Adulto',
    turma: 'Turma Adulto (Ter/Sex + Roda Sáb)',
    modality: 'Capoeira Geral / Adulto',
    graduationCord: 'Corda Azul — Graduado',
    parentName: 'Contacto Próprio / Encarregado',
    parentEmail: 'edmilson.vicente@email.ao',
    parentPhone: '+244 931 552 019',
    monthLabel: 'Novembro 2026',
    sessionsAttended: 15,
    sessionsTotal: 22,
    lastCheckIn: '12/11/2026, 18:55 via QR Portaria',
    tuitionStatus: 'atrasado',
    tuitionDueDate: '10/11/2026',
    tuitionAmountKwanza: 50000,
    daysOverdue: 10, // 10 dias (> 5 dias: penalização automática +5.000 AKZ = 55.000 AKZ)
    insuranceStatusLabel: 'Renovação Anual de Seguro (+18 000 AKZ após 1 ano)',
    progressNotes:
      'Forte presença na Capoeira Geral / Adulto (19:00 – 20:00) e Kuduro - Afrohouse; atraso > 5 dias com penalização associada de 5 000 AKZ.',
  },
  {
    id: 'stu_04',
    studentName: 'Yola Lourenço ("Estrela")',
    studentCode: 'GR-2026-168',
    ageGroup: 'Juvenil (9–15 anos)',
    turma: 'Turma 1 (Seg/Qui)',
    modality: 'K-Pop (Teens)',
    graduationCord: 'Coreografia Avançada — Performance',
    parentName: 'Sr. Paulo Lourenço',
    parentEmail: 'paulo.lourenco@luanda.ao',
    parentPhone: '+244 922 774 310',
    monthLabel: 'Novembro 2026',
    sessionsAttended: 18,
    sessionsTotal: 18,
    lastCheckIn: 'Hoje, 17:45 via QR Portaria',
    tuitionStatus: 'regular',
    tuitionDueDate: '05/12/2026',
    tuitionAmountKwanza: 25000,
    daysOverdue: 0,
    insuranceStatusLabel: 'Seguro Anual Ativo (1ª Matrícula 2026)',
    parentReportSentAt: '01/11/2026 às 08:30',
    progressNotes:
      '100% de presença no mês nas aulas de Segundas e Quintas (17:50 – 18:50). Liderou a formação coreográfica.',
  },
];

export interface InstructorRecord {
  id: string;
  name: string;
  title: string;
  specialty: string;
  activeClassesCount: number;
  monthlyHonorariumKwanza: number;
  erpStaffCode: string;
  status: 'Ativo' | 'Em Formação Externa' | 'Convidado / Intercâmbio';
  affiliationType?: InstructorAffiliationType;
  originInstitution?: string;
  credentialsLabel?: string;
  bio?: string;
  avatarOrPhotoUrl?: string;
}

export const INITIAL_INSTRUCTORS: InstructorRecord[] = [
  {
    id: 'inst_01',
    name: 'Mestre Kalunga (António Mateus)',
    title: 'Mestre Coordenador — Capoeira & Condicionamento',
    specialty: 'Capoeira Matinal, Juvenil, Adulto, Condicionamento & Roda de Sábado',
    activeClassesCount: 8,
    monthlyHonorariumKwanza: 280000,
    erpStaffCode: 'CAL-RH-001',
    status: 'Ativo',
    affiliationType: 'professor_ilu',
    originInstitution: 'Ilu Academy — Corpo Docente Residente',
    credentialsLabel: '+22 anos de Capoeira · Direção Técnica & Musical',
    bio: 'Coordena a metodologia técnica e musical da Ilu Academy, unindo fundamentos tradicionais do berimbau, acrobacia segura e condicionamento funcional para jovens e adultos.',
  },
  {
    id: 'inst_02',
    name: 'Prof.ª Nayara Muhongo',
    title: 'Diretora Coreográfica — Ballet, Contemporâneo, K-Pop & High Heels',
    specialty: 'Baby Ballet, Ballet Infantil, Contemporâneo, Flexibilidade & High Heels',
    activeClassesCount: 9,
    monthlyHonorariumKwanza: 265000,
    erpStaffCode: 'CAL-RH-002',
    status: 'Ativo',
    affiliationType: 'professor_ilu',
    originInstitution: 'Ilu Academy — Corpo Docente Residente',
    credentialsLabel: 'Bailarina Clássica & Coreógrafa Contemporânea · 14 anos de ensino',
    bio: 'Lidera as linhas de iniciação clássica infantil, dança contemporânea e consciência postural, promovendo fluidez, alinhamento articular e expressão artística.',
  },
  {
    id: 'inst_03',
    name: 'Contramestre Benguela (Carlos Neto)',
    title: 'Contramestre — Capoeira Kids & Percussão',
    specialty: 'Capoeira Kids (4 aos 8 anos), Berimbau, Atabaque & Pandeiro',
    activeClassesCount: 5,
    monthlyHonorariumKwanza: 210000,
    erpStaffCode: 'CAL-RH-003',
    status: 'Ativo',
    affiliationType: 'professor_ilu',
    originInstitution: 'Ilu Academy — Corpo Docente Residente',
    credentialsLabel: 'Especialista em Psicomotricidade Infantil & Percussão Tradicional',
    bio: 'Responsável pela iniciação lúdica e musical das turmas infantis, desenvolvendo coordenação motora, ritmo, disciplina e espírito de equipa desde a primeira infância.',
  },
  {
    id: 'inst_04',
    name: 'Prof. Domingos Cazenga',
    title: 'Professor Sénior — Kuduro-Afrohouse, Hip-Hop Teens & Kizomba',
    specialty: 'Kuduro - Afrohouse, Hip-Hop Teens & Kizomba',
    activeClassesCount: 6,
    monthlyHonorariumKwanza: 215000,
    erpStaffCode: 'CAL-RH-004',
    status: 'Ativo',
    affiliationType: 'professor_ilu',
    originInstitution: 'Ilu Academy — Corpo Docente Residente',
    credentialsLabel: 'Coreógrafo de Danças Urbanas & Matrizes Angolanas',
    bio: 'Conecta a vitalidade das danças urbanas de Luanda à técnica de isolamento corporal, musicalidade, semba/kizomba e preparação coreográfica para jovens e adultos.',
  },
];

export const INITIAL_PARTNER_INSTRUCTORS: InstructorRecord[] = [
  {
    id: 'inst_parc_01',
    name: 'Mestre Arraia (João Baptista)',
    title: 'Mestre Parceiro Convidado — Rodas, Batizados & Fundamentos',
    specialty: 'Rodas de Intercâmbio, Toques Tradicionais, Bancas de Graduação & Troca de Cordas',
    activeClassesCount: 3,
    monthlyHonorariumKwanza: 0,
    erpStaffCode: 'PARC-EXT-001',
    status: 'Convidado / Intercâmbio',
    affiliationType: 'professor_parceiro',
    originInstitution: 'Escola de Capoeira Rabo de Arraia',
    credentialsLabel: 'Mestre Fundador · Escola de Capoeira Rabo de Arraia',
    bio: 'Parceiro pedagógico e cultural da Ilu Academy em rodas conjuntas de sábado, seminários de vadiação e bancas examinadoras dos batizados e trocas de cordas.',
  },
  {
    id: 'inst_parc_02',
    name: 'Prof.ª Indira Kassoma',
    title: 'Professora Parceira — Laboratório Afro-Contemporâneo',
    specialty: 'Dança Afro-Contemporânea, Expressão Corporal & Improvisação de Solo',
    activeClassesCount: 2,
    monthlyHonorariumKwanza: 0,
    erpStaffCode: 'PARC-EXT-002',
    status: 'Convidado / Intercâmbio',
    affiliationType: 'professor_parceiro',
    originInstitution: 'Coletivo Cultural Nzila Dança',
    credentialsLabel: 'Coreógrafa Convidada · Intercâmbio Artístico',
    bio: 'Colabora em oficinas trimestrais e residências coreográficas que cruzam matrizes tradicionais angolanas com a linguagem contemporânea.',
  },
  {
    id: 'inst_parc_03',
    name: 'Mestre Kituxi (Manuel Lourenço)',
    title: 'Mestre Percussionista Parceiro — Ritmos & Luthieria',
    specialty: 'Luthieria de Berimbaus, Afinação de Atabaque, Pandeiro & Polirritmia',
    activeClassesCount: 2,
    monthlyHonorariumKwanza: 0,
    erpStaffCode: 'PARC-EXT-003',
    status: 'Convidado / Intercâmbio',
    affiliationType: 'professor_parceiro',
    originInstitution: 'Núcleo de Percussão Tradicional Ngoma Luanda',
    credentialsLabel: 'Mestre Luthier & Percussionista Tradicional',
    bio: 'Conduz clínicas práticas de construção artesanal de berimbaus, cantigas de roda e formação rítmica complementar para alunos e instrutores.',
  },
];

export const INITIAL_PARTNER_INSTITUTIONS: PartnerInstitutionRecord[] = [
  {
    id: 'inst_parceira_rabo_de_arraia',
    name: 'Escola de Capoeira Rabo de Arraia',
    categoryLabel: 'Escola Parceira de Capoeira & Tradição',
    disciplineFocus: 'Capoeira, Rodas de Intercâmbio, Batizados & Preservação Cultural',
    location: 'Luanda, Angola',
    description:
      'Instituição irmã dedicada ao ensino autêntico da Capoeira, preservação dos fundamentos da roda, cantigas tradicionais e formação humana através da arte-luta.',
    collaborationScope:
      'Co-organização de Rodas de Intercâmbio, presença no Conselho de Mestres em Batizados e Trocas de Cordas, e oficinas técnicas conjuntas.',
    nonClientRelationBadge: 'Instituição Parceira Cultural & Pedagógica (Não-Cliente)',
    featured: true,
    sinceLabel: 'Parceria Cultural Ativa',
    logoOrImageUrl: RDA_CAPOEIRA_LOGO_URL,
  },
  {
    id: 'inst_parceira_nzila_danca',
    name: 'Coletivo Cultural Nzila Dança',
    categoryLabel: 'Coletivo Coreográfico & Residência Artística',
    disciplineFocus: 'Dança Contemporânea, Afro-Fusão & Mostra de Jovens Coreógrafos',
    location: 'Luanda, Angola',
    description:
      'Plataforma cultural independente focada na pesquisa de movimento, formação artística e intercâmbio entre escolas de dança e companhias de Luanda.',
    collaborationScope:
      'Mostras coreográficas anuais partilhadas, laboratórios de criação artística e intercâmbio de professores convidados.',
    nonClientRelationBadge: 'Instituição Parceira Artística (Não-Cliente)',
    featured: false,
    sinceLabel: 'Intercâmbio Coreográfico',
  },
  {
    id: 'inst_parceira_ngoma_luanda',
    name: 'Núcleo de Percussão Tradicional Ngoma Luanda',
    categoryLabel: 'Associação Cultural & Património Musical',
    disciplineFocus: 'Percussão Tradicional, Luthieria de Berimbaus & Ritmos de Angola',
    location: 'Kilamba & Luanda, Angola',
    description:
      'Associação cultural sem fins comerciais dedicada à preservação dos instrumentos tradicionais angolanos, fabrico artesanal de berimbaus e ensino da polirritmia.',
    collaborationScope:
      'Oficinas de toque e fabrico de instrumentos, apoio acústico nas rodas sazonais e formação musical dos alunos da academia.',
    nonClientRelationBadge: 'Instituição Parceira Cultural (Não-Cliente)',
    featured: false,
    sinceLabel: 'Preservação Musical',
  },
];

export const INITIAL_STUDENT_TESTIMONIALS: StudentTestimonialRecord[] = [
  {
    id: 'test_01_kianda',
    authorName: 'Kianda Sebastião',
    authorRoleLabel: 'Aluna Adulta · 2 anos na Ilu Academy',
    modalityLabel: 'Capoeira Adulto & Flexibilidade',
    quote:
      'Entrei na Ilu Academy para melhorar a postura e aliviar o stress do dia a dia, e encontrei uma verdadeira comunidade. O acompanhamento do Mestre Kalunga e da Prof.ª Nayara transformou a minha mobilidade e energia.',
    rating: 5,
    dateLabel: 'Nov 2026',
    highlightBadge: 'Mobilidade & Vitalidade',
  },
  {
    id: 'test_02_encarregados',
    authorName: 'Eng.º Mateus & Dra. Carla Lourenço',
    authorRoleLabel: 'Encarregados de Educação (Alunos de 5 e 11 anos)',
    modalityLabel: 'Baby Ballet & Capoeira Juvenil',
    quote:
      'A evolução dos nossos filhos na coordenação motora, disciplina e autoconfiança foi extraordinária. Adoram as aulas do Contramestre Benguela e da Prof.ª Nayara, e as rodas conjuntas com a Escola de Capoeira Rabo de Arraia são sempre momentos inesquecíveis.',
    rating: 5,
    dateLabel: 'Nov 2026',
    highlightBadge: 'Famílias & Crescimento Saudável',
  },
  {
    id: 'test_03_yolanda',
    authorName: 'Yolanda Muhongo',
    authorRoleLabel: 'Aluna Adulta · Turma Reduzida',
    modalityLabel: 'Dança Contemporânea & High Heels',
    quote:
      'As turmas limitadas a 10 alunos fazem toda a diferença. Os professores corrigem cada detalhe técnico com cuidado e o ambiente do estúdio no Kilamba transmite uma serenidade e motivação únicas.',
    rating: 5,
    dateLabel: 'Out 2026',
    highlightBadge: 'Atenção Personalizada',
  },
  {
    id: 'test_04_bruno',
    authorName: 'Bruno Kiala',
    authorRoleLabel: 'Aluno Juvenil (16 anos)',
    modalityLabel: 'Kuduro-Afrohouse & Hip-Hop Teens',
    quote:
      'As aulas com o Prof. Domingos Cazenga puxam pelo nosso ritmo, resistência e criatividade. Aprendemos a respeitar a cultura da dança e ganhámos muita confiança nas mostras coreográficas da academia.',
    rating: 5,
    dateLabel: 'Out 2026',
    highlightBadge: 'Expressão & Ritmo Jovem',
  },
];

export interface ProgressMilestone {
  id: string;
  dateLabel: string;
  title: string;
  category: 'Graduação / Corda' | 'Domínio Musical' | 'Técnica Corporal' | 'Avaliação Mensal';
  instructor: string;
  scorePercent: number;
  notes: string;
}

export const STUDENT_PROGRESS_HISTORY: ProgressMilestone[] = [
  {
    id: 'prog_1',
    dateLabel: '14 Nov 2026',
    title: 'Avaliação Técnica: Toque de São Bento Grande & Floreios de Solo',
    category: 'Domínio Musical',
    instructor: 'Mestre Kalunga',
    scorePercent: 94,
    notes:
      'Sustentou o ritmo na bateria com Berimbau Gunga, Médio e Viola durante 25 minutos de roda e executou macaco e au batido com controlo.',
  },
  {
    id: 'prog_2',
    dateLabel: '28 Out 2026',
    title: 'Mostra Coreográfica: Dança Contemporânea & Kuduro-Afrohouse',
    category: 'Técnica Corporal',
    instructor: 'Prof.ª Nayara Muhongo',
    scorePercent: 91,
    notes: 'Transições fluidas de solo e excelente projeção espacial em grupo.',
  },
  {
    id: 'prog_3',
    dateLabel: '15 Ago 2026',
    title: 'Exames e Eventos — Elevação para Corda Verde e Amarela',
    category: 'Graduação / Corda',
    instructor: 'Mestre Kalunga & Convidados',
    scorePercent: 96,
    notes: 'Exame técnico aprovado com distinção perante o conselho de mestres da academia.',
  },
];

// GESTOR DE SALA UNIFICADO — RESERVAS INICIAIS (BLOQUEIAM SOBRE-ARRENDAMENTO)
export const DEFAULT_ROOM_BOOKING_DATE_ISO = '2026-12-04'; // Sexta-feira

export const INITIAL_ROOM_RESERVATIONS: RoomReservation[] = [
  {
    id: 'rm_seed_arrend_01',
    dateIso: DEFAULT_ROOM_BOOKING_DATE_ISO,
    slotId: '10:20-11:20',
    timeRange: '10:20 – 11:20',
    roomName: STUDIO_ROOM_NAME,
    serviceType: 'arrendamento',
    title: 'Ensaio Coreográfico — Companhia Kilamba Dança',
    bookedByName: 'Companhia Kilamba',
    status: 'confirmado',
  },
  {
    id: 'rm_seed_pers_02',
    dateIso: DEFAULT_ROOM_BOOKING_DATE_ISO,
    slotId: '12:30-13:30',
    timeRange: '12:30 – 13:30',
    roomName: STUDIO_ROOM_NAME,
    serviceType: 'plano_personalizado',
    title: 'Plano Personalizado 1-on-1 — Flexibilidade & Mobilidade',
    bookedByName: 'Kianda Sebastião',
    status: 'confirmado',
  },
];

