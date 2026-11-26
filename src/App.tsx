// import React, { useState, useEffect, useRef } from 'react';
// import { Header } from './components/Header';
// import { ModeUjiPanel } from './components/ModeUjiPanel';
// import { BottomNav, TabType } from './components/BottomNav';
// import { ChatView } from './components/ChatView';
// import { CalendarView } from './components/CalendarView';
// import { TodoView } from './components/TodoView';
// import { HomeView } from './components/HomeView';
// import { ProfileView } from './components/ProfileView';
// import { ManualTaskModal } from './components/ManualTaskModal';
// import { Bot, CircleCheck, FlaskConical } from 'lucide-react';
// import {
//   CONFLICT_EVENT,
//   createSavedCalendarEvents,
//   createSavedTodoItems,
//   createSavedReminder,
//   getConfirmationCardData,
// } from './utils/scenarioData';
// import {
//   SCRIPT_STEPS,
//   INITIAL_GREETING_TEXT,
//   ambilChip,
//   ChipItem,
// } from './utils/scriptStateMachine';
// import { evaluateVerifiedItems } from './utils/verificationEngine';
// import { ChatMessage, CalendarEvent, TodoItem, ReminderItem, EventLog, EventType } from './types';

// const INITIAL_TODOS: TodoItem[] = [
//   {
//     id: 'todo-default-1',
//     title: 'Revisi Bab 2 proposal',
//     deadline: 'Hari ini, 18.00',
//     estimatedDuration: '60 menit',
//     priority: 'Tinggi',
//     category: 'Skripsi',
//     completed: false,
//     description: 'Perbaiki landasan teori sesuai catatan dosen pembimbing.',
//     scheduledCalendar: {
//       date: '2026-11-02',
//       displayDate: 'Senin, 2 November 2026',
//       startTime: '18.00',
//       endTime: '19.00',
//     },
//   },
//   {
//     id: 'todo-default-2',
//     title: 'Mengerjakan tugas statistik',
//     deadline: 'Besok, 10.00',
//     estimatedDuration: '45 menit',
//     priority: 'Tinggi',
//     category: 'Kuliah',
//     completed: false,
//     description: 'Selesaikan latihan regresi nomor 1–5.',
//   },
//   {
//     id: 'todo-default-3',
//     title: 'Membaca jurnal penelitian',
//     deadline: 'Jumat, 20.00',
//     estimatedDuration: '30 menit',
//     priority: 'Sedang',
//     category: 'Riset',
//     completed: true,
//     description: 'Buat catatan dari dua jurnal utama.',
//   },
//   {
//     id: 'todo-default-4',
//     title: 'Menyelesaikan presentasi kelompok',
//     deadline: 'Sabtu, 14.00',
//     estimatedDuration: '90 menit',
//     priority: 'Rendah',
//     category: 'Kelompok',
//     completed: false,
//     description: 'Finalisasi visual dan pembagian bagian presentasi.',
//   },
// ];

// const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
//   {
//     id: 'cal-default-1',
//     title: 'Revisi Bab 2 proposal',
//     date: '2026-11-02',
//     displayDate: 'Senin, 2 November',
//     startTime: '18.00',
//     endTime: '19.00',
//     category: 'Akademik',
//     isStudySession: true,
//     location: 'Meja Belajar',
//     notes: 'Perbaiki landasan teori sesuai catatan dosen pembimbing.',
//     relatedTodoId: 'todo-default-1',
//   },
//   {
//     id: 'cal-default-2',
//     title: 'Mengerjakan tugas statistik',
//     date: '2026-11-03',
//     displayDate: 'Selasa, 3 November',
//     startTime: '10.00',
//     endTime: '10.45',
//     category: 'Kuliah',
//     isStudySession: false,
//     location: 'Ruang Kuliah',
//     relatedTodoId: 'todo-default-2',
//   },
// ];


// type ChatMode = 'ai' | 'scenario';

// interface PendingAiAction {
//   action: string;
//   actionData: Record<string, any>;
// }

// interface AppliedAiActionResult {
//   success: boolean;
//   message: string;
//   eventsAdded: number;
//   tasksAdded: number;
// }

// function readStoredValue<T>(key: string, fallback: T): T {
//   if (typeof window === 'undefined') return fallback;
//   try {
//     const raw = window.localStorage.getItem(key);
//     return raw ? (JSON.parse(raw) as T) : fallback;
//   } catch {
//     return fallback;
//   }
// }

// const normalizeTitleForMatch = (value: unknown): string =>
//   String(value ?? '')
//     .toLowerCase()
//     .normalize('NFKD')
//     .replace(/[\u0300-\u036f]/g, '')
//     .replace(/[^a-z0-9]+/g, ' ')
//     .trim();

// const titlesReferToSameTask = (left: unknown, right: unknown): boolean => {
//   const a = normalizeTitleForMatch(left);
//   const b = normalizeTitleForMatch(right);
//   if (!a || !b) return false;
//   if (a === b || a.includes(b) || b.includes(a)) return true;

//   const aWords = new Set(a.split(/\s+/).filter((word) => word.length > 2));
//   const bWords = new Set(b.split(/\s+/).filter((word) => word.length > 2));
//   const overlap = [...aWords].filter((word) => bWords.has(word)).length;
//   return overlap >= 2 && overlap / Math.min(aWords.size, bWords.size) >= 0.7;
// };

// const isTaskLikeActivity = (title: unknown): boolean =>
//   /\b(belajar|mengerjakan|revisi|menyusun|menulis|membaca|latihan|menyelesaikan|tugas|proposal|skripsi|praktikum|coding|pemrograman|proyek|project)\b/i.test(
//     String(title ?? '')
//   );

// const parseTimeRange = (value: unknown): { startTime?: string; endTime?: string } => {
//   const matches = String(value ?? '').match(/\b\d{1,2}[:.]\d{2}\b/g) || [];
//   if (matches.length === 0) return {};
//   const startTime = toUiTime(matches[0]);
//   const endTime = matches.length > 1 ? toUiTime(matches[1]) : addOneHour(startTime);
//   return { startTime, endTime };
// };

// const formatDuration = (startValue: unknown, endValue: unknown): string => {
//   const start = toUiTime(startValue);
//   const end = toUiTime(endValue, addOneHour(start));
//   const [startHour, startMinute] = start.split('.').map(Number);
//   const [endHour, endMinute] = end.split('.').map(Number);
//   const minutes = Math.max(30, endHour * 60 + endMinute - (startHour * 60 + startMinute));
//   return minutes >= 60 && minutes % 60 === 0
//     ? `${minutes / 60} jam`
//     : `${minutes} menit`;
// };

// const getJakartaDateISO = (): string => {
//   const parts = new Intl.DateTimeFormat('en-CA', {
//     timeZone: 'Asia/Jakarta',
//     year: 'numeric',
//     month: '2-digit',
//     day: '2-digit',
//   }).formatToParts(new Date());

//   const year = parts.find((part) => part.type === 'year')?.value ?? '2026';
//   const month = parts.find((part) => part.type === 'month')?.value ?? '01';
//   const day = parts.find((part) => part.type === 'day')?.value ?? '01';
//   return `${year}-${month}-${day}`;
// };

// const getJakartaTime = (): string => {
//   const parts = new Intl.DateTimeFormat('en-GB', {
//     timeZone: 'Asia/Jakarta',
//     hour: '2-digit',
//     minute: '2-digit',
//     hourCycle: 'h23',
//   }).formatToParts(new Date());

//   const hour = parts.find((part) => part.type === 'hour')?.value ?? '00';
//   const minute = parts.find((part) => part.type === 'minute')?.value ?? '00';
//   return `${hour}:${minute}`;
// };

// const toISODate = (value: unknown): string => {
//   const raw = String(value ?? '').trim();
//   const todayISO = getJakartaDateISO();

//   if (!raw) return todayISO;
//   if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

//   const normalized = raw.toLowerCase();
//   const base = new Date(`${todayISO}T12:00:00`);

//   if (normalized.includes('hari ini')) return todayISO;
//   if (normalized.includes('besok')) {
//     base.setDate(base.getDate() + 1);
//     return toLocalISODate(base);
//   }
//   if (normalized.includes('lusa')) {
//     base.setDate(base.getDate() + 2);
//     return toLocalISODate(base);
//   }

//   const monthNames: Record<string, number> = {
//     januari: 1,
//     februari: 2,
//     maret: 3,
//     april: 4,
//     mei: 5,
//     juni: 6,
//     juli: 7,
//     agustus: 8,
//     september: 9,
//     oktober: 10,
//     november: 11,
//     desember: 12,
//   };
//   const IndonesianDate = normalized.match(
//     /\b(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)(?:\s+(\d{4}))?\b/
//   );

//   if (IndonesianDate) {
//     const day = Number(IndonesianDate[1]);
//     const month = monthNames[IndonesianDate[2]];
//     const year = Number(IndonesianDate[3] || todayISO.slice(0, 4));
//     const candidate = new Date(year, month - 1, day, 12);
//     if (
//       candidate.getFullYear() === year &&
//       candidate.getMonth() === month - 1 &&
//       candidate.getDate() === day
//     ) {
//       return toLocalISODate(candidate);
//     }
//   }

//   const weekdayNames = [
//     'minggu',
//     'senin',
//     'selasa',
//     'rabu',
//     'kamis',
//     'jumat',
//     'sabtu',
//   ];
//   const weekdayMatch = normalized.match(
//     /\b(minggu|senin|selasa|rabu|kamis|jumat|sabtu)\b/
//   );

//   if (weekdayMatch) {
//     const targetDay = weekdayNames.indexOf(weekdayMatch[1]);
//     const currentDay = base.getDay();
//     let difference = (targetDay - currentDay + 7) % 7;
//     if (difference === 0) difference = 7;
//     base.setDate(base.getDate() + difference);
//     return toLocalISODate(base);
//   }

//   const parsed = new Date(raw);
//   if (!Number.isNaN(parsed.getTime())) return toLocalISODate(parsed);

//   return todayISO;
// };

// const toLocalISODate = (date: Date): string => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// };

// const toDisplayDate = (isoDate: string): string => {
//   const date = new Date(`${isoDate}T12:00:00`);
//   return date.toLocaleDateString('id-ID', {
//     weekday: 'long',
//     day: 'numeric',
//     month: 'long',
//     year: 'numeric',
//     timeZone: 'Asia/Jakarta',
//   });
// };

// const toDisplayDateShort = (isoDate: string): string => {
//   const date = new Date(`${isoDate}T12:00:00`);
//   return date.toLocaleDateString('id-ID', {
//     weekday: 'long',
//     day: 'numeric',
//     month: 'long',
//     timeZone: 'Asia/Jakarta',
//   });
// };

// const toUiTime = (value: unknown, fallback = '09.00'): string => {
//   const raw = String(value ?? '').trim();
//   const match = raw.match(/\b(\d{1,2})[:.](\d{2})\b/);
//   if (!match) return fallback;

//   const hour = Number(match[1]);
//   const minute = Number(match[2]);
//   if (hour > 23 || minute > 59) return fallback;

//   return `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')}`;
// };

// const toApiTime = (value: string): string => value.replace('.', ':');

// const addOneHour = (value: string): string => {
//   const [hourText, minuteText] = value.replace('.', ':').split(':');
//   const total = (Number(hourText) * 60 + Number(minuteText || 0) + 60) % 1440;
//   return `${String(Math.floor(total / 60)).padStart(2, '0')}.${String(total % 60).padStart(2, '0')}`;
// };

// const normalizePriority = (value: unknown): TodoItem['priority'] => {
//   const priority = String(value ?? '').toLowerCase();
//   if (priority.includes('tinggi') || priority.includes('high')) return 'Tinggi';
//   if (priority.includes('rendah') || priority.includes('low')) return 'Rendah';
//   return 'Sedang';
// };

// const normalizeCalendarCategory = (value: unknown): CalendarEvent['category'] => {
//   const category = String(value ?? '').toLowerCase();
//   if (category.includes('ujian') || category.includes('kuis') || category.includes('exam')) return 'Ujian';
//   if (category.includes('kuliah') || category.includes('kelas') || category.includes('lecture')) return 'Kuliah';
//   if (category.includes('diskusi') || category.includes('rapat') || category.includes('meeting')) return 'Diskusi';
//   if (category.includes('pribadi') || category.includes('personal')) return 'Pribadi';
//   return 'Akademik';
// };

// const makeCalendarEvent = (data: Record<string, any>, relatedTodoId?: string): CalendarEvent => {
//   const date = toISODate(data.date || data.deadline);
//   const range = parseTimeRange(data.time || data.plannedTime);
//   const startTime = toUiTime(data.startTime || range.startTime, '09.00');
//   const endTime = toUiTime(data.endTime || range.endTime, addOneHour(startTime));

//   return {
//     id: `ai-event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
//     title: String(data.title || 'Agenda baru'),
//     date,
//     displayDate: toDisplayDateShort(date),
//     startTime,
//     endTime,
//     category: normalizeCalendarCategory(data.category),
//     isStudySession: Boolean(data.isStudySession || data.type === 'task' || isTaskLikeActivity(data.title)),
//     location: data.location ? String(data.location) : undefined,
//     notes: data.description ? String(data.description) : undefined,
//     relatedTodoId,
//   };
// };

// const makeTodoItem = (data: Record<string, any>): TodoItem => {
//   const rawDeadline = String(data.deadline || data.date || '').trim();
//   const deadline = rawDeadline && !/belum ditentukan/i.test(rawDeadline)
//     ? toDisplayDate(toISODate(rawDeadline))
//     : 'Belum ditentukan';

//   return {
//     id: `ai-todo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
//     title: String(data.title || 'Tugas baru'),
//     deadline,
//     estimatedDuration: String(data.estimatedDuration || 'Belum ditentukan'),
//     priority: normalizePriority(data.priority),
//     category: String(data.category || 'Kuliah'),
//     completed: false,
//     description: data.description ? String(data.description) : undefined,
//     scheduledCalendar: data.scheduledCalendar,
//     source: 'rara',
//   };
// };


// export default function App() {
//   // Navigation: default starts at 'chat' or 'beranda'
//   const [activeTab, setActiveTab] = useState<TabType>('chat');
//   const [chatMode, setChatMode] = useState<ChatMode>('ai');
//   const [isTestModeOpen, setIsTestModeOpen] = useState(false);
//   const [isManualModalOpen, setIsManualModalOpen] = useState(false);

//   // Toggle controls in UI
//   const [simulateConflict, setSimulateConflict] = useState(false);
//   const [simulateSaveFailure, setSimulateSaveFailure] = useState(false);
//   const [simulatePriorityConfusion, setSimulatePriorityConfusion] = useState(false);

//   // Locked configuration for current scenario run
//   const [activeConflict, setActiveConflict] = useState(false);
//   const [activePriority, setActivePriority] = useState(false);

//   // Automatic Verification Engine States (Persists across scenario resets)
//   const [verifiedIds, setVerifiedIds] = useState<Set<number>>(new Set());
//   const [toastMessage, setToastMessage] = useState<string | null>(null);

//   // Event Log Buffer (In-Memory)
//   const eventLogsRef = useRef<EventLog[]>([]);

//   // App data is persisted locally so accepted AI actions remain after navigation or refresh.
//   const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() =>
//     readStoredValue('ruangrencana.calendarEvents', INITIAL_CALENDAR_EVENTS)
//   );
//   const [todoItems, setTodoItems] = useState<TodoItem[]>(() =>
//     readStoredValue('ruangrencana.todoItems', INITIAL_TODOS)
//   );
//   const [reminders, setReminders] = useState<ReminderItem[]>(() =>
//     readStoredValue('ruangrencana.reminders', [])
//   );
//   const [routines, setRoutines] = useState<Array<{ id: string; title: string; time: string; recurrence: string; active: boolean }>>(() =>
//     readStoredValue('ruangrencana.routines', [])
//   );
//   const [calendarFocusDate, setCalendarFocusDate] = useState<string | undefined>(undefined);
//   const aiDataRef = useRef<{
//     calendarEvents: CalendarEvent[];
//     todoItems: TodoItem[];
//     reminders: ReminderItem[];
//     routines: Array<{ id: string; title: string; time: string; recurrence: string; active: boolean }>;
//   } | null>(null);
//   const [pendingAiAction, setPendingAiAction] = useState<PendingAiAction | null>(() =>
//     readStoredValue<PendingAiAction | null>('ruangrencana.pendingAiAction', null)
//   );
//   const [hasSaved, setHasSaved] = useState(false);
//   const [customTimeSlot, setCustomTimeSlot] = useState<string | undefined>(undefined);

//   // Simulation Clock Tracker (Single number variable: menitSimulasi initialized to 960 = 16.00 WIB)
//   const menitSimulasiRef = useRef<number>(960);
//   const [, setMenitSimulasi] = useState<number>(960);

//   const formatMenit = (menit: number): string => {
//     let m = Number(menit);
//     if (isNaN(m) || typeof m !== 'number') {
//       m = 960;
//     }
//     const hours = Math.floor(m / 60) % 24;
//     const mins = m % 60;
//     const hStr = hours.toString().padStart(2, '0');
//     const mStr = mins.toString().padStart(2, '0');
//     return `${hStr}.${mStr} WIB`;
//   };

//   /**
//    * Timestamp aktual untuk chat Rara AI, berdasarkan zona waktu Asia/Jakarta.
//    */
//   const getJakartaMessageTimestamp = (): string => {
//   const parts = new Intl.DateTimeFormat('en-GB', {
//     timeZone: 'Asia/Jakarta',
//     hour: '2-digit',
//     minute: '2-digit',
//     hourCycle: 'h23',
//   }).formatToParts(new Date());

//   const hour = parts.find(p => p.type === 'hour')?.value ?? '00';
//   const minute = parts.find(p => p.type === 'minute')?.value ?? '00';

//   return `${hour}.${minute} WIB`;
//   };

//   /**
//    * Timestamp untuk gelembung chat:
//    * - Rara AI: waktu aktual WIB saat pesan dikirim/diterima.
//    * - Mode Uji: jam simulasi, bertambah satu menit setiap pesan.
//    */
//   const getChatMessageTimestamp = (): string => {
//     if (chatMode === 'ai') {
//       return getJakartaMessageTimestamp();
//     }

//     const nextMinute = menitSimulasiRef.current + 1;
//     menitSimulasiRef.current = nextMinute;
//     setMenitSimulasi(nextMinute);
//     return formatMenit(nextMinute);
//   };

//   // State Machine Step Tracker: 'S1', 'S2', 'S3', 'P8', 'P10', 'K1', 'K3', 'K5', 'K7', 'END'
//   const [currentStepId, setCurrentStepId] = useState<string>('S1');

//   // Save Failure / Retry state
//   const [isFailedSaveState, setIsFailedSaveState] = useState(false);

//   // Processing & Lock State
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [statusIndicatorText, setStatusIndicatorText] = useState<string | null>(null);

//   const [messages, setMessages] = useState<ChatMessage[]>([]);
//   const aiMessagesRef = useRef<ChatMessage[]>([]);
//   const [quickReplies, setQuickReplies] = useState<ChipItem[]>([]);

//   const isScenarioFinished = currentStepId === 'END';

//   // Event Logger Function: catat(namaEvent, data)
//   const catat = (type: EventType, data?: any) => {
//     const newLog: EventLog = {
//       id: `evt-${Date.now()}-${Math.random()}`,
//       type,
//       timestamp:
//         chatMode === 'ai'
//           ? getJakartaMessageTimestamp()
//           : formatMenit(menitSimulasiRef.current),
//       data,
//     };

//     eventLogsRef.current.push(newLog);

//     // Evaluate rules after new event
//     const currentState = { calendarEvents, todoItems, reminders };
//     setVerifiedIds((prevVerified) => {
//       const nextVerified = evaluateVerifiedItems(eventLogsRef.current, currentState, prevVerified);

//       // Check for newly verified items to display Toast
//       nextVerified.forEach((id) => {
//         if (!prevVerified.has(id)) {
//           showVerificationToast(`Item #${id} terverifikasi ✓`);
//         }
//       });

//       return nextVerified;
//     });
//   };

//   const showVerificationToast = (msg: string) => {
//     setToastMessage(msg);
//     setTimeout(() => {
//       setToastMessage((current) => (current === msg ? null : current));
//     }, 3000);
//   };

//   const handleTabChange = (newTab: TabType) => {
//     setActiveTab(newTab);
//     catat('tab_dibuka', { nama: newTab });
//   };

//   /**
//    * Unified Scenario Initialization and Reset Function
//    * Guarantees identical behavior on initial load and when "Ulangi skenario" is clicked.
//    */
//   const mulaiSkenario = (conflictVal: boolean, priorityVal: boolean) => {
//     setActiveConflict(conflictVal);
//     setActivePriority(priorityVal);

//     setCurrentStepId('S1');
//     setHasSaved(false);
//     setIsFailedSaveState(false);
//     setCustomTimeSlot(undefined);
//     setIsProcessing(false);
//     setStatusIndicatorText(null);
//     menitSimulasiRef.current = 960;
//     setMenitSimulasi(960);

//     // Render ONLY Rara's initial greeting at 16.00 WIB
//     setMessages([
//       {
//         id: `initial-greeting-${Date.now()}`,
//         sender: 'rara',
//         text: INITIAL_GREETING_TEXT,
//         timestamp: '16.00 WIB',
//       },
//     ]);

//     // First chip calculated via ambilChip
//     const firstChips = ambilChip('S1', {
//       hasConflict: conflictVal,
//       hasPriority: priorityVal,
//       isSaveFailedState: false,
//     });
//     setQuickReplies(firstChips);

//     // Calendar state initialization
//     if (conflictVal) {
//       setCalendarEvents([CONFLICT_EVENT, ...INITIAL_CALENDAR_EVENTS]);
//     } else {
//       setCalendarEvents([...INITIAL_CALENDAR_EVENTS]);
//     }
//     setTodoItems([...INITIAL_TODOS]);
//     setReminders([]);

//     setActiveTab('chat');

//     catat('skenario_diulang', { conflict: conflictVal, priority: priorityVal });
//   };

//   // Initialize the app in free-chat AI mode. Scenario data remains available
//   // and is reset only when the user explicitly switches to Mode Uji.
//   useEffect(() => {
//     const initialAiMessages: ChatMessage[] = [
//       {
//         id: `initial-greeting-${Date.now()}`,
//         sender: 'rara',
//         text: INITIAL_GREETING_TEXT,
//         timestamp: getJakartaMessageTimestamp(),
//       },
//     ];

//     aiMessagesRef.current = initialAiMessages;
//     setMessages(initialAiMessages);
//   }, []);

//   useEffect(() => {
//     if (chatMode !== 'ai') return;
//     try {
//       window.localStorage.setItem('ruangrencana.calendarEvents', JSON.stringify(calendarEvents));
//       window.localStorage.setItem('ruangrencana.todoItems', JSON.stringify(todoItems));
//       window.localStorage.setItem('ruangrencana.reminders', JSON.stringify(reminders));
//       window.localStorage.setItem('ruangrencana.routines', JSON.stringify(routines));
//       window.localStorage.setItem('ruangrencana.pendingAiAction', JSON.stringify(pendingAiAction));
//     } catch (error) {
//       console.warn('[RuangRencana] Gagal menyimpan data lokal:', error);
//     }
//   }, [chatMode, calendarEvents, todoItems, reminders, routines, pendingAiAction]);

//   const handleChatModeChange = (nextMode: ChatMode) => {
//     if (nextMode === chatMode) return;

//     // Keep the free-chat conversation safe before temporarily entering Mode Uji.
//     if (chatMode === 'ai' && nextMode === 'scenario') {
//       aiMessagesRef.current = messages;
//       aiDataRef.current = { calendarEvents, todoItems, reminders, routines };
//     }

//     setChatMode(nextMode);
//     setPendingAiAction(null);
//     setQuickReplies([]);
//     setIsProcessing(false);
//     setStatusIndicatorText(null);

//     if (nextMode === 'scenario') {
//       eventLogsRef.current = [];
//       mulaiSkenario(simulateConflict, simulatePriorityConfusion);
//       return;
//     }

//     // Return to the same Rara AI chat instead of starting a blank conversation.
//     setCurrentStepId('S1');
//     setIsFailedSaveState(false);
//     menitSimulasiRef.current = 960;
//     setMenitSimulasi(960);

//     const restoredAiMessages =
//       aiMessagesRef.current.length > 0
//         ? aiMessagesRef.current
//         : [
//             {
//               id: `ai-greeting-${Date.now()}`,
//               sender: 'rara' as const,
//               text: INITIAL_GREETING_TEXT,
//               timestamp: getJakartaMessageTimestamp(),
//             },
//           ];

//     setMessages(restoredAiMessages);
//     if (aiDataRef.current) {
//       setCalendarEvents(aiDataRef.current.calendarEvents);
//       setTodoItems(aiDataRef.current.todoItems);
//       setReminders(aiDataRef.current.reminders);
//       setRoutines(aiDataRef.current.routines);
//     }
//     setIsTestModeOpen(false);
//   };

//   // Detect whether toggles were changed in the middle of a running scenario
//   const isMidConversation = currentStepId !== 'S1';
//   const conflictNeedsReset = isMidConversation && simulateConflict !== activeConflict;
//   const priorityNeedsReset = isMidConversation && simulatePriorityConfusion !== activePriority;

//   const handleResetProgress = () => {
//     eventLogsRef.current = [];
//     setVerifiedIds(new Set());
//     mulaiSkenario(simulateConflict, simulatePriorityConfusion);
//     showVerificationToast('Progres pengujian telah di-reset');
//   };

//   const handleResetScenario = () => {
//     mulaiSkenario(simulateConflict, simulatePriorityConfusion);
//   };

//   // Toggle handlers
//   const handleToggleConflict = (val: boolean) => {
//     setSimulateConflict(val);
//     catat('toggle_berubah', { name: 'bentrok', value: val });
//     if (!isMidConversation) {
//       mulaiSkenario(val, simulatePriorityConfusion);
//     }
//   };

//   const handleTogglePriorityConfusion = (val: boolean) => {
//     setSimulatePriorityConfusion(val);
//     catat('toggle_berubah', { name: 'priority', value: val });
//     if (!isMidConversation) {
//       mulaiSkenario(simulateConflict, val);
//     }
//   };

//   const handleToggleSaveFailure = (val: boolean) => {
//     setSimulateSaveFailure(val);
//     catat('toggle_berubah', { name: 'gagal_simpan', value: val });
//   };

//   // Execute Save (K5 / K6 / K6_GAGAL)
//   const executeSave = () => {
//     if (isProcessing) return;
//     if (isScenarioFinished) return;
//     catat('simpan_ditekan', {});

//     setIsProcessing(true);

//     if (simulateSaveFailure) {
//       setIsFailedSaveState(true);
//       catat('simpan_gagal', {});
//       setCurrentStepId('K6_GAGAL');

//       setTimeout(() => {
//         setIsProcessing(false);
//         const raraTs = getChatMessageTimestamp();
//         setMessages((prev) => [
//           ...prev,
//           {
//             id: `err-${Date.now()}`,
//             sender: 'rara',
//             text: 'Maaf, sepertinya ada kendala saat menyimpan rencanamu. Belum ada perubahan yang berhasil disimpan. Tenang, detail rencanamu masih ada di percakapan ini. Mau coba simpan lagi?',
//             timestamp: raraTs,
//             isErrorNotice: true,
//             hasRetryButton: true,
//           },
//         ]);

//         const retryChips = ambilChip('K6_GAGAL', {
//           hasConflict: activeConflict,
//           hasPriority: activePriority,
//           isSaveFailedState: true,
//         });
//         setQuickReplies(retryChips);
//       }, 800);
//     } else {
//       // Successful Save
//       setIsFailedSaveState(false);
//       const events = createSavedCalendarEvents(activeConflict, activePriority, customTimeSlot);
//       const todos = createSavedTodoItems(activePriority, activeConflict, customTimeSlot);
//       const reminder = createSavedReminder(activeConflict, customTimeSlot);

//       setCalendarEvents(events);
//       setTodoItems((prev) => {
//         const filtered = prev.filter(
//           (t) => !todos.some((st) => st.id === t.id || st.title.toLowerCase().includes('revisi bab 2'))
//         );
//         return [...todos, ...filtered];
//       });
//       setReminders([reminder]);
//       setHasSaved(true);

//       catat('simpan_berhasil', { calendarEvents: events, todoItems: todos, reminders: [reminder] });

//       const reminderTime = activeConflict ? '19.45' : '18.45';
//       const successText = `Siap, semuanya berhasil disimpan! Tugas revisi Bab 2 ${
//         activePriority ? 'dan belajar kuis ' : ''
//       }sudah masuk ke To-Do List, jadwal pengerjaannya sudah tercatat di Kalender, dan pengingat sudah diatur pukul ${reminderTime}. Semoga revisinya lancar, ya! Jangan lupa istirahat juga. 😊`;

//       setTimeout(() => {
//         setIsProcessing(false);
//         const raraTs = getChatMessageTimestamp();
//         setMessages((prev) => [
//           ...prev,
//           {
//             id: `success-${Date.now()}`,
//             sender: 'rara',
//             text: successText,
//             timestamp: raraTs,
//           },
//         ]);
//         setCurrentStepId('K7');

//         const k7Chips = ambilChip('K7', {
//           hasConflict: activeConflict,
//           hasPriority: activePriority,
//           isSaveFailedState: false,
//         });
//         setQuickReplies(k7Chips);
//       }, 800);
//     }
//   };

//   const handleRetrySave = () => {
//     catat('coba_lagi_ditekan', {});
//     executeSave();
//   };

//   const handleModifyNotice = () => {
//     if (isProcessing || isScenarioFinished) return;
//     setIsProcessing(true);

//     setTimeout(() => {
//       setIsProcessing(false);
//       const raraTs = getChatMessageTimestamp();
//       setMessages((prev) => [
//         ...prev,
//         {
//           id: `modify-notice-${Date.now()}`,
//           sender: 'rara',
//           text: 'Baik, bagian mana yang mau diubah?',
//           timestamp: raraTs,
//         },
//       ]);
//     }, 600);
//   };

//   const handleUpdateConfirmationSlot = (newSlot: string) => {
//     setCustomTimeSlot(newSlot);
//     setMessages((prev) =>
//       prev.map((msg) => {
//         if (msg.confirmationCard) {
//           return {
//             ...msg,
//             confirmationCard: getConfirmationCardData(activeConflict, activePriority, newSlot),
//           };
//         }
//         return msg;
//       })
//     );
//   };

//   // Existing keyword/state-machine engine is retained for Mode Uji.
//   const handleScenarioMessage = (userText: string) => {
//     if (isProcessing || isScenarioFinished) return;

//     catat('user_kirim', { idLangkah: currentStepId, text: userText });

//     const userTs = getChatMessageTimestamp();

//     const userMsg: ChatMessage = {
//       id: `user-${Date.now()}`,
//       sender: 'user',
//       text: userText,
//       timestamp: userTs,
//     };

//     setMessages((prev) => [...prev, userMsg]);
//     setQuickReplies([]);
//     setIsProcessing(true);

//     const stepDef = SCRIPT_STEPS[currentStepId];
//     if (!stepDef) {
//       setIsProcessing(false);
//       return;
//     }

//     const lowerText = userText.toLowerCase();
//     const isKeywordMatched = stepDef.keywords.some((kw) => lowerText.includes(kw));

//     if (currentStepId === 'K5' || currentStepId === 'K6_GAGAL') {
//       if (isKeywordMatched) {
//         if (currentStepId === 'K6_GAGAL') {
//           catat('coba_lagi_ditekan', {});
//         }
//         executeSave();
//         return;
//       }
//     }

//     if (isKeywordMatched) {
//       let resolvedNextStepId = stepDef.nextStepId;
//       if (currentStepId === 'S3' && stepDef.nextStepId === 'BRANCH_PATH') {
//         resolvedNextStepId = activePriority ? 'P8' : 'K1';
//       }

//       const hasStatusIndicator = Boolean(stepDef.statusIndicator);
//       if (hasStatusIndicator) {
//         setStatusIndicatorText(stepDef.statusIndicator || null);
//       }

//       const statusDelay = hasStatusIndicator ? 800 : 0;

//       setTimeout(() => {
//         setStatusIndicatorText(null);

//         setTimeout(() => {
//           setIsProcessing(false);

//           const raraTs = getChatMessageTimestamp();

//           const raraText = stepDef.raraResponse({
//             hasConflict: activeConflict,
//             hasPriority: activePriority,
//             customSlot: customTimeSlot,
//           });

//           const confirmationCardData = stepDef.showConfirmationCard
//             ? getConfirmationCardData(activeConflict, activePriority, customTimeSlot)
//             : undefined;

//           if (confirmationCardData) {
//             catat('kartu_tampil', { data: confirmationCardData });
//           }

//           catat('rara_balas', { idLangkah: currentStepId, text: raraText });

//           // Check if this step finishes the scenario (K7 -> END)
//           if (resolvedNextStepId === 'END') {
//             const systemTs = getChatMessageTimestamp();

//             setMessages((prev) => [
//               ...prev,
//               {
//                 id: `rara-${Date.now()}`,
//                 sender: 'rara',
//                 text: raraText,
//                 timestamp: raraTs,
//               },
//               {
//                 id: `system-end-${Date.now()}`,
//                 sender: 'system',
//                 text: 'Skenario selesai. Tekan Ulangi skenario untuk mengulang dari awal.',
//                 timestamp: systemTs,
//                 isSystemBubble: true,
//               },
//             ]);

//             setCurrentStepId('END');
//             setQuickReplies([]);
//             catat('skenario_selesai', {});
//           } else {
//             setMessages((prev) => [
//               ...prev,
//               {
//                 id: `rara-${Date.now()}`,
//                 sender: 'rara',
//                 text: raraText,
//                 timestamp: raraTs,
//                 confirmationCard: confirmationCardData,
//               },
//             ]);

//             setCurrentStepId(resolvedNextStepId);

//             const nextChips = ambilChip(resolvedNextStepId, {
//               hasConflict: activeConflict,
//               hasPriority: activePriority,
//               isSaveFailedState: false,
//             });
//             setQuickReplies(nextChips);
//           }
//         }, 800);
//       }, statusDelay);
//     } else {
//       // Keyword fallback match failure
//       catat('fallback_tampil', { idLangkah: currentStepId });

//       setTimeout(() => {
//         setIsProcessing(false);

//         const fallbackTs = getChatMessageTimestamp();

//         const fallbackMessage = `Maaf, aku belum paham maksudmu. Bisa kamu jelaskan lagi?\n\n${stepDef.repeatQuestion(
//           {
//             hasConflict: activeConflict,
//             hasPriority: activePriority,
//             customSlot: customTimeSlot,
//           }
//         )}`;

//         setMessages((prev) => [
//           ...prev,
//           {
//             id: `fallback-${Date.now()}`,
//             sender: 'rara',
//             text: fallbackMessage,
//             timestamp: fallbackTs,
//           },
//         ]);

//         const currentChips = ambilChip(currentStepId, {
//           hasConflict: activeConflict,
//           hasPriority: activePriority,
//           isSaveFailedState: isFailedSaveState,
//         });
//         setQuickReplies(currentChips);
//       }, 800);
//     }
//   };


//   const applyAiAction = (
//     action: string,
//     actionData: Record<string, any>
//   ): AppliedAiActionResult => {
//     const noChange = (message: string): AppliedAiActionResult => ({
//       success: false,
//       message,
//       eventsAdded: 0,
//       tasksAdded: 0,
//     });

//     switch (action) {
//       case 'add_task': {
//         const task = makeTodoItem(actionData);
//         const duplicate = todoItems.some((item) =>
//           titlesReferToSameTask(item.title, task.title) && item.deadline === task.deadline
//         );
//         if (duplicate) return noChange(`Tugas "${task.title}" sudah ada di To-Do List.`);

//         const range = parseTimeRange(actionData.plannedTime || actionData.time);
//         const startTime = actionData.startTime || range.startTime;
//         const endTime = actionData.endTime || range.endTime;
//         const dateValue = actionData.date || actionData.plannedDate;
//         let eventsAdded = 0;

//         if (dateValue && startTime) {
//           const event = makeCalendarEvent({
//             ...actionData,
//             type: 'task',
//             date: dateValue,
//             startTime,
//             endTime: endTime || addOneHour(toUiTime(startTime)),
//             isStudySession: true,
//           }, task.id);
//           task.scheduledCalendar = {
//             date: event.date,
//             displayDate: toDisplayDate(event.date),
//             startTime: event.startTime,
//             endTime: event.endTime,
//           };
//           setCalendarEvents((prev) => [...prev, event]);
//           setCalendarFocusDate(event.date);
//           eventsAdded = 1;
//         }

//         setTodoItems((prev) => [task, ...prev]);
//         catat('tugas_ditambah', {
//           judul: task.title,
//           deadline: task.deadline,
//           sumber: 'rara-ai',
//         });
//         showVerificationToast(`Tugas "${task.title}" ditambahkan ke To-Do List`);
//         return {
//           success: true,
//           message: eventsAdded
//             ? `Tugas "${task.title}" berhasil ditambahkan ke To-Do List dan jadwal pengerjaannya masuk ke Kalender.`
//             : `Tugas "${task.title}" berhasil ditambahkan ke To-Do List.`,
//           eventsAdded,
//           tasksAdded: 1,
//         };
//       }

//       case 'add_event': {
//         const event = makeCalendarEvent(actionData);
//         const duplicate = calendarEvents.some((item) =>
//           titlesReferToSameTask(item.title, event.title) &&
//           item.date === event.date &&
//           item.startTime === event.startTime
//         );
//         if (duplicate) return noChange(`Agenda "${event.title}" sudah ada di Kalender.`);

//         let linkedTask: TodoItem | undefined;
//         if (isTaskLikeActivity(event.title)) {
//           linkedTask = makeTodoItem({
//             ...actionData,
//             deadline: actionData.deadline || actionData.date,
//             estimatedDuration: actionData.estimatedDuration ||
//               formatDuration(event.startTime, event.endTime),
//           });
//           const existingTask = todoItems.find((task) =>
//             titlesReferToSameTask(task.title, linkedTask!.title)
//           );
//           if (existingTask) {
//             linkedTask = undefined;
//             event.relatedTodoId = existingTask.id;
//             setTodoItems((prev) =>
//               prev.map((task) =>
//                 task.id === existingTask.id
//                   ? {
//                       ...task,
//                       scheduledCalendar: {
//                         date: event.date,
//                         displayDate: toDisplayDate(event.date),
//                         startTime: event.startTime,
//                         endTime: event.endTime,
//                       },
//                     }
//                   : task
//               )
//             );
//           } else if (linkedTask) {
//             linkedTask.scheduledCalendar = {
//               date: event.date,
//               displayDate: toDisplayDate(event.date),
//               startTime: event.startTime,
//               endTime: event.endTime,
//             };
//             event.relatedTodoId = linkedTask.id;
//           }
//         }

//         setCalendarEvents((prev) =>
//           [...prev, event].sort((a, b) =>
//             a.date === b.date
//               ? a.startTime.localeCompare(b.startTime)
//               : a.date.localeCompare(b.date)
//           )
//         );
//         if (linkedTask) {
//           setTodoItems((prev) => [linkedTask!, ...prev]);
//           catat('tugas_ditambah', {
//             judul: linkedTask.title,
//             deadline: linkedTask.deadline,
//             sumber: 'rara-ai-event',
//           });
//         }
//         setCalendarFocusDate(event.date);
//         showVerificationToast(`Agenda "${event.title}" ditambahkan ke Kalender`);
//         return {
//           success: true,
//           message: linkedTask
//             ? `Agenda "${event.title}" berhasil ditambahkan ke Kalender dan tugas terkait masuk ke To-Do List.`
//             : `Agenda "${event.title}" berhasil ditambahkan ke Kalender.`,
//           eventsAdded: 1,
//           tasksAdded: linkedTask ? 1 : 0,
//         };
//       }

//       case 'add_routine': {
//         const routine = {
//           id: `ai-routine-${Date.now()}`,
//           title: String(actionData.title || 'Rutinitas baru'),
//           time: toUiTime(actionData.time),
//           recurrence: String(actionData.recurrence || 'Setiap Hari'),
//           active: true,
//         };
//         setRoutines((prev) => [...prev, routine]);
//         showVerificationToast(`Rutinitas "${routine.title}" ditambahkan`);
//         return {
//           success: true,
//           message: `Rutinitas "${routine.title}" berhasil ditambahkan.`,
//           eventsAdded: 0,
//           tasksAdded: 0,
//         };
//       }

//       case 'set_reminder': {
//         const date = toISODate(actionData.date);
//         const reminder: ReminderItem = {
//           id: `ai-reminder-${Date.now()}`,
//           title: String(actionData.title || 'Pengingat baru'),
//           date: toDisplayDateShort(date),
//           time: `${toUiTime(actionData.time)} WIB`,
//           active: true,
//           notes: 'Dibuat melalui Rara AI',
//         };
//         setReminders((prev) => [...prev, reminder]);
//         showVerificationToast(`Pengingat "${reminder.title}" berhasil dibuat`);
//         return {
//           success: true,
//           message: `Pengingat "${reminder.title}" berhasil dibuat.`,
//           eventsAdded: 0,
//           tasksAdded: 0,
//         };
//       }

//       case 'suggest_plan': {
//         const items = Array.isArray(actionData.items) ? actionData.items : [];
//         const taskItems = items.filter(
//           (item: any) => item && item.type === 'task' && String(item.title || '').trim()
//         );
//         const eventItems = items.filter(
//           (item: any) => item && item.type === 'event' && String(item.title || '').trim()
//         );

//         const plannedTasks: TodoItem[] = taskItems.map((item: Record<string, any>) =>
//           makeTodoItem({
//             ...item,
//             deadline: item.deadline || item.date,
//           })
//         );

//         const plannedEvents: CalendarEvent[] = eventItems.map((item: Record<string, any>) =>
//           makeCalendarEvent(item)
//         );

//         // A scheduled work/study activity belongs in BOTH places:
//         // as a calendar time block and as a To-Do item. Classes and meetings stay calendar-only.
//         for (const eventItem of eventItems) {
//           if (!isTaskLikeActivity(eventItem.title)) continue;
//           const alreadyRepresented = plannedTasks.some((task) =>
//             titlesReferToSameTask(task.title, eventItem.title)
//           ) || todoItems.some((task) =>
//             titlesReferToSameTask(task.title, eventItem.title)
//           );

//           if (!alreadyRepresented) {
//             plannedTasks.push(
//               makeTodoItem({
//                 ...eventItem,
//                 deadline: eventItem.deadline || eventItem.date,
//                 estimatedDuration: eventItem.estimatedDuration ||
//                   formatDuration(eventItem.startTime, eventItem.endTime),
//                 description: eventItem.description || 'Kegiatan belajar yang dijadwalkan bersama Rara.',
//               })
//             );
//           }
//         }

//         // If the model describes a task with a planned time, create its calendar block too.
//         for (const taskItem of taskItems) {
//           const range = parseTimeRange(taskItem.plannedTime || taskItem.time);
//           const startTime = taskItem.startTime || range.startTime;
//           const endTime = taskItem.endTime || range.endTime;
//           const dateValue = taskItem.date || taskItem.plannedDate;
//           if (!dateValue || !startTime) continue;

//           const existsInPlan = plannedEvents.some((event) =>
//             titlesReferToSameTask(event.title, taskItem.title) &&
//             event.date === toISODate(dateValue)
//           );
//           const existsInCalendar = calendarEvents.some((event) =>
//             titlesReferToSameTask(event.title, taskItem.title) &&
//             event.date === toISODate(dateValue)
//           );
//           if (!existsInPlan && !existsInCalendar) {
//             plannedEvents.push(
//               makeCalendarEvent(
//                 {
//                   ...taskItem,
//                   type: 'task',
//                   date: dateValue,
//                   startTime,
//                   endTime: endTime || addOneHour(toUiTime(startTime)),
//                   isStudySession: true,
//                 }
//               )
//             );
//           }
//         }

//         // Do not duplicate records if the user confirms the same suggestion twice.
//         const uniqueTasks = plannedTasks.filter((task, index, all) => {
//           const duplicateInPlan = all.findIndex((other) =>
//             titlesReferToSameTask(other.title, task.title) &&
//             other.deadline === task.deadline
//           ) !== index;
//           const duplicateInApp = todoItems.some((existing) =>
//             titlesReferToSameTask(existing.title, task.title) &&
//             existing.deadline === task.deadline
//           );
//           return !duplicateInPlan && !duplicateInApp;
//         });

//         const uniqueEvents = plannedEvents.filter((event, index, all) => {
//           const duplicateInPlan = all.findIndex((other) =>
//             titlesReferToSameTask(other.title, event.title) &&
//             other.date === event.date &&
//             other.startTime === event.startTime
//           ) !== index;
//           const duplicateInApp = calendarEvents.some((existing) =>
//             titlesReferToSameTask(existing.title, event.title) &&
//             existing.date === event.date &&
//             existing.startTime === event.startTime
//           );
//           return !duplicateInPlan && !duplicateInApp;
//         });

//         // Link each new calendar block to a new OR existing matching To-Do task.
//         // This prevents orphaned calendar blocks when the task already existed.
//         for (const event of uniqueEvents) {
//           const matchingTask =
//             uniqueTasks.find((task) => titlesReferToSameTask(event.title, task.title)) ||
//             todoItems.find((task) => titlesReferToSameTask(event.title, task.title));

//           if (matchingTask) {
//             event.relatedTodoId = matchingTask.id;
//             event.isStudySession = true;
//             matchingTask.scheduledCalendar = {
//               date: event.date,
//               displayDate: toDisplayDate(event.date),
//               startTime: event.startTime,
//               endTime: event.endTime,
//             };
//           }
//         }

//         const existingTaskIdsToUpdate = new Map<string, NonNullable<TodoItem['scheduledCalendar']>>();
//         for (const event of uniqueEvents) {
//           const existingTask = todoItems.find((task) =>
//             titlesReferToSameTask(event.title, task.title)
//           );
//           if (existingTask) {
//             existingTaskIdsToUpdate.set(existingTask.id, {
//               date: event.date,
//               displayDate: toDisplayDate(event.date),
//               startTime: event.startTime,
//               endTime: event.endTime,
//             });
//           }
//         }
//         if (existingTaskIdsToUpdate.size > 0) {
//           setTodoItems((prev) =>
//             prev.map((task) => {
//               const scheduledCalendar = existingTaskIdsToUpdate.get(task.id);
//               return scheduledCalendar ? { ...task, scheduledCalendar } : task;
//             })
//           );
//         }

//         if (uniqueEvents.length) {
//           setCalendarEvents((prev) =>
//             [...prev, ...uniqueEvents].sort((a, b) =>
//               a.date === b.date
//                 ? a.startTime.localeCompare(b.startTime)
//                 : a.date.localeCompare(b.date)
//             )
//           );
//           setCalendarFocusDate(uniqueEvents[0].date);
//         }

//         for (const task of uniqueTasks) {
//           const alreadyScheduledEvent = calendarEvents.find((event) =>
//             titlesReferToSameTask(event.title, task.title)
//           );
//           if (alreadyScheduledEvent) {
//             task.scheduledCalendar = {
//               date: alreadyScheduledEvent.date,
//               displayDate: toDisplayDate(alreadyScheduledEvent.date),
//               startTime: alreadyScheduledEvent.startTime,
//               endTime: alreadyScheduledEvent.endTime,
//             };
//           }
//         }

//         if (uniqueTasks.length) {
//           setTodoItems((prev) => [...uniqueTasks, ...prev]);
//           uniqueTasks.forEach((task) =>
//             catat('tugas_ditambah', {
//               judul: task.title,
//               deadline: task.deadline,
//               sumber: 'rara-ai-plan',
//             })
//           );
//         }

//         const summary = `Berhasil menyimpan ${uniqueEvents.length} agenda ke Kalender dan ${uniqueTasks.length} tugas ke To-Do List.`;
//         if (uniqueEvents.length === 0 && uniqueTasks.length === 0) {
//           return noChange('Semua item dalam rencana tersebut sudah tercatat. Tidak ada data baru yang ditambahkan.');
//         }

//         showVerificationToast(summary);
//         return {
//           success: true,
//           message: summary,
//           eventsAdded: uniqueEvents.length,
//           tasksAdded: uniqueTasks.length,
//         };
//       }

//       case 'complete_task': {
//         const targetId = actionData.taskId ? String(actionData.taskId) : '';
//         const targetTitle = String(actionData.taskTitle || '').toLowerCase().trim();
//         const taskExists = todoItems.some((task) =>
//           targetId
//             ? task.id === targetId
//             : task.title.toLowerCase().trim() === targetTitle
//         );

//         if (!taskExists) return noChange('Tugas yang dimaksud tidak ditemukan di To-Do List.');

//         setTodoItems((prev) =>
//           prev.map((task) => {
//             const matches = targetId
//               ? task.id === targetId
//               : task.title.toLowerCase().trim() === targetTitle;
//             if (!matches) return task;
//             return { ...task, completed: true, completedAt: getJakartaTime() };
//           })
//         );

//         showVerificationToast('Status tugas diperbarui menjadi selesai');
//         return {
//           success: true,
//           message: 'Status tugas berhasil diperbarui menjadi selesai.',
//           eventsAdded: 0,
//           tasksAdded: 0,
//         };
//       }

//       case 'reschedule_task': {
//         const targetId = actionData.targetId ? String(actionData.targetId) : '';
//         const targetTitle = String(actionData.targetTitle || '').toLowerCase().trim();
//         const targetType = String(actionData.targetType || 'task');

//         if (targetType === 'event') {
//           setCalendarEvents((prev) =>
//             prev.map((event) => {
//               const matches = targetId
//                 ? event.id === targetId
//                 : event.title.toLowerCase().trim() === targetTitle;
//               if (!matches) return event;

//               const date = actionData.newDate ? toISODate(actionData.newDate) : event.date;
//               return {
//                 ...event,
//                 date,
//                 displayDate: toDisplayDateShort(date),
//                 startTime: actionData.newStartTime
//                   ? toUiTime(actionData.newStartTime)
//                   : event.startTime,
//                 endTime: actionData.newEndTime
//                   ? toUiTime(actionData.newEndTime)
//                   : event.endTime,
//               };
//             })
//           );
//           if (actionData.newDate) setCalendarFocusDate(toISODate(actionData.newDate));
//         } else {
//           setTodoItems((prev) =>
//             prev.map((task) => {
//               const matches = targetId
//                 ? task.id === targetId
//                 : task.title.toLowerCase().trim() === targetTitle;
//               if (!matches) return task;

//               const nextTask = {
//                 ...task,
//                 deadline: actionData.newDeadline
//                   ? String(actionData.newDeadline)
//                   : task.deadline,
//               };

//               if (actionData.newDate || actionData.newStartTime || actionData.newEndTime) {
//                 const date = actionData.newDate
//                   ? toISODate(actionData.newDate)
//                   : task.scheduledCalendar?.date || getJakartaDateISO();
//                 const startTime = actionData.newStartTime
//                   ? toUiTime(actionData.newStartTime)
//                   : task.scheduledCalendar?.startTime || '09.00';
//                 const endTime = actionData.newEndTime
//                   ? toUiTime(actionData.newEndTime)
//                   : task.scheduledCalendar?.endTime || addOneHour(startTime);

//                 nextTask.scheduledCalendar = {
//                   date,
//                   displayDate: toDisplayDate(date),
//                   startTime,
//                   endTime,
//                 };
//               }

//               return nextTask;
//             })
//           );
//           if (actionData.newDate) setCalendarFocusDate(toISODate(actionData.newDate));
//         }

//         showVerificationToast('Perubahan jadwal berhasil diterapkan');
//         return {
//           success: true,
//           message: 'Perubahan jadwal berhasil diterapkan.',
//           eventsAdded: 0,
//           tasksAdded: 0,
//         };
//       }

//       case 'prioritize_tasks': {
//         const recommendations = Array.isArray(actionData.recommendedOrder)
//           ? actionData.recommendedOrder
//           : [];

//         setTodoItems((prev) =>
//           prev.map((task) => {
//             const recommendation = recommendations.find((item: any) =>
//               item.taskId
//                 ? item.taskId === task.id
//                 : String(item.title || '').toLowerCase().trim() === task.title.toLowerCase().trim()
//             );
//             return recommendation
//               ? { ...task, priority: normalizePriority(recommendation.priority) }
//               : task;
//           })
//         );
//         showVerificationToast('Prioritas tugas diperbarui');
//         return {
//           success: true,
//           message: 'Prioritas tugas berhasil diperbarui.',
//           eventsAdded: 0,
//           tasksAdded: 0,
//         };
//       }

//       case 'break_down_task': {
//         const parentTitle = String(actionData.parentTask || 'Tugas utama');
//         const parentId = actionData.taskId ? String(actionData.taskId) : '';
//         const parent = todoItems.find((task) =>
//           parentId
//             ? task.id === parentId
//             : task.title.toLowerCase().trim() === parentTitle.toLowerCase().trim()
//         );
//         const subtasks = Array.isArray(actionData.subtasks) ? actionData.subtasks : [];

//         const additions: TodoItem[] = subtasks
//           .filter((title: unknown) => typeof title === 'string' && title.trim())
//           .map((title: string) =>
//             makeTodoItem({
//               title: title.trim(),
//               deadline: actionData.deadline || parent?.deadline || 'Belum ditentukan',
//               estimatedDuration: 'Belum ditentukan',
//               priority: parent?.priority || 'Sedang',
//               category: actionData.category || parent?.category || 'Kuliah',
//               description: `Subtugas dari: ${parentTitle}`,
//             })
//           );

//         if (additions.length) {
//           setTodoItems((prev) => [...additions, ...prev]);
//           showVerificationToast(`${additions.length} subtugas ditambahkan`);
//           return {
//             success: true,
//             message: `${additions.length} subtugas berhasil ditambahkan ke To-Do List.`,
//             eventsAdded: 0,
//             tasksAdded: additions.length,
//           };
//         }
//         return noChange('Belum ada subtugas yang dapat ditambahkan.');
//       }

//       case 'daily_review':
//       case 'clarification':
//       case 'close_conversation':
//       default:
//         return noChange('Tidak ada perubahan data yang perlu diterapkan.');
//     }
//   };

//   const handleAiMessage = async (userText: string) => {
//     if (isProcessing || !userText.trim()) return;

//     catat('user_kirim', { mode: 'ai', text: userText });

//     const userTs = getJakartaMessageTimestamp();
//     const userMsg: ChatMessage = {
//       id: `user-${Date.now()}`,
//       sender: 'user',
//       text: userText,
//       timestamp: userTs,
//     };

//     setMessages((prev) => [...prev, userMsg]);
//     setQuickReplies([]);
//     setIsProcessing(true);

//     const declined = /\b(batal|batalkan|tidak jadi|jangan simpan|jangan terapkan|tidak setuju)\b/i.test(userText);
//     const isApproval =
//       /\b(iya|ya|boleh|setuju|oke|ok|siap|terapkan|lanjutkan)\b/i.test(userText) &&
//       !/\b(tidak|jangan|batal|ubah|ganti|revisi|belum|tapi)\b/i.test(userText);

//     // The plan was already generated by Gemini and stored locally when Rara asked
//     // for confirmation. Apply that exact approved payload here; do not ask Gemini
//     // to regenerate it, because a 429/fallback response must not lose the pending plan.
//     if (declined && pendingAiAction) {
//       setPendingAiAction(null);
//       setQuickReplies([]);
//       const assistantMessage: ChatMessage = {
//         id: `rara-cancel-${Date.now()}`,
//         sender: 'rara',
//         text: 'Baik, rencana tersebut tidak jadi disimpan. Belum ada perubahan pada Kalender maupun To-Do List.',
//         timestamp: getJakartaMessageTimestamp(),
//       };
//       setMessages((prev) => [...prev, assistantMessage]);
//       aiMessagesRef.current = [...messages, userMsg, assistantMessage];
//       catat('rara_balas', { mode: 'ai', source: 'local-confirmation', text: assistantMessage.text });
//       setIsProcessing(false);
//       return;
//     }

//     if (isApproval && pendingAiAction) {
//       const approvedAction = pendingAiAction;
//       const applied = applyAiAction(approvedAction.action, approvedAction.actionData);
//       setPendingAiAction(null);
//       setQuickReplies([]);

//       const assistantMessage: ChatMessage = {
//         id: `rara-applied-${Date.now()}`,
//         sender: 'rara',
//         text: applied.success
//           ? `Siap! ${applied.message}`
//           : applied.message,
//         timestamp: getJakartaMessageTimestamp(),
//       };
//       setMessages((prev) => [...prev, assistantMessage]);
//       aiMessagesRef.current = [...messages, userMsg, assistantMessage];
//       catat('rara_balas', {
//         mode: 'ai',
//         source: 'local-confirmation',
//         action: approvedAction.action,
//         saved: applied.success,
//         eventsAdded: applied.eventsAdded,
//         tasksAdded: applied.tasksAdded,
//         text: assistantMessage.text,
//       });
//       setIsProcessing(false);
//       return;
//     }

//     const history = messages
//       .filter((message) => message.sender === 'user' || message.sender === 'rara')
//       .slice(-12)
//       .map((message) => ({
//         role: message.sender === 'user' ? 'user' : 'assistant',
//         content: message.text,
//       }));

//     const context = {
//       tasks: todoItems.map((task) => ({
//         id: task.id,
//         title: task.title,
//         description: task.description,
//         category: task.category,
//         deadline: task.deadline,
//         priority: task.priority,
//         estimatedDuration: task.estimatedDuration,
//         completed: task.completed,
//       })),
//       events: calendarEvents.map((event) => ({
//         id: event.id,
//         title: event.title,
//         date: event.date,
//         startTime: toApiTime(event.startTime),
//         endTime: toApiTime(event.endTime),
//         category: event.category,
//         location: event.location,
//         description: event.notes,
//       })),
//       routines,
//       reminders: reminders.map((reminder) => ({
//         id: reminder.id,
//         title: reminder.title,
//         date: reminder.date,
//         time: reminder.time,
//         status: reminder.active ? 'active' : 'inactive',
//       })),
//       currentDate: getJakartaDateISO(),
//       currentTime: getJakartaTime(),
//     };

//     try {
//       const response = await fetch('/api/chat', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           message: userText,
//           history,
//           context,
//         }),
//       });

//       const result = await response.json().catch(() => null);

//       if (!response.ok) {
//         throw new Error(
//           result?.error || `Permintaan ke server gagal (${response.status}).`
//         );
//       }

//       const reply =
//         typeof result?.reply === 'string' && result.reply.trim()
//           ? result.reply.trim()
//           : 'Maaf, aku belum menerima jawaban yang bisa ditampilkan. Coba kirim pesan sekali lagi.';

//       const source = response.headers.get('X-RuangRencana-AI') || 'unknown';
//       const raraTs = getJakartaMessageTimestamp();

//       const assistantMessage: ChatMessage = {
//         id: `rara-ai-${Date.now()}`,
//         sender: 'rara',
//         text: reply,
//         timestamp: raraTs,
//       };
//       setMessages((prev) => [...prev, assistantMessage]);
//       aiMessagesRef.current = [...messages, userMsg, assistantMessage];

//       catat('rara_balas', {
//         mode: 'ai',
//         source,
//         text: reply,
//         action: result?.action || null,
//       });

//       if (source !== 'gemini') {
//         showVerificationToast(
//           source === 'fallback-no-api-key'
//             ? 'Gemini belum terkonfigurasi; Rara menggunakan respons cadangan.'
//             : 'Gemini sedang tidak tersedia; Rara menggunakan respons cadangan.'
//         );

//         // Do not apply data-changing actions from a fallback response.
//         if (pendingAiAction) {
//           setQuickReplies([
//             {
//               label: 'Ya, terapkan rencana yang tadi',
//               value: 'Iya, saya setuju. Silakan terapkan rencana tersebut.',
//             },
//             {
//               label: 'Batalkan rencana',
//               value: 'Tidak, batalkan rencana tersebut.',
//             },
//           ]);
//         }
//         aiMessagesRef.current = [...messages, userMsg, assistantMessage];
//         return;
//       }

//       if (declined) {
//         setPendingAiAction(null);
//         setQuickReplies([]);
//       } else if (
//         result?.requiresConfirmation === true &&
//         typeof result?.action === 'string' &&
//         result?.actionData &&
//         typeof result.actionData === 'object'
//       ) {
//         setPendingAiAction({
//           action: result.action,
//           actionData: result.actionData,
//         });
//         setQuickReplies([
//           {
//             label: 'Ya, setuju. Terapkan rencana ini',
//             value: 'Iya, saya setuju. Silakan terapkan rencana tersebut.',
//           },
//           {
//             label: 'Belum, saya ingin mengubahnya',
//             value: 'Belum, saya ingin mengubah rencana ini dulu.',
//           },
//         ]);
//       } else {
//         let appliedResult: AppliedAiActionResult | null = null;
//         if (
//           typeof result?.action === 'string' &&
//           result?.actionData &&
//           typeof result.actionData === 'object'
//         ) {
//           appliedResult = applyAiAction(result.action, result.actionData);
//         }

//         const claimsSaved =
//           /(berhasil|sudah|telah).{0,70}(disimpan|ditambahkan|tercatat|masuk ke)/i.test(reply);
//         if (claimsSaved && !appliedResult?.success) {
//           const truthfulReply = appliedResult?.message ||
//             'Aku belum menyimpan perubahan apa pun karena belum menerima data tindakan yang valid. Silakan minta aku menyusun rencana dan konfirmasi kembali.';
//           setMessages((prev) =>
//             prev.map((message) =>
//               message.id === assistantMessage.id
//                 ? { ...message, text: truthfulReply }
//                 : message
//             )
//           );
//           aiMessagesRef.current = [...messages, userMsg, { ...assistantMessage, text: truthfulReply }];
//         }

//         setPendingAiAction(null);
//         setQuickReplies([]);
//       }

//     } catch (error) {
//       const errorText =
//         error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.';

//       const errorTimestamp = getJakartaMessageTimestamp();
//       const errorMessage: ChatMessage = {
//         id: `rara-error-${Date.now()}`,
//         sender: 'rara',
//         text: `Maaf, aku belum berhasil menghubungi server RuangRencana. ${errorText} Periksa koneksi dan coba lagi, ya.`,
//         timestamp: errorTimestamp,
//         isErrorNotice: true,
//       };
//       setMessages((prev) => [...prev, errorMessage]);
//       aiMessagesRef.current = [...messages, userMsg, errorMessage];

//       showVerificationToast('Koneksi ke backend gagal');
//       if (pendingAiAction) {
//         setQuickReplies([
//           {
//             label: 'Coba lagi',
//             value: 'Iya, saya setuju. Silakan terapkan rencana yang tadi.',
//           },
//           {
//             label: 'Batalkan',
//             value: 'Tidak, batalkan rencana tersebut.',
//           },
//         ]);
//       }
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   const handleSendMessage = (userText: string) => {
//     if (chatMode === 'scenario') {
//       handleScenarioMessage(userText);
//       return;
//     }

//     void handleAiMessage(userText);
//   };


//   const toggleTodoItem = (id: string) => {
//     setTodoItems((prev) =>
//       prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
//     );
//   };

//   const handleDeleteTodo = (id: string) => {
//     setTodoItems((prev) => prev.filter((t) => t.id !== id));
//     setCalendarEvents((prev) => prev.filter((e) => e.relatedTodoId !== id));
//     showVerificationToast('Tugas berhasil dihapus');
//   };

//   const handleAddManualTask = (newTask: TodoItem) => {
//     const taskWithMeta: TodoItem = {
//       ...newTask,
//       isManual: true,
//       source: 'manual',
//     };
//     setTodoItems((prev) => [taskWithMeta, ...prev]);

//     // Tugas manual TIDAK masuk ke Kalender dan TIDAK membuat pengingat
//     catat('tugas_ditambah', {
//       judul: taskWithMeta.title,
//       deadline: taskWithMeta.deadline,
//       estimasi: taskWithMeta.estimatedDuration,
//       prioritas: taskWithMeta.priority,
//       sumber: 'manual',
//     });

//     showVerificationToast('Tugas ditambahkan');
//     setIsManualModalOpen(false);
//   };

//   const verifiedCount = verifiedIds.size;

//   return (
//     <div className="min-h-screen bg-[#F8FAF5] text-[#263126] flex flex-col items-center antialiased selection:bg-[#E8F5D8] selection:text-[#263126] relative font-sans">
//       <style>{`
//         .rr-chat-view-container > div {
//           height: calc(100dvh - 56px - 64px - 44px) !important;
//         }
//         @media (min-width: 768px) {
//           .rr-chat-view-container > div {
//             height: calc(100dvh - 56px - 44px) !important;
//           }
//         }
//       `}</style>
//       {/* Toast Notification Banner: Placed above bottom nav on mobile, max-width 90% */}
//       {toastMessage && (
//         <div className="fixed bottom-20 md:bottom-6 left-1/2 transform -translate-x-1/2 z-[1050] bg-[#7EC151] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-[#C3E69F] flex items-center gap-2 text-xs font-semibold animate-fadeIn max-w-[90%] text-center">
//           <CircleCheck className="w-4 h-4 text-white shrink-0" strokeWidth={2} />
//           <span className="truncate">{toastMessage}</span>
//         </div>
//       )}

//       {/* Mobile & Desktop App Shell Wrapper */}
//       <div className="app-shell border-x border-[#E7EAE2] shadow-sm">
//         {/* App Header with simulation clock & Mode Uji toggle */}
//         <Header
//           activeTab={activeTab}
//           onChangeTab={handleTabChange}
//           isTestModeOpen={isTestModeOpen}
//           onToggleTestMode={() => setIsTestModeOpen(!isTestModeOpen)}
//           simulateConflict={simulateConflict}
//           simulateSaveFailure={simulateSaveFailure}
//           simulatePriorityConfusion={simulatePriorityConfusion}
//           testedCount={verifiedCount}
//           reminders={reminders}
//           simulationTime={chatMode === 'ai' ? getJakartaMessageTimestamp() : formatMenit(menitSimulasiRef.current)}
//         />

//         {/* Collapsible Mode Uji Panel */}
//         <ModeUjiPanel
//           isOpen={isTestModeOpen}
//           onClose={() => setIsTestModeOpen(false)}
//           simulateConflict={simulateConflict}
//           onToggleConflict={handleToggleConflict}
//           simulateSaveFailure={simulateSaveFailure}
//           onToggleSaveFailure={handleToggleSaveFailure}
//           simulatePriorityConfusion={simulatePriorityConfusion}
//           onTogglePriorityConfusion={handleTogglePriorityConfusion}
//           isMidConversation={isMidConversation}
//           conflictNeedsReset={conflictNeedsReset}
//           priorityNeedsReset={priorityNeedsReset}
//           onResetScenario={handleResetScenario}
//           verifiedIds={verifiedIds}
//           onResetProgress={handleResetProgress}
//           appState={{ calendarEvents, todoItems, reminders }}
//           currentStepId={currentStepId}
//           eventLogs={eventLogsRef.current}
//         />

//         {/* Main Content Area */}
//         <main className="main-content">
//           {activeTab === 'beranda' && (
//             <HomeView
//               todoItems={todoItems}
//               calendarEvents={calendarEvents}
//               reminders={reminders}
//               onToggleTodo={toggleTodoItem}
//               onNavigateToTab={handleTabChange}
//               onOpenManualModal={() => setIsManualModalOpen(true)}
//             />
//           )}

//           {activeTab === 'chat' && (
//             <div className="rr-chat-screen">
//               <div className="rr-chat-mode-toolbar flex items-center justify-between gap-3 px-3 py-2.5 bg-white border-b border-[#E7EAE2]">
//                 {/* One unified assistant identity: chat and suggestions stay together. */}
//                 <div className="flex min-w-0 items-center gap-2.5">
//                   <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF5DF] text-[#5B9E35]">
//                     <Bot className="h-5 w-5" strokeWidth={2.2} />
//                   </div>
//                   <div className="min-w-0">
//                     <div className="flex flex-wrap items-center gap-1.5">
//                       <span className="text-sm font-bold text-[#263126]">Rara AI</span>
//                       <span className="rounded-full bg-[#F2F5ED] px-2 py-0.5 text-[9px] font-semibold text-[#64735E]">
//                         Chat &amp; Saran
//                       </span>
//                     </div>
//                     <p className="truncate text-[10px] text-[#788274]">
//                       Asisten untuk jadwal, tugas, dan rencana harian
//                     </p>
//                   </div>
//                 </div>

//                 {/* Mode Uji is optional and stays inside the same Rara AI chat. */}
//                 <button
//                   type="button"
//                   role="switch"
//                   aria-checked={chatMode === 'scenario'}
//                   aria-label="Aktifkan atau nonaktifkan Mode Uji"
//                   onClick={() =>
//                     handleChatModeChange(chatMode === 'scenario' ? 'ai' : 'scenario')
//                   }
//                   className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
//                     chatMode === 'scenario'
//                       ? 'border-[#7EC151] bg-[#F0F8E9]'
//                       : 'border-[#E7EAE2] bg-[#FAFBF8] hover:bg-[#F2F5ED]'
//                   }`}
//                   title={chatMode === 'scenario' ? 'Matikan Mode Uji' : 'Mode Uji opsional'}
//                 >
//                   <FlaskConical
//                     className={`h-4 w-4 ${
//                       chatMode === 'scenario' ? 'text-[#5B9E35]' : 'text-[#7A8575]'
//                     }`}
//                   />
//                   <span className="flex flex-col items-start leading-tight">
//                     <span className="text-[11px] font-bold text-[#394536]">Mode Uji</span>
//                     <span className="text-[9px] text-[#7A8575]">
//                       {chatMode === 'scenario' ? 'Aktif' : 'Opsional'}
//                     </span>
//                   </span>
//                   <span
//                     className={`relative ml-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
//                       chatMode === 'scenario' ? 'bg-[#7EC151]' : 'bg-[#D9DED4]'
//                     }`}
//                     aria-hidden="true"
//                   >
//                     <span
//                       className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
//                         chatMode === 'scenario' ? 'translate-x-[18px]' : 'translate-x-[3px]'
//                       }`}
//                     />
//                   </span>
//                 </button>
//               </div>

//               <div className="rr-chat-view-container">
//                 <ChatView
//                   messages={messages}
//                   onSendMessage={handleSendMessage}
//                   isTyping={isProcessing}
//                   statusIndicatorText={statusIndicatorText}
//                   quickReplies={quickReplies}
//                   onSaveConfirmation={executeSave}
//                   onUpdateConfirmationSlot={handleUpdateConfirmationSlot}
//                   onModifyNotice={handleModifyNotice}
//                   onRetrySave={handleRetrySave}
//                   hasSaved={hasSaved}
//                   simulateSaveFailure={simulateSaveFailure}
//                   isScenarioFinished={chatMode === 'scenario' && isScenarioFinished}
//                   onResetScenario={handleResetScenario}
//                 />
//               </div>
//             </div>
//           )}

//           {activeTab === 'kalender' && (
//             <CalendarView
//               events={calendarEvents}
//               focusDate={calendarFocusDate}
//               onOpenChat={() => handleTabChange('chat')}
//               onNavigateToTasks={() => handleTabChange('todo')}
//               simulateConflict={activeConflict}
//             />
//           )}

//           {activeTab === 'todo' && (
//             <TodoView
//               todoItems={todoItems}
//               onToggleTodo={toggleTodoItem}
//               onOpenChat={() => handleTabChange('chat')}
//               onOpenManualModal={() => setIsManualModalOpen(true)}
//               onNavigateToCalendar={() => handleTabChange('kalender')}
//               onDeleteTodo={handleDeleteTodo}
//             />
//           )}

//           {activeTab === 'profil' && (
//             <ProfileView onShowToast={showVerificationToast} />
//           )}
//         </main>

//         {/* Fixed Bottom Tab Navigation */}
//         <BottomNav
//           activeTab={activeTab}
//           onChangeTab={handleTabChange}
//           calendarCount={calendarEvents.length}
//           todoCount={todoItems.filter((t) => !t.completed).length}
//         />
//       </div>

//       {/* Manual Task Modal */}
//       <ManualTaskModal
//         isOpen={isManualModalOpen}
//         onClose={() => setIsManualModalOpen(false)}
//         onAddTask={handleAddManualTask}
//       />
//     </div>
//   );
// }
import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
// import { ModeUjiPanel } from './components/ModeUjiPanel';
import { BottomNav, TabType } from './components/BottomNav';
import { ChatView } from './components/ChatView';
import { CalendarView } from './components/CalendarView';
import { TodoView } from './components/TodoView';
import { HomeView } from './components/HomeView';
import { ProfileView } from './components/ProfileView';
import { ManualTaskModal } from './components/ManualTaskModal';
import { Bot, CircleCheck, FlaskConical } from 'lucide-react';

import {
  CONFLICT_EVENT,
  createSavedCalendarEvents,
  createSavedTodoItems,
  createSavedReminder,
  getConfirmationCardData,
} from './utils/scenarioData';
import {
  SCRIPT_STEPS,
  INITIAL_GREETING_TEXT,
  ambilChip,
  ChipItem,
} from './utils/scriptStateMachine';
import { evaluateVerifiedItems } from './utils/verificationEngine';
import { ChatMessage, CalendarEvent, TodoItem, ReminderItem, EventLog, EventType, DailySummary } from './types';

const INITIAL_TODOS: TodoItem[] = [
  {
    id: 'todo-default-1',
    title: 'Revisi Bab 2 proposal',
    deadline: 'Hari ini, 18.00',
    estimatedDuration: '60 menit',
    priority: 'Tinggi',
    category: 'Skripsi',
    completed: false,
    description: 'Perbaiki landasan teori sesuai catatan dosen pembimbing.',
    scheduledCalendar: {
      date: '2026-11-02',
      displayDate: 'Senin, 2 November 2026',
      startTime: '18.00',
      endTime: '19.00',
    },
  },
  {
    id: 'todo-default-2',
    title: 'Mengerjakan tugas statistik',
    deadline: 'Besok, 10.00',
    estimatedDuration: '45 menit',
    priority: 'Tinggi',
    category: 'Kuliah',
    completed: false,
    description: 'Selesaikan latihan regresi nomor 1–5.',
  },
  {
    id: 'todo-default-3',
    title: 'Membaca jurnal penelitian',
    deadline: 'Jumat, 20.00',
    estimatedDuration: '30 menit',
    priority: 'Sedang',
    category: 'Riset',
    completed: true,
    description: 'Buat catatan dari dua jurnal utama.',
  },
  {
    id: 'todo-default-4',
    title: 'Menyelesaikan presentasi kelompok',
    deadline: 'Sabtu, 14.00',
    estimatedDuration: '90 menit',
    priority: 'Rendah',
    category: 'Kelompok',
    completed: false,
    description: 'Finalisasi visual dan pembagian bagian presentasi.',
  },
];


const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'cal-default-1',
    title: 'Revisi Bab 2 proposal',
    date: '2026-11-02',
    displayDate: 'Senin, 2 November',
    startTime: '18.00',
    endTime: '19.00',
    category: 'Akademik',
    isStudySession: true,
    location: 'Meja Belajar',
    notes: 'Perbaiki landasan teori sesuai catatan dosen pembimbing.',
    relatedTodoId: 'todo-default-1',
  },
  {
    id: 'cal-default-2',
    title: 'Mengerjakan tugas statistik',
    date: '2026-11-03',
    displayDate: 'Selasa, 3 November',
    startTime: '10.00',
    endTime: '10.45',
    category: 'Kuliah',
    isStudySession: false,
    location: 'Ruang Kuliah',
    relatedTodoId: 'todo-default-2',
  },
];


type ChatMode = 'ai' | 'scenario';

interface PendingAiAction {
  action: string;
  actionData: Record<string, any>;
}

const getJakartaDateISO = (): string => {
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

const getJakartaTime = (): string => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());

  const hour = parts.find((part) => part.type === 'hour')?.value ?? '00';
  const minute = parts.find((part) => part.type === 'minute')?.value ?? '00';
  return `${hour}:${minute}`;
};

// Timestamp for real Rara AI conversations. Mode Uji keeps its simulated clock.
const getJakartaMessageTimestamp = (): string => `${getJakartaTime().replace(':', '.')} WIB`;

const toISODate = (value: unknown): string => {
  const raw = String(value ?? '').trim();
  const todayISO = getJakartaDateISO();

  if (!raw) return todayISO;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

  const normalized = raw.toLowerCase();
  const base = new Date(`${todayISO}T12:00:00`);

  if (normalized.includes('hari ini')) return todayISO;
  if (normalized.includes('besok')) {
    base.setDate(base.getDate() + 1);
    return toLocalISODate(base);
  }
  if (normalized.includes('lusa')) {
    base.setDate(base.getDate() + 2);
    return toLocalISODate(base);
  }

  const weekdayNames = [
    'minggu',
    'senin',
    'selasa',
    'rabu',
    'kamis',
    'jumat',
    'sabtu',
  ];
  const weekdayMatch = normalized.match(
    /\b(minggu|senin|selasa|rabu|kamis|jumat|sabtu)\b/
  );

  if (weekdayMatch) {
    const targetDay = weekdayNames.indexOf(weekdayMatch[1]);
    const currentDay = base.getDay();
    let difference = (targetDay - currentDay + 7) % 7;
    if (difference === 0) difference = 7;
    base.setDate(base.getDate() + difference);
    return toLocalISODate(base);
  }

  const monthNames: Record<string, number> = {
    januari: 1,
    februari: 2,
    maret: 3,
    april: 4,
    mei: 5,
    juni: 6,
    juli: 7,
    agustus: 8,
    september: 9,
    oktober: 10,
    november: 11,
    desember: 12,
  };
  const IndonesianDate = normalized.match(
    /\b(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)(?:\s+(\d{4}))?\b/
  );

  if (IndonesianDate) {
    const day = Number(IndonesianDate[1]);
    const month = monthNames[IndonesianDate[2]];
    const year = Number(IndonesianDate[3] || todayISO.slice(0, 4));
    const candidate = new Date(year, month - 1, day, 12);
    if (
      candidate.getFullYear() === year &&
      candidate.getMonth() === month - 1 &&
      candidate.getDate() === day
    ) {
      return toLocalISODate(candidate);
    }
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) return toLocalISODate(parsed);

  return todayISO;
};

const toLocalISODate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toDisplayDate = (isoDate: string): string => {
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
};

const toDisplayDateShort = (isoDate: string): string => {
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Jakarta',
  });
};

// Ambil tanggal dan jam deadline manual secara eksplisit.
// Parser ini mendahulukan tanggal numerik/bulan agar nama hari tidak
// menggeser tanggal ke minggu berikutnya.
const parseManualDeadline = (value: unknown): { date: string; time?: string } | null => {
  const raw = String(value ?? '').trim().toLowerCase();
  if (!raw) return null;

  let date: string | null = raw.match(/([0-9]{4}-[0-9]{2}-[0-9]{2})/)?.[1] ?? null;
  const monthMap: Record<string, string> = {
    jan: '01', januari: '01', feb: '02', februari: '02', mar: '03', maret: '03',
    apr: '04', april: '04', mei: '05', jun: '06', juni: '06', jul: '07', juli: '07',
    agu: '08', agustus: '08', sep: '09', september: '09', okt: '10', oktober: '10',
    nov: '11', november: '11', des: '12', desember: '12',
  };

  if (!date) {
    const match = raw.match(/\b(\d{1,2})\s+(jan(?:uari)?|feb(?:ruari)?|mar(?:et)?|apr(?:il)?|mei|jun(?:i)?|jul(?:i)?|agu(?:stus)?|sep(?:tember)?|okt(?:ober)?|nov(?:ember)?|des(?:ember)?)\s+(\d{4})\b/);
    if (match) {
      const day = Number(match[1]);
      const monthToken = match[2];
      const month = monthMap[monthToken] || monthMap[monthToken.slice(0, 3)];
      const year = Number(match[3]);
      const candidate = new Date(Date.UTC(year, Number(month) - 1, day, 12));
      if (month && candidate.getUTCFullYear() === year && candidate.getUTCMonth() + 1 === Number(month) && candidate.getUTCDate() === day) {
        date = `${year}-${month}-${String(day).padStart(2, '0')}`;
      }
    }
  }

  if (!date) {
    if (raw.includes('hari ini')) date = getJakartaDateISO();
    else if (raw.includes('besok') || raw.includes('lusa')) {
      const offset = raw.includes('lusa') ? 2 : 1;
      const [year, month, day] = getJakartaDateISO().split('-').map(Number);
      const base = new Date(Date.UTC(year, month - 1, day + offset, 12));
      date = `${base.getUTCFullYear()}-${String(base.getUTCMonth() + 1).padStart(2, '0')}-${String(base.getUTCDate()).padStart(2, '0')}`;
    }
  }

  if (!date) return null;
  const timeMatch = raw.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  const time = timeMatch
    ? `${String(Number(timeMatch[1])).padStart(2, '0')}.${timeMatch[2]}`
    : undefined;
  return { date, time };
};

const normalizeCalendarISODate = (value: unknown): string | null => {
  const raw = String(value ?? '').trim();
  const match = raw.match(/([0-9]{4}-[0-9]{2}-[0-9]{2})/);
  return match?.[1] ?? null;
};

const getManualDurationMinutes = (value: unknown): number => {
  const raw = String(value ?? '').toLowerCase();
  const match = raw.match(/(\d+(?:[.,]\d+)?)\s*(jam|menit)/);
  if (!match) return 60;
  const amount = Number(match[1].replace(',', '.'));
  return match[2] === 'jam' ? Math.round(amount * 60) : Math.round(amount);
};

const formatCalendarTime = (totalMinutes: number): string => {
  const safeMinutes = Math.max(0, Math.min(1439, totalMinutes));
  return `${String(Math.floor(safeMinutes / 60)).padStart(2, '0')}.${String(safeMinutes % 60).padStart(2, '0')}`;
};

const toUiTime = (value: unknown, fallback = '09.00'): string => {
  const raw = String(value ?? '').trim();
  const match = raw.match(/\b(\d{1,2})[:.](\d{2})\b/);
  if (!match) return fallback;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return fallback;

  return `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')}`;
};

const toApiTime = (value: string): string => value.replace('.', ':');

const addOneHour = (value: string): string => {
  const [hourText, minuteText] = value.replace('.', ':').split(':');
  const total = (Number(hourText) * 60 + Number(minuteText || 0) + 60) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}.${String(total % 60).padStart(2, '0')}`;
};

const normalizePriority = (value: unknown): TodoItem['priority'] => {
  const priority = String(value ?? '').toLowerCase();
  if (priority.includes('tinggi') || priority.includes('high')) return 'Tinggi';
  if (priority.includes('rendah') || priority.includes('low')) return 'Rendah';
  return 'Sedang';
};

const normalizeCalendarCategory = (value: unknown): CalendarEvent['category'] => {
  const category = String(value ?? '').toLowerCase();
  if (category.includes('ujian') || category.includes('kuis') || category.includes('exam')) return 'Ujian';
  if (category.includes('kuliah') || category.includes('kelas') || category.includes('lecture')) return 'Kuliah';
  if (category.includes('diskusi') || category.includes('rapat') || category.includes('meeting')) return 'Diskusi';
  if (category.includes('pribadi') || category.includes('personal')) return 'Pribadi';
  return 'Akademik';
};

const makeCalendarEvent = (data: Record<string, any>, relatedTodoId?: string): CalendarEvent => {
  const date = toISODate(data.date);
  const startTime = toUiTime(data.startTime || data.time, '09.00');
  const endTime = toUiTime(data.endTime, addOneHour(startTime));

  return {
    id: `ai-event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(data.title || 'Agenda baru'),
    date,
    displayDate: toDisplayDateShort(date),
    startTime,
    endTime,
    category: normalizeCalendarCategory(data.category),
    isStudySession: Boolean(data.isStudySession),
    location: data.location ? String(data.location) : undefined,
    notes: data.description ? String(data.description) : undefined,
    relatedTodoId,
  };
};

const makeTodoItem = (data: Record<string, any>): TodoItem => {
  // Pastikan tugas yang dibuat melalui Rara juga memiliki tanggal dan jam
  // deadline yang bisa dipakai oleh sistem pengingat otomatis.
  const rawDeadlineValue =
    data.deadline && !/belum ditentukan/i.test(String(data.deadline))
      ? data.deadline
      : data.date;
  const rawDeadline = String(rawDeadlineValue || '').trim();
  const parsedDeadline = parseManualDeadline(rawDeadline);

  const existingSchedule = data.scheduledCalendar;
  const scheduleDate =
    normalizeCalendarISODate(existingSchedule?.date) ||
    parsedDeadline?.date ||
    (rawDeadline ? toISODate(rawDeadline) : '');

  const plannedTimeMatches =
    String(data.plannedTime || '').match(/\b\d{1,2}[:.]\d{2}\b/g) || [];
  const plannedStartTime = plannedTimeMatches[0];
  const plannedEndTime =
    plannedTimeMatches.length > 1
      ? plannedTimeMatches[plannedTimeMatches.length - 1]
      : undefined;

  const endTimeValue =
    existingSchedule?.endTime ||
    data.deadlineTime ||
    data.dueTime ||
    parsedDeadline?.time ||
    data.endTime ||
    plannedEndTime ||
    data.time;
  const endTime = endTimeValue ? toUiTime(endTimeValue, '') : '';

  const startTimeValue =
    existingSchedule?.startTime ||
    data.startTime ||
    plannedStartTime ||
    endTime;
  const startTime = startTimeValue ? toUiTime(startTimeValue, endTime || '09.00') : '';

  const scheduledCalendar =
    scheduleDate && endTime
      ? {
          date: scheduleDate,
          displayDate: toDisplayDateShort(scheduleDate),
          startTime: startTime || endTime,
          endTime,
        }
      : undefined;

  return {
    id: `ai-todo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(data.title || 'Tugas baru'),
    deadline: String(rawDeadlineValue || 'Belum ditentukan'),
    estimatedDuration: String(data.estimatedDuration || 'Belum ditentukan'),
    priority: normalizePriority(data.priority),
    category: String(data.category || 'Kuliah'),
    completed: false,
    description: data.description ? String(data.description) : undefined,
    scheduledCalendar,
    source: 'rara',
  };
};


export default function App() {
  // Navigation: default starts at 'chat' or 'beranda'
  const [activeTab, setActiveTab] = useState<TabType>('chat');
  const [chatMode, setChatMode] = useState<ChatMode>('ai');
  const [isTestModeOpen, setIsTestModeOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [calendarFocusDate, setCalendarFocusDate] = useState<string | undefined>(undefined);

  // Toggle controls in UI
  const [simulateConflict, setSimulateConflict] = useState(false);
  const [simulateSaveFailure, setSimulateSaveFailure] = useState(false);
  const [simulatePriorityConfusion, setSimulatePriorityConfusion] = useState(false);

  // Locked configuration for current scenario run
  const [activeConflict, setActiveConflict] = useState(false);
  const [activePriority, setActivePriority] = useState(false);

  // Automatic Verification Engine States (Persists across scenario resets)
  const [verifiedIds, setVerifiedIds] = useState<Set<number>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Event Log Buffer (In-Memory)
  const eventLogsRef = useRef<EventLog[]>([]);

  // Application Data States (In-Memory)
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [todoItems, setTodoItems] = useState<TodoItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [routines, setRoutines] = useState<Array<{ id: string; title: string; time: string; recurrence: string; active: boolean }>>([]);
  const [pendingAiAction, setPendingAiAction] = useState<PendingAiAction | null>(null);
  const [hasSaved, setHasSaved] = useState(false);
  const [customTimeSlot, setCustomTimeSlot] = useState<string | undefined>(undefined);

  // A Beranda prompt is copied into the chat composer, not sent automatically.
  const [chatDraft, setChatDraft] = useState('');
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [isDailySummaryLoading, setIsDailySummaryLoading] = useState(false);
  const dailySummaryRequestRef = useRef(0);
  const [clockNow, setClockNow] = useState(() => ({
    date: getJakartaDateISO(),
    time: getJakartaTime(),
  }));

  useEffect(() => {
    const updateJakartaClock = () => {
      setClockNow({ date: getJakartaDateISO(), time: getJakartaTime() });
    };
    updateJakartaClock();
    const timer = window.setInterval(updateJakartaClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Simulation Clock Tracker (Single number variable: menitSimulasi initialized to 960 = 16.00 WIB)
  const menitSimulasiRef = useRef<number>(960);
  const [, setMenitSimulasi] = useState<number>(960);

  const formatMenit = (menit: number): string => {
    let m = Number(menit);
    if (isNaN(m) || typeof m !== 'number') {
      m = 960;
    }
    const hours = Math.floor(m / 60) % 24;
    const mins = m % 60;
    const hStr = hours.toString().padStart(2, '0');
    const mStr = mins.toString().padStart(2, '0');
    return `${hStr}.${mStr} WIB`;
  };

  /**
   * Generates timestamp for message bubble: increments menitSimulasi by +1 min and returns "HH.MM WIB".
   */
  const jamPesan = (): string => {
    let current = menitSimulasiRef.current;
    if (typeof current !== 'number' || isNaN(current)) {
      current = 960;
    }
    const next = current + 1;
    menitSimulasiRef.current = next;
    setMenitSimulasi(next);
    return formatMenit(next);
  };

  // State Machine Step Tracker: 'S1', 'S2', 'S3', 'P8', 'P10', 'K1', 'K3', 'K5', 'K7', 'END'
  const [currentStepId, setCurrentStepId] = useState<string>('S1');

  // Save Failure / Retry state
  const [isFailedSaveState, setIsFailedSaveState] = useState(false);

  // Processing & Lock State
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusIndicatorText, setStatusIndicatorText] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const aiMessagesRef = useRef<ChatMessage[]>([]);
  const [quickReplies, setQuickReplies] = useState<ChipItem[]>([]);

  const isScenarioFinished = currentStepId === 'END';

  // Event Logger Function: catat(namaEvent, data)
  const catat = (type: EventType, data?: any) => {
    const newLog: EventLog = {
      id: `evt-${Date.now()}-${Math.random()}`,
      type,
      timestamp: chatMode === 'ai' ? getJakartaMessageTimestamp() : formatMenit(menitSimulasiRef.current),
      data,
    };

    eventLogsRef.current.push(newLog);

    // Evaluate rules after new event
    const currentState = { calendarEvents, todoItems, reminders };
    setVerifiedIds((prevVerified) => {
      const nextVerified = evaluateVerifiedItems(eventLogsRef.current, currentState, prevVerified);

      // Check for newly verified items to display Toast
      nextVerified.forEach((id) => {
        if (!prevVerified.has(id)) {
          showVerificationToast(`Item #${id} terverifikasi ✓`);
        }
      });

      return nextVerified;
    });
  };

  const showVerificationToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3000);
  };

  const handleTabChange = (newTab: TabType) => {
    setActiveTab(newTab);
    catat('tab_dibuka', { nama: newTab });
  };

  const buildAppContext = () => ({
    tasks: todoItems.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      category: task.category,
      deadline: task.deadline,
      priority: task.priority,
      estimatedDuration: task.estimatedDuration,
      completed: task.completed,
      scheduledCalendar: task.scheduledCalendar,
    })),
    events: calendarEvents.map((event) => ({
      id: event.id,
      title: event.title,
      date: event.date,
      displayDate: event.displayDate,
      startTime: toApiTime(event.startTime),
      endTime: toApiTime(event.endTime),
      category: event.category,
      location: event.location,
      description: event.notes,
      relatedTodoId: event.relatedTodoId,
    })),
    routines,
    reminders: reminders.map((reminder) => ({
      id: reminder.id,
      title: reminder.title,
      date: reminder.date,
      time: reminder.time,
      status: reminder.active ? 'active' : 'inactive',
    })),
    currentDate: getJakartaDateISO(),
    currentTime: getJakartaTime(),
  });

  const buildClientFallbackDailySummary = (): DailySummary | null => {
    const pendingTasks = todoItems
      .filter((task) => !task.completed)
      .sort((left, right) => {
        const priorityRank = (priority: string) =>
          priority === 'Tinggi' ? 0 : priority === 'Sedang' ? 1 : 2;
        return priorityRank(left.priority) - priorityRank(right.priority);
      });

    const focusTask = pendingTasks[0];
    if (focusTask) {
      const relatedEvent = calendarEvents.find(
        (event) =>
          event.relatedTodoId === focusTask.id ||
          event.title.trim().toLowerCase() === focusTask.title.trim().toLowerCase()
      );
      const schedule = relatedEvent
        ? `${relatedEvent.displayDate} · ${relatedEvent.startTime}–${relatedEvent.endTime}`
        : 'Belum dijadwalkan';

      return {
        headline: `Mulai dari ${focusTask.title}.`,
        summary: `Tugas ini masih belum selesai dan memiliki prioritas ${focusTask.priority.toLowerCase()}. Rara menyarankan agar kamu memulai dari satu bagian yang paling jelas terlebih dahulu.`,
        firstStep:
          focusTask.description?.trim() ||
          `Buka kembali instruksi ${focusTask.title.toLowerCase()} dan tentukan bagian pertama yang akan dikerjakan.`,
        duration: focusTask.estimatedDuration || 'Belum ditentukan',
        schedule,
        taskTitle: focusTask.title,
        prompt: `Rara, bantu aku mulai mengerjakan ${focusTask.title}. Susun langkah pertama berdasarkan detail tugas dan jadwalku.`,
        source: 'fallback',
      };
    }

    const nextEvent = calendarEvents[0];
    if (nextEvent) {
      return {
        headline: `Siapkan agenda ${nextEvent.title}.`,
        summary: 'Belum ada tugas aktif di To-Do List. Kamu bisa mulai dengan menyiapkan kebutuhan untuk agenda berikutnya.',
        firstStep: `Periksa kembali detail dan perlengkapan untuk ${nextEvent.title.toLowerCase()}.`,
        duration: 'Belum ditentukan',
        schedule: `${nextEvent.displayDate} · ${nextEvent.startTime}–${nextEvent.endTime}`,
        taskTitle: nextEvent.title,
        prompt: `Rara, bantu aku mempersiapkan agenda ${nextEvent.title}.`,
        source: 'fallback',
      };
    }

    return null;
  };

  const handleAskRara = (prompt: string) => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) return;
    setChatDraft(trimmedPrompt);
    handleTabChange('chat');
  };

  /**
   * Unified Scenario Initialization and Reset Function
   * Guarantees identical behavior on initial load and when "Ulangi skenario" is clicked.
   */
  const mulaiSkenario = (conflictVal: boolean, priorityVal: boolean) => {
    setActiveConflict(conflictVal);
    setActivePriority(priorityVal);

    setCurrentStepId('S1');
    setHasSaved(false);
    setIsFailedSaveState(false);
    setCustomTimeSlot(undefined);
    setIsProcessing(false);
    setStatusIndicatorText(null);
    menitSimulasiRef.current = 960;
    setMenitSimulasi(960);

    // Render ONLY Rara's initial greeting at 16.00 WIB
    setMessages([
      {
        id: `initial-greeting-${Date.now()}`,
        sender: 'rara',
        text: INITIAL_GREETING_TEXT,
        timestamp: '16.00 WIB',
      },
    ]);

    // First chip calculated via ambilChip
    const firstChips = ambilChip('S1', {
      hasConflict: conflictVal,
      hasPriority: priorityVal,
      isSaveFailedState: false,
    });
    setQuickReplies(firstChips);

    // Calendar state initialization
    if (conflictVal) {
      setCalendarEvents([CONFLICT_EVENT, ...INITIAL_CALENDAR_EVENTS]);
    } else {
      setCalendarEvents([...INITIAL_CALENDAR_EVENTS]);
    }
    setTodoItems([...INITIAL_TODOS]);
    setReminders([]);

    setActiveTab('chat');

    catat('skenario_diulang', { conflict: conflictVal, priority: priorityVal });
  };

  // Initialize the app in free-chat AI mode. Scenario data remains available
  // and is reset only when the user explicitly switches to Mode Uji.
  useEffect(() => {
    const initialAiMessages: ChatMessage[] = [
      {
        id: `initial-greeting-${Date.now()}`,
        sender: 'rara',
        text: INITIAL_GREETING_TEXT,
        timestamp: getJakartaMessageTimestamp(),
      },
    ];

    aiMessagesRef.current = initialAiMessages;
    setMessages(initialAiMessages);

    // Live AI mode starts from today's actual WIB date, not the old demo date.
    const todayISO = getJakartaDateISO();
    const tomorrowDate = new Date(`${todayISO}T12:00:00Z`);
    tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
    const tomorrowISO = tomorrowDate.toISOString().slice(0, 10);

    const liveInitialEvents = INITIAL_CALENDAR_EVENTS.map((event) => {
      if (event.id === 'cal-default-1') {
        return { ...event, date: todayISO, displayDate: toDisplayDateShort(todayISO) };
      }
      if (event.id === 'cal-default-2') {
        return { ...event, date: tomorrowISO, displayDate: toDisplayDateShort(tomorrowISO) };
      }
      return event;
    });

    const liveInitialTodos = INITIAL_TODOS.map((task) => {
      if (task.id === 'todo-default-1' && task.scheduledCalendar) {
        return {
          ...task,
          scheduledCalendar: {
            ...task.scheduledCalendar,
            date: todayISO,
            displayDate: toDisplayDateShort(todayISO),
          },
        };
      }
      return task;
    });

    setCalendarEvents(liveInitialEvents);
    setTodoItems(liveInitialTodos);
    setReminders([]);
  }, []);

  useEffect(() => {
    if (chatMode === 'ai') {
      aiMessagesRef.current = messages;
    }
  }, [messages, chatMode]);

  useEffect(() => {
    const context = buildAppContext();
    const hasDashboardData =
      context.tasks.length > 0 ||
      context.events.length > 0 ||
      context.routines.length > 0 ||
      context.reminders.length > 0;

    if (!hasDashboardData) {
      setDailySummary(null);
      setIsDailySummaryLoading(false);
      return;
    }

    const controller = new AbortController();
    const requestId = ++dailySummaryRequestRef.current;
    setIsDailySummaryLoading(true);

    fetch('/api/daily-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ context }),
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(result?.error || `Ringkasan gagal dimuat (${response.status}).`);
        }
        return result;
      })
      .then((result) => {
        if (requestId !== dailySummaryRequestRef.current) return;
        if (!result || typeof result.headline !== 'string' || typeof result.summary !== 'string') {
          throw new Error('Format ringkasan dari server tidak valid.');
        }

        setDailySummary({
          headline: result.headline,
          summary: result.summary,
          firstStep: typeof result.firstStep === 'string' ? result.firstStep : 'Tinjau tugas yang perlu diselesaikan terlebih dahulu.',
          duration: typeof result.duration === 'string' ? result.duration : 'Belum ditentukan',
          schedule: typeof result.schedule === 'string' ? result.schedule : 'Belum dijadwalkan',
          taskTitle: typeof result.taskTitle === 'string' ? result.taskTitle : undefined,
          prompt: typeof result.prompt === 'string' ? result.prompt : undefined,
          source: result.source === 'gemini' ? 'gemini' : 'fallback',
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.warn('[RuangRencana] Gagal memuat ringkasan Rara:', error);
        setDailySummary(buildClientFallbackDailySummary());
      })
      .finally(() => {
        if (requestId === dailySummaryRequestRef.current) {
          setIsDailySummaryLoading(false);
        }
      });

    return () => controller.abort();
  }, [todoItems, calendarEvents, reminders, routines, clockNow.date]);

  const handleChatModeChange = (nextMode: ChatMode) => {
    if (nextMode === chatMode) return;

    // Keep the free-chat conversation safe before temporarily entering Mode Uji.
    if (chatMode === 'ai' && nextMode === 'scenario') {
      aiMessagesRef.current = messages;
    }

    setChatMode(nextMode);
    setPendingAiAction(null);
    setQuickReplies([]);
    setIsProcessing(false);
    setStatusIndicatorText(null);

    if (nextMode === 'scenario') {
      setChatDraft('');
      eventLogsRef.current = [];
      mulaiSkenario(simulateConflict, simulatePriorityConfusion);
      return;
    }

    // Return to the same Rara AI chat instead of starting a blank conversation.
    setCurrentStepId('S1');
    setIsFailedSaveState(false);
    menitSimulasiRef.current = 960;
    setMenitSimulasi(960);

    const restoredAiMessages =
      aiMessagesRef.current.length > 0
        ? aiMessagesRef.current
        : [
            {
              id: `ai-greeting-${Date.now()}`,
              sender: 'rara' as const,
              text: INITIAL_GREETING_TEXT,
              timestamp: getJakartaMessageTimestamp(),
            },
          ];

    setMessages(restoredAiMessages);
    setIsTestModeOpen(false);
  };

  // Detect whether toggles were changed in the middle of a running scenario
  const isMidConversation = currentStepId !== 'S1';
  const conflictNeedsReset = isMidConversation && simulateConflict !== activeConflict;
  const priorityNeedsReset = isMidConversation && simulatePriorityConfusion !== activePriority;

  const handleResetProgress = () => {
    eventLogsRef.current = [];
    setVerifiedIds(new Set());
    mulaiSkenario(simulateConflict, simulatePriorityConfusion);
    showVerificationToast('Progres pengujian telah di-reset');
  };

  const handleResetScenario = () => {
    mulaiSkenario(simulateConflict, simulatePriorityConfusion);
  };

  // Toggle handlers
  const handleToggleConflict = (val: boolean) => {
    setSimulateConflict(val);
    catat('toggle_berubah', { name: 'bentrok', value: val });
    if (!isMidConversation) {
      mulaiSkenario(val, simulatePriorityConfusion);
    }
  };

  const handleTogglePriorityConfusion = (val: boolean) => {
    setSimulatePriorityConfusion(val);
    catat('toggle_berubah', { name: 'priority', value: val });
    if (!isMidConversation) {
      mulaiSkenario(simulateConflict, val);
    }
  };

  const handleToggleSaveFailure = (val: boolean) => {
    setSimulateSaveFailure(val);
    catat('toggle_berubah', { name: 'gagal_simpan', value: val });
  };

  // Execute Save (K5 / K6 / K6_GAGAL)
  const executeSave = () => {
    if (isProcessing) return;
    if (isScenarioFinished) return;
    catat('simpan_ditekan', {});

    setIsProcessing(true);

    if (simulateSaveFailure) {
      setIsFailedSaveState(true);
      catat('simpan_gagal', {});
      setCurrentStepId('K6_GAGAL');

      setTimeout(() => {
        setIsProcessing(false);
        const raraTs = jamPesan();
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'rara',
            text: 'Maaf, sepertinya ada kendala saat menyimpan rencanamu. Belum ada perubahan yang berhasil disimpan. Tenang, detail rencanamu masih ada di percakapan ini. Mau coba simpan lagi?',
            timestamp: raraTs,
            isErrorNotice: true,
            hasRetryButton: true,
          },
        ]);

        const retryChips = ambilChip('K6_GAGAL', {
          hasConflict: activeConflict,
          hasPriority: activePriority,
          isSaveFailedState: true,
        });
        setQuickReplies(retryChips);
      }, 800);
    } else {
      // Successful Save
      setIsFailedSaveState(false);
      const events = createSavedCalendarEvents(activeConflict, activePriority, customTimeSlot);
      const todos = createSavedTodoItems(activePriority, activeConflict, customTimeSlot);
      const reminder = createSavedReminder(activeConflict, customTimeSlot);

      setCalendarEvents(events);
      setTodoItems((prev) => {
        const filtered = prev.filter(
          (t) => !todos.some((st) => st.id === t.id || st.title.toLowerCase().includes('revisi bab 2'))
        );
        return [...todos, ...filtered];
      });
      setReminders([reminder]);
      setHasSaved(true);

      catat('simpan_berhasil', { calendarEvents: events, todoItems: todos, reminders: [reminder] });

      const reminderTime = activeConflict ? '19.45' : '18.45';
      const successText = `Siap, semuanya berhasil disimpan! Tugas revisi Bab 2 ${
        activePriority ? 'dan belajar kuis ' : ''
      }sudah masuk ke To-Do List, jadwal pengerjaannya sudah tercatat di Kalender, dan pengingat sudah diatur pukul ${reminderTime}. Semoga revisinya lancar, ya! Jangan lupa istirahat juga. 😊`;

      setTimeout(() => {
        setIsProcessing(false);
        const raraTs = jamPesan();
        setMessages((prev) => [
          ...prev,
          {
            id: `success-${Date.now()}`,
            sender: 'rara',
            text: successText,
            timestamp: raraTs,
          },
        ]);
        setCurrentStepId('K7');

        const k7Chips = ambilChip('K7', {
          hasConflict: activeConflict,
          hasPriority: activePriority,
          isSaveFailedState: false,
        });
        setQuickReplies(k7Chips);
      }, 800);
    }
  };

  const handleRetrySave = () => {
    catat('coba_lagi_ditekan', {});
    executeSave();
  };

  const handleModifyNotice = () => {
    if (isProcessing || isScenarioFinished) return;
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      const raraTs = jamPesan();
      setMessages((prev) => [
        ...prev,
        {
          id: `modify-notice-${Date.now()}`,
          sender: 'rara',
          text: 'Baik, bagian mana yang mau diubah?',
          timestamp: raraTs,
        },
      ]);
    }, 600);
  };

  const handleUpdateConfirmationSlot = (newSlot: string) => {
    setCustomTimeSlot(newSlot);
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.confirmationCard) {
          return {
            ...msg,
            confirmationCard: getConfirmationCardData(activeConflict, activePriority, newSlot),
          };
        }
        return msg;
      })
    );
  };

  // Existing keyword/state-machine engine is retained for Mode Uji.
  const handleScenarioMessage = (userText: string) => {
    if (isProcessing || isScenarioFinished) return;

    catat('user_kirim', { idLangkah: currentStepId, text: userText });

    const userTs = jamPesan();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: userTs,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuickReplies([]);
    setIsProcessing(true);

    const stepDef = SCRIPT_STEPS[currentStepId];
    if (!stepDef) {
      setIsProcessing(false);
      return;
    }

    const lowerText = userText.toLowerCase();
    const isKeywordMatched = stepDef.keywords.some((kw) => lowerText.includes(kw));

    if (currentStepId === 'K5' || currentStepId === 'K6_GAGAL') {
      if (isKeywordMatched) {
        if (currentStepId === 'K6_GAGAL') {
          catat('coba_lagi_ditekan', {});
        }
        executeSave();
        return;
      }
    }

    if (isKeywordMatched) {
      let resolvedNextStepId = stepDef.nextStepId;
      if (currentStepId === 'S3' && stepDef.nextStepId === 'BRANCH_PATH') {
        resolvedNextStepId = activePriority ? 'P8' : 'K1';
      }

      const hasStatusIndicator = Boolean(stepDef.statusIndicator);
      if (hasStatusIndicator) {
        setStatusIndicatorText(stepDef.statusIndicator || null);
      }

      const statusDelay = hasStatusIndicator ? 800 : 0;

      setTimeout(() => {
        setStatusIndicatorText(null);

        setTimeout(() => {
          setIsProcessing(false);

          const raraTs = jamPesan();

          const raraText = stepDef.raraResponse({
            hasConflict: activeConflict,
            hasPriority: activePriority,
            customSlot: customTimeSlot,
          });

          const confirmationCardData = stepDef.showConfirmationCard
            ? getConfirmationCardData(activeConflict, activePriority, customTimeSlot)
            : undefined;

          if (confirmationCardData) {
            catat('kartu_tampil', { data: confirmationCardData });
          }

          catat('rara_balas', { idLangkah: currentStepId, text: raraText });

          // Check if this step finishes the scenario (K7 -> END)
          if (resolvedNextStepId === 'END') {
            const systemTs = jamPesan();

            setMessages((prev) => [
              ...prev,
              {
                id: `rara-${Date.now()}`,
                sender: 'rara',
                text: raraText,
                timestamp: raraTs,
              },
              {
                id: `system-end-${Date.now()}`,
                sender: 'system',
                text: 'Skenario selesai. Tekan Ulangi skenario untuk mengulang dari awal.',
                timestamp: systemTs,
                isSystemBubble: true,
              },
            ]);

            setCurrentStepId('END');
            setQuickReplies([]);
            catat('skenario_selesai', {});
          } else {
            setMessages((prev) => [
              ...prev,
              {
                id: `rara-${Date.now()}`,
                sender: 'rara',
                text: raraText,
                timestamp: raraTs,
                confirmationCard: confirmationCardData,
              },
            ]);

            setCurrentStepId(resolvedNextStepId);

            const nextChips = ambilChip(resolvedNextStepId, {
              hasConflict: activeConflict,
              hasPriority: activePriority,
              isSaveFailedState: false,
            });
            setQuickReplies(nextChips);
          }
        }, 800);
      }, statusDelay);
    } else {
      // Keyword fallback match failure
      catat('fallback_tampil', { idLangkah: currentStepId });

      setTimeout(() => {
        setIsProcessing(false);

        const fallbackTs = jamPesan();

        const fallbackMessage = `Maaf, aku belum paham maksudmu. Bisa kamu jelaskan lagi?\n\n${stepDef.repeatQuestion(
          {
            hasConflict: activeConflict,
            hasPriority: activePriority,
            customSlot: customTimeSlot,
          }
        )}`;

        setMessages((prev) => [
          ...prev,
          {
            id: `fallback-${Date.now()}`,
            sender: 'rara',
            text: fallbackMessage,
            timestamp: fallbackTs,
          },
        ]);

        const currentChips = ambilChip(currentStepId, {
          hasConflict: activeConflict,
          hasPriority: activePriority,
          isSaveFailedState: isFailedSaveState,
        });
        setQuickReplies(currentChips);
      }, 800);
    }
  };


  const applyAiAction = (action: string, actionData: Record<string, any>) => {
    switch (action) {
      case 'add_task': {
        const task = makeTodoItem(actionData);
        setTodoItems((prev) => [task, ...prev]);
        catat('tugas_ditambah', {
          judul: task.title,
          deadline: task.deadline,
          sumber: 'rara-ai',
        });
        showVerificationToast(`Tugas "${task.title}" ditambahkan ke To-Do List`);
        break;
      }

      case 'add_event': {
        const event = makeCalendarEvent(actionData);
        setCalendarEvents((prev) => [...prev, event].sort((a, b) =>
          a.date === b.date
            ? a.startTime.localeCompare(b.startTime)
            : a.date.localeCompare(b.date)
        ));
        showVerificationToast(`Agenda "${event.title}" ditambahkan ke Kalender`);
        break;
      }

      case 'add_routine': {
        const routine = {
          id: `ai-routine-${Date.now()}`,
          title: String(actionData.title || 'Rutinitas baru'),
          time: toUiTime(actionData.time),
          recurrence: String(actionData.recurrence || 'Setiap Hari'),
          active: true,
        };
        setRoutines((prev) => [...prev, routine]);
        showVerificationToast(`Rutinitas "${routine.title}" ditambahkan`);
        break;
      }

      case 'set_reminder': {
        const date = toISODate(actionData.date);
        const reminder: ReminderItem = {
          id: `ai-reminder-${Date.now()}`,
          title: String(actionData.title || 'Pengingat baru'),
          date: toDisplayDateShort(date),
          time: `${toUiTime(actionData.time)} WIB`,
          active: true,
          notes: 'Dibuat melalui Rara AI',
        };
        setReminders((prev) => [...prev, reminder]);
        showVerificationToast(`Pengingat "${reminder.title}" berhasil dibuat`);
        break;
      }

      case 'suggest_plan': {
        const items = Array.isArray(actionData.items) ? actionData.items : [];
        const newEvents: CalendarEvent[] = [];
        const newTasks: TodoItem[] = [];

        items.forEach((item: Record<string, any>) => {
          if (!item || !item.title) return;

          if (item.type === 'event') {
            newEvents.push(makeCalendarEvent(item));
          } else if (item.type === 'task') {
            newTasks.push(makeTodoItem(item));
          }
        });

        if (newEvents.length) {
          setCalendarEvents((prev) =>
            [...prev, ...newEvents].sort((a, b) =>
              a.date === b.date
                ? a.startTime.localeCompare(b.startTime)
                : a.date.localeCompare(b.date)
            )
          );
        }

        if (newTasks.length) {
          setTodoItems((prev) => [...newTasks, ...prev]);
          newTasks.forEach((task) =>
            catat('tugas_ditambah', {
              judul: task.title,
              deadline: task.deadline,
              sumber: 'rara-ai-plan',
            })
          );
        }

        showVerificationToast(
          `Rencana diterapkan: ${newEvents.length} agenda dan ${newTasks.length} tugas`
        );
        break;
      }

      case 'complete_task': {
        const targetId = actionData.taskId ? String(actionData.taskId) : '';
        const targetTitle = String(actionData.taskTitle || '').toLowerCase().trim();
        const taskExists = todoItems.some((task) =>
          targetId
            ? task.id === targetId
            : task.title.toLowerCase().trim() === targetTitle
        );

        setTodoItems((prev) =>
          prev.map((task) => {
            const matches = targetId
              ? task.id === targetId
              : task.title.toLowerCase().trim() === targetTitle;
            if (!matches) return task;
            return { ...task, completed: true, completedAt: getJakartaTime() };
          })
        );

        showVerificationToast(
          taskExists ? 'Status tugas diperbarui menjadi selesai' : 'Tugas tidak ditemukan'
        );
        break;
      }

      case 'reschedule_task': {
        const targetId = actionData.targetId ? String(actionData.targetId) : '';
        const targetTitle = String(actionData.targetTitle || '').toLowerCase().trim();
        const targetType = String(actionData.targetType || 'task');

        if (targetType === 'event') {
          setCalendarEvents((prev) =>
            prev.map((event) => {
              const matches = targetId
                ? event.id === targetId
                : event.title.toLowerCase().trim() === targetTitle;
              if (!matches) return event;

              const date = actionData.newDate ? toISODate(actionData.newDate) : event.date;
              return {
                ...event,
                date,
                displayDate: toDisplayDateShort(date),
                startTime: actionData.newStartTime
                  ? toUiTime(actionData.newStartTime)
                  : event.startTime,
                endTime: actionData.newEndTime
                  ? toUiTime(actionData.newEndTime)
                  : event.endTime,
              };
            })
          );
        } else {
          setTodoItems((prev) =>
            prev.map((task) => {
              const matches = targetId
                ? task.id === targetId
                : task.title.toLowerCase().trim() === targetTitle;
              if (!matches) return task;

              const nextTask = {
                ...task,
                deadline: actionData.newDeadline
                  ? String(actionData.newDeadline)
                  : task.deadline,
              };

              if (actionData.newDate || actionData.newStartTime || actionData.newEndTime) {
                const date = actionData.newDate
                  ? toISODate(actionData.newDate)
                  : task.scheduledCalendar?.date || getJakartaDateISO();
                const startTime = actionData.newStartTime
                  ? toUiTime(actionData.newStartTime)
                  : task.scheduledCalendar?.startTime || '09.00';
                const endTime = actionData.newEndTime
                  ? toUiTime(actionData.newEndTime)
                  : task.scheduledCalendar?.endTime || addOneHour(startTime);

                nextTask.scheduledCalendar = {
                  date,
                  displayDate: toDisplayDate(date),
                  startTime,
                  endTime,
                };
              }

              return nextTask;
            })
          );
        }

        showVerificationToast('Perubahan jadwal berhasil diterapkan');
        break;
      }

      case 'prioritize_tasks': {
        const recommendations = Array.isArray(actionData.recommendedOrder)
          ? actionData.recommendedOrder
          : [];

        setTodoItems((prev) =>
          prev.map((task) => {
            const recommendation = recommendations.find((item: any) =>
              item.taskId
                ? item.taskId === task.id
                : String(item.title || '').toLowerCase().trim() === task.title.toLowerCase().trim()
            );
            return recommendation
              ? { ...task, priority: normalizePriority(recommendation.priority) }
              : task;
          })
        );
        showVerificationToast('Prioritas tugas diperbarui');
        break;
      }

      case 'break_down_task': {
        const parentTitle = String(actionData.parentTask || 'Tugas utama');
        const parentId = actionData.taskId ? String(actionData.taskId) : '';
        const parent = todoItems.find((task) =>
          parentId
            ? task.id === parentId
            : task.title.toLowerCase().trim() === parentTitle.toLowerCase().trim()
        );
        const subtasks = Array.isArray(actionData.subtasks) ? actionData.subtasks : [];

        const additions: TodoItem[] = subtasks
          .filter((title: unknown) => typeof title === 'string' && title.trim())
          .map((title: string) =>
            makeTodoItem({
              title: title.trim(),
              deadline: actionData.deadline || parent?.deadline || 'Belum ditentukan',
              estimatedDuration: 'Belum ditentukan',
              priority: parent?.priority || 'Sedang',
              category: actionData.category || parent?.category || 'Kuliah',
              description: `Subtugas dari: ${parentTitle}`,
            })
          );

        if (additions.length) {
          setTodoItems((prev) => [...additions, ...prev]);
          showVerificationToast(`${additions.length} subtugas ditambahkan`);
        }
        break;
      }

      case 'daily_review':
      case 'clarification':
      case 'close_conversation':
      default:
        // These actions only produce a conversational response and do not mutate app data.
        break;
    }
  };

  const handleAiMessage = async (userText: string) => {
    if (isProcessing || !userText.trim()) return;

    catat('user_kirim', { mode: 'ai', text: userText });

    const userTs = getJakartaMessageTimestamp();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: userTs,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuickReplies([]);
    setIsProcessing(true);

    const history = messages
      .filter((message) => message.sender === 'user' || message.sender === 'rara')
      .slice(-12)
      .map((message) => ({
        role: message.sender === 'user' ? 'user' : 'assistant',
        content: message.text,
      }));

    const context = buildAppContext();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userText,
          history,
          context,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error || `Permintaan ke server gagal (${response.status}).`
        );
      }

      const reply =
        typeof result?.reply === 'string' && result.reply.trim()
          ? result.reply.trim()
          : 'Maaf, aku belum menerima jawaban yang bisa ditampilkan. Coba kirim pesan sekali lagi.';

      const source = response.headers.get('X-RuangRencana-AI') || 'unknown';
      const raraTs = getJakartaMessageTimestamp();
      const declined = /\b(batal|batalkan|tidak jadi|jangan simpan|jangan terapkan)\b/i.test(userText);

      setMessages((prev) => [
        ...prev,
        {
          id: `rara-ai-${Date.now()}`,
          sender: 'rara',
          text: reply,
          timestamp: raraTs,
        },
      ]);

      catat('rara_balas', {
        mode: 'ai',
        source,
        text: reply,
        action: result?.action || null,
      });

      if (source !== 'gemini') {
        showVerificationToast(
          source === 'fallback-no-api-key'
            ? 'Gemini belum terkonfigurasi; Rara menggunakan respons cadangan.'
            : 'Gemini sedang tidak tersedia; Rara menggunakan respons cadangan.'
        );

        // Do not apply data-changing actions from a fallback response.
        if (declined) {
          setPendingAiAction(null);
          setQuickReplies([]);
        } else if (pendingAiAction) {
          setQuickReplies([
            {
              label: 'Coba konfirmasi lagi',
              value: 'Iya, saya setuju. Silakan terapkan rencana yang tadi.',
            },
            {
              label: 'Batalkan rencana',
              value: 'Tidak, batalkan rencana tersebut.',
            },
          ]);
        }
        return;
      }

      if (declined) {
        setPendingAiAction(null);
        setQuickReplies([]);
      } else if (
        result?.requiresConfirmation === true &&
        typeof result?.action === 'string' &&
        result?.actionData &&
        typeof result.actionData === 'object'
      ) {
        setPendingAiAction({
          action: result.action,
          actionData: result.actionData,
        });
        setQuickReplies([
          {
            label: 'Ya, setuju. Terapkan rencana ini',
            value: 'Iya, saya setuju. Silakan terapkan rencana tersebut.',
          },
          {
            label: 'Belum, saya ingin mengubahnya',
            value: 'Belum, saya ingin mengubah rencana ini dulu.',
          },
        ]);
      } else {
        if (
          typeof result?.action === 'string' &&
          result?.actionData &&
          typeof result.actionData === 'object'
        ) {
          applyAiAction(result.action, result.actionData);
        }

        setPendingAiAction(null);
        setQuickReplies([]);
      }

    } catch (error) {
      const errorText =
        error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.';

      const errorTimestamp = getJakartaMessageTimestamp();
      setMessages((prev) => [
        ...prev,
        {
          id: `rara-error-${Date.now()}`,
          sender: 'rara',
          text: `Maaf, aku belum berhasil menghubungi server RuangRencana. ${errorText} Periksa koneksi dan coba lagi, ya.`,
          timestamp: errorTimestamp,
          isErrorNotice: true,
        },
      ]);

      showVerificationToast('Koneksi ke backend gagal');
      if (pendingAiAction) {
        setQuickReplies([
          {
            label: 'Coba lagi',
            value: 'Iya, saya setuju. Silakan terapkan rencana yang tadi.',
          },
          {
            label: 'Batalkan',
            value: 'Tidak, batalkan rencana tersebut.',
          },
        ]);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendMessage = (userText: string) => {
    if (chatMode === 'scenario') {
      handleScenarioMessage(userText);
      return;
    }

    void handleAiMessage(userText);
  };


  const toggleTodoItem = (id: string) => {
    setTodoItems((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTodo = (id: string) => {
    setTodoItems((prev) => prev.filter((t) => t.id !== id));
    setCalendarEvents((prev) => prev.filter((e) => e.relatedTodoId !== id));
    showVerificationToast('Tugas berhasil dihapus');
  };

  const handleAddManualTask = (newTask: TodoItem) => {
    const parsedDeadline = parseManualDeadline(newTask.deadline);
    const existingSchedule = newTask.scheduledCalendar;

    // Deadline adalah sumber tanggal utama. Ini mencegah agenda manual
    // masuk ke tanggal sebelumnya hanya karena perhitungan jam/UTC.
    const scheduleDate =
      parsedDeadline?.date || normalizeCalendarISODate(existingSchedule?.date) || getJakartaDateISO();
    const endTime = parsedDeadline?.time || existingSchedule?.endTime || '23.59';
    const [endHour, endMinute] = endTime.replace(':', '.').split('.').map(Number);
    const deadlineMinutes = (Number.isFinite(endHour) ? endHour : 23) * 60 +
      (Number.isFinite(endMinute) ? endMinute : 59);
    const durationMinutes = getManualDurationMinutes(newTask.estimatedDuration);
    const computedStartTime = formatCalendarTime(deadlineMinutes - durationMinutes);
    const existingScheduleDate = normalizeCalendarISODate(existingSchedule?.date);
    const startTime =
      existingSchedule && existingScheduleDate === scheduleDate
        ? existingSchedule.startTime
        : computedStartTime;

    const schedule: NonNullable<TodoItem['scheduledCalendar']> = {
      date: scheduleDate,
      displayDate: toDisplayDateShort(scheduleDate),
      startTime,
      endTime: `${String(Number.isFinite(endHour) ? endHour : 23).padStart(2, '0')}.${String(Number.isFinite(endMinute) ? endMinute : 59).padStart(2, '0')}`,
    };

    const taskWithMeta: TodoItem = {
      ...newTask,
      scheduledCalendar: schedule,
      isManual: true,
      source: 'manual',
    };

    // Satu tindakan menyimpan tugas dan agenda dengan ID relasi yang sama.
    setTodoItems((prev) => [taskWithMeta, ...prev]);

    const calendarEvent: CalendarEvent = {
      id: `manual-event-${taskWithMeta.id}`,
      title: taskWithMeta.title,
      date: schedule.date,
      displayDate: schedule.displayDate,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      category: 'Akademik',
      isStudySession: true,
      location: 'Belajar mandiri',
      notes: taskWithMeta.description,
      relatedTodoId: taskWithMeta.id,
    };

    setCalendarEvents((prev) =>
      [...prev.filter((event) => event.relatedTodoId !== taskWithMeta.id), calendarEvent].sort(
        (a, b) =>
          a.date === b.date
            ? a.startTime.localeCompare(b.startTime)
            : a.date.localeCompare(b.date)
      )
    );
    setCalendarFocusDate(schedule.date);

    catat('tugas_ditambah', {
      judul: taskWithMeta.title,
      deadline: taskWithMeta.deadline,
      estimasi: taskWithMeta.estimatedDuration,
      prioritas: taskWithMeta.priority,
      sumber: 'manual',
      jadwalKalender: {
        tanggal: schedule.date,
        mulai: schedule.startTime,
        selesai: schedule.endTime,
      },
    });

    showVerificationToast(`Tugas ditambahkan ke To-Do dan Kalender · ${schedule.displayDate}`);
    setIsManualModalOpen(false);
  };

  const verifiedCount = verifiedIds.size;

  return (
  <div className="h-dvh w-full overflow-hidden bg-[#F8FAF5] text-[#263126] flex flex-col items-center antialiased selection:bg-[#E8F5D8] selection:text-[#263126] relative font-sans">
      <style>{`
        .rr-chat-view-container > div {
          height: calc(100dvh - 56px - 64px - 44px) !important;
        }
        @media (min-width: 768px) {
          .rr-chat-view-container > div {
            height: calc(100dvh - 56px - 44px) !important;
          }
        }
      `}</style>
      {/* Toast Notification Banner: Placed above bottom nav on mobile, max-width 90% */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 transform -translate-x-1/2 z-[1050] bg-[#7EC151] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-[#C3E69F] flex items-center gap-2 text-xs font-semibold animate-fadeIn max-w-[90%] text-center">
          <CircleCheck className="w-4 h-4 text-white shrink-0" strokeWidth={2} />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Mobile & Desktop App Shell Wrapper */}
     <div className="app-shell flex flex-col h-full min-h-0 w-full overflow-hidden border-x border-[#E7EAE2] shadow-sm">
        {/* App Header with simulation clock & Mode Uji toggle */}
       <Header
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          isTestModeOpen={isTestModeOpen}
          onToggleTestMode={() => setIsTestModeOpen(!isTestModeOpen)}
          simulateConflict={simulateConflict}
          simulateSaveFailure={simulateSaveFailure}
          simulatePriorityConfusion={simulatePriorityConfusion}
          testedCount={verifiedCount}
          reminders={reminders}
          tasks={todoItems}
          simulationTime={formatMenit(menitSimulasiRef.current)}
        />

        {/* Collapsible Mode Uji Panel */}
        {/* <ModeUjiPanel
          isOpen={isTestModeOpen}
          onClose={() => setIsTestModeOpen(false)}
          simulateConflict={simulateConflict}
          onToggleConflict={handleToggleConflict}
          simulateSaveFailure={simulateSaveFailure}
          onToggleSaveFailure={handleToggleSaveFailure}
          simulatePriorityConfusion={simulatePriorityConfusion}
          onTogglePriorityConfusion={handleTogglePriorityConfusion}
          isMidConversation={isMidConversation}
          conflictNeedsReset={conflictNeedsReset}
          priorityNeedsReset={priorityNeedsReset}
          onResetScenario={handleResetScenario}
          verifiedIds={verifiedIds}
          onResetProgress={handleResetProgress}
          appState={{ calendarEvents, todoItems, reminders }}
          currentStepId={currentStepId}
          eventLogs={eventLogsRef.current}
        /> */}

        {/* Main Content Area */}
        <main className="main-content flex-1 min-h-0 overflow-y-auto overscroll-y-contain">
          {activeTab === 'beranda' && (
            <HomeView
              todoItems={todoItems}
              calendarEvents={calendarEvents}
              reminders={reminders}
              onToggleTodo={toggleTodoItem}
              onNavigateToTab={handleTabChange}
              onOpenManualModal={() => setIsManualModalOpen(true)}
              onAskRara={handleAskRara}
              currentDate={clockNow.date}
              currentTime={clockNow.time}
              dailySummary={dailySummary}
              isDailySummaryLoading={isDailySummaryLoading}
            />
          )}

          {activeTab === 'chat' && (
            <div className="rr-chat-screen">
              <div className="rr-chat-mode-toolbar flex items-center justify-between gap-3 px-3 py-2.5 ">
                 {/* <div className="rr-chat-mode-toolbar flex items-center justify-between gap-3 px-3 py-2.5 bg-white border-b border-[#E7EAE2]"></div> */}
                {/* One unified assistant identity: chat and suggestions stay together. */}
                <div className="flex min-w-0 items-center gap-2.5">
                  {/* <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF5DF] text-[#5B9E35]">
                    <Bot className="h-5 w-5" strokeWidth={2.2} />
                  </div> */}
                  {/* <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-[#263126]">Rara AI</span>
                      <span className="rounded-full bg-[#F2F5ED] px-2 py-0.5 text-[9px] font-semibold text-[#64735E]">
                        Chat &amp; Saran
                      </span>

                    </div>
                    <p className="truncate text-[10px] text-[#788274]">
                      Asisten untuk jadwal, tugas, dan rencana harian
                    </p>
                  </div> */}
                </div>

                {/* Mode Uji is optional and stays inside the same Rara AI chat. */}
                {/* <button
                  type="button"
                  role="switch"
                  aria-checked={chatMode === 'scenario'}
                  aria-label="Aktifkan atau nonaktifkan Mode Uji"
                  onClick={() =>
                    handleChatModeChange(chatMode === 'scenario' ? 'ai' : 'scenario')
                  }
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
                    chatMode === 'scenario'
                      ? 'border-[#7EC151] bg-[#F0F8E9]'
                      : 'border-[#E7EAE2] bg-[#FAFBF8] hover:bg-[#F2F5ED]'
                  }`}
                  title={chatMode === 'scenario' ? 'Matikan Mode Uji' : 'Mode Uji opsional'}
                >
                  <FlaskConical
                    className={`h-4 w-4 ${
                      chatMode === 'scenario' ? 'text-[#5B9E35]' : 'text-[#7A8575]'
                    }`}
                  />
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-[11px] font-bold text-[#394536]">Mode Uji</span>
                    <span className="text-[9px] text-[#7A8575]">
                      {chatMode === 'scenario' ? 'Aktif' : 'Opsional'}
                    </span>
                  </span>
                  <span
                    className={`relative ml-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      chatMode === 'scenario' ? 'bg-[#7EC151]' : 'bg-[#D9DED4]'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
                        chatMode === 'scenario' ? 'translate-x-[18px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </span>
                </button> */}
             
             
              </div>

              <div className="rr-chat-view-container">
                <ChatView
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  draftMessage={chatDraft}
                  onDraftMessageConsumed={() => setChatDraft('')}
                  isTyping={isProcessing}
                  statusIndicatorText={statusIndicatorText}
                  quickReplies={quickReplies}
                  onSaveConfirmation={executeSave}
                  onUpdateConfirmationSlot={handleUpdateConfirmationSlot}
                  onModifyNotice={handleModifyNotice}
                  onRetrySave={handleRetrySave}
                  hasSaved={hasSaved}
                  simulateSaveFailure={simulateSaveFailure}
                  isScenarioFinished={chatMode === 'scenario' && isScenarioFinished}
                  onResetScenario={handleResetScenario}
                />
              </div>
            </div>
          )}

          {activeTab === 'kalender' && (
            <CalendarView
              events={calendarEvents}
              onOpenChat={() => handleTabChange('chat')}
              onNavigateToTasks={() => handleTabChange('todo')}
              simulateConflict={activeConflict}
              focusDate={calendarFocusDate}
            />
          )}

          {activeTab === 'todo' && (
            <TodoView
              todoItems={todoItems}
              onToggleTodo={toggleTodoItem}
              onOpenChat={() => handleTabChange('chat')}
              onOpenManualModal={() => setIsManualModalOpen(true)}
              onNavigateToCalendar={(dateStr) => {
                setCalendarFocusDate(dateStr);
                handleTabChange('kalender');
              }}
              onDeleteTodo={handleDeleteTodo}
            />
          )}

          {activeTab === 'profil' && (
            <ProfileView onShowToast={showVerificationToast} />
          )}
        </main>

        {/* Fixed Bottom Tab Navigation */}
        <BottomNav
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          calendarCount={calendarEvents.length}
          todoCount={todoItems.filter((t) => !t.completed).length}
        />
      </div>

      {/* Manual Task Modal */}
      <ManualTaskModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onAddTask={handleAddManualTask}
      />
    </div>
  );
}
