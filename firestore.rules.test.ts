import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatKwanza,
  calculateCartSubtotal,
  calculateEnrollmentCheckoutBreakdown,
  calculateLateTuitionPenalty,
  evaluateSeasonalServiceAvailability,
  ENROLLMENT_FEE_KWANZA,
  ANNUAL_INSURANCE_FEE_KWANZA,
  LATE_TUITION_PENALTY_KWANZA,
  LATE_TUITION_GRACE_DAYS,
  generateMulticaixaReference,
  computeAttendanceSummary,
  buildStudentQrPayload,
  buildCalungasoftSyncPayload,
  evaluateFirestoreRuleCheck,
  resolveUserRoleFromEmail,
  evaluateAccessPermissions,
  canAccessBackofficeModule,
  DEFAULT_ADMIN_GOOGLE_EMAIL,
  DEFAULT_ADMIN_GOOGLE_SESSION,
  SOCIAL_AUTH_PROVIDERS,
  buildSocialOAuthAuthorizationUrl,
  createSocialUserSession,
  calculateTuitionPackageQuote,
  MAX_CLASS_CAPACITY,
  resolveTurmaAllocationForService,
  validatePackageModalitySelection,
  separatePlansAndArticles,
  categorizePlansByAgeGroup,
  filterPlansByWellnessPillar,
  getRecommendedUniformForPlan,
  updateSiteProductContent,
  updateHeroSlideContent,
  getRentalSlotsForDate,
  checkRoomSlotConflicts,
  reserveRoomSlotsAtomically,
  calculateInstitutionalLogisticsCosts,
  validateInstitutionalPartnerProfile,
  filterStoreArticlesBySpecialty,
  normalizeSafeExternalUrl,
  buildWhatsAppExternalUrl,
  buildSocialProfileExternalUrl,
  buildErpSyncPayload,
  buildErpCampaignPricingRules,
  buildCarouselSlideFromCampaign,
  mergeCampaignsIntoHeroSlides,
  evaluateCampaignScheduleStatus,
  INITIAL_GRADUATION_LEVELS,
  filterStudentsForBackoffice,
  addGraduationLevel,
  removeGraduationLevel,
  updateStudentAcademicRecord,
  validateFirstEnrollmentProfiles,
  calculateTuitionPeriodRenewalQuote,
  resolveAutoGroupDiscountForCount,
  resolvePaymentPeriodConfig,
  partitionInstructorsByAffiliation,
  createStudentTestimonialRecord,
  resolveInstructorClassesAndPlans,
  getHomeFeaturedTestimonials,
  createPartnerInstitutionRecord,
  toggleTestimonialApproval,
  toggleTestimonialHomeFeature,
  FAQ_CATEGORIES,
  INITIAL_FAQ_ITEMS,
  filterFaqItems,
  createFaqItemRecord,
  toggleFaqItemPublished,
  ANGOLA_DATA_PROTECTION_LAW_REF,
  validateLegalConsents,
  MAX_PRODUCT_IMAGES,
  getProductGalleryImages,
  addProductImage,
  updateProductImageAt,
  removeProductImageAt,
  setPrimaryProductImage,
  buildCampaignShareUrl,
  buildCampaignSocialShareKit,
  buildSeoMetadataForView,
  resolvePlanVideoMedia,
  hasActivePlanVideo,
  ERP_PROVIDER_PRESETS,
  type ProductItem,
  type CollaboratorAccount,
} from './src/utils/academyLogic';
import {
  INITIAL_SCHEDULE,
  CATALOG_PRODUCTS,
  SITE_VIDEO_PRESETS,
  ILU_HERO_CAROUSEL_SLIDES,
  HERO_IMAGE_URL,
  PROMOTION_CAMPAIGNS,
  TUITION_PACKAGES,
  INITIAL_COLLABORATORS,
  INITIAL_SITE_CONTENT,
  DEFAULT_ROOM_BOOKING_DATE_ISO,
  INITIAL_ROOM_RESERVATIONS,
  INITIAL_STUDENTS_ATTENDANCE,
  INITIAL_INSTRUCTORS,
  INITIAL_PARTNER_INSTRUCTORS,
  INITIAL_PARTNER_INSTITUTIONS,
  INITIAL_STUDENT_TESTIMONIALS,
} from './src/data/seedData';

const SERVER_NOW = '2026-11-17T04:00:00.000Z';

test('Catalog Separation, Age Categorization, Hero Carousel, Smart Uniform Cross-Sell & Ilu Wellness Pillars (Corpo & Mente)', () => {
  // Verify Hero Carousel has video and image slides and exact Kilamba Hokavango first message
  assert.ok(ILU_HERO_CAROUSEL_SLIDES.length >= 4);
  assert.ok(ILU_HERO_CAROUSEL_SLIDES.some((s) => s.mediaType === 'video'));
  assert.ok(ILU_HERO_CAROUSEL_SLIDES.some((s) => s.mediaType === 'image'));
  assert.match(
    ILU_HERO_CAROUSEL_SLIDES[0].message,
    /A Ilu Academy é o seu destino de vitalidade, equilíbrio e bem-estar na Centralidade do Kilamba, no Centro Comercial Hokavango \(Bloco S, Loja 4\)/
  );

  const {
    classPlans,
    complementaryServices,
    avulsoExperiences,
    spaceRentalServices,
    seasonalServices,
    enrollmentAndPenaltyFees,
    storeArticles,
  } = separatePlansAndArticles(CATALOG_PRODUCTS);
  assert.equal(classPlans.length, 14);
  assert.equal(complementaryServices.length, 8);
  assert.equal(avulsoExperiences.length, 3); // Aula avulso, Aula privada, Aula experimental
  assert.equal(spaceRentalServices.length, 1); // Arrendamento de Espaço (classificação própria)
  assert.equal(seasonalServices.length, 1); // Exames e Eventos Sazonais
  assert.equal(enrollmentAndPenaltyFees.length, 3); // Inscrição, Atraso > 5 dias, Seguro Anual
  assert.equal(storeArticles.length, 21);

  const byAge = categorizePlansByAgeGroup(classPlans);
  assert.equal(byAge.criancas.length, 3);
  assert.equal(byAge.juvenis.length, 3);
  assert.equal(byAge.adultos.length, 8);

  // Every class plan has a defined Ilu Corpo & Mente wellness pillar, benefit, and recommended uniform cross-sell
  assert.ok(classPlans.every((p) => Boolean(p.wellnessPillar && p.mindBodyBenefit)));
  for (const plan of classPlans) {
    const rec = getRecommendedUniformForPlan(plan, storeArticles);
    assert.ok(rec, `Expected recommended uniform for ${plan.name}`);
  }

  const capoeiraKidsPlan = classPlans.find((p) => p.id === 'srv_10_capoeira_kids')!;
  assert.equal(
    getRecommendedUniformForPlan(capoeiraKidsPlan, storeArticles)?.id,
    'art_04_kit_capoeira'
  );

  const babyBalletPlan = classPlans.find((p) => p.id === 'srv_03_baby_ballet')!;
  assert.equal(
    getRecommendedUniformForPlan(babyBalletPlan, storeArticles)?.id,
    'art_10_fatos_ballet'
  );

  const kpopPlan = classPlans.find((p) => p.id === 'srv_05_kpop_teens')!;
  assert.equal(
    getRecommendedUniformForPlan(kpopPlan, storeArticles)?.id,
    'art_07_tenis'
  );

  assert.equal(
    filterPlansByWellnessPillar(classPlans, 'mobilidade_longevidade').length,
    2
  );
  assert.equal(
    filterPlansByWellnessPillar(classPlans, 'mente_expressao').length,
    3
  );
  assert.equal(
    filterPlansByWellnessPillar(classPlans, 'energia_vitalidade').length,
    3
  );
  assert.equal(
    filterPlansByWellnessPillar(classPlans, 'desenvolvimento_jovem').length,
    6
  );
});

test('Ilu Domain Rules: Enrollment Fee (15k) vs Avulso Exemption, Annual Insurance (18k), Late Penalty (> 5 days = 5k), Space Rental Classification & Seasonal Exams/Events', () => {
  const {
    classPlans,
    avulsoExperiences,
    spaceRentalServices,
    seasonalServices,
  } = separatePlansAndArticles(CATALOG_PRODUCTS);

  const infantilPlan = classPlans.find((p) => p.id === 'srv_03_baby_ballet')!; // 30,000 AKZ
  const experimentalAvulso = avulsoExperiences.find((p) => p.id === 'srv_17_aula_experimental')!; // 4,000 AKZ
  const spaceRental = spaceRentalServices[0]!; // 31,250 AKZ
  const seasonalExam = seasonalServices[0]!; // 25,000 AKZ

  // 1. Class Enrollment (1ª Matrícula): automatically associates Inscrição (15,000) + Seguro Anual (18,000) = +33,000 AKZ
  const firstEnrollmentBreakdown = calculateEnrollmentCheckoutBreakdown({
    items: [{ cartItemId: 'c1', product: infantilPlan, quantity: 1 }],
    enrollmentRegime: 'primeira_matricula',
  });
  assert.equal(firstEnrollmentBreakdown.hasClassEnrollment, true);
  assert.equal(firstEnrollmentBreakdown.enrollmentFeeKwanza, ENROLLMENT_FEE_KWANZA);
  assert.equal(firstEnrollmentBreakdown.annualInsuranceFeeKwanza, ANNUAL_INSURANCE_FEE_KWANZA);
  assert.equal(firstEnrollmentBreakdown.latePenaltyKwanza, 0);
  assert.equal(firstEnrollmentBreakdown.totalKwanza, 30000 + 15000 + 18000);

  // 2. Class Enrollment (Renovação Anual após 1 Ano): 0 Inscrição + 18,000 Seguro Anual
  const annualRenewalBreakdown = calculateEnrollmentCheckoutBreakdown({
    items: [{ cartItemId: 'c1', product: infantilPlan, quantity: 1 }],
    enrollmentRegime: 'renovacao_anual',
  });
  assert.equal(annualRenewalBreakdown.enrollmentFeeKwanza, 0);
  assert.equal(annualRenewalBreakdown.annualInsuranceFeeKwanza, ANNUAL_INSURANCE_FEE_KWANZA);
  assert.equal(annualRenewalBreakdown.totalKwanza, 30000 + 18000);

  // 3. Experiências Avulso & Arrendamento de Espaço: NEVER associate Inscrição (0) or Seguro Anual (0)
  const avulsoBreakdown = calculateEnrollmentCheckoutBreakdown({
    items: [
      { cartItemId: 'a1', product: experimentalAvulso, quantity: 1 },
      { cartItemId: 'r1', product: spaceRental, quantity: 2 },
    ],
    enrollmentRegime: 'primeira_matricula',
  });
  assert.equal(avulsoBreakdown.hasClassEnrollment, false);
  assert.equal(avulsoBreakdown.hasOnlyNonEnrollmentItems, true);
  assert.equal(avulsoBreakdown.enrollmentFeeKwanza, 0);
  assert.equal(avulsoBreakdown.annualInsuranceFeeKwanza, 0);
  assert.equal(avulsoBreakdown.latePenaltyKwanza, 0);
  assert.equal(avulsoBreakdown.totalKwanza, 4000 + 31250 * 2);

  // 4. Late Tuition Penalty (> 5 days): 3 days or 5 days -> 0 AKZ; 6 days or 10 days -> +5,000 AKZ
  assert.equal(LATE_TUITION_GRACE_DAYS, 5);
  const withinGrace3 = calculateLateTuitionPenalty(50000, 3);
  assert.equal(withinGrace3.isPenaltyApplied, false);
  assert.equal(withinGrace3.penaltyKwanza, 0);
  assert.equal(withinGrace3.totalDueKwanza, 50000);

  const exactGrace5 = calculateLateTuitionPenalty(50000, 5);
  assert.equal(exactGrace5.isPenaltyApplied, false);
  assert.equal(exactGrace5.penaltyKwanza, 0);

  const overdue10 = calculateLateTuitionPenalty(50000, 10);
  assert.equal(overdue10.isPenaltyApplied, true);
  assert.equal(overdue10.penaltyKwanza, LATE_TUITION_PENALTY_KWANZA);
  assert.equal(overdue10.totalDueKwanza, 55000);

  // 5. Seasonal Exams & Events: available ONLY in specific seasonal months (July=7, Nov=11, Dec=12), blocked in March=3
  const novSeason = evaluateSeasonalServiceAvailability(seasonalExam, 11);
  assert.equal(novSeason.isSeasonal, true);
  assert.equal(novSeason.isAvailable, true);

  const julSeason = evaluateSeasonalServiceAvailability(seasonalExam, 7);
  assert.equal(julSeason.isAvailable, true);

  const marOffSeason = evaluateSeasonalServiceAvailability(seasonalExam, 3);
  assert.equal(marOffSeason.isSeasonal, true);
  assert.equal(marOffSeason.isAvailable, false);
});

const sampleUniform: ProductItem = {
  id: 'art_04_kit_capoeira',
  sku: 'ART-004',
  name: 'kit - uniforme capoeira',
  category: 'uniformes',
  categoryLabel: 'Artigo Nº 4 · Kit Completo (Unt)',
  priceKwanza: 25000,
  description: 'Kit completo de uniforme de Capoeira (Abadá + T-shirt + Corda).',
  imageUrl: '/src/assets/images/product_abada_uniforme_1794918067314.jpg',
  stockStatus: 'Em Stock',
  customizable: true
};

test('Turma Capacity (10 elements) & Modality-Schedule Allocation: Routes full Turma 1 (10/10) to Turma 2 and validates Simples (1) vs Duplo (2)', () => {
  assert.equal(MAX_CLASS_CAPACITY, 10);
  assert.ok(INITIAL_SCHEDULE.every((cls) => cls.capacity === 10));

  // Flexibilidade & Mobilidade: Turma 1 is 10/10 full -> automatically indicates Turma 2 (6/10)
  const flexRes = resolveTurmaAllocationForService(
    'srv_01_flexibilidade',
    INITIAL_SCHEDULE,
    'flexibilidade'
  );
  assert.equal(flexRes.isPrimaryFull, true);
  assert.equal(flexRes.recommendedCohort?.id, 'cls_flex_t2');
  assert.match(flexRes.scheduleSummaryLabel, /Turma 2/);

  // Capoeira Juvenil: Turma 1 has 7/10 enrolled (3 spots open) -> indicates Turma Juvenil
  const capJuvRes = resolveTurmaAllocationForService(
    'srv_11_capoeira_juvenil',
    INITIAL_SCHEDULE,
    'capoeira_juvenil'
  );
  assert.equal(capJuvRes.isPrimaryFull, false);
  assert.equal(capJuvRes.totalSpotsRemaining, 3);

  // Package Modality Selection Validation: Simples requires 1, Duplo requires 2 distinct
  assert.equal(
    validatePackageModalitySelection('simples', ['srv_13_capoeira_adulto']).valid,
    true
  );
  assert.equal(
    validatePackageModalitySelection('duplo', ['srv_13_capoeira_adulto']).valid,
    false
  );
  assert.equal(
    validatePackageModalitySelection('duplo', [
      'srv_13_capoeira_adulto',
      'srv_01_flexibilidade',
    ]).valid,
    true
  );
});

test('Official Pricing Matrix: Packages (Simples 25k, Duplo 40k, Livre 50k), Group (Par 5% = 23.750 AKZ), Period & Campaign discounts', () => {
  // 1. Simples + Par (-5%) + Mensal (0%) -> 23 750 AKZ
  const parQuote = calculateTuitionPackageQuote({
    baseMonthlyKwanza: 25000,
    monthsCount: 1,
    groupDiscountPercent: 5.0,
    periodDiscountPercent: 0.0,
    suspensionPolicy: 'Sem suspensão'
  });
  assert.equal(parQuote.effectiveMonthlyKwanza, 23750);
  assert.equal(parQuote.finalTotalKwanza, 23750);

  // 2. Duplo (40 000 AKZ) + Individual (0%) + Semestral (6 meses, -15%, Suspensão por 15 dias) -> 34 000 AKZ/mês * 6 = 204 000 AKZ
  const semestralDuplo = calculateTuitionPackageQuote({
    baseMonthlyKwanza: 40000,
    monthsCount: 6,
    groupDiscountPercent: 0.0,
    periodDiscountPercent: 15.0,
    suspensionPolicy: 'Suspensão por 15 dias'
  });
  assert.equal(semestralDuplo.effectiveMonthlyKwanza, 34000);
  assert.equal(semestralDuplo.finalTotalKwanza, 204000);
  assert.equal(semestralDuplo.suspensionPolicy, 'Suspensão por 15 dias');

  // 3. Livre (50 000 AKZ) + Campanha Aniversário Ilu (-50%) -> 25 000 AKZ
  const iluPromo = calculateTuitionPackageQuote({
    baseMonthlyKwanza: 50000,
    monthsCount: 1,
    groupDiscountPercent: 0.0,
    periodDiscountPercent: 0.0,
    campaignDiscountPercent: 50.0
  });
  assert.equal(iluPromo.effectiveMonthlyKwanza, 25000);
  assert.equal(iluPromo.finalTotalKwanza, 25000);
});

test('Auth & RBAC Gate: Visitors can select products, but checkout requires login; only collaborators and admins can access backoffice', () => {
  // 1. Visitor (unauthenticated)
  const visitorPerms = evaluateAccessPermissions(null);
  assert.equal(visitorPerms.canSelectProducts, true);
  assert.equal(visitorPerms.canCompleteCheckout, false);
  assert.equal(visitorPerms.canAccessBackoffice, false);

  // 2. Student logged in
  const studentRole = resolveUserRoleFromEmail('mateus.kassoma@ginga.ao');
  assert.equal(studentRole, 'aluno');
  const studentPerms = evaluateAccessPermissions({
    uid: 'stu_01',
    email: 'mateus.kassoma@ginga.ao',
    displayName: 'Mateus Kassoma',
    phone: '+244 923 410 882',
    role: studentRole,
    authMethod: 'credenciais'
  });
  assert.equal(studentPerms.canSelectProducts, true);
  assert.equal(studentPerms.canCompleteCheckout, true);
  assert.equal(studentPerms.canAccessStudentArea, true);
  assert.equal(studentPerms.canAccessBackoffice, false);

  // 3. Collaborator (Professor / Staff) logged in
  const collabRole = resolveUserRoleFromEmail('mestre.kalunga@ginga.ao');
  assert.equal(collabRole, 'colaborador');
  const collabPerms = evaluateAccessPermissions({
    uid: 'col_01',
    email: 'mestre.kalunga@ginga.ao',
    displayName: 'Mestre Kalunga',
    phone: '+244 923 000 111',
    role: collabRole,
    authMethod: 'credenciais'
  });
  assert.equal(collabPerms.canSelectProducts, true);
  assert.equal(collabPerms.canCompleteCheckout, true);
  assert.equal(collabPerms.canAccessBackoffice, true);
  assert.equal(collabPerms.canManageAttendanceAndClasses, true);
  assert.equal(collabPerms.canReconcileMulticaixaOrders, true);
  assert.equal(collabPerms.canManageErpAndPayroll, false);
  assert.equal(collabPerms.canManageStaffAccess, false);
  assert.equal(
    canAccessBackofficeModule(
      {
        uid: 'col_01',
        email: 'mestre.kalunga@ginga.ao',
        displayName: 'Mestre Kalunga',
        phone: '+244 923 000 111',
        role: collabRole,
        authMethod: 'credenciais',
      },
      'operacao_pedagogica'
    ).allowed,
    true
  );
  assert.equal(
    canAccessBackofficeModule(
      {
        uid: 'col_01',
        email: 'mestre.kalunga@ginga.ao',
        displayName: 'Mestre Kalunga',
        phone: '+244 923 000 111',
        role: collabRole,
        authMethod: 'credenciais',
      },
      'erp_acessos_admin'
    ).allowed,
    false
  );

  // 4. Default Google Administrator (alsoncomboio@gmail.com)
  assert.equal(DEFAULT_ADMIN_GOOGLE_SESSION.email, DEFAULT_ADMIN_GOOGLE_EMAIL);
  assert.equal(DEFAULT_ADMIN_GOOGLE_SESSION.role, 'admin');
  assert.equal(DEFAULT_ADMIN_GOOGLE_SESSION.authMethod, 'google');
  const adminRole = resolveUserRoleFromEmail('alsoncomboio@gmail.com', 'google');
  assert.equal(adminRole, 'admin');
  const adminPerms = evaluateAccessPermissions(DEFAULT_ADMIN_GOOGLE_SESSION);
  assert.equal(adminPerms.canSelectProducts, true);
  assert.equal(adminPerms.canCompleteCheckout, true);
  assert.equal(adminPerms.canAccessBackoffice, true);
  assert.equal(adminPerms.canManageErpAndPayroll, true);
  assert.equal(adminPerms.canManageStaffAccess, true);
  assert.equal(
    canAccessBackofficeModule(DEFAULT_ADMIN_GOOGLE_SESSION, 'erp_acessos_admin').allowed,
    true
  );

  // 5. Social Authentication & Registration (Google, Facebook, Instagram, TikTok)
  assert.deepEqual(
    SOCIAL_AUTH_PROVIDERS.map((p) => p.id),
    ['google', 'facebook', 'instagram', 'tiktok']
  );

  const callbackUri =
    'https://ais-dev-a6gutj5le5qytfhmssxzre-525335358324.europe-west1.run.app/auth/callback';

  const fbAuthUrl = buildSocialOAuthAuthorizationUrl({
    provider: 'facebook',
    redirectUri: callbackUri,
  });
  assert.match(fbAuthUrl, /facebook\.com\/v19\.0\/dialog\/oauth/);
  assert.ok(fbAuthUrl.includes(encodeURIComponent(callbackUri)));

  const igAuthUrl = buildSocialOAuthAuthorizationUrl({
    provider: 'instagram',
    redirectUri: callbackUri,
  });
  assert.match(igAuthUrl, /api\.instagram\.com\/oauth\/authorize/);

  const ttAuthUrl = buildSocialOAuthAuthorizationUrl({
    provider: 'tiktok',
    redirectUri: callbackUri,
  });
  assert.match(ttAuthUrl, /tiktok\.com\/v2\/auth\/authorize/);
  assert.match(ttAuthUrl, /client_key=/);

  const googleAdminSession = createSocialUserSession({
    provider: 'google',
    mode: 'login',
  });
  assert.equal(googleAdminSession.email, DEFAULT_ADMIN_GOOGLE_EMAIL);
  assert.equal(googleAdminSession.role, 'admin');
  assert.equal(googleAdminSession.authMethod, 'google');

  const fbStudentSession = createSocialUserSession({
    provider: 'facebook',
    mode: 'login',
    handleOrEmail: 'kianda.sebastiao@facebook.com',
  });
  assert.equal(fbStudentSession.authMethod, 'facebook');
  assert.equal(fbStudentSession.role, 'aluno');

  const igStudentSession = createSocialUserSession({
    provider: 'instagram',
    mode: 'logon',
    handleOrEmail: '@mateus.ilu.capoeira',
    displayName: 'Mateus Kassoma',
  });
  assert.equal(igStudentSession.authMethod, 'instagram');
  assert.equal(igStudentSession.role, 'aluno');
  assert.equal(igStudentSession.displayName, 'Mateus Kassoma');
  assert.equal(igStudentSession.socialHandle, '@mateus.ilu.capoeira');

  const ttStudentSession = createSocialUserSession({
    provider: 'tiktok',
    mode: 'logon',
    handleOrEmail: '@edmilson.trovao',
  });
  assert.equal(ttStudentSession.authMethod, 'tiktok');
  assert.equal(ttStudentSession.role, 'aluno');
  assert.equal(ttStudentSession.socialHandle, '@edmilson.trovao');
  assert.match(ttStudentSession.displayName, /TikTok/);
});

test('Business Logic: Cart subtotal includes custom nickname embroidery fee (+2.500 AKZ)', () => {
  const withoutCustom = calculateCartSubtotal([
    { cartItemId: '1', product: sampleUniform, quantity: 2 }
  ]);
  assert.equal(withoutCustom, 50000);

  const withCustom = calculateCartSubtotal([
    { cartItemId: '2', product: sampleUniform, quantity: 2, customNickname: 'Trovão' }
  ]);
  assert.equal(withCustom, 55000);
});

test('Business Logic: Multicaixa reference generator creates 9-digit formatted reference and ERP invoice code', () => {
  const ref = generateMulticaixaReference('ORD-904128', 35000);
  assert.equal(ref.entity, '00842');
  assert.equal(ref.reference.length, 9);
  assert.match(ref.formattedReference, /^\d{3} \d{3} \d{3}$/);
  assert.equal(ref.amountKwanza, 35000);
  assert.match(ref.erpDraftNumber, /^FT CAL-2026\/\d{5}$/);
  assert.ok(formatKwanza(ref.amountKwanza).includes('AKZ'));
});

test('Business Logic: Attendance summary and QR payload reflect student status accurately', () => {
  const summary = computeAttendanceSummary(18, 20);
  assert.equal(summary.percentage, 90);
  assert.equal(summary.statusLabel, 'Excelente');
  assert.equal(summary.eligibleForBatizado, true);

  const qrRaw = buildStudentQrPayload({
    studentCode: 'GR-2026-089',
    displayName: 'Mateus Kassoma (Relâmpago)',
    graduationCord: 'Corda Verde e Amarela — Aluno Graduado',
    tuitionStatus: 'regular'
  });
  const parsed = JSON.parse(qrRaw);
  assert.equal(parsed.gateAccess, 'AUTORIZADO');
  assert.equal(parsed.code, 'GR-2026-089');

  const syncPayload = buildCalungasoftSyncPayload({
    syncType: 'facturacao_multicaixa',
    recordsCount: 14,
    totalAmountKwanza: 485000
  });
  assert.equal(syncPayload.endpoint, '/api/v2/calungasoft/billing/multicaixa-sync');
  assert.equal(syncPayload.recordsCount, 14);
});

test('Dirty Dozen #1: Shadow Field Injection on UserProfile returns PERMISSION_DENIED', () => {
  const res = evaluateFirestoreRuleCheck({
    collection: 'users',
    operation: 'create',
    docId: 'uid_student_1',
    auth: { uid: 'uid_student_1', email: 'aluno@ginga.ao', emailVerified: true },
    serverTimeIso: SERVER_NOW,
    incomingData: {
      uid: 'uid_student_1',
      displayName: 'João Silva',
      studentCode: 'GR-2026-01',
      graduationCord: 'Crua',
      modality: 'Capoeira Regional',
      tuitionStatus: 'regular',
      createdAt: SERVER_NOW,
      updatedAt: SERVER_NOW,
      isAdmin: true // Ghost field
    }
  });
  assert.equal(res.allowed, false);
  assert.match(res.reason, /PERMISSION_DENIED/);
});

test('Dirty Dozen #2: Unverified Admin Email Spoof returns PERMISSION_DENIED', () => {
  const res = evaluateFirestoreRuleCheck({
    collection: 'erpSyncLogs',
    operation: 'get',
    docId: 'log_01',
    auth: { uid: 'uid_spoof', email: 'alsoncomboio@gmail.com', emailVerified: false }
  });
  assert.equal(res.allowed, false);
  assert.match(res.reason, /PERMISSION_DENIED/);
});

test('Dirty Dozen #3 & #4: Cross-user PII read and Orphaned Private Subdocument return PERMISSION_DENIED', () => {
  const crossRead = evaluateFirestoreRuleCheck({
    collection: 'userPrivate',
    operation: 'get',
    docId: 'uid_student_a',
    auth: { uid: 'uid_student_b', email: 'b@ginga.ao', emailVerified: true }
  });
  assert.equal(crossRead.allowed, false);

  const orphanCreate = evaluateFirestoreRuleCheck({
    collection: 'userPrivate',
    operation: 'create',
    docId: 'uid_student_a',
    auth: { uid: 'uid_student_a', email: 'a@ginga.ao', emailVerified: true },
    parentUserExists: false
  });
  assert.equal(orphanCreate.allowed, false);
});

test('Dirty Dozen #5 & #6: ID Poisoning (2KB ID) and Client Timestamp Forgery return PERMISSION_DENIED', () => {
  const longId = 'a'.repeat(2048);
  const idPoison = evaluateFirestoreRuleCheck({
    collection: 'orders',
    operation: 'create',
    docId: longId,
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true }
  });
  assert.equal(idPoison.allowed, false);

  const forgedTime = evaluateFirestoreRuleCheck({
    collection: 'orders',
    operation: 'create',
    docId: 'ord_101',
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true },
    serverTimeIso: SERVER_NOW,
    incomingData: {
      orderId: 'ord_101',
      userId: 'uid_1',
      customerName: 'Ana Paula',
      itemsSummary: 'Mensalidade Capoeira',
      totalKwanza: 18500,
      multicaixaEntity: '00842',
      multicaixaReference: '904128331',
      status: 'aguardando_pagamento',
      erpInvoiceRef: 'FT CAL-2026/90412',
      createdAt: '2020-01-01T00:00:00.000Z',
      updatedAt: SERVER_NOW
    }
  });
  assert.equal(forgedTime.allowed, false);
});

test('Dirty Dozen #7, #8, #9, #10, #11, #12: Terminal state lock, price tampering, booking spoof, string DoS, ERP access & list scraping return PERMISSION_DENIED', () => {
  const existingOrder = {
    orderId: 'ord_101',
    userId: 'uid_1',
    totalKwanza: 18500,
    status: 'pago'
  };

  // #7 Terminal state reversal
  const terminalReversal = evaluateFirestoreRuleCheck({
    collection: 'orders',
    operation: 'update',
    docId: 'ord_101',
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true },
    existingData: existingOrder,
    incomingData: { ...existingOrder, status: 'aguardando_pagamento' }
  });
  assert.equal(terminalReversal.allowed, false);

  // #8 Price tampering
  const priceTamper = evaluateFirestoreRuleCheck({
    collection: 'orders',
    operation: 'update',
    docId: 'ord_101',
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true },
    existingData: { ...existingOrder, status: 'aguardando_pagamento' },
    incomingData: { ...existingOrder, totalKwanza: 500 }
  });
  assert.equal(priceTamper.allowed, false);

  // #9 Booking identity spoofing
  const bookingSpoof = evaluateFirestoreRuleCheck({
    collection: 'bookings',
    operation: 'create',
    docId: 'bk_1',
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true },
    incomingData: { userId: 'uid_other_student' }
  });
  assert.equal(bookingSpoof.allowed, false);

  // #10 Unbounded String DoS
  const stringDos = evaluateFirestoreRuleCheck({
    collection: 'orders',
    operation: 'create',
    docId: 'ord_102',
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true },
    serverTimeIso: SERVER_NOW,
    incomingData: {
      orderId: 'ord_102',
      userId: 'uid_1',
      customerName: 'Ana',
      itemsSummary: 'X'.repeat(5000),
      totalKwanza: 18500,
      multicaixaEntity: '00842',
      multicaixaReference: '904128331',
      status: 'aguardando_pagamento',
      erpInvoiceRef: 'FT CAL-2026/90412',
      createdAt: SERVER_NOW,
      updatedAt: SERVER_NOW
    }
  });
  assert.equal(stringDos.allowed, false);

  // #11 Student access to ERP logs
  const erpStudent = evaluateFirestoreRuleCheck({
    collection: 'erpSyncLogs',
    operation: 'create',
    docId: 'log_99',
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true }
  });
  assert.equal(erpStudent.allowed, false);

  // #12 Blanket list scraping on orders belonging to another student
  const listScrape = evaluateFirestoreRuleCheck({
    collection: 'orders',
    operation: 'list',
    docId: 'ord_999',
    auth: { uid: 'uid_1', email: 'a@ginga.ao', emailVerified: true },
    existingData: { userId: 'uid_2' }
  });
  assert.equal(listScrape.allowed, false);
});

test('Backoffice Invisibility for Common Users, Granular Collaborator Access Matrix & CMS Site Content/Image Updates', () => {
  // 1. Common users (visitor and student) must have isBackofficeVisibleInUi === false
  const visitorPerms = evaluateAccessPermissions(null, INITIAL_COLLABORATORS);
  assert.equal(visitorPerms.isBackofficeVisibleInUi, false);
  assert.equal(visitorPerms.canAccessBackoffice, false);

  const commonStudentPerms = evaluateAccessPermissions(
    {
      uid: 'stu_99',
      email: 'cliente.comum@gmail.com',
      displayName: 'Cliente Comum',
      phone: '+244 923 111 222',
      role: 'aluno',
      authMethod: 'credenciais',
    },
    INITIAL_COLLABORATORS
  );
  assert.equal(commonStudentPerms.isBackofficeVisibleInUi, false);
  assert.equal(commonStudentPerms.canAccessBackoffice, false);
  assert.equal(commonStudentPerms.canManageSiteContent, false);

  // 2. Dynamic Collaborator creation & granular module permissions
  const newMarketingCollaborator: CollaboratorAccount = {
    id: 'col_mkt_01',
    name: 'Carla Domingos — Editora Digital',
    email: 'carla.marketing@ilu.ao',
    roleTitle: 'Gestora de Conteúdos & Imagem',
    role: 'colaborador',
    status: 'ativo',
    createdAtLabel: '24 Nov 2026',
    permissions: {
      canManageSiteContent: true,
      canManageAttendanceAndClasses: false,
      canReconcileMulticaixaOrders: false,
      canViewStaffDirectory: false,
      canManageErpAndPayroll: false,
      canManageStaffAccess: false,
    },
  };
  const customCollaborators = [...INITIAL_COLLABORATORS, newMarketingCollaborator];

  assert.equal(
    resolveUserRoleFromEmail('carla.marketing@ilu.ao', 'credenciais', customCollaborators),
    'colaborador'
  );

  const carlaSession = {
    uid: 'col_mkt_01',
    email: 'carla.marketing@ilu.ao',
    displayName: 'Carla Domingos — Editora Digital',
    phone: '+244 923 555 777',
    role: 'colaborador' as const,
    authMethod: 'credenciais' as const,
  };
  const carlaPerms = evaluateAccessPermissions(carlaSession, customCollaborators);
  assert.equal(carlaPerms.isBackofficeVisibleInUi, true);
  assert.equal(carlaPerms.canAccessBackoffice, true);
  assert.equal(carlaPerms.canManageSiteContent, true);
  assert.equal(carlaPerms.canManageAttendanceAndClasses, false);
  assert.equal(carlaPerms.canManageStaffAccess, false);

  assert.equal(
    canAccessBackofficeModule(carlaSession, 'cms_conteudos_imagens', customCollaborators).allowed,
    true
  );
  assert.equal(
    canAccessBackofficeModule(carlaSession, 'operacao_pedagogica', customCollaborators).allowed,
    false
  );
  assert.equal(
    canAccessBackofficeModule(carlaSession, 'acessos_colaboradores', customCollaborators).allowed,
    false
  );

  // 3. Suspending a collaborator immediately revokes Backoffice visibility and access
  const suspendedCollaborators = customCollaborators.map((c) =>
    c.email === 'carla.marketing@ilu.ao' ? { ...c, status: 'suspenso' as const } : c
  );
  const suspendedPerms = evaluateAccessPermissions(carlaSession, suspendedCollaborators);
  assert.equal(suspendedPerms.isBackofficeVisibleInUi, false);
  assert.equal(suspendedPerms.canAccessBackoffice, false);

  // 4. CMS Content & Image updates for catalog items and hero slides
  const updatedCatalog = updateSiteProductContent(CATALOG_PRODUCTS, 'srv_01_flexibilidade', {
    name: 'Flexibilidade & Mobilidade — Edição Especial',
    priceKwanza: 28000,
    imageUrl: '/src/assets/images/hero_roda_capoeira_1786522423438.jpg',
  });
  const editedFlex = updatedCatalog.find((p) => p.id === 'srv_01_flexibilidade')!;
  assert.equal(editedFlex.name, 'Flexibilidade & Mobilidade — Edição Especial');
  assert.equal(editedFlex.priceKwanza, 28000);
  assert.equal(editedFlex.imageUrl, '/src/assets/images/hero_roda_capoeira_1786522423438.jpg');

  const updatedSlides = updateHeroSlideContent(ILU_HERO_CAROUSEL_SLIDES, ILU_HERO_CAROUSEL_SLIDES[0]!.id, {
    headline: 'Ilu Academy Kilamba — Novo Destaque',
    imageUrl: '/src/assets/images/product_berimbau_1782235969103.jpg',
  });
  assert.equal(updatedSlides[0]!.headline, 'Ilu Academy Kilamba — Novo Destaque');
  assert.equal(updatedSlides[0]!.imageUrl, '/src/assets/images/product_berimbau_1782235969103.jpg');
  assert.equal(
    INITIAL_SITE_CONTENT.brandLogoUrl,
    '/assets/aistudio/ilu_logo_transparent.png'
  );
});

test('Unified Room Manager (Gestor de Sala): Planos Personalizados and Arrendamento share official slots and prevent overbooking', () => {
  // Friday 2026-12-04 has official rental slots matching Pausa Técnica / Ensaios / Privadas
  const fridaySlots = getRentalSlotsForDate(DEFAULT_ROOM_BOOKING_DATE_ISO);
  assert.ok(fridaySlots.length >= 4);
  assert.ok(fridaySlots.some((s) => s.slotId === '11:30-12:30'));

  // Sunday 2026-12-06 has no rental slots (closed)
  const sundaySlots = getRentalSlotsForDate('2026-12-06');
  assert.equal(sundaySlots.length, 0);

  // Attempting to book an already-seeded confirmed slot (10:20-11:20) is blocked
  const seededConflict = checkRoomSlotConflicts(
    INITIAL_ROOM_RESERVATIONS,
    DEFAULT_ROOM_BOOKING_DATE_ISO,
    ['10:20-11:20']
  );
  assert.equal(seededConflict.hasConflict, true);
  assert.equal(seededConflict.conflictingReservations.length, 1);

  // Booking a free slot (11:30-12:30) as a Plano Personalizado succeeds
  const firstBooking = reserveRoomSlotsAtomically({
    existingReservations: INITIAL_ROOM_RESERVATIONS,
    dateIso: DEFAULT_ROOM_BOOKING_DATE_ISO,
    slotIds: ['11:30-12:30'],
    serviceType: 'plano_personalizado',
    title: 'Plano Personalizado — Flexibilidade',
    bookedByName: 'Carla Neto',
  });
  assert.equal(firstBooking.ok, true);
  assert.equal(firstBooking.created.length, 1);

  // Immediately trying to book the SAME slot (11:30-12:30) for Arrendamento / Hora is rejected (no overbooking)
  const overlapAttempt = reserveRoomSlotsAtomically({
    existingReservations: firstBooking.updatedReservations,
    dateIso: DEFAULT_ROOM_BOOKING_DATE_ISO,
    slotIds: ['11:30-12:30'],
    serviceType: 'arrendamento',
    title: 'Arrendamento de Sala (1h)',
    bookedByName: 'Empresa X',
  });
  assert.equal(overlapAttempt.ok, false);
  assert.match(overlapAttempt.error ?? '', /Sobre-arrendamento bloqueado/);

  // Sunday booking attempt is rejected
  const sundayAttempt = reserveRoomSlotsAtomically({
    existingReservations: firstBooking.updatedReservations,
    dateIso: '2026-12-06',
    slotIds: ['10:20-11:20'],
    serviceType: 'arrendamento',
    title: 'Tentativa Domingo',
    bookedByName: 'Visitante',
  });
  assert.equal(sundayAttempt.ok, false);
});

test('Institutional Partnership: Corporate NIF/profile validation & Venue logistics (Ilu vs Luanda vs Outside Luanda transport + lodging)', () => {
  // 1. At Ilu Academy -> 0 extra cost, requires Room Manager slot
  const atIlu = calculateInstitutionalLogisticsCosts({
    venuePreference: 'ilu',
    province: 'Luanda',
    daysCount: 2,
  });
  assert.equal(atIlu.requiresRoomManagerSlot, true);
  assert.equal(atIlu.isOutsideLuanda, false);
  assert.equal(atIlu.transportCostKwanza, 0);
  assert.equal(atIlu.lodgingCostKwanza, 0);
  assert.equal(atIlu.totalAdditionalCostKwanza, 0);

  // 2. At Partner Institution in Luanda -> local transport only, no lodging
  const inLuandaPartner = calculateInstitutionalLogisticsCosts({
    venuePreference: 'parceiro',
    province: 'Luanda',
    daysCount: 2,
  });
  assert.equal(inLuandaPartner.requiresRoomManagerSlot, false);
  assert.equal(inLuandaPartner.isOutsideLuanda, false);
  assert.ok(inLuandaPartner.transportCostKwanza > 0);
  assert.equal(inLuandaPartner.lodgingCostKwanza, 0);

  // 3. At Partner Institution outside Luanda (Benguela) -> interprovincial transport + daily lodging
  const outsideLuandaPartner = calculateInstitutionalLogisticsCosts({
    venuePreference: 'parceiro',
    province: 'Benguela',
    daysCount: 3,
  });
  assert.equal(outsideLuandaPartner.requiresRoomManagerSlot, false);
  assert.equal(outsideLuandaPartner.isOutsideLuanda, true);
  assert.ok(outsideLuandaPartner.transportCostKwanza >= 140000);
  assert.equal(outsideLuandaPartner.lodgingCostKwanza, 95000 * 3);
  assert.equal(
    outsideLuandaPartner.totalAdditionalCostKwanza,
    outsideLuandaPartner.transportCostKwanza + outsideLuandaPartner.lodgingCostKwanza
  );

  // 4. Corporate validation rejects short/invalid NIF and accepts valid corporate data
  const invalidProfile = validateInstitutionalPartnerProfile({
    organizationName: 'Colégio Horizonte',
    nif: '123',
    province: 'Benguela',
    locationAddress: 'Av. 10 de Fevereiro, Lobito',
    responsibleName: 'Dra. Helena Mateus',
    phone: '+244 923 444 555',
    email: 'rh@colegiohorizonte.ao',
    venuePreference: 'parceiro',
  });
  assert.equal(invalidProfile.valid, false);
  assert.ok(invalidProfile.errors.some((e) => /NIF/.test(e)));

  const validProfile = validateInstitutionalPartnerProfile({
    organizationName: 'Banco Atlântico — RH',
    nif: '5417012345',
    province: 'Benguela',
    locationAddress: 'Av. 10 de Fevereiro, Lobito',
    responsibleName: 'Dra. Helena Mateus',
    responsibleRole: 'Directora de Pessoas',
    phone: '+244 923 444 555',
    email: 'rh@banco.ao',
    venuePreference: 'parceiro',
  });
  assert.equal(validProfile.valid, true);
  assert.equal(validProfile.errors.length, 0);
});

test('Loja Specialty Submenu: Partitions all 21 store articles cleanly by specialty', () => {
  const { storeArticles } = separatePlansAndArticles(CATALOG_PRODUCTS);
  assert.equal(storeArticles.length, 21);

  const capoeira = filterStoreArticlesBySpecialty(storeArticles, 'capoeira');
  const ballet = filterStoreArticlesBySpecialty(storeArticles, 'ballet');
  const dancaFitness = filterStoreArticlesBySpecialty(storeArticles, 'danca_fitness');
  const instrumentos = filterStoreArticlesBySpecialty(storeArticles, 'instrumentos');
  const all = filterStoreArticlesBySpecialty(storeArticles, 'todos');

  assert.equal(all.length, 21);
  assert.equal(capoeira.length, 4);
  assert.equal(ballet.length, 7);
  assert.equal(dancaFitness.length, 4);
  assert.equal(instrumentos.length, 6);
  assert.equal(capoeira.length + ballet.length + dancaFitness.length + instrumentos.length, 21);
});

test('Institutional Partnership Regular (e.g. 2x/semana) vs Pontual & Unified Login Enrolled Student Area Access', () => {
  // Regular 2x/semana at Ilu -> 8 sessions/month, 0 extra logistics, requires Room Manager slot
  const regularAtIlu = calculateInstitutionalLogisticsCosts({
    venuePreference: 'ilu',
    province: 'Luanda',
    activityFrequency: 'regular',
    weeklySessionsCount: 2,
  });
  assert.equal(regularAtIlu.activityFrequency, 'regular');
  assert.equal(regularAtIlu.weeklySessionsCount, 2);
  assert.equal(regularAtIlu.monthlySessionsCount, 8);
  assert.equal(regularAtIlu.totalAdditionalCostKwanza, 0);
  assert.equal(regularAtIlu.requiresRoomManagerSlot, true);

  // Regular 2x/semana at Partner in Luanda -> 8 sessions/month local transport, 0 lodging
  const regularInLuanda = calculateInstitutionalLogisticsCosts({
    venuePreference: 'parceiro',
    province: 'Luanda',
    activityFrequency: 'regular',
    weeklySessionsCount: 2,
  });
  assert.equal(regularInLuanda.monthlySessionsCount, 8);
  assert.equal(regularInLuanda.transportCostKwanza, 15000 * 8);
  assert.equal(regularInLuanda.lodgingCostKwanza, 0);

  // Regular 2x/semana outside Luanda (Huambo) -> interprovincial transport + 8 days/month lodging
  const regularOutsideLuanda = calculateInstitutionalLogisticsCosts({
    venuePreference: 'parceiro',
    province: 'Huambo',
    activityFrequency: 'regular',
    weeklySessionsCount: 2,
  });
  assert.equal(regularOutsideLuanda.isOutsideLuanda, true);
  assert.equal(regularOutsideLuanda.monthlySessionsCount, 8);
  assert.equal(regularOutsideLuanda.lodgingCostKwanza, 95000 * 8);
  assert.equal(
    regularOutsideLuanda.totalAdditionalCostKwanza,
    regularOutsideLuanda.transportCostKwanza + regularOutsideLuanda.lodgingCostKwanza
  );

  // Unified login: enrolled student gets Área do Aluno; newly registered unenrolled user does not until enrolled
  const enrolledPerms = evaluateAccessPermissions({
    uid: 'stu_enrolled',
    email: 'mateus.kassoma@ginga.ao',
    displayName: 'Mateus Kassoma',
    phone: '+244 923 410 882',
    role: 'aluno',
    isEnrolled: true,
    authMethod: 'credenciais',
    accountType: 'particular',
  });
  assert.equal(enrolledPerms.canAccessStudentArea, true);

  const unenrolledPerms = evaluateAccessPermissions({
    uid: 'stu_new',
    email: 'novo.visitante@email.ao',
    displayName: 'Novo Visitante',
    phone: '+244 923 100 200',
    role: 'aluno',
    isEnrolled: false,
    authMethod: 'credenciais',
    accountType: 'particular',
  });
  assert.equal(unenrolledPerms.canAccessStudentArea, false);
  assert.equal(unenrolledPerms.canCompleteCheckout, true);
});

test('Backoffice Centralized External Platform Links: Safe URL validation, WhatsApp link builder & default fields', () => {
  assert.equal(
    normalizeSafeExternalUrl('https://www.instagram.com/ilu.academy.ao'),
    'https://www.instagram.com/ilu.academy.ao'
  );
  assert.equal(normalizeSafeExternalUrl('javascript:alert(1)'), null);
  assert.equal(normalizeSafeExternalUrl('   '), null);
  assert.equal(normalizeSafeExternalUrl('not-a-url'), null);

  // Backoffice whatsappUrl takes precedence and appends encoded message safely
  const customWa = buildWhatsAppExternalUrl(
    { whatsappUrl: 'https://wa.me/244923410882', whatsappContact: '+244 900 000 000' },
    'Olá Ilu'
  );
  assert.equal(customWa, 'https://wa.me/244923410882?text=Ol%C3%A1%20Ilu');

  // If Backoffice clears both whatsappUrl and contact, link is hidden (null)
  const emptyWa = buildWhatsAppExternalUrl(
    { whatsappUrl: '', whatsappContact: '' },
    'Olá Ilu'
  );
  assert.equal(emptyWa, null);

  // INITIAL_SITE_CONTENT centralizes external platform fields and leaves ERP open by default
  assert.ok(normalizeSafeExternalUrl(INITIAL_SITE_CONTENT.whatsappUrl));
  assert.ok(normalizeSafeExternalUrl(INITIAL_SITE_CONTENT.googleMapsUrl));
  assert.equal(INITIAL_SITE_CONTENT.erpProviderId, 'personalizado');
  assert.equal(INITIAL_SITE_CONTENT.erpPortalUrl, '');
  assert.ok(Array.isArray(INITIAL_SITE_CONTENT.customExternalLinks));
  assert.ok(ERP_PROVIDER_PRESETS.length >= 6);

  // Open ERP payload works for any provider (e.g., Primavera, Odoo, or custom API)
  const primaveraPayload = buildErpSyncPayload({
    syncType: 'facturacao_multicaixa',
    recordsCount: 12,
    totalAmountKwanza: 300000,
    providerId: 'primavera',
    baseUrl: 'https://api.primaverabss.com/v2',
  });
  assert.equal(primaveraPayload.providerId, 'primavera');
  assert.match(primaveraPayload.providerName, /Primavera/i);
  assert.equal(primaveraPayload.endpoint, '/api/v2/primavera/billing/multicaixa-sync');

  const customErpPayload = buildErpSyncPayload({
    syncType: 'folha_professores',
    recordsCount: 5,
    totalAmountKwanza: 800000,
    providerId: 'personalizado',
    providerName: 'Odoo Angola Custom',
    baseUrl: 'https://erp.iluacademy.ao/api',
  });
  assert.equal(customErpPayload.providerName, 'Odoo Angola Custom');
  assert.equal(customErpPayload.endpoint, '/api/v2/erp/hr/payroll-export');
});

test('Backoffice Campaigns & Promotions Tab: Carousel Publishing, Direct Social CTA & Module Access', () => {
  // Admin has access to the dedicated campanhas_promocoes Backoffice module
  assert.equal(
    canAccessBackofficeModule(DEFAULT_ADMIN_GOOGLE_SESSION, 'campanhas_promocoes').allowed,
    true
  );

  // Publishing campaigns prepends active published campaigns at the front of the Hero Carousel
  const merged = mergeCampaignsIntoHeroSlides(
    ILU_HERO_CAROUSEL_SLIDES,
    PROMOTION_CAMPAIGNS,
    HERO_IMAGE_URL
  );
  assert.equal(merged[0]?.campaignId, 'lancamento');
  assert.equal(merged.length, ILU_HERO_CAROUSEL_SLIDES.length + 1);

  // Campaign with direct social network CTA validates URL and resolves to external target
  const socialSlide = buildCarouselSlideFromCampaign(
    {
      id: 'camp_ig_live',
      name: 'Live Instagram Ilu',
      scopeDescription: 'Evento ao vivo no Instagram',
      discountPercent: 20,
      isActive: true,
      publishToCarousel: true,
      ctaLabel: 'Seguir no Instagram',
      ctaTarget: 'external',
      externalUrl: 'https://www.instagram.com/ilu.academy.ao',
    },
    HERO_IMAGE_URL
  );
  assert.equal(socialSlide.primaryCtaTarget, 'external');
  assert.equal(socialSlide.externalUrl, 'https://www.instagram.com/ilu.academy.ao');

  // Unsafe external URL falls back safely to internal packages target
  const unsafeSocialSlide = buildCarouselSlideFromCampaign(
    {
      id: 'camp_unsafe',
      name: 'Teste Unsafe',
      scopeDescription: 'Teste',
      discountPercent: 10,
      isActive: true,
      publishToCarousel: true,
      ctaTarget: 'external',
      externalUrl: 'javascript:alert(1)',
    },
    HERO_IMAGE_URL
  );
  assert.equal(unsafeSocialSlide.primaryCtaTarget, '#pacotes-mensalidade');
  assert.equal(unsafeSocialSlide.externalUrl, undefined);

  // Campaign Start & End Date Scheduling: active within window, scheduled future, expired past, invalid range
  const refMidJune = new Date('2026-06-15T12:00:00Z');
  const activeWindowEval = evaluateCampaignScheduleStatus(
    {
      id: 'camp_june',
      name: 'Cacimbo Especial',
      scopeDescription: 'Desconto',
      discountPercent: 30,
      isActive: true,
      publishToCarousel: true,
      startsAt: '2026-06-01',
      endsAt: '2026-06-30',
    },
    refMidJune
  );
  assert.equal(activeWindowEval.status, 'ativa_agora');
  assert.equal(activeWindowEval.isLiveNow, true);
  assert.equal(activeWindowEval.periodLabel, '01/06/2026 – 30/06/2026');

  const futureCamp = {
    id: 'camp_future',
    name: 'Natal Futuro',
    scopeDescription: 'Desconto Natal',
    discountPercent: 35,
    isActive: true,
    publishToCarousel: true,
    startsAt: '2026-12-01',
    endsAt: '2026-12-31',
  };
  assert.equal(evaluateCampaignScheduleStatus(futureCamp, refMidJune).status, 'agendada');
  assert.equal(evaluateCampaignScheduleStatus(futureCamp, refMidJune).isLiveNow, false);

  const expiredCamp = {
    id: 'camp_expired',
    name: 'Páscoa Passada',
    scopeDescription: 'Expirada',
    discountPercent: 25,
    isActive: true,
    publishToCarousel: true,
    startsAt: '2026-03-01',
    endsAt: '2026-04-05',
  };
  assert.equal(evaluateCampaignScheduleStatus(expiredCamp, refMidJune).status, 'expirada');
  assert.equal(evaluateCampaignScheduleStatus(expiredCamp, refMidJune).isLiveNow, false);

  const invalidRangeCamp = {
    id: 'camp_invalid',
    name: 'Datas Invertidas',
    scopeDescription: 'Inválida',
    discountPercent: 15,
    isActive: true,
    publishToCarousel: true,
    startsAt: '2026-08-20',
    endsAt: '2026-08-10',
  };
  assert.equal(evaluateCampaignScheduleStatus(invalidRangeCamp, refMidJune).isDateRangeValid, false);
  assert.equal(evaluateCampaignScheduleStatus(invalidRangeCamp, refMidJune).isLiveNow, false);

  // mergeCampaignsIntoHeroSlides excludes future scheduled, expired, and invalid-date campaigns automatically
  const scheduledMerged = mergeCampaignsIntoHeroSlides(
    ILU_HERO_CAROUSEL_SLIDES,
    [futureCamp, expiredCamp, invalidRangeCamp],
    HERO_IMAGE_URL,
    refMidJune
  );
  assert.equal(scheduledMerged.length, ILU_HERO_CAROUSEL_SLIDES.length);
});

test('Open ERP Campaigns & Pricing Connector: Exports promotional package prices, promo codes & schedule dates', () => {
  const refMidJune = new Date('2026-06-15T12:00:00Z');
  const rules = buildErpCampaignPricingRules(PROMOTION_CAMPAIGNS, TUITION_PACKAGES, refMidJune);

  // Excludes the neutral "nenhuma" option and exports all real promotional campaigns
  assert.ok(rules.length >= 1);
  assert.equal(rules.some((r) => r.campaignId === 'nenhuma'), false);

  const launchRule = rules.find((r) => r.campaignId === 'lancamento');
  assert.ok(launchRule);
  assert.equal(launchRule.promoCode, 'ILU40');
  assert.equal(launchRule.discountPercent, 40);
  assert.equal(launchRule.startsAt, '2026-01-01');
  assert.equal(launchRule.endsAt, '2026-12-31');
  assert.equal(launchRule.scheduleStatus, 'ativa_agora');

  // Simples package (25,000 AKZ) with -40% discount = 15,000 AKZ
  const simplesPricing = launchRule.samplePackagePricesKwanza.find((p) => p.packageId === 'simples');
  assert.ok(simplesPricing);
  assert.equal(simplesPricing.basePriceKwanza, 25000);
  assert.equal(simplesPricing.promotionalPriceKwanza, 15000);

  // Open ERP payload targets /api/v2/{provider}/pricing/campaigns-sync and attaches campaignPricingRules
  const totalPromoSum = rules.reduce(
    (sum, rule) =>
      sum + rule.samplePackagePricesKwanza.reduce((acc, pkg) => acc + pkg.promotionalPriceKwanza, 0),
    0
  );
  const erpPayload = buildErpSyncPayload({
    syncType: 'campanhas_precos',
    recordsCount: rules.length,
    totalAmountKwanza: totalPromoSum,
    providerId: 'odoo',
    baseUrl: 'https://erp.iluacademy.ao',
    campaignPricingRules: rules,
  });

  assert.equal(erpPayload.syncType, 'campanhas_precos');
  assert.equal(erpPayload.providerId, 'odoo');
  assert.equal(erpPayload.endpoint, '/api/v2/odoo/pricing/campaigns-sync');
  assert.equal(erpPayload.recordsCount, rules.length);
  assert.equal(erpPayload.campaignPricingRules?.length, rules.length);
  assert.equal(erpPayload.campaignPricingRules?.[0]?.campaignId, rules[0]?.campaignId);
});

test('Backoffice Student Management: Separate Turma, Modalidade & Graduação Columns, Filtering & Graduation Management', () => {
  // All seeded students have distinct turma, modality, and graduationCord fields
  assert.ok(INITIAL_STUDENTS_ATTENDANCE.every((s) => Boolean(s.turma && s.modality && s.graduationCord)));

  // Filter by Turma: "Turma 1 (Seg/Qui)" matches Kianda (Ballet Infantil) and Yola (K-Pop)
  const turma1Students = filterStudentsForBackoffice(INITIAL_STUDENTS_ATTENDANCE, {
    turmaFilter: 'Turma 1 (Seg/Qui)',
  });
  assert.equal(turma1Students.length, 2);

  // Filter by Turma + Modalidade narrows down to a single student
  const balletTurma1 = filterStudentsForBackoffice(INITIAL_STUDENTS_ATTENDANCE, {
    turmaFilter: 'Turma 1 (Seg/Qui)',
    modalityFilter: 'Ballet Infantil (6 aos 10 anos)',
  });
  assert.equal(balletTurma1.length, 1);
  assert.equal(balletTurma1[0]?.id, 'stu_02');

  // Filter by Graduação
  const cordaAzul = filterStudentsForBackoffice(INITIAL_STUDENTS_ATTENDANCE, {
    graduationFilter: 'Corda Azul — Graduado',
  });
  assert.equal(cordaAzul.length, 1);
  assert.equal(cordaAzul[0]?.id, 'stu_03');

  // Manage Graduations: Add a new graduation level and assign it to a student
  const withNewGrad = addGraduationLevel(INITIAL_GRADUATION_LEVELS, {
    label: 'Corda Azul e Verde — Monitor',
    category: 'Capoeira',
  });
  assert.equal(withNewGrad.length, INITIAL_GRADUATION_LEVELS.length + 1);

  // Duplicate graduation label is ignored
  const afterDuplicate = addGraduationLevel(withNewGrad, {
    label: 'corda azul e verde — monitor',
    category: 'Capoeira',
  });
  assert.equal(afterDuplicate.length, withNewGrad.length);

  // Assign new graduation and turma to student stu_01
  const updatedStudents = updateStudentAcademicRecord(INITIAL_STUDENTS_ATTENDANCE, 'stu_01', {
    turma: 'Turma Adulto (Ter/Sex + Roda Sáb)',
    graduationCord: 'Corda Azul e Verde — Monitor',
  });
  const updatedMateus = updatedStudents.find((s) => s.id === 'stu_01')!;
  assert.equal(updatedMateus.turma, 'Turma Adulto (Ter/Sex + Roda Sáb)');
  assert.equal(updatedMateus.graduationCord, 'Corda Azul e Verde — Monitor');

  // Remove custom graduation level
  const createdLevel = withNewGrad[withNewGrad.length - 1]!;
  const afterRemoval = removeGraduationLevel(withNewGrad, createdLevel.id);
  assert.equal(afterRemoval.length, INITIAL_GRADUATION_LEVELS.length);
});

test('1ª Matrícula Student & Guardian Validation for Minors, Multiple Enrollments/Renewals & Scheduled Periodicities (Mensal, Trimestral -10%, Semestral -15%, Anual -20%) with Automated Renewal Billing', () => {
  // 1. Minor student on 1ª Matrícula WITHOUT guardian data is rejected
  const minorWithoutGuardian = validateFirstEnrollmentProfiles({
    enrollmentRegime: 'primeira_matricula',
    hasClassEnrollment: true,
    profiles: [
      {
        id: 'p1',
        fullName: 'Kianda Sebastião',
        birthDateOrAge: '8 anos',
        documentId: '005482910LA041',
        isMinor: true,
        guardianName: '',
        guardianRelation: 'Mãe',
        guardianPhone: '',
        guardianEmail: '',
      },
    ],
  });
  assert.equal(minorWithoutGuardian.valid, false);
  assert.ok(minorWithoutGuardian.errors.some((e) => /Encarregado de Educação/i.test(e)));

  // 2. Minor student on 1ª Matrícula WITH complete guardian data passes validation
  const minorWithGuardian = validateFirstEnrollmentProfiles({
    enrollmentRegime: 'primeira_matricula',
    hasClassEnrollment: true,
    profiles: [
      {
        id: 'p1',
        fullName: 'Kianda Sebastião',
        birthDateOrAge: '8 anos',
        documentId: '005482910LA041',
        isMinor: true,
        guardianName: 'Maria Sebastião',
        guardianRelation: 'Mãe',
        guardianPhone: '+244 923 410 882',
        guardianEmail: 'maria.sebastiao@email.ao',
      },
    ],
  });
  assert.equal(minorWithGuardian.valid, true);
  assert.equal(minorWithGuardian.errors.length, 0);

  // 3. Adult student on 1ª Matrícula does not require guardian fields
  const adultValid = validateFirstEnrollmentProfiles({
    enrollmentRegime: 'primeira_matricula',
    hasClassEnrollment: true,
    profiles: [
      {
        id: 'p2',
        fullName: 'Mateus Kassoma',
        birthDateOrAge: '26 anos',
        documentId: '004192837LA042',
        isMinor: false,
      },
    ],
  });
  assert.equal(adultValid.valid, true);

  // 4. Automatic Group Discount Tiers for Multiple Enrollments/Renewals
  assert.equal(resolveAutoGroupDiscountForCount(1).discountPercent, 0);
  assert.equal(resolveAutoGroupDiscountForCount(2).discountPercent, 5); // Par (-5%)
  assert.equal(resolveAutoGroupDiscountForCount(3).discountPercent, 7.5); // Tribo (-7.5%)
  assert.equal(resolveAutoGroupDiscountForCount(10).discountPercent, 10); // Corporativo (-10%)

  // 5. Payment Periodicities (Mensal 0%, Trimestral -10%, Semestral -15%, Anual -20%)
  assert.equal(resolvePaymentPeriodConfig('mensal').discountPercent, 0);
  assert.equal(resolvePaymentPeriodConfig('trimestral').discountPercent, 10);
  assert.equal(resolvePaymentPeriodConfig('semestral').discountPercent, 15);
  assert.equal(resolvePaymentPeriodConfig('anual').discountPercent, 20);

  // 6. Multiple Enrollments (2 students = Par -5%) + Trimestral (3 months = -10%) on a 25,000 AKZ monthly plan
  const { classPlans } = separatePlansAndArticles(CATALOG_PRODUCTS);
  const capoeiraPlan = classPlans.find((p) => p.priceKwanza === 25000)!;
  const multiCheckout = calculateEnrollmentCheckoutBreakdown({
    items: [{ cartItemId: 'c_multi', product: capoeiraPlan, quantity: 1 }],
    enrollmentRegime: 'primeira_matricula',
    paymentPeriodId: 'trimestral',
    enrollmentsCount: 2,
  });

  // Base monthly for 2 students = 50,000 AKZ/mês -> Par (-5%) & Trimestral (-10%) across 3 months
  assert.equal(multiCheckout.enrollmentsCount, 2);
  assert.equal(multiCheckout.paymentMonthsCount, 3);
  assert.equal(multiCheckout.groupDiscountPercent, 5);
  assert.equal(multiCheckout.periodDiscountPercent, 10);
  assert.ok(multiCheckout.scheduledSavingsKwanza > 0);
  // Scales enrollment fee (2 * 15,000 = 30,000) and annual insurance (2 * 18,000 = 36,000)
  assert.equal(multiCheckout.enrollmentFeeKwanza, ENROLLMENT_FEE_KWANZA * 2);
  assert.equal(multiCheckout.annualInsuranceFeeKwanza, ANNUAL_INSURANCE_FEE_KWANZA * 2);
  assert.match(multiCheckout.autoRenewalScheduleSummary, /Cobrança automatizada ativa/);

  // 7. Student Area Scheduled Renewal Quote (Anual 12m -20% + 2 students Par -5% + Annual Insurance Renewal)
  const annualRenewalQuote = calculateTuitionPeriodRenewalQuote({
    baseMonthlyKwanza: 25000,
    periodId: 'anual',
    enrollmentsCount: 2,
    includeAnnualInsuranceRenewal: true,
  });
  assert.equal(annualRenewalQuote.monthsCount, 12);
  assert.equal(annualRenewalQuote.periodDiscountPercent, 20);
  assert.equal(annualRenewalQuote.groupDiscountPercent, 5);
  assert.equal(annualRenewalQuote.annualInsuranceFeeKwanza, ANNUAL_INSURANCE_FEE_KWANZA * 2);
  assert.ok(annualRenewalQuote.savingsKwanza > 0);
  assert.equal(
    annualRenewalQuote.totalDueKwanza,
    annualRenewalQuote.discountedTuitionKwanza + ANNUAL_INSURANCE_FEE_KWANZA * 2
  );
});

test('Professores da Ilu, Professores Parceiros, Instituições Parceiras (Não-Clientes — Escola de Capoeira Rabo de Arraia) & Testemunhos de Alunos', () => {
  // 1. Partitioning resident Ilu instructors vs. partner instructors
  const combinedInstructors = [
    ...INITIAL_INSTRUCTORS,
    ...INITIAL_PARTNER_INSTRUCTORS,
  ];
  const { residentIluInstructors, partnerInstructors } =
    partitionInstructorsByAffiliation(combinedInstructors);

  assert.equal(residentIluInstructors.length, 4);
  assert.ok(residentIluInstructors.some((i) => /Mestre Kalunga/i.test(i.name)));
  assert.ok(residentIluInstructors.every((i) => Boolean(i.bio && i.credentialsLabel)));

  assert.ok(partnerInstructors.length >= 3);
  assert.ok(
    partnerInstructors.some(
      (i) =>
        /Mestre Arraia/i.test(i.name) &&
        /Escola de Capoeira Rabo de Arraia/i.test(i.originInstitution || '')
    )
  );

  // 2. Non-client Partner Institutions include Escola de Capoeira Rabo de Arraia as featured partner
  assert.ok(INITIAL_PARTNER_INSTITUTIONS.length >= 3);
  const raboDeArraia = INITIAL_PARTNER_INSTITUTIONS.find((inst) =>
    /Escola de Capoeira Rabo de Arraia/i.test(inst.name)
  );
  assert.ok(raboDeArraia);
  assert.equal(raboDeArraia.featured, true);
  assert.match(raboDeArraia.nonClientRelationBadge, /Não-Cliente/i);

  // 3. Student testimonials seed data and live creation validation
  assert.ok(INITIAL_STUDENT_TESTIMONIALS.length >= 4);
  const invalidShortQuote = createStudentTestimonialRecord({
    authorName: 'Ana',
    authorRoleLabel: 'Aluna',
    modalityLabel: 'Capoeira',
    quote: 'Muito bom',
  });
  assert.equal(invalidShortQuote.ok, false);

  const validNewTestimonial = createStudentTestimonialRecord({
    authorName: 'Carlos Domingos',
    authorRoleLabel: 'Aluno Adulto',
    modalityLabel: 'Capoeira & Condicionamento',
    quote:
      'Excelente ambiente pedagógico e intercâmbio cultural com os mestres parceiros.',
    rating: 5,
  });
  assert.equal(validNewTestimonial.ok, true);
  assert.equal(validNewTestimonial.record?.authorName, 'Carlos Domingos');
  assert.equal(validNewTestimonial.record?.rating, 5);

  // 4. Direct linkage between Professor (Ilu & Partner) and their weekly classes & plans
  const kalungaLinkage = resolveInstructorClassesAndPlans(
    INITIAL_INSTRUCTORS[0]!,
    INITIAL_SCHEDULE,
    CATALOG_PRODUCTS
  );
  assert.equal(kalungaLinkage.instructorShortName, 'Mestre Kalunga');
  assert.ok(kalungaLinkage.matchingClasses.length >= 4);
  assert.ok(kalungaLinkage.matchingPlans.length >= 3);
  assert.ok(kalungaLinkage.totalAvailableSpots > 0);

  const arraiaLinkage = resolveInstructorClassesAndPlans(
    INITIAL_PARTNER_INSTRUCTORS[0]!,
    INITIAL_SCHEDULE,
    CATALOG_PRODUCTS
  );
  assert.ok(arraiaLinkage.matchingClasses.length >= 1);
  assert.match(arraiaLinkage.nextSessionSummary, /Próximo Intercâmbio \/ Roda/i);

  // 5. Home featured testimonials & Backoffice moderation (approval / home highlight)
  const homeFeatured = getHomeFeaturedTestimonials(INITIAL_STUDENT_TESTIMONIALS, 3);
  assert.equal(homeFeatured.length, 3);

  const afterHideFirst = toggleTestimonialApproval(
    INITIAL_STUDENT_TESTIMONIALS,
    INITIAL_STUDENT_TESTIMONIALS[0]!.id
  );
  assert.equal(afterHideFirst[0]?.approved, false);
  const homeFeaturedAfterHide = getHomeFeaturedTestimonials(afterHideFirst, 3);
  assert.equal(
    homeFeaturedAfterHide.some((t) => t.id === INITIAL_STUDENT_TESTIMONIALS[0]!.id),
    false
  );

  const afterUnfeatureSecond = toggleTestimonialHomeFeature(
    afterHideFirst,
    INITIAL_STUDENT_TESTIMONIALS[1]!.id
  );
  assert.equal(afterUnfeatureSecond[1]?.featuredOnHome, false);

  // 6. Backoffice creation of a new non-client Partner Institution
  const newPartnerInst = createPartnerInstitutionRecord({
    name: 'Associação Cultural Semba & Raízes',
    categoryLabel: 'Associação Cultural & Dança Tradicional',
    disciplineFocus: 'Semba, Kizomba & História da Dança Angolana',
    location: 'Luanda, Angola',
    description:
      'Entidade cultural parceira dedicada à pesquisa e preservação das danças tradicionais de salão em Luanda.',
    collaborationScope: 'Workshops trimestrais e tertúlias culturais conjuntas.',
    featured: true,
  });
  assert.equal(newPartnerInst.ok, true);
  assert.equal(newPartnerInst.record?.featured, true);
  assert.match(newPartnerInst.record?.nonClientRelationBadge || '', /Não-Cliente/i);
});

test('FAQ (Perguntas Frequentes): Categorias, Pesquisa Instantânea, Criação & Gestão no Backoffice', () => {
  assert.equal(FAQ_CATEGORIES.length, 5);
  assert.ok(INITIAL_FAQ_ITEMS.length >= 9);

  // All initial items are published
  const allPublished = filterFaqItems(INITIAL_FAQ_ITEMS, 'todas', '', false);
  assert.equal(allPublished.length, INITIAL_FAQ_ITEMS.length);

  // Category filter
  const matriculasOnly = filterFaqItems(
    INITIAL_FAQ_ITEMS,
    'matriculas_pagamentos',
    '',
    false
  );
  assert.ok(matriculasOnly.length >= 4);
  assert.ok(matriculasOnly.every((f) => f.category === 'matriculas_pagamentos'));

  // Search query filter
  const searchSeguro = filterFaqItems(
    INITIAL_FAQ_ITEMS,
    'todas',
    '18.000 AKZ',
    false
  );
  assert.ok(searchSeguro.length >= 1);
  assert.match(searchSeguro[0]!.question, /Seguro/i);

  // Backoffice creation validation & toggle publication
  const invalidFaq = createFaqItemRecord({
    category: 'aulas_modalidades',
    question: 'Curta?',
    answer: 'Muito curta',
  });
  assert.equal(invalidFaq.ok, false);

  const validFaq = createFaqItemRecord({
    category: 'aulas_modalidades',
    question: 'Posso alterar de turma durante o semestre?',
    answer:
      'Sim, mediante disponibilidade de vagas (máx. 10 alunos por turma) e validação pedagógica junto da secretaria.',
    highlightBadge: 'Mudança de Turma',
  });
  assert.equal(validFaq.ok, true);
  assert.equal(validFaq.record?.published, true);

  const toggledList = toggleFaqItemPublished(
    INITIAL_FAQ_ITEMS,
    INITIAL_FAQ_ITEMS[0]!.id
  );
  assert.equal(toggledList[0]!.published, false);
  const visibleAfterToggle = filterFaqItems(toggledList, 'todas', '', false);
  assert.equal(visibleAfterToggle.length, INITIAL_FAQ_ITEMS.length - 1);

  // Social profile handle & URL auto-formatting
  assert.equal(
    buildSocialProfileExternalUrl('instagram', '@ilu.academy.ao'),
    'https://www.instagram.com/ilu.academy.ao'
  );
  assert.equal(
    buildSocialProfileExternalUrl('tiktok', 'ilu.academy.ao'),
    'https://www.tiktok.com/@ilu.academy.ao'
  );
  assert.equal(
    buildSocialProfileExternalUrl('facebook', 'facebook.com/iluacademy.ao'),
    'https://facebook.com/iluacademy.ao'
  );
  assert.equal(
    buildSocialProfileExternalUrl('youtube', '@iluacademy'),
    'https://www.youtube.com/@iluacademy'
  );
  assert.equal(
    buildSocialProfileExternalUrl('linkedin', 'ilu-academy'),
    'https://www.linkedin.com/company/ilu-academy'
  );
  assert.equal(
    buildSocialProfileExternalUrl('instagram', 'javascript:alert(1)'),
    null
  );
});

test('Business Logic: Angolan Data Protection Policy (Lei n.º 22/11) and Ilu Image Usage Consent validation', () => {
  assert.match(ANGOLA_DATA_PROTECTION_LAW_REF, /Lei n\.º 22\/11/);
  assert.match(ANGOLA_DATA_PROTECTION_LAW_REF, /Angola/i);

  // Rejects when Angolan data protection policy is not accepted (even if image usage is checked)
  const missingDataPolicy = validateLegalConsents({
    acceptedDataProtectionPolicy: false,
    authorizedImageUsage: true,
  });
  assert.equal(missingDataPolicy.valid, false);
  assert.match(missingDataPolicy.error || '', /Lei n\.º 22\/11/);

  // Accepts when data protection policy is checked and image usage is authorized
  const fullConsent = validateLegalConsents({
    acceptedDataProtectionPolicy: true,
    authorizedImageUsage: true,
    acceptedAtIso: '2026-12-11T10:00:00.000Z',
  });
  assert.equal(fullConsent.valid, true);
  assert.equal(fullConsent.record?.acceptedDataProtectionPolicy, true);
  assert.equal(fullConsent.record?.authorizedImageUsage, true);
  assert.equal(fullConsent.record?.acceptedAtIso, '2026-12-11T10:00:00.000Z');
  assert.equal(fullConsent.record?.legalFrameworkRef, ANGOLA_DATA_PROTECTION_LAW_REF);

  // Accepts when data protection policy is checked and image usage is declined (explicit optional consent)
  const dataOnlyConsent = validateLegalConsents({
    acceptedDataProtectionPolicy: true,
    authorizedImageUsage: false,
  });
  assert.equal(dataOnlyConsent.valid, true);
  assert.equal(dataOnlyConsent.record?.acceptedDataProtectionPolicy, true);
  assert.equal(dataOnlyConsent.record?.authorizedImageUsage, false);
});

test('Business Logic: Article Multi-Image Gallery supports up to 5 images per article with primary sync', () => {
  assert.equal(MAX_PRODUCT_IMAGES, 5);

  // Fallback to single imageUrl when imageUrls is absent
  const initialGallery = getProductGalleryImages(sampleUniform);
  assert.equal(initialGallery.length, 1);
  assert.equal(initialGallery[0], sampleUniform.imageUrl);

  // Add images up to 5
  let imgs = initialGallery;
  for (let i = 2; i <= 5; i++) {
    const added = addProductImage(imgs, `https://cdn.ilu.ao/uniform-${i}.jpg`);
    assert.equal(added.ok, true);
    imgs = added.images;
  }
  assert.equal(imgs.length, 5);

  // Reject 6th image
  const sixth = addProductImage(imgs, 'https://cdn.ilu.ao/uniform-6.jpg');
  assert.equal(sixth.ok, false);
  assert.equal(sixth.images.length, 5);
  assert.match(sixth.error || '', /5 imagens/);

  // Update specific slot & promote slot 3 to primary (index 0)
  const replaced = updateProductImageAt(imgs, 2, 'https://cdn.ilu.ao/uniform-3-hd.jpg');
  assert.equal(replaced[2], 'https://cdn.ilu.ao/uniform-3-hd.jpg');

  const promoted = setPrimaryProductImage(replaced, 2);
  assert.equal(promoted[0], 'https://cdn.ilu.ao/uniform-3-hd.jpg');
  assert.equal(promoted.length, 5);

  // Remove image works down to 1, blocks removing last remaining photo
  const afterRemove = removeProductImageAt(promoted, 4);
  assert.equal(afterRemove.ok, true);
  assert.equal(afterRemove.images.length, 4);

  const blockLastRemove = removeProductImageAt(['https://cdn.ilu.ao/only.jpg'], 0);
  assert.equal(blockLastRemove.ok, false);
  assert.equal(blockLastRemove.images.length, 1);

  // updateSiteProductContent caps imageUrls at 5 and syncs imageUrl to primary imageUrls[0]
  const updatedCatalog = updateSiteProductContent([sampleUniform], sampleUniform.id, {
    imageUrls: [
      'https://cdn.ilu.ao/cover.jpg',
      'https://cdn.ilu.ao/side.jpg',
      'https://cdn.ilu.ao/back.jpg',
      'https://cdn.ilu.ao/detail.jpg',
      'https://cdn.ilu.ao/worn.jpg',
      'https://cdn.ilu.ao/extra-ignored.jpg',
    ],
  });
  assert.equal(updatedCatalog[0]!.imageUrl, 'https://cdn.ilu.ao/cover.jpg');
  assert.equal(updatedCatalog[0]!.imageUrls?.length, 5);
  assert.deepEqual(getProductGalleryImages(updatedCatalog[0]!), [
    'https://cdn.ilu.ao/cover.jpg',
    'https://cdn.ilu.ao/side.jpg',
    'https://cdn.ilu.ao/back.jpg',
    'https://cdn.ilu.ao/detail.jpg',
    'https://cdn.ilu.ao/worn.jpg',
  ]);
});

test('Business Logic: Campaign Social Share Kit builds tailored captions, hashtags, links & WhatsApp/Facebook intents', () => {
  const sampleCampaign = {
    id: 'camp_regresso',
    name: 'Regresso às Aulas',
    discountPercent: 25,
    scopeDescription: 'sobre o pacote seleccionado',
    isActive: true,
    publishToCarousel: true,
    promoCode: 'ilu25',
    startsAt: '2026-09-01',
    endsAt: '2026-09-30',
    headline: 'Regresso às Aulas com 25% OFF',
    carouselMessage: 'Inscreva-se nas turmas de Capoeira, Ballet e Danças Urbanas no Kilamba.',
    ctaLabel: 'Garantir Vaga',
    ctaTarget: '#pacotes-mensalidade' as const,
    imageUrl: 'https://cdn.ilu.ao/regresso.jpg',
  };

  const siteMeta = {
    brandName: 'Ilu Academy',
    locationAddress: 'Centralidade do Kilamba, Luanda',
    whatsappContact: '+244 923 456 789',
    instagramUrl: '@ilu.academy.ao',
    facebookUrl: 'facebook.com/iluacademy.ao',
    tiktokUrl: '@ilu.academy.ao',
  };

  const shareUrl = buildCampaignShareUrl(sampleCampaign, 'https://iluacademy.vercel.app/');
  assert.equal(
    shareUrl,
    'https://iluacademy.vercel.app/?campanha=camp_regresso&promo=ILU25#pacotes-mensalidade'
  );

  // External campaign target uses safe URL and rejects javascript: injection
  const externalSafeUrl = buildCampaignShareUrl({
    ...sampleCampaign,
    ctaTarget: 'external',
    externalUrl: 'https://www.instagram.com/ilu.academy.ao',
  });
  assert.equal(externalSafeUrl, 'https://www.instagram.com/ilu.academy.ao');

  const externalUnsafeFallback = buildCampaignShareUrl(
    {
      ...sampleCampaign,
      ctaTarget: 'external',
      externalUrl: 'javascript:alert(1)',
    },
    'https://iluacademy.ao'
  );
  assert.equal(
    externalUnsafeFallback,
    'https://iluacademy.ao/?campanha=camp_regresso&promo=ILU25#pacotes-mensalidade'
  );

  const kit = buildCampaignSocialShareKit(
    sampleCampaign,
    siteMeta,
    'https://iluacademy.vercel.app',
    new Date('2026-09-10T12:00:00Z')
  );

  assert.equal(kit.campaignUrl, shareUrl);
  assert.equal(kit.imageUrl, 'https://cdn.ilu.ao/regresso.jpg');
  assert.ok(kit.hashtags.includes('#IluAcademy'));
  assert.ok(kit.hashtags.includes('#RegressoasAulas'));
  assert.ok(kit.hashtags.includes('#PromocaoLuanda'));

  // All 4 platforms include core campaign info
  assert.match(kit.captions.instagram, /Regresso às Aulas com 25% OFF/);
  assert.match(kit.captions.instagram, /25% OFF/);
  assert.match(kit.captions.instagram, /ILU25/);
  assert.match(kit.captions.instagram, /\+244 923 456 789/);
  assert.match(kit.captions.instagram, /#IluAcademy/);

  assert.match(kit.captions.facebook, /ILU25/);
  assert.match(kit.captions.facebook, /iluacademy\.vercel\.app/);

  assert.match(kit.captions.whatsapp, /\*Regresso às Aulas com 25% OFF\*/);
  assert.match(kit.captions.whatsapp, /\*ILU25\*/);

  assert.match(kit.captions.tiktok, /-25%/);
  assert.match(kit.captions.tiktok, /ILU25/);

  // Share intents are well-formed
  assert.ok(kit.shareIntents.whatsappUrl.startsWith('https://wa.me/?text='));
  assert.ok(
    kit.shareIntents.facebookShareUrl.startsWith(
      'https://www.facebook.com/sharer/sharer.php?u='
    )
  );
  assert.equal(
    kit.shareIntents.instagramProfileUrl,
    'https://www.instagram.com/ilu.academy.ao'
  );
  assert.equal(
    kit.shareIntents.tiktokProfileUrl,
    'https://www.tiktok.com/@ilu.academy.ao'
  );
});

test('SEO Metadata & Schema.org JSON-LD: Generates branded titles, descriptions, canonical URLs & LocalBusiness + FAQPage graph', () => {
  const siteMeta = {
    brandName: 'Ilu Academy',
    locationAddress: 'Centralidade do Kilamba, Bloco S, Loja 4, Luanda',
    whatsappContact: '+244 923 410 882',
    instagramUrl: '@ilu.academy.ao',
    facebookUrl: 'facebook.com/iluacademy.ao',
    tiktokUrl: '@ilu.academy.ao',
    youtubeUrl: 'https://www.youtube.com/@iluacademy',
  };

  const homeSeo = buildSeoMetadataForView({
    section: 'ilu',
    siteContent: siteMeta,
    faqItems: INITIAL_FAQ_ITEMS,
    pageOrigin: 'https://iluacademy.vercel.app/',
    pagePathname: '/',
  });

  assert.match(homeSeo.title, /^Ilu Academy/);
  assert.ok(homeSeo.title.length >= 30 && homeSeo.title.length <= 65);
  assert.ok(homeSeo.description.length >= 120 && homeSeo.description.length <= 165);
  assert.equal(homeSeo.canonicalUrl, 'https://iluacademy.vercel.app/');
  assert.equal(homeSeo.ogImageUrl, 'https://iluacademy.vercel.app/og-cover.jpg');
  assert.equal(homeSeo.robots, 'index, follow');

  const graph = (homeSeo.structuredData as { '@graph': Array<Record<string, unknown>> })['@graph'];
  assert.equal(graph.length, 2);
  assert.equal(graph[0]!['@type'], 'SportsActivityLocation');
  assert.equal(graph[0]!['name'], 'Ilu Academy');
  assert.equal(graph[0]!['telephone'], '+244 923 410 882');
  assert.ok(Array.isArray(graph[0]!['sameAs']) && (graph[0]!['sameAs'] as string[]).length === 4);
  assert.equal(graph[1]!['@type'], 'FAQPage');
  assert.ok(Array.isArray(graph[1]!['mainEntity']) && (graph[1]!['mainEntity'] as unknown[]).length === INITIAL_FAQ_ITEMS.length);

  // Store & FAQ views have tailored titles; Admin/Student views set noindex
  const lojaSeo = buildSeoMetadataForView({ section: 'uniformes', siteContent: siteMeta });
  assert.match(lojaSeo.title, /Loja Oficial/);
  assert.equal(lojaSeo.robots, 'index, follow');

  const adminSeo = buildSeoMetadataForView({ section: 'admin', siteContent: siteMeta });
  assert.equal(adminSeo.robots, 'noindex, nofollow');
});

test('Class Plan Excerpt Videos: Zero repeated visuals across all 14 plans, age/modality-accurate framing (Infantil, Juvenil, High Heels), and CMS editing', () => {
  // 1. All 14 seeded class plans (mensalidades) ship with 14 unique class-excerpt videos & 14 unique class-action posters
  const mensalidades = CATALOG_PRODUCTS.filter((p) => p.category === 'mensalidades');
  assert.equal(mensalidades.length, 14);
  assert.ok(SITE_VIDEO_PRESETS.length >= 14);
  assert.equal(
    new Set(mensalidades.map((p) => p.imageUrl)).size,
    14,
    'Every class plan must have a unique poster image with zero repetition'
  );
  assert.equal(
    new Set(mensalidades.map((p) => p.videoUrl)).size,
    14,
    'Every class plan must have a unique excerpt video with zero repetition'
  );
  for (const plan of mensalidades) {
    assert.equal(hasActivePlanVideo(plan), true, `Expected class excerpt video active on ${plan.id}`);
    assert.match(plan.videoUrl || '', /^\/assets\/videos\/excerto_.*\.mp4$/, `Expected class excerpt MP4 on ${plan.id}`);
    assert.ok(plan.videoExcerptCaption && plan.videoExcerptCaption.length > 10, `Expected videoExcerptCaption on ${plan.id}`);
    assert.ok(!plan.imageUrl.includes('product_sapatilhas_treino'), `Class plan ${plan.id} must not use sneakers-on-table photo`);
    assert.ok(!plan.imageUrl.includes('product_berimbau_pandeiro'), `Class plan ${plan.id} must not use instruments-on-rock photo`);
    const resolved = resolvePlanVideoMedia(plan.videoUrl);
    assert.equal(resolved.kind, 'native');
    assert.equal(resolved.isValid, true);
  }
  for (const plan of mensalidades) {
    assert.match(plan.imageUrl, /\/src\/assets\/images\/ilu_studio_/);
  }
  const highHeels = mensalidades.find((p) => p.id === 'srv_07_high_heels')!;
  assert.match(highHeels.imageUrl, /ilu_studio_high_heels/);
  assert.equal(highHeels.videoUrl, '/assets/videos/excerto_high_heels.mp4');
  const capKids = mensalidades.find((p) => p.id === 'srv_10_capoeira_kids')!;
  assert.match(capKids.imageUrl, /ilu_studio_capoeira_kids/);
  const capJuv = mensalidades.find((p) => p.id === 'srv_11_capoeira_juvenil')!;
  assert.match(capJuv.imageUrl, /ilu_studio_capoeira_juvenil/);
  const capAdulto = mensalidades.find((p) => p.id === 'srv_13_capoeira_adulto')!;
  assert.match(capAdulto.imageUrl, /ilu_studio_capoeira_adulto/);
  const arrendamento = CATALOG_PRODUCTS.find((p) => p.id === 'srv_18_arrendamento')!;
  assert.equal(arrendamento.imageUrl, '/assets/aistudio/espaco_ilu_parede_central.jpg');

  // 2. YouTube Shorts, standard YouTube, and Vimeo URLs resolve to clean autoplay-muted embed URLs
  const ytShort = resolvePlanVideoMedia('https://www.youtube.com/shorts/dQw4w9WgXcQ');
  assert.equal(ytShort.kind, 'youtube');
  assert.equal(ytShort.isValid, true);
  assert.match(ytShort.embedUrl || '', /^https:\/\/www\.youtube\.com\/embed\/dQw4w9WgXcQ\?/);

  const ytWatch = resolvePlanVideoMedia('https://youtu.be/abc123XYZ_-');
  assert.equal(ytWatch.kind, 'youtube');
  assert.equal(ytWatch.isValid, true);

  const vimeo = resolvePlanVideoMedia('https://vimeo.com/123456789');
  assert.equal(vimeo.kind, 'vimeo');
  assert.equal(vimeo.isValid, true);
  assert.match(vimeo.embedUrl || '', /^https:\/\/player\.vimeo\.com\/video\/123456789\?/);

  // 3. Unsafe protocols are blocked
  const xssAttempt = resolvePlanVideoMedia('javascript:alert(1)');
  assert.equal(xssAttempt.isValid, false);
  assert.equal(xssAttempt.kind, 'none');

  const htmlDataAttempt = resolvePlanVideoMedia('data:text/html,<script>alert(1)</script>');
  assert.equal(htmlDataAttempt.isValid, false);

  const validDataVideo = resolvePlanVideoMedia('data:video/mp4;base64,AAAA');
  assert.equal(validDataVideo.isValid, true);
  assert.equal(validDataVideo.kind, 'native');

  // 4. CMS update toggles smoothly between class excerpt video and static image, preserving caption updates
  const updatedToImage = updateSiteProductContent(CATALOG_PRODUCTS, 'srv_01_flexibilidade', {
    mediaType: 'image',
  });
  const flexAsImage = updatedToImage.find((p) => p.id === 'srv_01_flexibilidade')!;
  assert.equal(hasActivePlanVideo(flexAsImage), false);

  const updatedToYoutube = updateSiteProductContent(updatedToImage, 'srv_01_flexibilidade', {
    mediaType: 'video',
    videoUrl: 'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    videoDurationLabel: '0:15',
    videoExcerptCaption: 'Excerto gravado na turma matinal de terça-feira.',
  });
  const flexAsYt = updatedToYoutube.find((p) => p.id === 'srv_01_flexibilidade')!;
  assert.equal(hasActivePlanVideo(flexAsYt), true);
  assert.equal(flexAsYt.videoDurationLabel, '0:15');
  assert.equal(flexAsYt.videoExcerptCaption, 'Excerto gravado na turma matinal de terça-feira.');
});

test('Official Rabo de Arraia Capoeira transparent logo is applied across Capoeira store uniforms (Abada, T-shirts, Kit) and partner institution', () => {
  const abada = CATALOG_PRODUCTS.find((p) => p.id === 'art_01_abada')!;
  const tshirts = CATALOG_PRODUCTS.find((p) => p.id === 'art_02_tshirts')!;
  const kitCapoeira = CATALOG_PRODUCTS.find((p) => p.id === 'art_04_kit_capoeira')!;

  assert.match(abada.imageUrl, /loja_abada_rda/);
  assert.ok(abada.imageUrls?.includes('/assets/aistudio/logo_rda_transparent.png'));

  assert.match(tshirts.imageUrl, /loja_tshirt_rda/);
  assert.ok(tshirts.imageUrls?.includes('/assets/aistudio/logo_rda_transparent.png'));

  assert.match(kitCapoeira.imageUrl, /loja_kit_capoeira_rda/);
  assert.ok(kitCapoeira.imageUrls?.includes('/assets/aistudio/logo_rda_transparent.png'));

  const rdaPartner = INITIAL_PARTNER_INSTITUTIONS.find(
    (inst) => inst.id === 'inst_parceira_rabo_de_arraia'
  )!;
  assert.equal(rdaPartner.logoOrImageUrl, '/assets/aistudio/logo_rda_transparent.png');

  assert.equal(
    INITIAL_SITE_CONTENT.communityPresentationText,
    'A Ilu Academy é uma comunidade que proporciona saúde e bem-estar ao corpo e à mente por via da dança, capoeira e condicionamento físico.'
  );
  assert.equal(
    INITIAL_SITE_CONTENT.communityPresentationImageUrl,
    '/assets/aistudio/espaco_ilu_parede_central.jpg'
  );
});
