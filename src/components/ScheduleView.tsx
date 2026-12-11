import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  UserCheck,
  XCircle,
  Table,
  AlertTriangle,
} from 'lucide-react';
import {
  OFFICIAL_TIMETABLE_GRID,
  type ScheduledClassItem,
} from '../data/seedData';
import { formatKwanza, MAX_CLASS_CAPACITY } from '../utils/academyLogic';

export interface ActiveBooking {
  bookingId: string;
  classId: string;
  classTitle: string;
  instructorName: string;
  scheduleLabel: string;
  studentName: string;
  status: 'confirmado' | 'presente' | 'cancelado';
  createdAtLabel: string;
}

interface ScheduleViewProps {
  schedule: ScheduledClassItem[];
  bookings: ActiveBooking[];
  studentName: string;
  onBookClass: (classItem: ScheduledClassItem) => void;
  onCancelBooking: (bookingId: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedule,
  bookings,
  studentName,
  onBookClass,
  onCancelBooking,
}) => {
  const [selectedModality, setSelectedModality] = useState<string>('Todas');

  const modalities = [
    'Todas',
    'Capoeira',
    'Ballet & Contemporâneo',
    'Danças Urbanas & Teens',
    'Ritmos Angolanos & High Heels',
    'Flexibilidade & Condicionamento',
  ];

  const filteredSchedule =
    selectedModality === 'Todas'
      ? schedule
      : schedule.filter((item) => item.modality === selectedModality);

  const activeBookings = bookings.filter((b) => b.status !== 'cancelado');

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-display font-bold text-stone-900">
            Horários Semanais &amp; Turmas
          </h1>
          <p className="text-xs text-stone-500">
            Lotação máxima de {MAX_CLASS_CAPACITY} alunos por turma
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/80 rounded-lg self-start">
          {modalities.map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => setSelectedModality(mod)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedModality === mod
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </div>

      {/* Official Weekly Timetable Matrix */}
      <section className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-stone-900 text-stone-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Table className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-display font-bold text-white">
              Quadro Horário Semanal
            </h2>
          </div>
          <span className="text-xs text-stone-400">
            Máx. {MAX_CLASS_CAPACITY} alunos/turma
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-100 border-b border-stone-200 text-stone-700 font-bold uppercase">
                <th className="py-3 px-4 whitespace-nowrap border-r border-stone-200">
                  HORÁRIO
                </th>
                <th className="py-3 px-4 border-r border-stone-200">
                  SEGUNDAS / QUINTAS
                </th>
                <th className="py-3 px-4 border-r border-stone-200">
                  TERÇAS / SEXTAS
                </th>
                <th className="py-3 px-4 border-r border-stone-200">
                  QUARTAS
                </th>
                <th className="py-3 px-4">
                  SÁBADOS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {OFFICIAL_TIMETABLE_GRID.map((row) => {
                const isTechnicalBreak = (cell: string) =>
                  cell.includes('Pausa Técnica');
                return (
                  <tr key={row.timeSlot} className="hover:bg-stone-50/80">
                    <td className="py-3 px-4 font-mono font-bold text-stone-900 whitespace-nowrap border-r border-stone-200 bg-stone-50/60">
                      {row.timeSlot}
                    </td>
                    <td
                      className={`py-3 px-4 border-r border-stone-200 ${
                        isTechnicalBreak(row.segundasQuintas)
                          ? 'text-stone-500 italic bg-stone-50/40'
                          : 'font-semibold text-stone-900'
                      }`}
                    >
                      {row.segundasQuintas}
                    </td>
                    <td
                      className={`py-3 px-4 border-r border-stone-200 ${
                        isTechnicalBreak(row.tercasSextas)
                          ? 'text-stone-500 italic bg-stone-50/40'
                          : 'font-semibold text-stone-900'
                      }`}
                    >
                      {row.tercasSextas}
                    </td>
                    <td
                      className={`py-3 px-4 border-r border-stone-200 ${
                        isTechnicalBreak(row.quartas)
                          ? 'text-stone-500 italic bg-stone-50/40'
                          : 'font-semibold text-stone-900'
                      }`}
                    >
                      {row.quartas}
                    </td>
                    <td className="py-3 px-4 font-semibold text-amber-900 bg-amber-50/20">
                      {row.sabados}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Student's Active Bookings Summary */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-bold text-stone-900">
              Minhas Aulas Agendadas ({activeBookings.length})
            </h2>
            <p className="text-xs text-stone-500">
              Praticante ativo:{' '}
              <span className="font-medium text-stone-800">{studentName}</span>
            </p>
          </div>
        </div>

        {activeBookings.length === 0 ? (
          <div className="py-6 text-center border border-dashed border-stone-200 rounded-lg">
            <p className="text-sm text-stone-600">
              Ainda não tem aulas reservadas para esta semana. Selecione uma turma abaixo.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {activeBookings.map((bk) => (
              <div
                key={bk.bookingId}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span className="font-medium text-emerald-700">Reserva Confirmada</span>
                    <span aria-hidden="true">·</span>
                    <span>{bk.scheduleLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{bk.instructorName}</span>
                  </div>
                  <p className="text-sm font-semibold text-stone-900">{bk.classTitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onCancelBooking(bk.bookingId)}
                  className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg border border-red-200 transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancelar Reserva</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookable Classes Grid with 10-student Capacity Enforcement & Alternate Turma Suggestion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredSchedule.map((cls) => {
          const existingBooking = activeBookings.find((b) => b.classId === cls.id);
          const currentEnrolled = Math.min(
            cls.capacity,
            cls.enrolledCount + (existingBooking ? 1 : 0)
          );
          const spotsLeft = Math.max(0, cls.capacity - currentEnrolled);
          const isFull = spotsLeft === 0 && !existingBooking;

          // Find alternate cohort for the same service if this one is full (10/10)
          const alternateCohort = isFull
            ? schedule.find(
                (other) =>
                  other.serviceId === cls.serviceId &&
                  other.id !== cls.id &&
                  other.enrolledCount < other.capacity
              )
            : null;

          const occupancyPercent = Math.min(
            100,
            Math.round((currentEnrolled / cls.capacity) * 100)
          );

          return (
            <article
              key={cls.id}
              className={`bg-white border rounded-xl p-6 flex flex-col justify-between space-y-5 ${
                isFull ? 'border-amber-300 bg-stone-50/50' : 'border-stone-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                  <div>
                    <span className="font-semibold text-amber-800">{cls.modality}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-semibold text-stone-700">{cls.turmaLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{cls.studioRoom}</span>
                  </div>
                  <span className="font-mono font-bold text-stone-900">
                    {formatKwanza(cls.monthlyPriceKwanza)} / mês
                  </span>
                </div>

                <h3 className="text-lg font-display font-bold text-stone-900">{cls.title}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs text-stone-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-stone-400 shrink-0" />
                    <span>{cls.dayOfWeek}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                    <span className="font-mono tabular-nums">{cls.timeRange}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-stone-400 shrink-0" />
                    <span>{cls.instructor}</span>
                  </div>
                  <div
                    className={`font-mono font-bold tabular-nums ${
                      isFull ? 'text-red-700' : 'text-emerald-800'
                    }`}
                  >
                    Lotação: {currentEnrolled}/{cls.capacity} elementos (
                    {isFull ? 'Turma Lotada' : `${spotsLeft} vagas`})
                  </div>
                </div>

                {/* 10-Element Visual Occupancy Bar */}
                <div className="space-y-1 pt-1">
                  <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isFull ? 'bg-red-600' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${occupancyPercent}%` }}
                    />
                  </div>
                </div>

                {/* Automatic Alternate Turma Schedule Recommendation when Turma 1 is Full (10/10) */}
                {isFull && alternateCohort && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-950 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>
                          Lotação {cls.capacity}/{cls.capacity} atingida · Horário Indicado na{' '}
                          {alternateCohort.turmaLabel}:
                        </span>
                      </p>
                      <p className="text-amber-900">
                        {alternateCohort.dayOfWeek} · {alternateCohort.timeRange} (
                        {alternateCohort.enrolledCount}/{alternateCohort.capacity} alunos ·{' '}
                        {alternateCohort.capacity - alternateCohort.enrolledCount} vagas)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBookClass(alternateCohort)}
                      className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 text-white font-semibold rounded-md whitespace-nowrap shrink-0"
                    >
                      Reservar {alternateCohort.turmaLabel}
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
                <span className="text-xs text-stone-500">
                  Máximo {MAX_CLASS_CAPACITY} alunos/turma · Check-in QR Code
                </span>

                {existingBooking ? (
                  <span className="px-4 py-2 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Aula Agendada</span>
                  </span>
                ) : isFull ? (
                  <span className="px-4 py-2 text-xs font-semibold bg-red-50 text-red-800 border border-red-200 rounded-lg whitespace-nowrap shrink-0">
                    Lotação Esgotada (10/10)
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBookClass(cls)}
                    className="px-4 py-2 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Reservar Presença ({spotsLeft} vagas)
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
