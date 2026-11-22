import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  ArrowRight,
  Clock3,
  BookOpen,
  ClipboardCheck,
  Users,
  MessageCircle,
} from 'lucide-react';
import { CalendarEvent } from '../types';

interface CalendarViewProps {
  events: CalendarEvent[];
  onOpenChat: () => void;
  onNavigateToTasks: (relatedTodoId?: string) => void;
  simulateConflict: boolean;
}

const HOURS = [
  '07.00',
  '08.00',
  '09.00',
  '10.00',
  '11.00',
  '12.00',
  '13.00',
  '14.00',
  '15.00',
  '16.00',
  '17.00',
  '18.00',
  '19.00',
  '20.00',
  '21.00',
  '22.00',
];

const WEEK_DAYS = [
  { day: 'Sen', fullDay: 'Senin', dateNum: 2, dateStr: '2026-11-02', label: 'Senin, 2 November 2026' },
  { day: 'Sel', fullDay: 'Selasa', dateNum: 3, dateStr: '2026-11-03', label: 'Selasa, 3 November 2026' },
  { day: 'Rab', fullDay: 'Rabu', dateNum: 4, dateStr: '2026-11-04', label: 'Rabu, 4 November 2026' },
  { day: 'Kam', fullDay: 'Kamis', dateNum: 5, dateStr: '2026-11-05', label: 'Kamis, 5 November 2026' },
  { day: 'Jum', fullDay: 'Jumat', dateNum: 6, dateStr: '2026-11-06', label: 'Jumat, 6 November 2026' },
  { day: 'Sab', fullDay: 'Sabtu', dateNum: 7, dateStr: '2026-11-07', label: 'Sabtu, 7 November 2026' },
  { day: 'Min', fullDay: 'Minggu', dateNum: 8, dateStr: '2026-11-08', label: 'Minggu, 8 November 2026' },
];

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  onOpenChat,
  onNavigateToTasks,
  simulateConflict,
}) => {
  const [selectedDateStr, setSelectedDateStr] = useState<string>('2026-11-02');

  const selectedDayInfo =
    WEEK_DAYS.find((d) => d.dateStr === selectedDateStr) || WEEK_DAYS[0];

  // Events for the selected date
  const dayEvents = events.filter((ev) => ev.date === selectedDateStr);

  // Helper to parse "HH.MM" to minutes from 07:00
  const parseTimeToOffset = (timeStr: string) => {
    const [h, m] = timeStr.replace(':', '.').split('.').map(Number);
    const totalMinutes = (isNaN(h) ? 7 : h) * 60 + (isNaN(m) ? 0 : m);
    const baseMinutes = 7 * 60; // 07.00
    return Math.max(0, totalMinutes - baseMinutes);
  };

  const getDurationMinutes = (startStr: string, endStr: string) => {
    const [h1, m1] = startStr.replace(':', '.').split('.').map(Number);
    const [h2, m2] = endStr.replace(':', '.').split('.').map(Number);
    const mins1 = (isNaN(h1) ? 0 : h1) * 60 + (isNaN(m1) ? 0 : m1);
    const mins2 = (isNaN(h2) ? 0 : h2) * 60 + (isNaN(m2) ? 0 : m2);
    return Math.max(30, mins2 - mins1);
  };

  const hourHeight = 64; // px per hour

  return (
    <div className="p-3 sm:p-5 lg:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#263126] tracking-tight truncate">
            Kalender Rencana
          </h1>
          <p className="text-xs sm:text-sm text-[#687267] mt-0.5 truncate">
            Lihat beban tugasmu dan atur ulang waktu dengan lebih tenang.
          </p>
        </div>

        {/* Tampilan Bulan: Icon only on HP, full on sm: */}
        <button
          onClick={() => {}}
          className="inline-flex items-center justify-center gap-2 p-2.5 sm:px-4 sm:py-2.5 bg-white border border-[#E7EAE2] hover:bg-[#F8FAF5] text-[#263126] rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer min-w-[44px] min-h-[44px] shrink-0"
          title="Tampilan Bulan"
          aria-label="Tampilan Bulan"
        >
          <CalendarDays className="w-4 h-4 text-[#7EC151]" />
          <span className="hidden sm:inline">Tampilan Bulan</span>
        </button>
      </div>

      {/* Week Navigation Card */}
      <div className="bg-white rounded-2xl border border-[#E7EAE2] p-3 sm:p-5 shadow-xs space-y-3">
        {/* Week navigation title with 44x44px arrow buttons */}
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <button
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#E7EAE2] flex items-center justify-center text-[#687267] hover:text-[#263126] hover:bg-[#F8FAF5] cursor-pointer transition-colors"
            title="Minggu sebelumnya"
            aria-label="Minggu sebelumnya"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs sm:text-base font-bold text-[#263126] px-2 text-center">
            2 – 8 November 2026
          </span>
          <button
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#E7EAE2] flex items-center justify-center text-[#687267] hover:text-[#263126] hover:bg-[#F8FAF5] cursor-pointer transition-colors"
            title="Minggu berikutnya"
            aria-label="Minggu berikutnya"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* 7 Day Strip: 7 compact columns on HP without page horizontal scrolling */}
        <div className="overflow-x-auto no-scrollbar snap-x">
          <div className="grid grid-cols-7 gap-1 sm:gap-2 min-w-[290px] w-full">
            {WEEK_DAYS.map((item) => {
              const count = events.filter((e) => e.date === item.dateStr).length;
              const isSelected = item.dateStr === selectedDateStr;

              return (
                <button
                  key={item.dateStr}
                  onClick={() => setSelectedDateStr(item.dateStr)}
                  className={`py-2 px-1 sm:p-3 rounded-xl border text-center transition-all cursor-pointer min-h-[52px] sm:min-h-[64px] flex flex-col items-center justify-center snap-start ${
                    isSelected
                      ? 'bg-[#7EC151] text-white border-[#7EC151] shadow-xs'
                      : 'bg-white text-[#263126] border-[#E7EAE2] hover:border-[#7EC151]/40 hover:bg-[#F8FAF5]'
                  }`}
                  aria-label={`${item.fullDay}, ${item.dateNum} November`}
                >
                  <span
                    className={`text-[10px] sm:text-[11px] font-semibold block leading-tight ${
                      isSelected ? 'text-white/90' : 'text-[#687267]'
                    }`}
                  >
                    {item.day}
                  </span>
                  <span className="text-sm sm:text-lg font-extrabold block my-0.5 leading-tight">
                    {item.dateNum}
                  </span>
                  {/* Indicator: Dot or compact badge */}
                  <div className="flex items-center justify-center mt-0.5">
                    {count > 0 ? (
                      <span
                        className={`text-[9px] font-bold px-1 rounded-full ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-[#E8F5D8] text-[#263126]'
                        }`}
                      >
                        <span className="hidden sm:inline">{count} agenda</span>
                        <span className="sm:hidden">{count}</span>
                      </span>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid: Timeline & Keterangan / Tips (Stacked on mobile, 2 cols on >= 1024px) */}
      <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Timeline Column */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E7EAE2] p-3.5 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7EAE2] gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider block">
                DISTRIBUSI WAKTU HARIAN
              </span>
              <h2 className="text-sm sm:text-base font-bold text-[#263126] truncate">
                {selectedDayInfo.label}
              </h2>
            </div>
            <span className="text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-[#E8F5D8] border border-[#B2D959] text-[#263126] shrink-0">
              {dayEvents.length} agenda
            </span>
          </div>

          {/* Conflict warning banner if applicable */}
          {simulateConflict && selectedDateStr === '2026-11-02' && (
            <div className="p-3 bg-[#FEF3C7] border border-[#FED24F] text-[#78350F] rounded-xl text-xs flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
              <span className="leading-snug">
                Agenda <strong>&quot;Kerja kelompok&quot;</strong> (19.00–20.00) terdaftar di Kalender hari ini.
              </span>
            </div>
          )}

          {/* Timeline Container: 48px time column */}
          <div className="relative pt-2">
            {/* Hour Lines with exactly 48px left column */}
            <div className="relative border-l border-[#E7EAE2] ml-12 sm:ml-14">
              {HOURS.map((hr) => (
                <div
                  key={hr}
                  style={{ height: `${hourHeight}px` }}
                  className="relative border-b border-[#E7EAE2]/60 last:border-b-0"
                >
                  {/* 48px Hour label */}
                  <span className="absolute -left-12 sm:-left-14 -top-2.5 text-[11px] font-semibold text-[#687267] w-12 text-right pr-2 select-none">
                    {hr}
                  </span>
                </div>
              ))}

              {/* Event Time Blocks (Minimum 64px height) */}
              {dayEvents.map((ev) => {
                const topPx = (parseTimeToOffset(ev.startTime) * hourHeight) / 60;
                const durationMinutes = getDurationMinutes(ev.startTime, ev.endTime);
                const heightPx = Math.max(64, (durationMinutes * hourHeight) / 60);

                const isStudy = ev.isStudySession;
                const isConflictItem = ev.id === 'conflict-agenda-1';

                return (
                  <div
                    key={ev.id}
                    style={{
                      top: `${topPx}px`,
                      height: `${heightPx}px`,
                    }}
                    className={`absolute left-1.5 right-1.5 sm:left-2 sm:right-3 rounded-xl p-2.5 sm:p-3 border transition-all shadow-xs flex flex-col justify-between overflow-hidden min-h-[64px] ${
                      isStudy
                        ? 'bg-[#E8F5D8] border-[#7EC151] text-[#263126]'
                        : isConflictItem
                        ? 'bg-[#FEF3C7] border-[#FED24F] text-[#78350F]'
                        : ev.category === 'Kuliah'
                        ? 'bg-[#F0FDF4] border-[#B2D959] text-[#276719]'
                        : ev.category === 'Ujian'
                        ? 'bg-[#FFFCEB] border-[#FED24F] text-[#78350F]'
                        : 'bg-white border-[#E7EAE2] text-[#263126]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isStudy ? (
                            <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#7EC151]" />
                          ) : isConflictItem ? (
                            <Users className="w-3.5 h-3.5 shrink-0 text-[#D97706]" />
                          ) : ev.category === 'Ujian' ? (
                            <ClipboardCheck className="w-3.5 h-3.5 shrink-0 text-[#D97706]" />
                          ) : (
                            <Clock3 className="w-3.5 h-3.5 shrink-0 text-[#7EC151]" />
                          )}
                          <h4 className="text-xs font-bold truncate">{ev.title}</h4>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/80 shrink-0 border border-[#E7EAE2]">
                          {durationMinutes}m
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] font-medium opacity-85 mt-0.5 truncate">
                        <span>
                          {ev.startTime}–{ev.endTime}
                        </span>
                        <span>·</span>
                        <span className="truncate">{ev.category}</span>
                      </div>
                    </div>

                    {/* For study session: small link "Lihat Tugas" */}
                    {isStudy && (
                      <div className="pt-1 flex items-center justify-end">
                        <button
                          onClick={() => onNavigateToTasks(ev.relatedTodoId)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#263126] hover:text-[#7EC151] hover:underline cursor-pointer min-h-[32px] px-1"
                        >
                          <span>Lihat Tugas</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Empty timeline indicator */}
          {dayEvents.length === 0 && (
            <div className="p-6 text-center bg-[#F8FAF5] rounded-xl border border-dashed border-[#E7EAE2] mt-4">
              <CalendarDays className="w-8 h-8 text-[#7EC151] mx-auto mb-2" />
              <p className="text-xs font-semibold text-[#263126]">
                Tidak ada agenda terjadwal pada hari {selectedDayInfo.fullDay}
              </p>
              <p className="text-[11px] text-[#687267] mt-0.5 max-w-xs mx-auto">
                Diskusikan rencanamu bersama Rara di Chat Rara untuk menyusun waktu pengerjaan.
              </p>
              <button
                onClick={onOpenChat}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-[#7EC151] hover:bg-[#589732] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Atur Jadwal di Chat Rara</span>
              </button>
            </div>
          )}
        </div>

        {/* Panel Keterangan & Tips: Below timeline on mobile (<1024px) */}
        <div className="space-y-4">
          {/* Card Keterangan */}
          <div className="bg-white rounded-2xl border border-[#E7EAE2] p-4 sm:p-5 shadow-xs space-y-3">
            <h3 className="text-xs sm:text-sm font-bold text-[#263126]">Keterangan Kegiatan</h3>
            <div className="space-y-2 text-xs text-[#263126]">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-[#7EC151] shrink-0" />
                <span>Sesi pengerjaan tugas (To-Do)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-[#FED24F] shrink-0" />
                <span>Kerja kelompok / Diskusi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-[#B2D959] shrink-0" />
                <span>Perkuliahan / Kelas</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-[#D97706] shrink-0" />
                <span>Kuis / Ujian akademik</span>
              </div>
            </div>
          </div>

          {/* Card Tips Minggu Ini */}
          <div className="bg-white rounded-2xl border border-[#E7EAE2] p-4 sm:p-5 shadow-xs space-y-2">
            <h3 className="text-xs sm:text-sm font-bold text-[#263126]">Tips Minggu Ini</h3>
            <p className="text-xs text-[#687267] leading-relaxed">
              Hari Senin dan Selasa cukup padat. Sisakan jeda 15 menit setelah sesi revisi agar fokusmu tetap terjaga.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

