import React, { useEffect, useRef, useState } from 'react';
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
  focusDate?: string;
}

const getJakartaTodayISO = (): string => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === 'year')?.value ?? '2026';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
};

const normalizeDateKey = (value: unknown): string => {
  const raw = String(value ?? '').trim();
  return raw.match(/([0-9]{4}-[0-9]{2}-[0-9]{2})/)?.[1] ?? '';
};

const addDaysToISO = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate}T12:00:00`);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const getMondayISO = (isoDate: string): string => {
  const date = new Date(`${isoDate}T12:00:00`);
  const offset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const buildWeekDays = (weekStart: string) =>
  Array.from({ length: 7 }, (_, index) => {
    const dateStr = addDaysToISO(weekStart, index);
    const date = new Date(`${dateStr}T12:00:00`);
    return {
      day: date.toLocaleDateString('id-ID', { weekday: 'short' }).replace('.', ''),
      fullDay: date.toLocaleDateString('id-ID', { weekday: 'long' }),
      dateNum: date.getDate(),
      dateStr,
      label: date.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    };
  });

const formatWeekRange = (weekDays: ReturnType<typeof buildWeekDays>): string => {
  const first = new Date(`${weekDays[0].dateStr}T12:00:00`);
  const last = new Date(`${weekDays[6].dateStr}T12:00:00`);
  const firstMonth = first.toLocaleDateString('id-ID', { month: 'long' });
  const lastMonth = last.toLocaleDateString('id-ID', { month: 'long' });
  const firstYear = first.getFullYear();
  const lastYear = last.getFullYear();

  if (firstMonth === lastMonth && firstYear === lastYear) {
    return `${first.getDate()} – ${last.getDate()} ${lastMonth} ${lastYear}`;
  }

  return `${first.getDate()} ${firstMonth} – ${last.getDate()} ${lastMonth} ${lastYear}`;
};

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  onOpenChat,
  onNavigateToTasks,
  simulateConflict,
  focusDate,
}) => {
  const initialDate = normalizeDateKey(focusDate) || getJakartaTodayISO();
  const [selectedDateStr, setSelectedDateStr] = useState<string>(initialDate);
  const [weekStartStr, setWeekStartStr] = useState<string>(() => getMondayISO(initialDate));

  useEffect(() => {
    const nextFocusDate = normalizeDateKey(focusDate);
    if (!nextFocusDate) return;
    setSelectedDateStr(nextFocusDate);
    setWeekStartStr(getMondayISO(nextFocusDate));
  }, [focusDate]);

  // Track agenda changes from the parent (App.tsx).
  // When a new or rescheduled event arrives, automatically open its date.
  // The event list itself remains controlled by the parent component.
  const previousEventsRef = useRef(
    new Map(events.map((event) => [event.id, {
      date: normalizeDateKey(event.date),
      startTime: event.startTime,
      endTime: event.endTime,
      title: event.title,
    }]))
  );
  const hasMountedEventsEffectRef = useRef(false);

  useEffect(() => {
    const previousEvents = previousEventsRef.current;

    // Skip the first effect run: the initial list is not a newly added agenda.
    if (!hasMountedEventsEffectRef.current) {
      hasMountedEventsEffectRef.current = true;
      previousEventsRef.current = new Map(
        events.map((event) => [event.id, {
          date: normalizeDateKey(event.date),
          startTime: event.startTime,
          endTime: event.endTime,
          title: event.title,
        }])
      );
      return;
    }

    const changedEvents = events.filter((event) => {
      const previous = previousEvents.get(event.id);
      return (
        !previous ||
        previous.date !== normalizeDateKey(event.date) ||
        previous.startTime !== event.startTime ||
        previous.endTime !== event.endTime ||
        previous.title !== event.title
      );
    });

    previousEventsRef.current = new Map(
      events.map((event) => [event.id, {
        date: normalizeDateKey(event.date),
        startTime: event.startTime,
        endTime: event.endTime,
        title: event.title,
      }])
    );

    if (changedEvents.length === 0) return;

    const sortedChangedEvents = [...changedEvents].sort((a, b) => {
      const aKey = `${normalizeDateKey(a.date)} ${a.startTime}`;
      const bKey = `${normalizeDateKey(b.date)} ${b.startTime}`;
      return aKey.localeCompare(bKey);
    });
    const latestChangedEvent = sortedChangedEvents[sortedChangedEvents.length - 1];
    const changedDate = normalizeDateKey(latestChangedEvent?.date);

    if (changedDate) {
      setSelectedDateStr(changedDate);
      setWeekStartStr(getMondayISO(changedDate));
    }
  }, [events]);

  const normalizedEvents = events.map((event) => ({
    ...event,
    date: normalizeDateKey(event.date),
  }));

  const weekDays = buildWeekDays(weekStartStr);
  const selectedDayInfo =
    weekDays.find((day) => day.dateStr === selectedDateStr) || weekDays[0];

  // Events for the selected date; tolerate both YYYY-MM-DD and ISO timestamps.
  const dayEvents = normalizedEvents.filter((event) => event.date === selectedDateStr);

  const getClockMinutes = (timeStr: string): number => {
    const [rawHour, rawMinute] = String(timeStr || '').replace(':', '.').split('.');
    const hour = Number(rawHour);
    const minute = Number(rawMinute || 0);
    return (Number.isFinite(hour) ? hour : 7) * 60 +
      (Number.isFinite(minute) ? minute : 0);
  };

  // Expand the timeline when an agenda is earlier than 07.00 or later than 22.00.
  const earliestEventHour = dayEvents.length
    ? Math.floor(Math.min(...dayEvents.map((event) => getClockMinutes(event.startTime))) / 60)
    : 7;
  const latestEventEndHour = dayEvents.length
    ? Math.ceil(Math.max(...dayEvents.map((event) => getClockMinutes(event.endTime))) / 60)
    : 22;
  const timelineStartHour = Math.min(7, earliestEventHour);
  const timelineEndHour = Math.max(22, latestEventEndHour);
  const timelineHours = Array.from(
    { length: timelineEndHour - timelineStartHour + 1 },
    (_, index) => `${String(timelineStartHour + index).padStart(2, '0')}.00`
  );

  // Position each agenda in its own lane when its time overlaps another agenda.
  // This prevents one event card from completely covering another event card.
  const eventLayouts = dayEvents.map(() => ({ laneIndex: 0, laneCount: 1 }));
  const sortedEvents = dayEvents
    .map((event, index) => {
      const start = getClockMinutes(event.startTime);
      return {
        index,
        start,
        end: Math.max(start + 30, getClockMinutes(event.endTime)),
      };
    })
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const assignOverlapGroup = (
    group: Array<{ index: number; start: number; end: number }>
  ) => {
    if (!group.length) return;

    const laneEnds: number[] = [];
    const assignments: Array<{ index: number; laneIndex: number }> = [];

    group.forEach((item) => {
      let laneIndex = laneEnds.findIndex((laneEnd) => laneEnd <= item.start);
      if (laneIndex === -1) {
        laneIndex = laneEnds.length;
        laneEnds.push(item.end);
      } else {
        laneEnds[laneIndex] = item.end;
      }
      assignments.push({ index: item.index, laneIndex });
    });

    const laneCount = Math.max(1, laneEnds.length);
    assignments.forEach(({ index, laneIndex }) => {
      eventLayouts[index] = { laneIndex, laneCount };
    });
  };

  let overlapGroup: Array<{ index: number; start: number; end: number }> = [];
  let overlapGroupEnd = Number.NEGATIVE_INFINITY;

  sortedEvents.forEach((item) => {
    if (overlapGroup.length && item.start >= overlapGroupEnd) {
      assignOverlapGroup(overlapGroup);
      overlapGroup = [];
      overlapGroupEnd = Number.NEGATIVE_INFINITY;
    }

    overlapGroup.push(item);
    overlapGroupEnd = Math.max(overlapGroupEnd, item.end);
  });
  assignOverlapGroup(overlapGroup);

  // Helper to calculate vertical offset from the first visible hour.
  const parseTimeToOffset = (timeStr: string) =>
    Math.max(0, getClockMinutes(timeStr) - timelineStartHour * 60);

  const getDurationMinutes = (startStr: string, endStr: string) =>
    Math.max(30, getClockMinutes(endStr) - getClockMinutes(startStr));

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
            onClick={() => {
              const previousWeek = addDaysToISO(weekStartStr, -7);
              setWeekStartStr(previousWeek);
              setSelectedDateStr(previousWeek);
            }}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#E7EAE2] flex items-center justify-center text-[#687267] hover:text-[#263126] hover:bg-[#F8FAF5] cursor-pointer transition-colors"
            title="Minggu sebelumnya"
            aria-label="Minggu sebelumnya"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs sm:text-base font-bold text-[#263126] px-2 text-center">
            {formatWeekRange(weekDays)}
          </span>
          <button
            onClick={() => {
              const nextWeek = addDaysToISO(weekStartStr, 7);
              setWeekStartStr(nextWeek);
              setSelectedDateStr(nextWeek);
            }}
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
            {weekDays.map((item) => {
              const count = normalizedEvents.filter((event) => event.date === item.dateStr).length;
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
              {timelineHours.map((hr) => (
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

              {/* Event Time Blocks: overlapping agendas are rendered in separate columns. */}
              {dayEvents.map((ev, eventIndex) => {
                const topPx = (parseTimeToOffset(ev.startTime) * hourHeight) / 60;
                const durationMinutes = getDurationMinutes(ev.startTime, ev.endTime);
                const heightPx = Math.max(64, (durationMinutes * hourHeight) / 60);
                const { laneIndex, laneCount } = eventLayouts[eventIndex];
                const laneWidth = 100 / laneCount;

                const isStudy = ev.isStudySession;
                const isConflictItem = ev.id === 'conflict-agenda-1';

                return (
                  <div
                    key={`${ev.id}-${eventIndex}`}
                    style={{
                      top: `${topPx}px`,
                      height: `${heightPx}px`,
                      left: `calc(${laneIndex * laneWidth}% + 8px)`,
                      width: `calc(${laneWidth}% - 16px)`,
                    }}
                    title={`${ev.title} · ${ev.startTime}–${ev.endTime}`}
                    className={`absolute rounded-xl p-2 sm:p-3 border transition-all shadow-xs flex flex-col justify-between overflow-hidden min-h-[64px] ${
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
                        <span>{ev.startTime}–{ev.endTime}</span>
                        <span>·</span>
                        <span className="truncate">{ev.category}</span>
                      </div>
                    </div>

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

