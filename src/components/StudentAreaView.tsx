import React, { useState } from 'react';
import {
  QrCode,
  Bell,
  Award,
  Send,
  KeyRound,
  CheckCircle2,
  CreditCard,
  FileText,
  ScanLine,
  Plus,
  Minus,
  RefreshCw,
} from 'lucide-react';
import { QrCodeMatrix } from './QrCodeMatrix';
import {
  buildStudentQrPayload,
  calculateLateTuitionPenalty,
  calculateTuitionPeriodRenewalQuote,
  computeAttendanceSummary,
  formatKwanza,
  ANNUAL_INSURANCE_FEE_KWANZA,
  type PaymentPeriodicityId,
} from '../utils/academyLogic';
import {
  type StudentAttendanceRow,
  type ProgressMilestone,
} from '../data/seedData';
import { type ActiveBooking } from './ScheduleView';

export interface StudentNotification {
  id: string;
  dateLabel: string;
  category: 'Lembrete de Mensalidade' | 'Relatório Parental' | 'Agendamento' | 'Graduação';
  title: string;
  message: string;
  read: boolean;
}

export interface OrderRecord {
  orderId: string;
  customerName: string;
  itemsSummary: string;
  totalKwanza: number;
  multicaixaEntity: string;
  multicaixaReference: string;
  status: 'aguardando_pagamento' | 'pago' | 'cancelado';
  erpInvoiceRef: string;
  createdAtLabel: string;
  legalConsents?: {
    acceptedDataProtectionPolicy: boolean;
    authorizedImageUsage: boolean;
    acceptedAtIso: string;
    legalFrameworkRef: string;
  };
}

interface StudentAreaViewProps {
  activeStudent: StudentAttendanceRow;
  progressHistory: ProgressMilestone[];
  notifications: StudentNotification[];
  orders: OrderRecord[];
  bookings: ActiveBooking[];
  onUpdateParentContact: (parentEmail: string, parentPhone: string) => void;
  onSendParentMonthlyReport: (studentId: string) => void;
  onMarkNotificationsRead: () => void;
  onPayPendingTuition: (
    student: StudentAttendanceRow,
    options?: {
      periodId?: PaymentPeriodicityId;
      enrollmentsCount?: number;
      includeAnnualInsuranceRenewal?: boolean;
    }
  ) => void;
  onOpenPasswordReset: () => void;
  onSimulateQrGateScan: () => void;
  lastGateScanResult: string | null;
}

export const StudentAreaView: React.FC<StudentAreaViewProps> = ({
  activeStudent,
  progressHistory,
  notifications,
  orders,
  bookings,
  onUpdateParentContact,
  onSendParentMonthlyReport,
  onMarkNotificationsRead,
  onPayPendingTuition,
  onOpenPasswordReset,
  onSimulateQrGateScan,
  lastGateScanResult,
}) => {
  const [parentEmailInput, setParentEmailInput] = useState(activeStudent.parentEmail);
  const [parentPhoneInput, setParentPhoneInput] = useState(activeStudent.parentPhone);
  const [savedContactToast, setSavedContactToast] = useState(false);

  const [renewalPeriodId, setRenewalPeriodId] =
    useState<PaymentPeriodicityId>('trimestral');
  const [renewalEnrollmentsCount, setRenewalEnrollmentsCount] =
    useState<number>(1);
  const [includeAnnualInsuranceRenewal, setIncludeAnnualInsuranceRenewal] =
    useState<boolean>(false);

  const attendanceSummary = computeAttendanceSummary(
    activeStudent.sessionsAttended,
    activeStudent.sessionsTotal
  );

  const tuitionPenalty = calculateLateTuitionPenalty(
    activeStudent.tuitionAmountKwanza,
    activeStudent.daysOverdue ?? 0
  );

  const periodRenewalQuote = calculateTuitionPeriodRenewalQuote({
    baseMonthlyKwanza: activeStudent.tuitionAmountKwanza,
    periodId: renewalPeriodId,
    enrollmentsCount: renewalEnrollmentsCount,
    includeAnnualInsuranceRenewal,
    daysOverdue: activeStudent.daysOverdue ?? 0,
  });

  const qrPayload = buildStudentQrPayload({
    studentCode: activeStudent.studentCode,
    displayName: activeStudent.studentName,
    graduationCord: activeStudent.graduationCord,
    tuitionStatus: activeStudent.tuitionStatus,
  });

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentEmailInput.trim() || !parentPhoneInput.trim()) return;
    onUpdateParentContact(parentEmailInput.trim(), parentPhoneInput.trim());
    setSavedContactToast(true);
    setTimeout(() => setSavedContactToast(false), 2500);
  };

  return (
    <div className="space-y-10">
      {/* Header & Security Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-amber-800">
            Área de Membros · Portal do Praticante e Encarregados de Educação
          </p>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-stone-900">
            Cartão Digital QR, Progresso Técnico &amp; Assiduidade
          </h1>
          <p className="text-sm text-stone-600 max-w-2xl">
            Utilize o código QR na entrada da academia, acompanhe o histórico de graduação e
            configure o envio automático do relatório mensal de frequência para os pais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          <button
            type="button"
            onClick={onOpenPasswordReset}
            className="px-4 py-2 text-xs font-semibold bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-700" />
            <span>Recuperar Senha por E-mail</span>
          </button>
        </div>
      </div>

      {/* Top Grid: Digital Student QR Card + Detailed Attendance & Parent Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Digital Student Card with QR Code */}
        <section className="lg:col-span-5 bg-stone-900 text-stone-100 rounded-xl p-6 border border-stone-800 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <p className="text-xs font-medium text-amber-400">
                Cartão Digital Oficial · Portaria QR
              </p>
              <h2 className="text-lg font-display font-bold text-white mt-0.5">
                {activeStudent.studentName}
              </h2>
              <p className="text-xs font-mono text-stone-400 tabular-nums mt-0.5">
                Código: {activeStudent.studentCode} · {activeStudent.ageGroup}
              </p>
            </div>
            <QrCode className="w-5 h-5 text-amber-400 shrink-0" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="shrink-0">
              <QrCodeMatrix value={qrPayload} size={156} />
            </div>

            <div className="space-y-3 text-xs w-full">
              <div>
                <p className="text-stone-400">Modalidade Principal</p>
                <p className="font-semibold text-white text-sm">{activeStudent.modality}</p>
              </div>
              <div>
                <p className="text-stone-400">Graduação Atual</p>
                <p className="font-semibold text-amber-300">{activeStudent.graduationCord}</p>
              </div>
              <div>
                <p className="text-stone-400">Estado da Mensalidade &amp; Mora (&gt; 5 dias)</p>
                <p className="font-semibold text-white">
                  {activeStudent.tuitionStatus === 'regular'
                    ? 'Regularizada (Acesso Autorizado)'
                    : activeStudent.tuitionStatus === 'pendente'
                    ? `A Vencer (${tuitionPenalty.ruleExplanation})`
                    : `Em Atraso · ${tuitionPenalty.daysOverdue} dias (+${formatKwanza(
                        tuitionPenalty.penaltyKwanza
                      )} penalização)`}
                </p>
              </div>
              <div>
                <p className="text-stone-400">Seguro Desportivo Anual</p>
                <p className="font-mono text-stone-300 tabular-nums">
                  {activeStudent.insuranceStatusLabel || 'Seguro Anual Ativo (18 000 AKZ / ano)'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onSimulateQrGateScan}
                className="px-4 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <ScanLine className="w-4 h-4" />
                <span>Simular Leitura QR na Portaria</span>
              </button>

              {activeStudent.tuitionStatus !== 'regular' && (
                <button
                  type="button"
                  onClick={() => onPayPendingTuition(activeStudent)}
                  className="px-3.5 py-2 text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>
                    Gerar Ref. Multicaixa ({formatKwanza(tuitionPenalty.totalDueKwanza)}
                    {tuitionPenalty.isPenaltyApplied ? ' c/ mora >5d' : ''})
                  </span>
                </button>
              )}
            </div>

            {lastGateScanResult && (
              <div className="p-3 rounded-lg bg-stone-800/90 border border-stone-700 text-xs text-emerald-300 font-mono">
                {lastGateScanResult}
              </div>
            )}

            {/* Renovação de Mensalidade (Mensal, Trimestral, Semestral, Anual) & Múltiplas Renovações */}
            <div className="pt-3 border-t border-stone-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-amber-300">
                  Renovação Programada &amp; Múltiplas Inscrições (Descontos até -20%)
                </p>
                <span className="text-[10px] font-mono text-stone-400">
                  Cobrança Automatizada Ativa
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'mensal', label: 'Mensal', badge: '0%' },
                    { id: 'trimestral', label: 'Trimestral', badge: '-10%' },
                    { id: 'semestral', label: 'Semestral', badge: '-15%' },
                    { id: 'anual', label: 'Anual', badge: '-20%' },
                  ] as const
                ).map((p) => {
                  const isSel = renewalPeriodId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setRenewalPeriodId(p.id)}
                      className={`p-2 rounded-lg border text-left transition-colors ${
                        isSel
                          ? 'bg-amber-600 text-white border-amber-500'
                          : 'bg-stone-800/80 text-stone-200 border-stone-700 hover:border-stone-500'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold">{p.label}</span>
                        <span className="text-[10px] font-mono font-bold">
                          {p.badge}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="inline-flex items-center gap-2">
                  <span className="text-stone-300">Nº de Renovações:</span>
                  <div className="inline-flex items-center bg-stone-800 border border-stone-700 rounded-md">
                    <button
                      type="button"
                      onClick={() =>
                        setRenewalEnrollmentsCount((prev) => Math.max(1, prev - 1))
                      }
                      aria-label="Reduzir número de renovações"
                      className="p-1 text-stone-300 hover:text-white"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 font-mono font-bold text-white">
                      {renewalEnrollmentsCount}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRenewalEnrollmentsCount((prev) => prev + 1)
                      }
                      aria-label="Aumentar número de renovações"
                      className="p-1 text-stone-300 hover:text-white"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  {periodRenewalQuote.groupDiscountPercent > 0 && (
                    <span className="text-[11px] text-emerald-400 font-semibold">
                      (-{periodRenewalQuote.groupDiscountPercent}% grupo)
                    </span>
                  )}
                </div>

                <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAnnualInsuranceRenewal}
                    onChange={(e) =>
                      setIncludeAnnualInsuranceRenewal(e.target.checked)
                    }
                    className="rounded text-amber-600"
                  />
                  <span>
                    Incluir Renovação Seguro Anual (+
                    {formatKwanza(ANNUAL_INSURANCE_FEE_KWANZA)}/aluno)
                  </span>
                </label>
              </div>

              <div className="p-2.5 rounded-lg bg-stone-950/70 border border-stone-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="text-stone-300 font-medium">
                    Total {periodRenewalQuote.periodLabel} ({renewalEnrollmentsCount}x):{' '}
                    <strong className="text-white font-mono">
                      {formatKwanza(periodRenewalQuote.totalDueKwanza)}
                    </strong>
                  </p>
                  {periodRenewalQuote.savingsKwanza > 0 && (
                    <p className="text-[11px] text-emerald-400">
                      Poupança programada: -{formatKwanza(periodRenewalQuote.savingsKwanza)} ·{' '}
                      {periodRenewalQuote.suspensionPolicy}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onPayPendingTuition(activeStudent, {
                      periodId: renewalPeriodId,
                      enrollmentsCount: renewalEnrollmentsCount,
                      includeAnnualInsuranceRenewal,
                    })
                  }
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Emitir Ref. Renovação</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Attendance Report & Automated Parent Report Settings */}
        <section className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
            <div>
              <p className="text-xs font-medium text-amber-800">
                Relatório Detalhado de Frequência · {activeStudent.monthLabel}
              </p>
              <h2 className="text-lg font-display font-bold text-stone-900">
                Assiduidade do Praticante &amp; Boletim Mensal para os Pais
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onSendParentMonthlyReport(activeStudent.id)}
              className="px-4 py-2 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Enviar Relatório Mensal aos Pais Agora</span>
            </button>
          </div>

          {/* Attendance Metrics Row (Clean Hairline Dividers, Zero Nested Card Borders) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 border-y border-stone-100 py-4">
            <div className="pb-3 sm:pb-0 sm:pr-6">
              <p className="text-xs text-stone-500">Sessões Realizadas</p>
              <p className="text-2xl font-mono font-bold text-stone-900 tabular-nums mt-1">
                {attendanceSummary.sessionsAttended} / {attendanceSummary.sessionsTotal}
              </p>
              <p className="text-xs text-stone-600 mt-1">Aulas registadas via QR</p>
            </div>

            <div className="py-3 sm:py-0 sm:px-6">
              <p className="text-xs text-stone-500">Taxa de Assiduidade Mensal</p>
              <p className="text-2xl font-mono font-bold text-emerald-700 tabular-nums mt-1">
                {attendanceSummary.percentage}%
              </p>
              <p className="text-xs text-stone-600 mt-1">
                Classificação: {attendanceSummary.statusLabel}
              </p>
            </div>

            <div className="pt-3 sm:pt-0 sm:pl-6">
              <p className="text-xs text-stone-500">Aptidão para Exame / Batizado</p>
              <p className="text-lg font-display font-bold text-stone-900 mt-1">
                {attendanceSummary.eligibleForBatizado ? 'Apto (≥ 75%)' : 'Requer Reforço'}
              </p>
              <p className="text-xs text-stone-600 mt-1">
                Último envio parental: {activeStudent.parentReportSentAt || 'Pendente'}
              </p>
            </div>
          </div>

          <div className="py-2 space-y-1">
            <p className="text-xs font-semibold text-amber-900">
              Parecer Pedagógico do Mestre / Professor ({activeStudent.monthLabel}):
            </p>
            <p className="text-sm text-stone-700 leading-relaxed">{activeStudent.progressNotes}</p>
          </div>

          {/* Automated Parent Report Configuration Form */}
          <form onSubmit={handleSaveContact} className="pt-2 border-t border-stone-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-bold text-stone-900">
                Destinatário do Relatório Mensal Automatizado (Pais / Encarregado)
              </h3>
              {savedContactToast && (
                <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Dados de contacto atualizados
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="parent-email-input"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  E-mail do Encarregado de Educação
                </label>
                <input
                  id="parent-email-input"
                  type="email"
                  required
                  value={parentEmailInput}
                  onChange={(e) => setParentEmailInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                />
              </div>

              <div>
                <label
                  htmlFor="parent-phone-input"
                  className="block text-xs font-semibold text-stone-700 mb-1"
                >
                  WhatsApp do Encarregado de Educação
                </label>
                <input
                  id="parent-phone-input"
                  type="text"
                  required
                  value={parentPhoneInput}
                  onChange={(e) => setParentPhoneInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-700"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-stone-500">
                Isolamento de dados pessoais (PII) ativo em <span className="font-mono">/users/&#123;uid&#125;/private</span>
              </p>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-stone-200 hover:bg-stone-300 text-stone-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Guardar Contacto Parental
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Bottom Grid: Progress History & Personalized Notifications + Multicaixa Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Progress History */}
        <section className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div>
              <p className="text-xs font-medium text-amber-800">Evolução Técnica &amp; Artística</p>
              <h2 className="text-lg font-display font-bold text-stone-900">
                Histórico de Progresso e Graduações
              </h2>
            </div>
            <Award className="w-5 h-5 text-amber-700" />
          </div>

          <div className="divide-y divide-stone-100">
            {progressHistory.map((item) => (
              <div
                key={item.id}
                className="py-4 first:pt-0 last:pb-0 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                  <div>
                    <span className="font-semibold text-amber-800">{item.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.dateLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.instructor}</span>
                  </div>
                  <span className="font-mono font-semibold text-stone-900 tabular-nums">
                    Nota: {item.scorePercent}%
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-stone-900">{item.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{item.notes}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Notifications & Multicaixa Orders */}
        <section className="lg:col-span-6 space-y-6">
          {/* Personalized Notifications */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-700" />
                <h2 className="text-lg font-display font-bold text-stone-900">
                  Notificações Personalizadas &amp; Lembretes ({notifications.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onMarkNotificationsRead}
                className="text-xs font-medium text-amber-800 hover:underline whitespace-nowrap shrink-0"
              >
                Marcar todas como lidas
              </button>
            </div>

            <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto">
              {notifications.map((notif) => (
                <div key={notif.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span>
                      <strong className="font-semibold text-stone-800">{notif.category}</strong> ·{' '}
                      {notif.dateLabel}
                    </span>
                    {!notif.read && (
                      <span className="text-amber-700 font-semibold">Nova Notificação</span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-stone-900">{notif.title}</p>
                  <p className="text-xs text-stone-600">{notif.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Student Multicaixa References & Orders */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-700" />
                <h2 className="text-base font-display font-bold text-stone-900">
                  Referências Multicaixa &amp; Encomendas ({orders.length})
                </h2>
              </div>
              <span className="text-xs text-stone-500 font-mono tabular-nums">
                Aulas agendadas: {bookings.filter((b) => b.status !== 'cancelado').length}
              </span>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-stone-500 py-4">
                Nenhuma encomenda ou referência emitida nesta sessão.
              </p>
            ) : (
              <div className="divide-y divide-stone-100">
                {orders.map((ord) => (
                  <div key={ord.orderId} className="py-3 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono text-stone-500 tabular-nums">
                        Ent. {ord.multicaixaEntity} · Ref. {ord.multicaixaReference} ·{' '}
                        {ord.erpInvoiceRef}
                      </p>
                      <p className="text-sm font-semibold text-stone-900">{ord.itemsSummary}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-mono font-bold text-stone-900 tabular-nums">
                        {formatKwanza(ord.totalKwanza)}
                      </p>
                      <p className="text-xs text-stone-500">
                        {ord.status === 'pago' ? 'Pago · Sincronizado' : 'Aguardando Pagamento ATM'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
