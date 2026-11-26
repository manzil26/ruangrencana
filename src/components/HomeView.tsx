// import React from 'react';
// import {
//   CalendarDays,
//   Plus,
//   Sparkles,
//   CheckCircle2,
//   Clock3,
//   ArrowRight,
//   TrendingUp,
//   Flag,
//   ListTodo,
// } from 'lucide-react';
// import { TodoItem, CalendarEvent, ReminderItem } from '../types';

// interface HomeViewProps {
//   todoItems: TodoItem[];
//   calendarEvents: CalendarEvent[];
//   reminders: ReminderItem[];
//   onToggleTodo: (id: string) => void;
//   onNavigateToTab: (tab: 'chat' | 'kalender' | 'todo' | 'beranda' | 'profil') => void;
//   onOpenManualModal: () => void;
// }

// export const HomeView: React.FC<HomeViewProps> = ({
//   todoItems,
//   calendarEvents,
//   reminders,
//   onToggleTodo,
//   onNavigateToTab,
//   onOpenManualModal,
// }) => {
//   const completedCount = todoItems.filter((t) => t.completed).length;
//   const totalCount = todoItems.length;
//   const highPriorityCount = todoItems.filter((t) => t.priority === 'Tinggi' && !t.completed).length;
//   const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

//   // Active prompt quick chips for AI Assistant shortcut
//   const handleAiChipClick = (text: string) => {
//     onNavigateToTab('chat');
//   };

//   return (
//     <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
//       {/* Top Banner / Greeting */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <span className="text-xs font-bold text-[#7EC151] uppercase tracking-wider">
//             Senin, 2 November 2026
//           </span>
//           <h1 className="text-2xl sm:text-3xl font-extrabold text-[#263126] tracking-tight mt-0.5">
//             Selamat pagi, Nadia!
//           </h1>
//           <p className="text-sm text-[#687267] mt-1">
//             Siap menyelesaikan rencanamu hari ini?
//           </p>
//         </div>

//         <div className="flex items-center gap-2.5">
//           <button
//             onClick={() => onNavigateToTab('kalender')}
//             className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-[#F8FAF5] border border-[#E7EAE2] text-[#263126] rounded-xl text-xs font-bold transition-all shadow-card-std cursor-pointer"
//           >
//             <CalendarDays className="w-4 h-4 text-[#7EC151]" />
//             <span>Lihat kalender</span>
//           </button>
//           <button
//             onClick={onOpenManualModal}
//             className="inline-flex items-center gap-2 px-4 py-2 bg-[#7EC151] hover:bg-[#589732] text-white rounded-xl text-xs font-bold transition-all shadow-card-std cursor-pointer"
//           >
//             <Plus className="w-4 h-4" />
//             <span>Tambah Tugas</span>
//           </button>
//         </div>
//       </div>

//       {/* 4 Stat Overview Cards */}
//       <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
//         {/* Card 1 */}
//         <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
//           <div className="w-10 h-10 rounded-xl bg-[#E8F5D8] text-[#263126] flex items-center justify-center shrink-0">
//             <ListTodo className="w-5 h-5 text-[#7EC151]" />
//           </div>
//           <div>
//             <span className="text-[11px] font-semibold text-[#687267]">Tugas Hari Ini</span>
//             <div className="text-xl font-extrabold text-[#263126] leading-tight">
//               {totalCount > 0 ? totalCount : 0}
//             </div>
//             <span className="text-[10px] text-[#276719] font-semibold">
//               {highPriorityCount} prioritas tinggi
//             </span>
//           </div>
//         </div>

//         {/* Card 2 */}
//         <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
//           <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#78350F] flex items-center justify-center shrink-0">
//             <Clock3 className="w-5 h-5 text-[#D97706]" />
//           </div>
//           <div>
//             <span className="text-[11px] font-semibold text-[#687267]">Deadline Terdekat</span>
//             <div className="text-xl font-extrabold text-[#263126] leading-tight truncate">
//               {totalCount > 0 ? '2 hari' : '–'}
//             </div>
//             <span className="text-[10px] text-[#687267] font-medium truncate block">
//               {totalCount > 0 ? 'Revisi Bab 2' : 'Belum ada tugas'}
//             </span>
//           </div>
//         </div>

//         {/* Card 3 */}
//         <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
//           <div className="w-10 h-10 rounded-xl bg-[#E8F5D8] text-[#276719] flex items-center justify-center shrink-0">
//             <CheckCircle2 className="w-5 h-5 text-[#7EC151]" />
//           </div>
//           <div>
//             <span className="text-[11px] font-semibold text-[#687267]">Tugas Selesai</span>
//             <div className="text-xl font-extrabold text-[#263126] leading-tight">
//               {completedCount}
//             </div>
//             <span className="text-[10px] text-[#687267] font-medium">
//               dari {totalCount} tugas
//             </span>
//           </div>
//         </div>

//         {/* Card 4 */}
//         <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
//           <div className="w-10 h-10 rounded-xl bg-[#FFFCEB] border border-[#FED24F]/50 text-[#78350F] flex items-center justify-center shrink-0">
//             <TrendingUp className="w-5 h-5 text-[#7EC151]" />
//           </div>
//           <div>
//             <span className="text-[11px] font-semibold text-[#687267]">Progress Mingguan</span>
//             <div className="text-xl font-extrabold text-[#263126] leading-tight">
//               {progressPercent}%
//             </div>
//             <span className="text-[10px] text-[#276719] font-semibold">
//               {progressPercent >= 50 ? 'Luar biasa!' : 'Tetap pertahankan!'}
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* AI Assistant Hero Prompt Card */}
//       <div className="bg-white rounded-2xl border border-[#E7EAE2] p-5 sm:p-6 shadow-card-std relative overflow-hidden">
//         <div className="flex items-start gap-4">
//           <div className="w-12 h-12 rounded-2xl bg-[#7EC151] text-white flex items-center justify-center shrink-0 shadow-md">
//             <Sparkles className="w-6 h-6 text-white" />
//           </div>
//           <div className="flex-1">
//             <span className="text-[10px] font-extrabold text-[#7EC151] uppercase tracking-wider">
//               AI ASSISTANT · RARA
//             </span>
//             <h2 className="text-base sm:text-lg font-bold text-[#263126] mt-0.5">
//               Bingung harus mulai dari mana?
//             </h2>
//             <p className="text-xs text-[#687267] mt-0.5 leading-relaxed">
//               AI Assistant siap membantumu menentukan prioritas dan langkah pertama yang paling masuk akal.
//             </p>

//             {/* Input bar */}
//             <div
//               onClick={() => onNavigateToTab('chat')}
//               className="mt-4 flex items-center gap-2 bg-[#F8FAF5] border border-[#E7EAE2] rounded-xl p-2 cursor-pointer hover:border-[#7EC151]/50 transition-all"
//             >
//               <input
//                 type="text"
//                 readOnly
//                 placeholder="Ceritakan tugas atau kesulitanmu..."
//                 className="flex-1 bg-transparent px-3 text-xs text-[#263126] placeholder:text-[#92998F] focus:outline-none cursor-pointer"
//               />
//               <button
//                 type="button"
//                 className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#7EC151] text-white rounded-lg text-xs font-bold shadow-xs hover:bg-[#589732] cursor-pointer"
//               >
//                 <span>Tanya AI</span>
//                 <ArrowRight className="w-3.5 h-3.5" />
//               </button>
//             </div>

//             {/* Quick Chips */}
//             <div className="flex flex-wrap gap-2 mt-3">
//               {[
//                 'Bantu Atur Prioritas',
//                 'Pecah Tugas Besar',
//                 'Sesuaikan Jadwalku',
//               ].map((chip, idx) => (
//                 <button
//                   key={idx}
//                   onClick={() => handleAiChipClick(chip)}
//                   className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E7EAE2] hover:border-[#7EC151] hover:bg-[#E8F5D8] text-[11px] font-semibold text-[#263126] rounded-lg transition-all cursor-pointer"
//                 >
//                   <Sparkles className="w-3 h-3 text-[#7EC151]" />
//                   <span>{chip}</span>
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Two Column Section: Fokus Hari Ini & Rekomendasi Untukmu */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
//         {/* Left Column: Fokus Hari Ini (2 cols) */}
//         <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E7EAE2] p-5 shadow-card-std space-y-4">
//           <div className="flex items-center justify-between">
//             <div>
//               <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider">
//                 FOKUS HARI INI
//               </span>
//               <h3 className="text-base font-bold text-[#263126]">Tugas Hari Ini</h3>
//             </div>
//             <button
//               onClick={() => onNavigateToTab('todo')}
//               className="inline-flex items-center gap-1 text-xs font-bold text-[#263126] hover:text-[#7EC151] transition-colors cursor-pointer"
//             >
//               <span>Lihat Semua</span>
//               <ArrowRight className="w-3.5 h-3.5" />
//             </button>
//           </div>

//           {todoItems.length === 0 ? (
//             <div className="p-8 text-center bg-[#F8FAF5] rounded-xl border border-dashed border-[#E7EAE2]">
//               <p className="text-xs font-semibold text-[#263126]">Belum ada tugas tersimpan</p>
//               <p className="text-[11px] text-[#687267] mt-1 max-w-xs mx-auto">
//                 Mulai percakapan dengan Rara di tab AI Assistant untuk menyusun tugas dan prioritasmu.
//               </p>
//               <button
//                 onClick={() => onNavigateToTab('chat')}
//                 className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#7EC151] text-white text-xs font-bold rounded-lg shadow-card-std hover:bg-[#589732] cursor-pointer"
//               >
//                 <span>Tanya Rara</span>
//               </button>
//             </div>
//           ) : (
//             <div className="space-y-2.5">
//               {todoItems.slice(0, 4).map((task) => (
//                 <div
//                   key={task.id}
//                   onClick={() => onToggleTodo(task.id)}
//                   className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
//                     task.completed
//                       ? 'bg-[#F8FAF5] border-[#E7EAE2] opacity-60'
//                       : 'bg-white border-[#E7EAE2] hover:border-[#7EC151]/40 shadow-2xs'
//                   }`}
//                 >
//                   <div className="flex items-center gap-3 min-w-0">
//                     <div
//                       className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
//                         task.completed
//                           ? 'bg-[#7EC151] border-[#7EC151] text-white'
//                           : 'border-[#CBD5E1] bg-white hover:border-[#7EC151]'
//                       }`}
//                     >
//                       {task.completed && <CheckCircle2 className="w-4 h-4" />}
//                     </div>
//                     <div className="min-w-0">
//                       <h4
//                         className={`text-xs font-bold truncate ${
//                           task.completed ? 'line-through text-[#92998F]' : 'text-[#263126]'
//                         }`}
//                       >
//                         {task.title}
//                       </h4>
//                       <p className="text-[10px] text-[#687267] mt-0.5">
//                         {task.category} · {task.deadline} · {task.estimatedDuration}
//                       </p>
//                     </div>
//                   </div>

//                   <span
//                     className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${
//                       task.priority === 'Tinggi'
//                         ? 'bg-[#FDE8E8] text-[#9B1C1C] border-[#F87171]/40'
//                         : task.priority === 'Sedang'
//                         ? 'bg-[#FEF3C7] text-[#78350F] border-[#FED24F]'
//                         : 'bg-[#E8F5D8] text-[#276719] border-[#B2D959]'
//                     }`}
//                   >
//                     {task.priority}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Right Column: Rekomendasi Untukmu (1 col) */}
//         <div className="bg-[#263126] text-white rounded-2xl p-5 shadow-card-std flex flex-col justify-between">
//           <div>
//             <div className="flex items-center gap-2 mb-3">
//               <div className="w-6 h-6 rounded-lg bg-[#7EC151] text-white flex items-center justify-center">
//                 <Sparkles className="w-3.5 h-3.5 text-white" />
//               </div>
//               <span className="text-[10px] font-bold tracking-wider text-[#FED24F] uppercase">
//                 REKOMENDASI UNTUKMU
//               </span>
//             </div>

//             <h3 className="text-base font-bold leading-snug">
//               Mulai dengan revisi Bab 2 selama 25 menit.
//             </h3>
//             <p className="text-xs text-[#E7EAE2]/80 mt-2 leading-relaxed">
//               Deadline tugas ini paling dekat dan bagian koreksi dosen bisa diselesaikan dalam satu sesi fokus.
//             </p>

//             <div className="mt-4 p-3 rounded-xl bg-white/10 border border-white/15 space-y-1">
//               <span className="text-[10px] uppercase font-bold tracking-wider text-[#B2D959]">
//                 Langkah Pertama
//               </span>
//               <p className="text-xs font-semibold text-white">
//                 Buka catatan dosen dan revisi subbab 2.1
//               </p>
//               <div className="flex items-center gap-2 text-[10px] text-[#E7EAE2]/80 pt-1">
//                 <span>⏱️ 25 menit</span>
//                 <span>·</span>
//                 <span>📅 Hari ini, 18.00 / 19.00</span>
//               </div>
//             </div>
//           </div>

//           <button
//             onClick={() => onNavigateToTab('chat')}
//             className="mt-5 w-full py-2.5 bg-[#7EC151] hover:bg-[#589732] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
//           >
//             <span>Mulai Sekarang</span>
//             <ArrowRight className="w-3.5 h-3.5" />
//           </button>
//         </div>
//       </div>

//       {/* Bottom Section: Rencana Minggu Ini */}
//       <div className="bg-white rounded-2xl border border-[#E7EAE2] p-5 shadow-card-std space-y-4">
//         <div className="flex items-center justify-between">
//           <div>
//             <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider">
//               JADWAL MINGGU INI
//             </span>
//             <h3 className="text-base font-bold text-[#263126]">2 – 8 November 2026</h3>
//           </div>
//           <button
//             onClick={() => onNavigateToTab('kalender')}
//             className="inline-flex items-center gap-1 text-xs font-bold text-[#263126] hover:text-[#7EC151] transition-colors cursor-pointer"
//           >
//             <span>Buka Kalender</span>
//             <ArrowRight className="w-3.5 h-3.5" />
//           </button>
//         </div>

//         {/* 7 Day Strip: inner scroll-snap on narrow screens */}
//         <div className="overflow-x-auto no-scrollbar snap-x">
//           <div className="grid grid-cols-7 gap-1 sm:gap-2 min-w-[280px] w-full">
//             {[
//               { day: 'Sen', date: 2, count: calendarEvents.filter((e) => e.date === '2026-11-02').length },
//               { day: 'Sel', date: 3, count: calendarEvents.filter((e) => e.date === '2026-11-03').length },
//               { day: 'Rab', date: 4, count: calendarEvents.filter((e) => e.date === '2026-11-04').length },
//               { day: 'Kam', date: 5, count: 0 },
//               { day: 'Jum', date: 6, count: 0 },
//               { day: 'Sab', date: 7, count: 0 },
//               { day: 'Min', date: 8, count: 0 },
//             ].map((item, idx) => {
//               const isToday = item.date === 2;
//               return (
//                 <div
//                   key={idx}
//                   onClick={() => onNavigateToTab('kalender')}
//                   className={`py-2 px-1 sm:p-3 rounded-xl border text-center transition-all cursor-pointer min-h-[48px] flex flex-col items-center justify-center snap-start ${
//                     isToday
//                       ? 'bg-[#7EC151] text-white border-[#7EC151] shadow-xs'
//                       : 'bg-[#F8FAF5] text-[#263126] border-[#E7EAE2] hover:border-[#7EC151]/40'
//                   }`}
//                 >
//                   <span className={`text-[10px] sm:text-[11px] block font-semibold leading-tight ${isToday ? 'text-white/90' : 'text-[#687267]'}`}>
//                     {item.day}
//                   </span>
//                   <span className="text-sm sm:text-base font-extrabold block my-0.5 leading-tight">
//                     {item.date}
//                   </span>
//                   <span className={`text-[9px] block truncate font-medium ${isToday ? 'text-white/90' : 'text-[#687267]'}`}>
//                     {item.count > 0 ? (
//                       <>
//                         <span className="hidden sm:inline">{item.count} agenda</span>
//                         <span className="sm:hidden">{item.count}</span>
//                       </>
//                     ) : (
//                       '—'
//                     )}
//                   </span>
//                 </div>
//               );
//             })}
//           </div>
//         </div>

//         {/* Weekly progress bar */}
//         <div className="pt-2">
//           <div className="flex items-center justify-between text-xs text-[#687267] mb-1.5 font-medium">
//             <span>Progress minggu ini: {completedCount} selesai dari {totalCount} tugas</span>
//             <span className="font-bold text-[#263126]">{progressPercent}%</span>
//           </div>
//           <div className="w-full h-2.5 bg-[#F8FAF5] border border-[#E7EAE2] rounded-full overflow-hidden">
//             <div
//               className="h-full bg-[#7EC151] transition-all duration-500 rounded-full"
//               style={{ width: `${progressPercent}%` }}
//             />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Plus,
  Sparkles,
  CheckCircle2,
  Clock3,
  ArrowRight,
  TrendingUp,
  ListTodo,
} from 'lucide-react';
import { TodoItem, CalendarEvent, ReminderItem, DailySummary } from '../types';

interface HomeViewProps {
  todoItems: TodoItem[];
  calendarEvents: CalendarEvent[];
  reminders: ReminderItem[];
  currentDate: string;
  currentTime: string;
  dailySummary: DailySummary | null;
  isDailySummaryLoading: boolean;
  onToggleTodo: (id: string) => void;
  onNavigateToTab: (tab: 'chat' | 'kalender' | 'todo' | 'beranda' | 'profil') => void;
  onOpenManualModal: () => void;
  onAskRara: (prompt: string) => void;
}

const monthNumbers: Record<string, string> = {
  januari: '01',
  februari: '02',
  maret: '03',
  april: '04',
  mei: '05',
  juni: '06',
  juli: '07',
  agustus: '08',
  september: '09',
  oktober: '10',
  november: '11',
  desember: '12',
};

const normalizeISODate = (value?: string | null): string | null => {
  const match = String(value ?? '').match(/([0-9]{4}-[0-9]{2}-[0-9]{2})/);
  return match?.[1] ?? null;
};

const addDaysToISO = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const getDateFromText = (value: string, currentDate: string): string | null => {
  const raw = String(value ?? '').trim().toLowerCase();
  const isoDate = normalizeISODate(raw);
  if (isoDate) return isoDate;
  if (raw.includes('hari ini')) return currentDate;
  if (raw.includes('besok')) return addDaysToISO(currentDate, 1);
  if (raw.includes('lusa')) return addDaysToISO(currentDate, 2);

  const dateMatch = raw.match(
    /\b(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)(?:\s+(\d{4}))?\b/
  );
  if (dateMatch) {
    const day = String(Number(dateMatch[1])).padStart(2, '0');
    const month = monthNumbers[dateMatch[2]];
    const year = dateMatch[3] || currentDate.slice(0, 4);
    return `${year}-${month}-${day}`;
  }

  const weekdays = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
  const weekdayMatch = raw.match(/\b(minggu|senin|selasa|rabu|kamis|jumat|sabtu)\b/);
  if (weekdayMatch) {
    const today = new Date(`${currentDate}T12:00:00Z`);
    const targetDay = weekdays.indexOf(weekdayMatch[1]);
    let difference = (targetDay - today.getUTCDay() + 7) % 7;
    if (difference === 0) difference = 7;
    return addDaysToISO(currentDate, difference);
  }

  return null;
};

const getTaskDateISO = (task: TodoItem, currentDate: string): string | null =>
  normalizeISODate(task.scheduledCalendar?.date) ||
  getDateFromText(task.deadline, currentDate);

const getTaskDeadlineISO = (task: TodoItem, currentDate: string): string | null =>
  getDateFromText(task.deadline, currentDate);

const getDayDifference = (fromISO: string, toISO: string): number => {
  const from = new Date(`${fromISO}T00:00:00Z`).getTime();
  const to = new Date(`${toISO}T00:00:00Z`).getTime();
  return Math.round((to - from) / 86400000);
};

const getDeadlineLabel = (dateISO: string | null, currentDate: string): string => {
  if (!dateISO) return 'Belum ditentukan';
  const difference = getDayDifference(currentDate, dateISO);
  if (difference < 0) return 'Terlambat';
  if (difference === 0) return 'Hari ini';
  if (difference === 1) return 'Besok';
  return `${difference} hari lagi`;
};

const priorityRank = (priority: TodoItem['priority']): number => {
  if (priority === 'Tinggi') return 0;
  if (priority === 'Sedang') return 1;
  return 2;
};

const getWeekDays = (currentDate: string, events: CalendarEvent[]) => {
  const today = new Date(`${currentDate}T12:00:00Z`);
  const weekday = today.getUTCDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date(today);
  monday.setUTCDate(today.getUTCDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setUTCDate(monday.getUTCDate() + index);
    const isoDate = date.toISOString().slice(0, 10);
    const day = new Intl.DateTimeFormat('id-ID', {
      weekday: 'short',
      timeZone: 'UTC',
    }).format(date);

    return {
      isoDate,
      day: day.replace('.', ''),
      date: date.getUTCDate(),
      count: events.filter((event) => normalizeISODate(event.date) === isoDate).length,
      isToday: isoDate === currentDate,
    };
  });
};

const formatDateLong = (isoDate: string): string =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T12:00:00Z`));

const formatWeekRange = (days: ReturnType<typeof getWeekDays>): string => {
  if (!days.length) return '';
  const first = new Date(`${days[0].isoDate}T12:00:00Z`);
  const last = new Date(`${days[days.length - 1].isoDate}T12:00:00Z`);
  const firstLabel = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(first);
  const lastLabel = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(last);
  return `${firstLabel} – ${lastLabel}`;
};

export const HomeView: React.FC<HomeViewProps> = ({
  todoItems,
  calendarEvents,
  reminders,
  currentDate,
  currentTime,
  dailySummary,
  isDailySummaryLoading,
  onToggleTodo,
  onNavigateToTab,
  onOpenManualModal,
  onAskRara,
}) => {
  const [homePrompt, setHomePrompt] = useState('');

  const completedCount = todoItems.filter((task) => task.completed).length;
  const totalCount = todoItems.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const todayTasks = useMemo(
    () => todoItems.filter((task) => getTaskDateISO(task, currentDate) === currentDate),
    [todoItems, currentDate]
  );

  const pendingTasks = useMemo(
    () =>
      todoItems
        .filter((task) => !task.completed)
        .sort((left, right) => {
          const leftDate = getTaskDeadlineISO(left, currentDate) || getTaskDateISO(left, currentDate);
          const rightDate = getTaskDeadlineISO(right, currentDate) || getTaskDateISO(right, currentDate);
          if (leftDate && rightDate && leftDate !== rightDate) {
            return leftDate.localeCompare(rightDate);
          }
          if (leftDate && !rightDate) return -1;
          if (!leftDate && rightDate) return 1;
          return priorityRank(left.priority) - priorityRank(right.priority);
        }),
    [todoItems, currentDate]
  );

  const nearestTask = pendingTasks[0] ?? null;
  const nearestTaskDate = nearestTask ? getTaskDeadlineISO(nearestTask, currentDate) : null;
  const highPriorityToday = todayTasks.filter(
    (task) => task.priority === 'Tinggi' && !task.completed
  ).length;

  const weekDays = useMemo(
    () => getWeekDays(currentDate, calendarEvents),
    [currentDate, calendarEvents]
  );
  const weekRange = formatWeekRange(weekDays);
  const todayLabel = formatDateLong(currentDate);

  const currentHour = Number(currentTime.split(':')[0] ?? 0);
  const greeting =
    currentHour < 11
      ? 'Selamat pagi!'
      : currentHour < 15
      ? 'Selamat siang!'
      : currentHour < 18
      ? 'Selamat sore!'
      : 'Selamat malam!';

  const focusTasks = todayTasks.length > 0 ? todayTasks : pendingTasks.slice(0, 4);
  const focusTitle = todayTasks.length > 0 ? 'Tugas Hari Ini' : 'Prioritas Berikutnya';

  const handleHomePromptSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = homePrompt.trim();
    if (!prompt) return;
    onAskRara(prompt);
    setHomePrompt('');
  };

  const quickActions = [
    {
      label: 'Bantu Atur Prioritas',
      prompt:
        'Rara, bantu aku mengatur prioritas tugas dan kegiatan berdasarkan deadline, tingkat urgensi, dan jadwalku hari ini.',
    },
    {
      label: 'Pecah Tugas Besar',
      prompt:
        'Rara, bantu aku memecah tugas terbesarku menjadi beberapa langkah kecil yang realistis.',
    },
    {
      label: 'Sesuaikan Jadwalku',
      prompt:
        'Rara, bantu aku menyesuaikan jadwal hari ini berdasarkan tugas, agenda, dan waktu luang yang tersedia.',
    },
  ];

  const recommendationPrompt =
    dailySummary?.prompt ||
    (dailySummary?.taskTitle
      ? `Rara, bantu aku mulai mengerjakan ${dailySummary.taskTitle}. Jelaskan langkah pertama yang paling masuk akal berdasarkan rekomendasimu.`
      : 'Rara, bantu aku meninjau tugas dan jadwalku hari ini, lalu tentukan langkah pertama yang paling tepat.');

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Top Banner / Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#7EC151] uppercase tracking-wider">
            {todayLabel}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#263126] tracking-tight mt-0.5">
            {greeting}
          </h1>
          <p className="text-sm text-[#687267] mt-1">
            Siap menyelesaikan rencanamu hari ini?
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigateToTab('kalender')}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-[#F8FAF5] border border-[#E7EAE2] text-[#263126] rounded-xl text-xs font-bold transition-all shadow-card-std cursor-pointer"
          >
            <CalendarDays className="w-4 h-4 text-[#7EC151]" />
            <span>Lihat kalender</span>
          </button>
          <button
            onClick={onOpenManualModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#7EC151] hover:bg-[#589732] text-white rounded-xl text-xs font-bold transition-all shadow-card-std cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Tugas</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#E8F5D8] text-[#263126] flex items-center justify-center shrink-0">
            <ListTodo className="w-5 h-5 text-[#7EC151]" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#687267]">Tugas Hari Ini</span>
            <div className="text-xl font-extrabold text-[#263126] leading-tight">
              {todayTasks.length}
            </div>
            <span className="text-[10px] text-[#276719] font-semibold">
              {highPriorityToday} prioritas tinggi
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#78350F] flex items-center justify-center shrink-0">
            <Clock3 className="w-5 h-5 text-[#D97706]" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#687267]">Deadline Terdekat</span>
            <div className="text-xl font-extrabold text-[#263126] leading-tight truncate">
              {nearestTask ? getDeadlineLabel(nearestTaskDate, currentDate) : '–'}
            </div>
            <span className="text-[10px] text-[#687267] font-medium truncate block">
              {nearestTask?.title ?? 'Belum ada tugas aktif'}
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#E8F5D8] text-[#276719] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-[#7EC151]" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#687267]">Tugas Selesai</span>
            <div className="text-xl font-extrabold text-[#263126] leading-tight">
              {completedCount}
            </div>
            <span className="text-[10px] text-[#687267] font-medium">
              dari {totalCount} tugas
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E7EAE2] shadow-card-std flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FFFCEB] border border-[#FED24F]/50 text-[#78350F] flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 text-[#7EC151]" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#687267]">Progress Tugas</span>
            <div className="text-xl font-extrabold text-[#263126] leading-tight">
              {progressPercent}%
            </div>
            <span className="text-[10px] text-[#276719] font-semibold">
              {progressPercent >= 50 ? 'Luar biasa!' : 'Tetap pertahankan!'}
            </span>
          </div>
        </div>
      </div>

      {/* AI Assistant Hero Prompt Card */}
      <div className="bg-white rounded-2xl border border-[#E7EAE2] p-5 sm:p-6 shadow-card-std relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#7EC151] text-white flex items-center justify-center shrink-0 shadow-md">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-extrabold text-[#7EC151] uppercase tracking-wider">
              AI ASSISTANT · RARA
            </span>
            <h2 className="text-base sm:text-lg font-bold text-[#263126] mt-0.5">
              Bingung harus mulai dari mana?
            </h2>
            <p className="text-xs text-[#687267] mt-0.5 leading-relaxed">
              Tulis kebutuhanmu. Rara akan membukanya di ruang chat agar kamu bisa memeriksa dan mengirimnya sendiri.
            </p>

            <form
              onSubmit={handleHomePromptSubmit}
              className="mt-4 flex items-center gap-2 bg-[#F8FAF5] border border-[#E7EAE2] rounded-xl p-2 hover:border-[#7EC151]/50 transition-all"
            >
              <input
                type="text"
                value={homePrompt}
                onChange={(event) => setHomePrompt(event.target.value)}
                placeholder="Ceritakan tugas atau kesulitanmu..."
                className="min-w-0 flex-1 bg-transparent px-3 text-xs text-[#263126] placeholder:text-[#92998F] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!homePrompt.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#7EC151] text-white rounded-lg text-xs font-bold shadow-xs hover:bg-[#589732] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Tanya AI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex flex-wrap gap-2 mt-3">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => onAskRara(action.prompt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E7EAE2] hover:border-[#7EC151] hover:bg-[#E8F5D8] text-[11px] font-semibold text-[#263126] rounded-lg transition-all cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#7EC151]" />
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-[#92998F] mt-2">
              Pesan hanya masuk ke Rara setelah kamu menekan tombol Kirim di halaman chat.
            </p>
          </div>
        </div>
      </div>

      {/* Two Column Section: Fokus Hari Ini & Rekomendasi Untukmu */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E7EAE2] p-5 shadow-card-std space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider">
                FOKUS HARI INI
              </span>
              <h3 className="text-base font-bold text-[#263126]">{focusTitle}</h3>
            </div>
            <button
              onClick={() => onNavigateToTab('todo')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#263126] hover:text-[#7EC151] transition-colors cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {focusTasks.length === 0 ? (
            <div className="p-8 text-center bg-[#F8FAF5] rounded-xl border border-dashed border-[#E7EAE2]">
              <p className="text-xs font-semibold text-[#263126]">Belum ada tugas aktif</p>
              <p className="text-[11px] text-[#687267] mt-1 max-w-xs mx-auto">
                Ceritakan rencanamu kepada Rara atau tambahkan tugas baru.
              </p>
              <button
                onClick={() => onAskRara('Rara, bantu aku menyusun daftar tugas untuk hari ini.')}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#7EC151] text-white text-xs font-bold rounded-lg shadow-card-std hover:bg-[#589732] cursor-pointer"
              >
                <span>Tanya Rara</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {focusTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  onClick={() => onToggleTodo(task.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onToggleTodo(task.id);
                    }
                  }}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    task.completed
                      ? 'bg-[#F8FAF5] border-[#E7EAE2] opacity-60'
                      : 'bg-white border-[#E7EAE2] hover:border-[#7EC151]/40 shadow-2xs'
                  }`}
                  aria-label={`${task.completed ? 'Tandai belum selesai' : 'Tandai selesai'}: ${task.title}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                        task.completed
                          ? 'bg-[#7EC151] border-[#7EC151] text-white'
                          : 'border-[#CBD5E1] bg-white hover:border-[#7EC151]'
                      }`}
                    >
                      {task.completed && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <h4
                        className={`text-xs font-bold truncate ${
                          task.completed ? 'line-through text-[#92998F]' : 'text-[#263126]'
                        }`}
                      >
                        {task.title}
                      </h4>
                      <p className="text-[10px] text-[#687267] mt-0.5">
                        {task.category} · {task.deadline} · {task.estimatedDuration}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${
                      task.priority === 'Tinggi'
                        ? 'bg-[#FDE8E8] text-[#9B1C1C] border-[#F87171]/40'
                        : task.priority === 'Sedang'
                        ? 'bg-[#FEF3C7] text-[#78350F] border-[#FED24F]'
                        : 'bg-[#E8F5D8] text-[#276719] border-[#B2D959]'
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI-generated daily recommendation */}
        <div className="bg-[#263126] text-white rounded-2xl p-5 shadow-card-std flex flex-col justify-between min-h-[300px]">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-[#7EC151] text-white flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-[10px] font-bold tracking-wider text-[#FED24F] uppercase">
                {dailySummary?.source === 'gemini' ? 'RARA AI · RINGKASAN HARI INI' : 'REKOMENDASI UNTUKMU'}
              </span>
            </div>

            {isDailySummaryLoading ? (
              <>
                <h3 className="text-base font-bold leading-snug">Rara sedang meninjau rencanamu...</h3>
                <p className="text-xs text-[#E7EAE2]/80 mt-2 leading-relaxed">
                  Ringkasan akan diperbarui berdasarkan tugas dan agenda terbaru.
                </p>
              </>
            ) : dailySummary ? (
              <>
                <h3 className="text-base font-bold leading-snug">{dailySummary.headline}</h3>
                <p className="text-xs text-[#E7EAE2]/80 mt-2 leading-relaxed">
                  {dailySummary.summary}
                </p>

                <div className="mt-4 p-3 rounded-xl bg-white/10 border border-white/15 space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#B2D959]">
                    Langkah Pertama
                  </span>
                  <p className="text-xs font-semibold text-white">
                    {dailySummary.firstStep}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#E7EAE2]/80 pt-1">
                    <span>⏱️ {dailySummary.duration}</span>
                    <span>·</span>
                    <span>📅 {dailySummary.schedule}</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-base font-bold leading-snug">Belum ada ringkasan hari ini.</h3>
                <p className="text-xs text-[#E7EAE2]/80 mt-2 leading-relaxed">
                  Tambahkan tugas atau agenda agar Rara dapat menyusun rekomendasi yang sesuai.
                </p>
              </>
            )}
          </div>

          <button
            onClick={() => onAskRara(recommendationPrompt)}
            className="mt-5 w-full py-2.5 bg-[#7EC151] hover:bg-[#589732] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Diskusikan dengan Rara</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Section: Rencana Minggu Ini */}
      <div className="bg-white rounded-2xl border border-[#E7EAE2] p-5 shadow-card-std space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider">
              JADWAL MINGGU INI
            </span>
            <h3 className="text-base font-bold text-[#263126]">{weekRange}</h3>
          </div>
          <button
            onClick={() => onNavigateToTab('kalender')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#263126] hover:text-[#7EC151] transition-colors cursor-pointer"
          >
            <span>Buka Kalender</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto no-scrollbar snap-x">
          <div className="grid grid-cols-7 gap-1 sm:gap-2 min-w-[280px] w-full">
            {weekDays.map((item) => (
              <button
                key={item.isoDate}
                type="button"
                onClick={() => onNavigateToTab('kalender')}
                className={`py-2 px-1 sm:p-3 rounded-xl border text-center transition-all cursor-pointer min-h-[48px] flex flex-col items-center justify-center snap-start ${
                  item.isToday
                    ? 'bg-[#7EC151] text-white border-[#7EC151] shadow-xs'
                    : 'bg-[#F8FAF5] text-[#263126] border-[#E7EAE2] hover:border-[#7EC151]/40'
                }`}
                aria-label={`${item.day}, ${item.date}: ${item.count} agenda`}
              >
                <span className={`text-[10px] sm:text-[11px] block font-semibold leading-tight ${item.isToday ? 'text-white/90' : 'text-[#687267]'}`}>
                  {item.day}
                </span>
                <span className="text-sm sm:text-base font-extrabold block my-0.5 leading-tight">
                  {item.date}
                </span>
                <span className={`text-[9px] block truncate font-medium ${item.isToday ? 'text-white/90' : 'text-[#687267]'}`}>
                  {item.count > 0 ? (
                    <>
                      <span className="hidden sm:inline">{item.count} agenda</span>
                      <span className="sm:hidden">{item.count}</span>
                    </>
                  ) : (
                    '—'
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between text-xs text-[#687267] mb-1.5 font-medium">
            <span>Progress minggu ini: {completedCount} selesai dari {totalCount} tugas</span>
            <span className="font-bold text-[#263126]">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#F8FAF5] border border-[#E7EAE2] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7EC151] transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
