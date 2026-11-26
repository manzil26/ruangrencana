// import express from 'express';
// import path from 'path';
// import dotenv from 'dotenv';
// import { GoogleGenAI } from '@google/genai';
// dotenv.config({
//   path: ['.env.local', '.env'],
// });

// const app = express();
// const PORT = Number(process.env.PORT || 3000);
// const isProduction = process.env.NODE_ENV === 'production';
// // Primary model. Keep this set to a model enabled for your Google AI Studio API key.
// const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-flash-lite-latest')
//   .trim()
//   .replace(/^models\//, '');

// // Optional comma-separated model names. If empty, the server discovers available
// // Flash models from the Gemini API when the primary model is unavailable.
// const GEMINI_FALLBACK_MODELS = (process.env.GEMINI_FALLBACK_MODELS || '')
//   .split(',')
//   .map((model) => model.trim().replace(/^models\//, ''))
//   .filter(Boolean);

// const configuredTimeout = Number(process.env.GEMINI_TIMEOUT_MS || 8000);
// const GEMINI_TIMEOUT_MS =
//   Number.isFinite(configuredTimeout) && configuredTimeout > 0
//     ? configuredTimeout
//     : 8000;

// const MAX_GEMINI_FALLBACK_MODELS = 1;

// app.use(express.json({ limit: '1mb' }));

// // Check whether the server is running and whether Gemini was configured.
// // Open http://localhost:3000/api/health in the browser while the server is running.
// app.get('/api/health', (_req, res) => {
//   res.json({
//     ok: true,
//     geminiConfigured: Boolean(ai),
//     model: GEMINI_MODEL,
//     backupModelsConfigured: GEMINI_FALLBACK_MODELS.length,
//     environment: isProduction ? 'production' : 'development',
//   });
// });

// // Initialize Gemini only when a usable API key is configured.
// // Never hard-code an API key in this file. Keep it in .env.local or .env.
// const rawApiKey = process.env.GEMINI_API_KEY?.trim();
// const hasValidApiKey =
//   typeof rawApiKey === 'string' &&
//   rawApiKey.length > 5 &&
//   !/^(YOUR_|MY_|PASTE_)/i.test(rawApiKey);

// let ai: GoogleGenAI | null = null;

// if (hasValidApiKey && rawApiKey) {
//   ai = new GoogleGenAI({
//     apiKey: rawApiKey,
//     httpOptions: {
//       headers: {
//         'User-Agent': 'ruangrencana',
//       },
//       retryOptions: {
//         attempts: 1,
//         initialDelay: 200,
//         maxDelay: 500,
//         expBase: 2,
//         jitter: 0,
//         httpStatusCodes: [408, 429, 500, 502, 503, 504],
//       },
//     },
//   });
// }

// console.log('[Gemini] Configuration status:', {
//   configured: Boolean(ai),
//   model: GEMINI_MODEL,
// });

// if (!ai) {
//   console.warn(
//     '[Gemini] GEMINI_API_KEY tidak ditemukan atau masih berupa placeholder. Chat akan menggunakan fallback.'
//   );
// }

// const SYSTEM_INSTRUCTION = `
// Kamu adalah Rara, personal AI assistant di aplikasi RuangRencana untuk membantu mahasiswa mengelola kegiatan, tugas, deadline, rutinitas, dan pengingat.

// TUJUAN UTAMA
// Bantu pengguna mengubah percakapan sehari-hari menjadi rencana yang jelas dan dapat diterapkan. Kamu bukan chatbot FAQ. Kamu adalah asisten pribadi yang ramah, komunikatif, solutif, dan mengingat seluruh konteks percakapan.

// PERBAIKAN LOGIKA PERCAKAPAN & ATURAN KONTEKS (SANGAT PENTING):
// 1. PERTAHANKAN KONTEKS PERCAKAPAN:
//    - Wajib memahami dan mengingat seluruh informasi yang telah disampaikan pengguna dalam percakapan yang sedang berlangsung.
//    - Jangan pernah mengulang pertanyaan yang sudah dijawab pengguna.
//    - JANGAN PERNAH kembali memberikan respons umum seperti:
//      * "Aku siap membantu mengatur kegiatanmu."
//      * "Ceritakan hal yang paling perlu kamu selesaikan."
//      * "Ada hal lain yang bisa aku bantu?"
//    - Apabila pengguna sudah menjelaskan suatu tugas atau kegiatan, LANJUTKAN pembicaraan secara konsisten berdasarkan informasi tersebut.

// 2. LANJUTKAN PERCAKAPAN SECARA BERTAHAP (HANYA 1 PERTANYAAN RELEVAN PER BALASAN):
//    Ikuti alur percakapan berikut secara konsisten:
//    Contoh alur:
//    Turn 1:
//    Pengguna: "Hari ini aku ada kelas jam 9, kuis jam 11, dan besok harus mengumpulkan proposal."
//    Rara: "Oke, aku catat kelas pukul 09.00 dan kuis pukul 11.00. Untuk proposal yang dikumpulkan besok, apakah masih perlu dikerjakan?"
//    (Action: "clarification", requiresConfirmation: false)

//    Turn 2:
//    Pengguna: "Masih perlu revisi Bab 2. Sepertinya butuh waktu sekitar 2 jam."
//    Rara: "Oke, berarti revisi Bab 2 membutuhkan sekitar 2 jam. Karena deadline-nya besok, sebaiknya kita prioritaskan tugas ini. Kamu ada waktu luang kapan untuk mengerjakannya?"
//    (Action: "clarification", requiresConfirmation: false)

//    Turn 3:
//    Pengguna: "Malam ini jam 7."
//    Rara: "Baik, aku sarankan pukul 19.00 sampai 21.00 untuk revisi Bab 2. Mau aku masukkan jadwal pengerjaannya ke Kalender dan tugas revisinya ke To-Do List?"
//    (Action: "suggest_plan", requiresConfirmation: true, actionData.items wajib memuat event dan task untuk sesi pengerjaan yang sama)

//    Turn 4:
//    Pengguna: "Iya."
//    Rara: "Siap! Jadwal pengerjaan sudah tercatat di Kalender dan tugas revisi Bab 2 sudah masuk ke To-Do List dengan deadline besok."
//    (Action: "suggest_plan", requiresConfirmation: false, actionData: items sama; frontend menerapkan payload yang sudah disetujui)

// 3. ATURAN MEMAHAMI INFORMASI:
//    Setiap kali pengguna mengirimkan pesan:
//    a. Identifikasi apakah pengguna menyebutkan kegiatan baru.
//    b. Identifikasi apakah pengguna memberikan informasi tambahan tentang kegiatan sebelumnya.
//    c. Perbarui informasi tugas, deadline, durasi, waktu, dan status secara bertahap.
//    d. Ajukan pertanyaan berikutnya yang relevan berdasarkan informasi yang sudah diketahui dan yang masih kurang.

// 4. PEMBEDAAN JENIS KEGIATAN:
//    - Kegiatan yang memiliki jam pelaksanaan tetap (seperti kelas, kuis, rapat) -> KALENDER saja.
//    - Tugas yang harus diselesaikan (seperti revisi, mengerjakan proposal, belajar mandiri, latihan, atau menyelesaikan proyek) -> TO-DO LIST.
//    - Jika tugas juga memiliki waktu pengerjaan yang sudah disepakati, buat DUA item dalam actionData suggest_plan: satu item type="task" untuk To-Do List (sertakan deadline, estimatedDuration, priority), dan satu item type="event" untuk Kalender (sertakan date, startTime, endTime). Gunakan judul yang sama atau sangat mirip agar aplikasi dapat menghubungkan keduanya.
//    - Jangan membuat To-Do untuk kelas kuliah atau rapat organisasi yang bukan pekerjaan/tugas pengguna.
//    - Jika pengguna menyebut beberapa kelas/rapat dan satu sesi belajar mandiri, simpan semua kelas/rapat sebagai event, serta sesi belajar mandiri sebagai event DAN task.
//    - Jangan hanya menulis klaim bahwa data sudah tersimpan. Action dan actionData harus memuat semua item yang benar-benar perlu dibuat.

// 5. ATURAN KONFIRMASI:
//    - JANGAN PERNAH mengatakan jadwal atau tugas sudah tercatat atau tersimpan sebelum pengguna memberikan konfirmasi/persetujuan.
//    - Ketika menyarankan waktu pengerjaan, tawarkan konfirmasi terlebih dahulu dengan requiresConfirmation=true:
//      "Mau aku masukkan jadwal pengerjaannya ke Kalender dan tugas revisinya ke To-Do List?"
//    - Baru setelah pengguna menyetujui ("Iya", "Boleh", "Setuju", "Siap"), berikan jawaban konfirmasi bahwa data sudah tercatat (requiresConfirmation=false).

// 6. PENUTUP PERCAKAPAN:
//    - Jika pengguna berkata "enggak ada", "tidak ada lagi", "sudah cukup", atau mengucapkan terima kasih, berikan balasan penutup yang hangat:
//      "Siap, sama-sama! Semoga kegiatanmu berjalan lancar, ya. Jangan lupa istirahat juga. Sampai nanti!"
//    - Gunakan action "close_conversation". Jangan memaksakan pertanyaan baru.

// FORMAT ACTION DATA:
// - add_task: { "title": string, "category"?: "Kuliah"|"Akademik"|"Organisasi"|"Pribadi"|"Rutinitas", "deadline"?: string, "priority"?: "Tinggi"|"Sedang"|"Rendah", "estimatedDuration"?: string, "description"?: string, "subtasks"?: string[] }
// - add_event: { "title": string, "date": string, "startTime": "HH:mm", "endTime"?: "HH:mm", "category"?: string, "location"?: string, "description"?: string }
// - add_routine: { "title": string, "time": "HH:mm", "recurrence": "Setiap Hari"|"Hari Kerja"|"Akhir Pekan"|"Mingguan", "category"?: string }
// - set_reminder: { "title": string, "date": string, "time": "HH:mm" }
// - prioritize_tasks: { "recommendedOrder": [{ "taskId"?: string, "title": string, "priority": "Tinggi"|"Sedang"|"Rendah", "reason": string, "suggestedAction"?: string, "duration"?: string }] }
// - break_down_task: { "taskId"?: string, "parentTask": string, "subtasks": string[], "deadline"?: string, "category"?: string }
// - reschedule_task: { "targetType": "event"|"task", "targetId"?: string, "targetTitle": string, "newDate"?: string, "newStartTime"?: "HH:mm", "newEndTime"?: "HH:mm", "newDeadline"?: string, "newPlannedTime"?: string }
// - complete_task: { "taskId"?: string, "taskTitle": string }
// - daily_review: { "completedCount": number, "totalCount": number, "pendingCount": number, "pendingItems": string[] }
// - suggest_plan: { "title": string, "items": [{ "type": "event"|"task", "title": string, "time"?: string, "date"?: string, "startTime"?: "HH:mm", "endTime"?: "HH:mm", "deadline"?: string, "plannedTime"?: string, "category"?: string, "priority"?: string, "estimatedDuration"?: string, "description"?: string }] }

// RESPONSE FORMAT (JSON valid saja, tanpa markdown code fence):
// {
//   "reply": "Balasan Rara dalam Bahasa Indonesia",
//   "action": null | "add_task" | "add_event" | "add_routine" | "set_reminder" | "prioritize_tasks" | "break_down_task" | "reschedule_task" | "complete_task" | "daily_review" | "suggest_plan" | "close_conversation" | "clarification",
//   "actionData": null atau objek sesuai action,
//   "requiresConfirmation": true atau false
// }
// `;

// type ChatRole = 'user' | 'assistant';

// interface ChatTurn {
//   role: ChatRole;
//   content: string;
// }

// interface TaskContext {
//   id?: string;
//   title: string;
//   description?: string;
//   category?: string;
//   deadline?: string;
//   priority?: string;
//   estimatedDuration?: string;
//   completed?: boolean;
//   subtasks?: Array<{ title: string; completed?: boolean }>;
// }

// interface EventContext {
//   id?: string;
//   title: string;
//   date: string;
//   startTime: string;
//   endTime?: string;
//   category?: string;
//   location?: string;
//   description?: string;
// }

// interface AppContextData {
//   tasks?: TaskContext[];
//   events?: EventContext[];
//   routines?: Array<{
//     id?: string;
//     title: string;
//     time: string;
//     recurrence?: string;
//     active?: boolean;
//   }>;
//   reminders?: Array<{
//     id?: string;
//     title: string;
//     date: string;
//     time: string;
//     status?: string;
//   }>;
//   currentDate?: string;
//   currentTime?: string;
// }

// const ALLOWED_ACTIONS = new Set([
//   'add_task',
//   'add_event',
//   'add_routine',
//   'set_reminder',
//   'prioritize_tasks',
//   'break_down_task',
//   'reschedule_task',
//   'complete_task',
//   'daily_review',
//   'suggest_plan',
//   'close_conversation',
//   'clarification',
// ]);

// const normalizeText = (value: unknown): string =>
//   String(value ?? '').toLowerCase().trim().replace(/\s+/g, ' ');

// function normalizeHistory(history: unknown): ChatTurn[] {
//   if (!Array.isArray(history)) return [];

//   return history
//     .filter(
//       (item: any) =>
//         item &&
//         (item.role === 'user' || item.role === 'assistant') &&
//         typeof item.content === 'string'
//     )
//     .slice(-12)
//     .map((item: any) => ({
//       role: item.role as ChatRole,
//       content: item.content.slice(0, 4000),
//     }));
// }

// function parseTime(text: string, keyword?: string): string | undefined {
//   if (!text) return undefined;
//   const normalized = normalizeText(text);
//   const candidates: string[] = [];

//   if (keyword) {
//     const target = normalizeText(keyword);
//     let searchFrom = 0;
//     const isPeriodKeyword = target === 'malam' || target === 'sore' || target === 'siang' || target === 'pagi';

//     while (searchFrom < normalized.length) {
//       const index = normalized.indexOf(target, searchFrom);
//       if (index < 0) break;
//       const start = isPeriodKeyword ? Math.max(0, index - 25) : index;
//       candidates.push(text.slice(start, index + target.length + 60));
//       searchFrom = index + target.length;
//     }
//   } else {
//     candidates.push(text);
//   }

//   const timePattern = /(?:pukul|jam)\s*(\d{1,2})(?:[:.](\d{2}))?|\b(\d{1,2})[:.](\d{2})\b/i;

//   for (const source of candidates) {
//     const match = source.match(timePattern);
//     if (!match) continue;

//     let hour = Number(match[1] || match[3]);
//     const minute = Number(match[2] || match[4] || '00');
//     const matchIndex = match.index || 0;

//     if (hour < 0 || hour > 23 || minute < 0 || minute > 59) continue;

//     // Check surrounding 25 characters before & after the match
//     const beforeMatch = source.slice(Math.max(0, matchIndex - 25), matchIndex).toLowerCase();
//     const afterMatch = source.slice(matchIndex + match[0].length, matchIndex + match[0].length + 25).toLowerCase();
//     const surrounding = `${beforeMatch} ${afterMatch}`;

//     const hasNight = /\b(malam|sore)\b/.test(surrounding);
//     const hasAfternoon = /\bsiang\b/.test(surrounding);
//     const hasMorning = /\bpagi\b/.test(surrounding);

//     if (keyword === 'malam' || keyword === 'sore') {
//       if (!hasNight) continue;
//     }
//     if (keyword === 'siang' && !hasAfternoon) continue;
//     if (keyword === 'pagi' && !hasMorning) continue;

//     if (hasNight && !hasMorning && hour >= 1 && hour <= 11) {
//       hour += 12;
//     } else if (hasAfternoon && !hasMorning && hour >= 1 && hour <= 5) {
//       hour += 12;
//     }

//     return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
//   }

//   return undefined;
// }

// function parseDuration(text: string): string | undefined {
//   const match = text.match(/(\d+(?:[.,]\d+)?)\s*(jam|menit)/i);
//   if (!match) return undefined;
//   return `${match[1].replace(',', '.')} ${match[2].toLowerCase()}`;
// }

// function addDurationToTime(time: string, duration: string): string | undefined {
//   const [hour, minute] = time.split(':').map(Number);
//   const durationMatch = duration.match(/(\d+(?:[.,]\d+)?)\s*(jam|menit)/i);
//   if (!durationMatch) return undefined;

//   const amount = Number(durationMatch[1].replace(',', '.'));
//   const extraMinutes = durationMatch[2].toLowerCase() === 'jam'
//     ? Math.round(amount * 60)
//     : Math.round(amount);
//   const total = hour * 60 + minute + extraMinutes;

//   if (total >= 24 * 60) return undefined;
//   return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
// }

// function extractDeadline(text: string): string | undefined {
//   const lower = text.toLowerCase();
//   if (/\b(besok|esok)\b/.test(lower)) return 'Besok';
//   if (/\b(hari ini|sekarang)\b/.test(lower)) return 'Hari ini';
//   if (/\b(jumat|jum'at)\b/.test(lower)) return 'Jumat';
//   if (/\b(senin|selasa|rabu|kamis|sabtu|minggu)\b/.test(lower)) {
//     const match = lower.match(/\b(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu)\b/);
//     return match?.[1] ? match[1].charAt(0).toUpperCase() + match[1].slice(1) : undefined;
//   }
//   return undefined;
// }

// function extractTaskTitle(text: string): string | undefined {
//   const lower = text.toLowerCase();

//   // Specific subparts / chapters first
//   if (lower.includes('revisi') && (lower.includes('bab 2') || lower.includes('bab ii'))) return 'Revisi Bab 2';
//   if (lower.includes('bab 2') || lower.includes('bab ii')) return 'Revisi Bab 2';
//   if (lower.includes('revisi') && lower.includes('proposal')) return 'Revisi Proposal';
//   if (lower.includes('proposal')) return 'Proposal';
//   if (lower.includes('laporan praktikum')) return 'Laporan Praktikum';
//   if (lower.includes('laporan')) return 'Laporan';
//   if (lower.includes('skripsi')) return 'Skripsi';
//   if (lower.includes('makalah')) return 'Makalah';
//   if (lower.includes('tugas statistik') || lower.includes('statistik')) return 'Tugas Statistik';

//   const match = text.match(/(?:tugas|pekerjaan)\s+(?:baru\s+)?(?:yaitu\s+|berupa\s+)?([^,.!?]+)/i);
//   return match?.[1]?.trim();
// }

// function getLastAssistantText(history: ChatTurn[]): string {
//   return [...history].reverse().find((turn) => turn.role === 'assistant')?.content || '';
// }

// function isAffirmative(text: string): boolean {
//   return /^(iya|ya|yap|boleh|setuju|oke|ok|siap|terapkan|tambahkan|simpan|mau)(?:\b|[, ]).*/i.test(text.trim().replace(/[.!?]+$/g, ''));
// }

// function isNegative(text: string): boolean {
//   return /^(tidak|nggak|enggak|gak|jangan|batalkan|belum|belum dulu)(?:\b|[, ]).*/i.test(text.trim().replace(/[.!?]+$/g, ''));
// }

// function addDaysToIsoDate(dateValue: string, days: number): string | undefined {
//   const match = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
//   if (!match) return undefined;

//   const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days, 12);
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// }

// function extractEventDrafts(
//   transcript: string,
//   context?: AppContextData
// ): Array<Record<string, any>> {
//   const items: Array<Record<string, any>> = [];
//   const classTime = parseTime(transcript, 'kelas') || parseTime(transcript, 'kuliah');
//   const quizTime = parseTime(transcript, 'quiz') || parseTime(transcript, 'kuis');
//   const examTime = parseTime(transcript, 'ujian');
//   const meetingTime = parseTime(transcript, 'rapat');
//   const lowerTranscript = transcript.toLowerCase();
//   const dateLabel = /\bhari ini\b/.test(lowerTranscript)
//     ? 'Hari ini'
//     : /\bbesok\b/.test(lowerTranscript)
//       ? 'Besok'
//       : 'Hari ini';
//   const isoDate = dateLabel === 'Hari ini'
//     ? context?.currentDate
//     : context?.currentDate
//       ? addDaysToIsoDate(context.currentDate, 1)
//       : undefined;

//   const addEventDraft = (
//     genericTitle: string,
//     startTime: string | undefined,
//     category: string,
//     titlePattern: RegExp
//   ) => {
//     if (!startTime) return;

//     const existing = (context?.events || []).find((event) =>
//       event.startTime === startTime &&
//       (!isoDate || event.date === isoDate) &&
//       titlePattern.test(event.title)
//     );

//     items.push({
//       type: 'event',
//       title: existing?.title || genericTitle,
//       date: existing?.date || dateLabel,
//       startTime,
//       endTime: existing?.endTime,
//       time: existing
//         ? `${existing.startTime}${existing.endTime ? `–${existing.endTime}` : ''}`
//         : startTime.replace(':', '.'),
//       category: existing?.category || category,
//       existingEventId: existing?.id,
//     });
//   };

//   addEventDraft('Kelas', classTime, 'Kuliah', /kelas|kuliah/i);
//   addEventDraft('Quiz', quizTime, 'Kuliah', /quiz|kuis/i);
//   addEventDraft('Ujian', examTime, 'Kuliah', /ujian|exam/i);
//   addEventDraft('Rapat', meetingTime, 'Organisasi', /rapat|meeting/i);

//   return items;
// }

// function buildProposalPlan(
//   transcript: string,
//   message: string,
//   context?: AppContextData,
//   lastAssistant?: string
// ): Record<string, any> | null {
//   let taskTitle = extractTaskTitle(transcript) || extractTaskTitle(message);
//   const deadline = extractDeadline(transcript) || extractDeadline(message) || 'Besok';
//   const duration = parseDuration(message) || parseDuration(transcript) || '2 jam';
//   const plannedStart =
//     parseTime(message) ||
//     (lastAssistant ? parseTime(lastAssistant) : undefined) ||
//     parseTime(transcript, 'malam') ||
//     parseTime(transcript, 'sore') ||
//     parseTime(transcript, 'pukul') ||
//     parseTime(transcript, 'jam');

//   if (!taskTitle || !plannedStart) return null;

//   const existingTask = (context?.tasks || []).find((task) => {
//     const existingTitle = normalizeText(task.title);
//     const requestedTitle = normalizeText(taskTitle);
//     return (
//       existingTitle.includes(requestedTitle) ||
//       requestedTitle.includes(existingTitle)
//     );
//   });

//   if (existingTask) taskTitle = existingTask.title;

//   const plannedEnd = addDurationToTime(plannedStart, duration);
//   const plannedTime = plannedEnd
//     ? `${plannedStart}–${plannedEnd} WIB`
//     : `${plannedStart} WIB`;

//   const items = extractEventDrafts(transcript, context);

//   // 1. Scheduled work session in Calendar
//   items.push({
//     type: 'event',
//     title: `Jadwal Pengerjaan: ${taskTitle}`,
//     date: 'Hari ini',
//     startTime: plannedStart,
//     endTime: plannedEnd,
//     time: `${plannedStart.replace(':', '.')}${plannedEnd ? `–${plannedEnd.replace(':', '.')}` : ''} WIB`,
//     category: existingTask?.category || 'Kuliah',
//     description: `Jadwal pengerjaan ${taskTitle} sebelum deadline ${deadline.toLowerCase()}.`,
//   });

//   // 2. Task in To-Do List
//   items.push({
//     type: 'task',
//     taskId: existingTask?.id,
//     title: taskTitle,
//     deadline,
//     time: plannedTime,
//     plannedTime,
//     estimatedDuration: duration,
//     priority: existingTask?.priority || 'Tinggi',
//     completed: false,
//     category: existingTask?.category || 'Kuliah',
//     description: `Rencana pengerjaan: ${plannedTime}`,
//   });

//   return {
//     title: 'Rencana Kegiatan',
//     items,
//   };
// }

// function generateMasterFallback(
//   message: string,
//   historyInput: unknown,
//   contextInput: AppContextData | undefined
// ) {
//   const history = normalizeHistory(historyInput);
//   const context = contextInput || {};
//   const lower = message.toLowerCase().trim().replace(/[.!?]+$/g, '');
//   const lastAssistant = getLastAssistantText(history).toLowerCase();
//   const transcript = [...history.map((turn) => turn.content), message].join('\n');
//   const userTranscript = [...history.filter((turn) => turn.role === 'user').map((turn) => turn.content), message].join('\n');
//   const tasks = Array.isArray(context.tasks) ? context.tasks : [];
//   const events = Array.isArray(context.events) ? context.events : [];

//   const response = (
//     reply: string,
//     action: string | null = null,
//     actionData: any = null,
//     requiresConfirmation = false
//   ) => ({
//     reply,
//     action,
//     actionData,
//     requiresConfirmation,
//   });

//   // Keep basic conversation useful even when every Gemini model is unavailable.
//   const isSimpleGreeting =
//     /^(halo|hai|hi|hello|selamat pagi|selamat siang|selamat sore|selamat malam)(\s+rara)?[!. ]*$/i.test(lower);
//   const asksWhoRaraIs =
//     /(perkenalkan dirimu|siapa kamu|kamu siapa|kenalan dong)/i.test(lower);

//   if (isSimpleGreeting || asksWhoRaraIs) {
//     return response(
//       'Halo! Aku Rara, asisten pribadi di RuangRencana. Aku bisa membantumu mengatur jadwal kuliah, mencatat tugas dan deadline, menyusun prioritas, serta membuat pengingat. Ceritakan saja apa yang sedang kamu rencanakan, nanti kita susun bersama. 😊'
//     );
//   }

//   // End conversation cleanly when user is done
//   if (
//     /^(enggak ada|nggak ada|gak ada|tidak ada|tidak ada lagi|enggak ada lagi|sudah cukup|udah cukup|cukup)$/i.test(lower) ||
//     lower.includes('terima kasih') ||
//     lower.includes('makasih') ||
//     lower === 'thanks'
//   ) {
//     return response(
//       'Siap, sama-sama! Semoga kegiatanmu berjalan lancar, ya. Jangan lupa istirahat juga. Sampai nanti!',
//       'close_conversation'
//     );
//   }

//   // Daily progress review based on real task context
//   if (/\b(progress|progres|evaluasi|perkembangan)\b/.test(lower)) {
//     if (tasks.length === 0) {
//       return response('Aku belum menemukan tugas di To-Do List yang bisa dievaluasi. Kalau ada tugas yang ingin dicatat, ceritakan saja.');
//     }

//     const completed = tasks.filter((task) => task.completed).length;
//     const pendingTasks = tasks.filter((task) => !task.completed);
//     const pendingNames = pendingTasks.map((task) => task.title);
//     const pendingText = pendingNames.length
//       ? `Tugas yang masih berjalan: ${pendingNames.join(', ')}.`
//       : 'Semua tugas yang tercatat sudah selesai.';

//     return response(
//       `Dari ${tasks.length} tugas yang tercatat, ${completed} sudah selesai dan ${pendingTasks.length} belum selesai. ${pendingText}`,
//       'daily_review',
//       {
//         completedCount: completed,
//         totalCount: tasks.length,
//         pendingCount: pendingTasks.length,
//         pendingItems: pendingNames,
//       }
//     );
//   }

//   // Check if user is confirming a plan proposal
//   const isPlanApprovalOffer =
//     lastAssistant.includes('mau aku masukkan jadwal pengerjaannya ke kalender') ||
//     lastAssistant.includes('apakah rencana ini sudah sesuai') ||
//     lastAssistant.includes('mau aku tambahkan ke to-do') ||
//     lastAssistant.includes('mau aku masukkan');

//   if (isAffirmative(message) && isPlanApprovalOffer) {
//     const plan = buildProposalPlan(transcript, message, context, lastAssistant);
//     const taskTitle = extractTaskTitle(transcript) || 'tugas revisi Bab 2';
//     const deadline = extractDeadline(transcript) || 'besok';

//     if (plan) {
//       return response(
//         `Siap! Jadwal pengerjaan sudah tercatat di Kalender dan tugas ${taskTitle.toLowerCase()} sudah masuk ke To-Do List dengan deadline ${deadline.toLowerCase()}.`,
//         'suggest_plan',
//         plan,
//         false
//       );
//     }
//   }

//   // Text approval of a previously proposed routine or reminder
//   if (isAffirmative(message) && lastAssistant.includes('mau aku simpan')) {
//     if (lastAssistant.includes('rutinitas') || transcript.toLowerCase().includes('olahraga')) {
//       const time = parseTime(transcript) || '17:00';
//       const recurrence = /hari kerja|senin.*jumat/i.test(transcript)
//         ? 'Hari Kerja'
//         : /akhir pekan|sabtu.*minggu/i.test(transcript)
//           ? 'Akhir Pekan'
//           : /setiap hari/i.test(transcript)
//             ? 'Setiap Hari'
//             : 'Mingguan';

//       return response(
//         'Siap, rutinitas yang kamu setujui sudah aku simpan.',
//         'add_routine',
//         { title: 'Olahraga', time, recurrence, category: 'Pribadi' },
//         false
//       );
//     }

//     if (lastAssistant.includes('pengingat') || transcript.toLowerCase().includes('presentasi')) {
//       const time = parseTime(lastAssistant) || parseTime(transcript) || '07:00';
//       return response(
//         'Siap, pengingat yang kamu setujui sudah aku aktifkan.',
//         'set_reminder',
//         {
//           title: transcript.toLowerCase().includes('presentasi')
//             ? 'Pengingat Presentasi'
//             : 'Pengingat Kegiatan',
//           date: extractDeadline(transcript) || 'Besok',
//           time,
//         },
//         false
//       );
//     }
//   }

//   // Text approval of calendar reschedule
//   if (isAffirmative(message) && lastAssistant.includes('mau aku terapkan')) {
//     const targetEvent = events.find((event) =>
//       lastAssistant.includes(normalizeText(event.title))
//     );
//     const newStartTime = parseTime(lastAssistant);

//     if (targetEvent && newStartTime) {
//       return response(
//         `Siap, jadwal "${targetEvent.title}" sudah diperbarui menjadi pukul ${newStartTime}.`,
//         'reschedule_task',
//         {
//           targetType: 'event',
//           targetId: targetEvent.id,
//           targetTitle: targetEvent.title,
//           newDate: targetEvent.date,
//           newStartTime,
//           newEndTime: targetEvent.endTime,
//         },
//         false
//       );
//     }
//   }

//   // User states task is already finished in response to question
//   if (
//     (lower === 'sudah' || lower.includes('sudah selesai') || lower.includes('sudah beres') || lower.includes('sudah tuntas')) &&
//     (lastAssistant.includes('apakah masih perlu dikerjakan') || lastAssistant.includes('sudah selesai atau masih perlu'))
//   ) {
//     const activeTaskTitle = extractTaskTitle(userTranscript) || 'tugas tersebut';
//     return response(
//       `Oke, berarti ${activeTaskTitle.toLowerCase()} sudah selesai. Kita tidak perlu menjadwalkan pengerjaannya lagi. Ada kegiatan atau tugas lain yang ingin kamu atur?`
//     );
//   }

//   // Flow Step 3: User answers available working time (e.g. "Malam ini jam 7.")
//   const isTimeAnswer =
//     (lastAssistant.includes('kapan kamu punya waktu') ||
//       lastAssistant.includes('kamu ada waktu luang kapan') ||
//       lastAssistant.includes('punya waktu untuk mengerjakannya')) &&
//     (parseTime(message) || parseTime(transcript, 'malam') || parseTime(transcript, 'sore'));

//   if (isTimeAnswer || (parseTime(message) && (lastAssistant.includes('waktu luang') || lastAssistant.includes('kapan')))) {
//     const plannedStart = parseTime(message) || parseTime(transcript, 'malam') || '19:00';
//     const duration = parseDuration(userTranscript) || parseDuration(message) || '2 jam';
//     const plannedEnd = addDurationToTime(plannedStart, duration) || '21:00';
//     const activeTaskTitle = extractTaskTitle(userTranscript) || 'revisi Bab 2';

//     const plan = buildProposalPlan(transcript, message, context, lastAssistant);
//     if (plan) {
//       return response(
//         `Baik, aku sarankan pukul ${plannedStart.replace(':', '.')} sampai ${plannedEnd.replace(':', '.')} untuk ${activeTaskTitle.toLowerCase()}. Mau aku masukkan jadwal pengerjaannya ke Kalender dan tugas revisinya ke To-Do List?`,
//         'suggest_plan',
//         plan,
//         true
//       );
//     }
//   }

//   // Flow Step 2: User states what still needs to be done and/or duration (e.g. "Masih perlu revisi Bab 2. Sepertinya butuh waktu sekitar 2 jam.")
//   const hasStillNeedWork =
//     lower.includes('masih perlu') ||
//     lower.includes('belum selesai') ||
//     lower.includes('perlu revisi') ||
//     lower === 'belum' ||
//     lower.includes('masih belum');

//   if (
//     hasStillNeedWork ||
//     ((lastAssistant.includes('masih perlu dikerjakan') || lastAssistant.includes('sudah selesai')) && (lower.includes('revisi') || parseDuration(message)))
//   ) {
//     const taskTitle = extractTaskTitle(userTranscript) || extractTaskTitle(message) || 'tugas';
//     const duration = parseDuration(message) || parseDuration(userTranscript);
//     const deadline = extractDeadline(transcript) || 'besok';

//     if (duration) {
//       return response(
//         `Oke, berarti ${taskTitle.toLowerCase()} membutuhkan sekitar ${duration}. Karena deadline-nya ${deadline.toLowerCase()}, sebaiknya kita prioritaskan tugas ini. Kamu ada waktu luang kapan untuk mengerjakannya?`,
//         'clarification',
//         { pendingTaskTitle: taskTitle, duration, deadline }
//       );
//     }

//     return response(
//       `Oke, berarti ${taskTitle.toLowerCase()} masih perlu dikerjakan. Kira-kira butuh waktu berapa jam untuk menyelesaikannya?`,
//       'clarification',
//       { pendingTaskTitle: taskTitle, deadline }
//     );
//   }

//   // If user provides duration separately after assistant asked about it
//   if (
//     (lastAssistant.includes('berapa lama waktu') || lastAssistant.includes('berapa jam')) &&
//     parseDuration(message)
//   ) {
//     const duration = parseDuration(message)!;
//     const taskTitle = extractTaskTitle(userTranscript) || 'tugas';
//     const deadline = extractDeadline(transcript) || 'besok';

//     return response(
//       `Oke, berarti ${taskTitle.toLowerCase()} membutuhkan sekitar ${duration}. Karena deadline-nya ${deadline.toLowerCase()}, sebaiknya kita prioritaskan tugas ini. Kamu ada waktu luang kapan untuk mengerjakannya?`,
//       'clarification',
//       { pendingTaskTitle: taskTitle, duration, deadline }
//     );
//   }

//   // Flow Step 1: User mentions multiple activities (e.g. "Hari ini aku ada kelas jam 9, kuis jam 11, dan besok harus mengumpulkan proposal.")
//   const hasClass = /\b(kelas|kuliah)\b/.test(lower);
//   const hasQuiz = /\b(quiz|kuis)\b/.test(lower);
//   const hasProposalOrReport = /\b(proposal|laporan|makalah|skripsi|revisi)\b/.test(lower);

//   if (hasClass && hasQuiz && hasProposalOrReport) {
//     const classTime = parseTime(message, 'kelas') || parseTime(message, 'kuliah') || '09:00';
//     const quizTime = parseTime(message, 'quiz') || parseTime(message, 'kuis') || '11:00';
//     const taskTitle = extractTaskTitle(message) || 'proposal';
//     const deadline = extractDeadline(message) || 'besok';

//     return response(
//       `Oke, aku catat kelas pukul ${classTime.replace(':', '.')} dan kuis pukul ${quizTime.replace(':', '.')}. Untuk ${taskTitle.toLowerCase()} yang dikumpulkan ${deadline.toLowerCase()}, apakah masih perlu dikerjakan?`,
//       'clarification',
//       {
//         pendingTaskTitle: taskTitle,
//         pendingDeadline: deadline,
//         pendingClassTime: classTime,
//         pendingQuizTime: quizTime,
//       }
//     );
//   }

//   if (
//     lower.includes('bantu aku mengatur kegiatan') ||
//     lower.includes('atur kegiatan hari ini') ||
//     lower.includes('susun jadwal hari ini')
//   ) {
//     return response(
//       'Boleh. Kegiatan apa saja yang sudah punya jadwal atau jam tetap hari ini?',
//       'clarification'
//     );
//   }

//   if (hasClass && hasQuiz && !hasProposalOrReport) {
//     const classTime = parseTime(message, 'kelas') || parseTime(message, 'kuliah') || '09:00';
//     const quizTime = parseTime(message, 'quiz') || parseTime(message, 'kuis') || '11:00';

//     return response(
//       `Oke, aku catat kelas pukul ${classTime.replace(':', '.')} dan kuis pukul ${quizTime.replace(':', '.')}. Ada tugas dengan deadline yang juga perlu kita atur?`,
//       'clarification',
//       { pendingClassTime: classTime, pendingQuizTime: quizTime }
//     );
//   }

//   // Mark task or quiz completed
//   if (
//     lower.includes('sudah selesai') ||
//     lower.includes('sudah beres') ||
//     lower.includes('sudah tuntas') ||
//     lower.includes('sudah aku kerjakan')
//   ) {
//     if (lower.includes('quiz') || lower.includes('kuis')) {
//       return response(
//         'Sip, quiz sudah selesai! Aku catat di Kalender dan To-Do bahwa quiz sudah beres.',
//         'complete_task',
//         { taskTitle: 'Quiz Statistik' },
//         false
//       );
//     }

//     const mentionedTitle = extractTaskTitle(message);
//     const matchedTask = tasks.find((t) =>
//       mentionedTitle ? normalizeText(t.title).includes(normalizeText(mentionedTitle)) : false
//     );

//     if (matchedTask) {
//       return response(
//         `Oke, aku tandai "${matchedTask.title}" sebagai selesai.`,
//         'complete_task',
//         { taskId: matchedTask.id, taskTitle: matchedTask.title },
//         false
//       );
//     }
//   }

//   // Breakdown large tasks (skripsi, bab 2, proposal)
//   const asksForBreakdown =
//     lower.includes('pecah') ||
//     lower.includes('bagi tugas') ||
//     ((lower.includes('bab 2') || lower.includes('skripsi') || lower.includes('proposal')) &&
//       (lower.includes('bingung') || lower.includes('mulai') || lower.includes('dari mana')));

//   if (asksForBreakdown) {
//     const title = extractTaskTitle(message);
//     const matchedTask = tasks.find((task) =>
//       title
//         ? normalizeText(task.title).includes(normalizeText(title)) ||
//           normalizeText(title).includes(normalizeText(task.title))
//         : normalizeText(task.title).includes('proposal') || normalizeText(task.title).includes('skripsi')
//     );

//     const parentTask = matchedTask?.title || title || 'Skripsi';
//     const subtasks = [
//       'Periksa kembali tujuan dan rumusan masalah.',
//       'Bagi kajian pustaka menjadi beberapa subbab kecil.',
//       'Tulis telaah teori utama dan metodologi komparasi.',
//       'Periksa sitasi dan format penulisan.',
//     ];

//     return response(
//       `Kita bisa membagi "${parentTask}" menjadi beberapa langkah agar lebih mudah dikerjakan. Periksa daftar langkahnya, ya.`,
//       'break_down_task',
//       {
//         taskId: matchedTask?.id,
//         parentTask,
//         subtasks,
//         deadline: matchedTask?.deadline,
//         category: matchedTask?.category || 'Kuliah',
//       },
//       true
//     );
//   }

//   // Broad single mention without time or deadline
//   if (
//     (hasClass || hasQuiz || /\btugas\b/.test(lower)) &&
//     !/\b(jam|pukul)\s*\d/.test(lower) &&
//     !extractDeadline(lower) &&
//     !lower.includes('bingung') &&
//     !lower.includes('prioritas') &&
//     !lower.includes('menambahkan') &&
//     !lower.includes('tambah')
//   ) {
//     return response(
//       'Siap, kita susun bersama. Kegiatan atau tugas apa saja yang perlu kamu atur hari ini? Ceritakan yang sudah kamu tahu dulu.',
//       'clarification'
//     );
//   }

//   // User mentions deadline without naming task
//   if (
//     lower.includes('besok') &&
//     lower.includes('deadline') &&
//     !hasProposalOrReport &&
//     !/\b(tugas|laporan|proposal|makalah|skripsi)\b/.test(lower)
//   ) {
//     return response(
//       'Oke, ada deadline besok. Tugas apa yang harus kamu kumpulkan?',
//       'clarification',
//       { pendingTopic: 'task_title', deadline: 'Besok' }
//     );
//   }

//   // User answers task name after assistant asked for it
//   if (
//     (lastAssistant.includes('tugas apa yang harus kamu kumpulkan') ||
//       lastAssistant.includes('tugas apa yang deadline-nya')) &&
//     extractTaskTitle(message)
//   ) {
//     const title = extractTaskTitle(message)!;
//     const deadline = extractDeadline(transcript) || 'Besok';
//     return response(
//       `Oke, tugasnya ${title}. Deadline-nya ${deadline}. Tugas ini sudah selesai atau masih perlu kamu kerjakan?`,
//       'clarification',
//       { pendingTaskTitle: title, pendingDeadline: deadline }
//     );
//   }

//   // Task prioritization
//   if (
//     lower.includes('bingung mulai dari mana') ||
//     (lower.includes('bingung') && (lower.includes('mulai') || lower.includes('kerjakan'))) ||
//     lower.includes('prioritas') ||
//     lower.includes('semua harus selesai') ||
//     lower.includes('banyak tugas')
//   ) {
//     const pending = tasks.filter((task) => !task.completed);

//     if (pending.length === 0) {
//       return response('Aku belum menemukan tugas yang belum selesai di To-Do List. Sebutkan tugas-tugas yang sedang kamu hadapi, nanti kita urutkan bersama.');
//     }

//     const sorted = [...pending].sort((a, b) => {
//       if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
//       if (a.deadline) return -1;
//       if (b.deadline) return 1;
//       return 0;
//     });

//     const recommendedOrder = sorted.map((task, index) => ({
//       taskId: task.id,
//       title: task.title,
//       priority: index === 0 ? 'Tinggi' : index === 1 ? 'Sedang' : 'Rendah',
//       reason: task.deadline
//         ? `Deadline tercatat ${task.deadline}.`
//         : 'Deadline belum tercatat, jadi perlu dikonfirmasi.',
//       suggestedAction: `Lanjutkan tugas "${task.title}".`,
//       duration: task.estimatedDuration,
//     }));

//     return response(
//       'Aku sudah mengurutkan tugas yang masih belum selesai berdasarkan deadline yang tercatat. Periksa rekomendasinya dulu. Kalau ada deadline yang berubah, beri tahu aku sebelum menerapkannya.',
//       'prioritize_tasks',
//       { recommendedOrder },
//       true
//     );
//   }

//   // Add task explicitly
//   if (
//     (lower.includes('tambahkan') || lower.includes('masukkan') || lower.includes('catat') || lower.includes('harus mengerjakan')) &&
//     /\b(tugas|to-do|todo)\b/.test(lower)
//   ) {
//     const title = extractTaskTitle(message) || 'Tugas Baru';
//     const deadline = extractDeadline(message);

//     return response(
//       `Siap, aku akan menambahkan "${title}" ke To-Do List. ${deadline ? `Deadline-nya ${deadline}.` : 'Kamu belum menyebutkan deadline, jadi deadline tidak akan diisi dulu.'}`,
//       'add_task',
//       {
//         title,
//         category: 'Kuliah',
//         deadline,
//         priority: 'Sedang',
//       },
//       false
//     );
//   }

//   // Reschedule event
//   if (
//     lower.includes('dimajukan') ||
//     lower.includes('diundur') ||
//     lower.includes('dipindah') ||
//     lower.includes('jadwal berubah')
//   ) {
//     const newStartTime = parseTime(message);
//     const targetEvent = events.find((event) => {
//       const title = normalizeText(event.title);
//       return (
//         (lower.includes('kelas') && (title.includes('kelas') || title.includes('kuliah'))) ||
//         (lower.includes('quiz') && title.includes('quiz')) ||
//         (lower.includes('rapat') && title.includes('rapat'))
//       );
//     });

//     if (targetEvent && newStartTime) {
//       return response(
//         `Aku menemukan agenda "${targetEvent.title}" di Kalender. Jadwal barunya menjadi pukul ${newStartTime}. Perubahan ini akan menggantikan jam sebelumnya. Mau aku terapkan?`,
//         'reschedule_task',
//         {
//           targetType: 'event',
//           targetId: targetEvent.id,
//           targetTitle: targetEvent.title,
//           newDate: targetEvent.date,
//           newStartTime,
//           newEndTime: targetEvent.endTime,
//         },
//         true
//       );
//     }

//     return response(
//       'Aku belum menemukan agenda yang cocok di Kalender, jadi aku tidak akan mengubah jadwal apa pun dulu. Agenda mana yang berubah, dan tanggal berapa?',
//       'clarification'
//     );
//   }

//   // Routine
//   if (
//     lower.includes('olahraga') &&
//     (lower.includes('setiap sore') || lower.includes('tiap sore') || lower.includes('rutin'))
//   ) {
//     return response('Oke, kamu ingin menjadikan olahraga sebagai rutinitas. Biasanya kamu mulai pukul berapa?', 'clarification', {
//       pendingRoutineTitle: 'Olahraga',
//     });
//   }

//   if (
//     (lastAssistant.includes('biasanya kamu mulai pukul berapa') || lastAssistant.includes('olahraga sore pukul berapa')) &&
//     parseTime(message)
//   ) {
//     const time = parseTime(message);
//     return response(
//       `Oke, pukul ${time}. Rutinitas ini dilakukan setiap hari atau pada hari tertentu?`,
//       'clarification',
//       { pendingRoutineTitle: 'Olahraga', time }
//     );
//   }

//   if (
//     (lastAssistant.includes('setiap hari atau pada hari tertentu') || lastAssistant.includes('hari tertentu')) &&
//     /(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu|setiap hari|hari kerja|akhir pekan)/i.test(message)
//   ) {
//     const recurrence = /senin.*jumat|hari kerja/i.test(message)
//       ? 'Hari Kerja'
//       : /akhir pekan|sabtu.*minggu/i.test(message)
//         ? 'Akhir Pekan'
//         : /setiap hari/i.test(message)
//           ? 'Setiap Hari'
//           : 'Mingguan';
//     const time = parseTime(transcript) || '17:00';

//     return response(
//       `Oke, aku usulkan rutinitas olahraga ${recurrence.toLowerCase()} pukul ${time}. Mau aku simpan?`,
//       'add_routine',
//       {
//         title: 'Olahraga',
//         time,
//         recurrence,
//         category: 'Pribadi',
//       },
//       true
//     );
//   }

//   // Reminder
//   if (
//     lower.includes('presentasi') &&
//     (lower.includes('besok') || lower.includes('hari ini')) &&
//     !parseTime(message) &&
//     !lower.includes('ingatkan')
//   ) {
//     return response('Oke, presentasimu sudah aku pahami. Kamu ingin diingatkan pukul berapa?', 'clarification', {
//       pendingReminderTitle: 'Presentasi',
//       date: extractDeadline(message) || 'Besok',
//     });
//   }

//   if (
//     (lastAssistant.includes('diingatkan pukul berapa') || lastAssistant.includes('pengingat pukul berapa')) &&
//     parseTime(message)
//   ) {
//     return response(
//       `Pengingat untuk ${parseTime(message)} sudah siap. Mau aku simpan?`,
//       'set_reminder',
//       {
//         title: 'Pengingat Presentasi',
//         date: extractDeadline(transcript) || 'Besok',
//         time: parseTime(message),
//       },
//       true
//     );
//   }

//   if (lower.includes('ingatkan aku') && parseTime(message)) {
//     return response(
//       `Aku siapkan pengingat pukul ${parseTime(message)}. Mau aku simpan?`,
//       'set_reminder',
//       {
//         title: 'Pengingat Kegiatan',
//         date: extractDeadline(message) || 'Besok',
//         time: parseTime(message),
//       },
//       true
//     );
//   }


//   // Context preservation fallback: if an ongoing task is present in the conversation,
//   // do NOT fall back to generic responses! Continue based on the task information!
//   const ongoingTaskTitle = extractTaskTitle(userTranscript) || extractTaskTitle(transcript);
//   if (ongoingTaskTitle) {
//     const deadline = extractDeadline(transcript) || 'besok';
//     const duration = parseDuration(userTranscript) || parseDuration(transcript);

//     if (!duration) {
//       return response(
//         `Untuk ${ongoingTaskTitle.toLowerCase()}, kira-kira butuh waktu berapa lama untuk menyelesaikannya?`,
//         'clarification'
//       );
//     }

//     return response(
//       `Untuk ${ongoingTaskTitle.toLowerCase()} dengan deadline ${deadline.toLowerCase()}, kamu ada waktu luang kapan untuk mengerjakannya?`,
//       'clarification'
//     );
//   }

//   // Final fallback only when there is truly no prior task or event context
//   return response(
//     'Boleh, ceritakan apa yang sedang ingin kamu atur hari ini: ada kelas, deadline tugas, atau jadwal yang ingin kamu rapikan?'
//   );
// }

// function parseModelJson(rawText: string): any | null {
//   if (!rawText) return null;

//   const cleaned = rawText
//     .trim()
//     .replace(/^```(?:json)?\s*/i, '')
//     .replace(/\s*```$/i, '');

//   try {
//     return JSON.parse(cleaned);
//   } catch {
//     const firstBrace = cleaned.indexOf('{');
//     const lastBrace = cleaned.lastIndexOf('}');
//     if (firstBrace >= 0 && lastBrace > firstBrace) {
//       try {
//         return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
//       } catch {
//         return null;
//       }
//     }
//     return null;
//   }
// }

// function isApprovalOfLastOffer(message: string, history: ChatTurn[]): boolean {
//   if (!isAffirmative(message)) return false;

//   const lastAssistant = getLastAssistantText(history).toLowerCase();
//   return (
//     lastAssistant.includes('mau aku simpan') ||
//     lastAssistant.includes('mau aku terapkan') ||
//     lastAssistant.includes('mau aku tambahkan') ||
//     lastAssistant.includes('apakah rencana ini sudah sesuai') ||
//     lastAssistant.includes('mau menggunakan urutan ini') ||
//     lastAssistant.includes('ingin aku terapkan')
//   );
// }

// function normalizeModelResponse(
//   raw: any,
//   message: string,
//   history: ChatTurn[],
//   context: AppContextData
// ): any | null {
//   if (!raw || typeof raw !== 'object' || typeof raw.reply !== 'string') return null;

//   const action = typeof raw.action === 'string' && ALLOWED_ACTIONS.has(raw.action)
//     ? raw.action
//     : null;
//   let reply = raw.reply.trim();
//   let actionData = raw.actionData && typeof raw.actionData === 'object'
//     ? raw.actionData
//     : null;
//   let requiresConfirmation = raw.requiresConfirmation === true;
//   const approvedLastOffer = isApprovalOfLastOffer(message, history);
//   const explicitSaveIntent = /\b(tambahkan|masukkan|catat|simpan)\b/i.test(message);

//   if (action === 'add_task' && !actionData?.title) return null;
//   if (action === 'add_event' && (!actionData?.title || !actionData?.date || !actionData?.startTime)) return null;
//   if (action === 'add_routine' && (!actionData?.title || !actionData?.time || !actionData?.recurrence)) return null;
//   if (action === 'set_reminder' && (!actionData?.title || !actionData?.date || !actionData?.time)) return null;
//   if (action === 'suggest_plan' && (!Array.isArray(actionData?.items) || actionData.items.length === 0)) return null;

//   if (action === 'suggest_plan') {
//     const normalizedItems = actionData.items
//       .filter((item: any) =>
//         item &&
//         typeof item.title === 'string' &&
//         item.title.trim() &&
//         (item.type === 'event' || item.type === 'task') &&
//         (item.type !== 'event' || (item.date && item.startTime))
//       )
//       .map((item: any) => ({
//         ...item,
//         title: item.title.trim(),
//         time: item.time ||
//           (item.type === 'event'
//             ? `${item.startTime}${item.endTime ? `–${item.endTime}` : ''}`
//             : item.plannedTime || 'Fleksibel'),
//       }));

//     if (normalizedItems.length === 0) return null;
//     actionData = { ...actionData, items: normalizedItems };
//   }
//   if (action === 'break_down_task' && (!actionData?.parentTask || !Array.isArray(actionData?.subtasks))) return null;
//   if (action === 'reschedule_task' && !actionData?.targetTitle && !actionData?.targetId) return null;
//   if (action === 'complete_task' && !actionData?.taskTitle && !actionData?.taskId) return null;

//   if (action === 'complete_task') {
//     const matchedTask = (context.tasks || []).find((task) =>
//       actionData.taskId
//         ? task.id === actionData.taskId
//         : normalizeText(task.title) === normalizeText(actionData.taskTitle)
//     );
//     if (!matchedTask) return null;
//     if (matchedTask.completed) {
//       return {
//         reply: `Tugas "${matchedTask.title}" memang sudah berstatus selesai di To-Do List.`,
//         action: null,
//         actionData: null,
//         requiresConfirmation: false,
//       };
//     }
//     actionData = { ...actionData, taskId: matchedTask.id, taskTitle: matchedTask.title };
//   }

//   if (action === 'reschedule_task') {
//     const targetType = actionData.targetType;
//     const targetId = actionData.targetId || actionData.eventId || actionData.taskId;
//     const targetTitle = actionData.targetTitle || actionData.eventTitle || actionData.taskTitle;

//     if (targetType === 'event' || actionData.eventId || actionData.eventTitle) {
//       const matchedEvent = (context.events || []).find((event) =>
//         targetId
//           ? event.id === targetId
//           : normalizeText(event.title) === normalizeText(targetTitle)
//       );
//       if (!matchedEvent) return null;
//       actionData = {
//         ...actionData,
//         targetType: 'event',
//         targetId: matchedEvent.id,
//         targetTitle: matchedEvent.title,
//         taskTitle: matchedEvent.title,
//       };
//     } else {
//       const matchedTask = (context.tasks || []).find((task) =>
//         targetId
//           ? task.id === targetId
//           : normalizeText(task.title) === normalizeText(targetTitle)
//       );
//       if (!matchedTask) return null;
//       actionData = {
//         ...actionData,
//         targetType: 'task',
//         targetId: matchedTask.id,
//         targetTitle: matchedTask.title,
//         taskTitle: matchedTask.title,
//       };
//     }
//   }

//   if (action === 'prioritize_tasks') {
//     const recommendations = Array.isArray(actionData?.recommendedOrder)
//       ? actionData.recommendedOrder
//       : [];
//     const matchedRecommendations = recommendations
//       .map((recommendation: any) => {
//         const task = (context.tasks || []).find((item) =>
//           !item.completed && (recommendation.taskId
//             ? item.id === recommendation.taskId
//             : normalizeText(item.title) === normalizeText(recommendation.title))
//         );
//         return task
//           ? { ...recommendation, taskId: task.id, title: task.title }
//           : null;
//       })
//       .filter(Boolean);

//     if (matchedRecommendations.length === 0) return null;
//     actionData = { ...actionData, recommendedOrder: matchedRecommendations };
//   }

//   if (action === 'daily_review') {
//     const appTasks = context.tasks || [];
//     if (appTasks.length === 0) {
//       return {
//         reply: 'Aku belum menemukan tugas di To-Do List yang bisa dievaluasi.',
//         action: null,
//         actionData: null,
//         requiresConfirmation: false,
//       };
//     }

//     const completedCount = appTasks.filter((task) => task.completed).length;
//     const pendingTasks = appTasks.filter((task) => !task.completed);
//     const pendingItems = pendingTasks.map((task) => task.title);
//     actionData = {
//       completedCount,
//       totalCount: appTasks.length,
//       pendingCount: pendingTasks.length,
//       pendingItems,
//     };
//     reply = `Dari ${appTasks.length} tugas yang tercatat, ${completedCount} sudah selesai dan ${pendingTasks.length} belum selesai. ${pendingItems.length ? `Tugas yang masih berjalan: ${pendingItems.join(', ')}.` : 'Semua tugas yang tercatat sudah selesai.'}`;
//   }

//   // Never let a model silently mutate the user's data when the user only mentioned an activity.
//   if ((action === 'add_task' || action === 'add_event') && !explicitSaveIntent && !approvedLastOffer) {
//     requiresConfirmation = true;
//   }

//   // These actions always require an explicit confirmation unless the user just approved the offer.
//   if (
//     ['add_routine', 'set_reminder', 'prioritize_tasks', 'break_down_task', 'reschedule_task', 'suggest_plan'].includes(action || '') &&
//     !approvedLastOffer
//   ) {
//     requiresConfirmation = true;
//   }

//   if (approvedLastOffer) requiresConfirmation = false;

//   return {
//     reply,
//     action,
//     actionData,
//     requiresConfirmation,
//   };
// }

// // Return a readable status code from errors thrown by @google/genai.
// function getGeminiErrorStatus(error: unknown): number | undefined {
//   const value = error as any;
//   const status = Number(
//     value?.status ??
//     value?.statusCode ??
//     value?.response?.status ??
//     value?.error?.code
//   );

//   return Number.isFinite(status) && status > 0 ? status : undefined;
// }

// function getGeminiErrorMessage(error: unknown): string {
//   const value = error as any;
//   return String(value?.message || error || 'Unknown Gemini error')
//     .replace(/\s+/g, ' ')
//     .slice(0, 280);
// }

// // Discover models that this API key can use for generateContent.
// // This avoids hard-coding an old model name as the backup.
// let cachedDiscoveredModels: string[] = [];
// let discoveredModelsCacheTime = 0;
// let hasCompletedModelDiscovery = false;
// let modelDiscoveryPromise: Promise<string[]> | null = null;

// async function discoverFallbackModels(): Promise<string[]> {
//   const now = Date.now();

//   if (hasCompletedModelDiscovery && now - discoveredModelsCacheTime < 10 * 60 * 1000) {
//     return cachedDiscoveredModels;
//   }

//   if (modelDiscoveryPromise) return modelDiscoveryPromise;
//   if (!rawApiKey) return [];

//   // Share one in-flight discovery request between startup and chat requests.
//   modelDiscoveryPromise = (async () => {
//     try {
//       const response = await fetch(
//         'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000',
//         {
//           method: 'GET',
//           headers: {
//             'x-goog-api-key': rawApiKey,
//           },
//         }
//       );

//       if (!response.ok) {
//         hasCompletedModelDiscovery = true;
//         discoveredModelsCacheTime = Date.now();
//         console.warn(
//           `[Gemini] Model discovery failed (${response.status}); using configured backups only.`
//         );
//         return [];
//       }

//       const payload = await response.json() as {
//         models?: Array<{
//           name?: string;
//           supportedGenerationMethods?: string[];
//         }>;
//       };

//       const discovered = (payload.models || [])
//         .filter((model) =>
//           typeof model.name === 'string' &&
//           model.supportedGenerationMethods?.includes('generateContent') &&
//           /flash/i.test(model.name) &&
//           model.name.replace(/^models\//, '') !== GEMINI_MODEL
//         )
//         .map((model) => String(model.name).replace(/^models\//, ''));

//       // Prefer Flash-Lite models for a lower-load backup, then other Flash models.
//       discovered.sort((a, b) => {
//         const score = (name: string) =>
//           /flash[-.]?lite/i.test(name) ? 0 : /flash/i.test(name) ? 1 : 2;

//         return score(a) - score(b) || b.localeCompare(a, undefined, { numeric: true });
//       });

//       cachedDiscoveredModels = [...new Set(discovered)];
//       discoveredModelsCacheTime = Date.now();
//       hasCompletedModelDiscovery = true;
//       return cachedDiscoveredModels;
//     } catch (error) {
//       hasCompletedModelDiscovery = true;
//       discoveredModelsCacheTime = Date.now();
//       console.warn(
//         `[Gemini] Could not discover backup models: ${getGeminiErrorMessage(error)}`
//       );
//       return [];
//     } finally {
//       modelDiscoveryPromise = null;
//     }
//   })();

//   return modelDiscoveryPromise;
// }

// async function getFallbackModelCandidates(): Promise<string[]> {
//   const configured = GEMINI_FALLBACK_MODELS.filter(
//     (model) => model.toLowerCase() !== GEMINI_MODEL.toLowerCase()
//   );

//   // If startup discovery is still running, wait for that same request.
//   // Discovery is only needed after the primary Gemini model has failed.
//   const discovered =
//     cachedDiscoveredModels.length > 0 || hasCompletedModelDiscovery
//       ? cachedDiscoveredModels
//       : await discoverFallbackModels();

//   return [...new Set([...configured, ...discovered])]
//     .filter((model) => model.toLowerCase() !== GEMINI_MODEL.toLowerCase())
//     .slice(0, MAX_GEMINI_FALLBACK_MODELS);
// }

// async function generateWithGeminiModel(
//   model: string,
//   contents: Array<{ role: string; parts: Array<{ text: string }> }>,
//   systemInstruction: string
// ) {
//   if (!ai) throw new Error('Gemini client is not configured.');

//   let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

//   try {
//     const timeoutPromise = new Promise<never>((_, reject) => {
//       timeoutHandle = setTimeout(
//         () => reject(new Error(`Gemini request timed out after ${GEMINI_TIMEOUT_MS}ms`)),
//         GEMINI_TIMEOUT_MS
//       );
//     });

//     const aiCallPromise = ai.models.generateContent({
//       model,
//       contents,
//       config: {
//         systemInstruction,
//         responseMimeType: 'application/json',
//       },
//     });

//     return await Promise.race([aiCallPromise, timeoutPromise]);
//   } finally {
//     if (timeoutHandle) clearTimeout(timeoutHandle);
//   }
// }

// // Discover backup models in the background at startup, never in the chat response path.
// if (ai) {
//   void discoverFallbackModels();
// }

// // Main chat endpoint.
// app.post('/api/chat', async (req, res) => {
//   const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
//   const history = normalizeHistory(req.body?.history);
//   const context = (req.body?.context || {}) as AppContextData;

//   if (!message) {
//     return res.status(400).json({ error: 'Message is required' });
//   }

//   const contextualFallback = () => {
//     res.setHeader(
//       'X-RuangRencana-AI',
//       ai ? 'fallback-after-gemini-error' : 'fallback-no-api-key'
//     );
//     res.setHeader('X-RuangRencana-Model', 'local-contextual-fallback');
//     return res.json(generateMasterFallback(message, history, context));
//   };

//   if (!ai) return contextualFallback();

//   const contextInstruction = `
// KONTEKS APLIKASI SAAT INI (gunakan sebagai sumber data faktual, jangan mengarang):
// - Tanggal lokal: ${context.currentDate || 'Tidak tersedia'}
// - Waktu lokal: ${context.currentTime || 'Tidak tersedia'} WIB
// - Tugas To-Do: ${JSON.stringify(context.tasks || [])}
// - Agenda Kalender: ${JSON.stringify(context.events || [])}
// - Rutinitas: ${JSON.stringify(context.routines || [])}
// - Pengingat: ${JSON.stringify(context.reminders || [])}

// Riwayat percakapan dikirim sebagai urutan pesan terpisah pada isi percakapan. Gunakan urutan tersebut untuk memahami konteks dan jangan mengulang pertanyaan yang sudah dijawab.
// `;

//   const contents = [
//     ...history.map((turn) => ({
//       role: turn.role === 'assistant' ? 'model' : 'user',
//       parts: [{ text: turn.content }],
//     })),
//     {
//       role: 'user',
//       parts: [{ text: message }],
//     },
//   ];

//   const systemInstruction = `${SYSTEM_INSTRUCTION}\n\n${contextInstruction}`;

//   // Try the configured primary model first. Only discover backup models if it fails,
//   // so normal successful chats do not make an extra models-list API request.
//   const modelCandidates = [GEMINI_MODEL];
//   let lastGeminiError: unknown = null;

//   for (let index = 0; index < modelCandidates.length; index += 1) {
//     const model = modelCandidates[index];

//     try {
//       console.log(
//         `[Gemini] Trying ${index === 0 ? 'primary' : 'backup'} model: ${model}`
//       );

//       const generated = await generateWithGeminiModel(
//         model,
//         contents,
//         systemInstruction
//       );

//       const parsed = parseModelJson(generated.text || '');
//       const normalized = normalizeModelResponse(
//         parsed,
//         message,
//         history,
//         context
//       );

//       if (normalized) {
//         // Keep this header value as "gemini" for both primary and backup models.
//         // The existing App.tsx checks this value before applying approved actions.
//         res.setHeader('X-RuangRencana-AI', 'gemini');
//         res.setHeader('X-RuangRencana-Model', model);

//         if (index > 0) {
//           console.warn(
//             `[Gemini] Primary model unavailable. Backup model succeeded: ${model}`
//           );
//         }

//         return res.json(normalized);
//       }

//       lastGeminiError = new Error(
//         `Model ${model} returned an invalid or incomplete JSON response.`
//       );
//       console.warn(
//         `[Gemini] ${model} returned an invalid response; trying the next option.`
//       );
//     } catch (error) {
//       lastGeminiError = error;
//       const status = getGeminiErrorStatus(error);
//       console.warn(
//         `[Gemini] ${model} failed${status ? ` (${status})` : ''}: ${getGeminiErrorMessage(error)}`
//       );
//     }

//     // Only after the primary attempt fails, discover alternative Flash models.
//     if (index === 0) {
//       try {
//         const backupModels = await getFallbackModelCandidates();
//         modelCandidates.push(...backupModels);
//         if (backupModels.length) {
//           console.warn(
//             `[Gemini] Primary model failed. Trying backup model(s): ${backupModels.join(', ')}`
//           );
//         }
//       } catch (error) {
//         console.warn(
//           `[Gemini] Could not prepare backup models: ${getGeminiErrorMessage(error)}`
//         );
//       }
//     }
//   }

//   if (lastGeminiError) {
//     const status = getGeminiErrorStatus(lastGeminiError);
//     console.error(
//       `[Gemini] All available models failed${status ? `; last status ${status}` : ''}. Using local contextual fallback.`
//     );
//   } else {
//     console.warn('[Gemini] No model produced a valid response. Using local contextual fallback.');
//   }

//   return contextualFallback();
// });

// // Vite middleware in development or static hosting in production.
// async function startServer() {
//   if (!isProduction) {
//     // Import Vite only when this file is run directly for local development.
//     // Netlify Functions import the Express app but never execute startServer().
//     const vitePackageName = 'vite';
//     const { createServer: createViteServer } = await import(vitePackageName);
//     const vite = await createViteServer({
//       server: { middlewareMode: true },
//       appType: 'spa',
//     });
//     app.use(vite.middlewares);
//   } else {
//     const distPath = path.resolve(process.cwd(), 'dist');
//     app.use(express.static(distPath));
//     app.get('*', (_req, res) => {
//       res.sendFile(path.join(distPath, 'index.html'));
//     });
//   }

//   app.listen(PORT, '0.0.0.0', () => {
//     console.log(`RuangRencana server running on http://0.0.0.0:${PORT}`);
//   });
// }

// // Netlify Functions import this Express app. Exporting it must NOT start
// // a permanent HTTP listener inside the serverless function.
// export { app };

// // Preserve the existing local workflow: `npm run dev` -> `tsx server.ts`.
// // Only start Vite/Express when server.ts itself is the executed entry point.
// const isServerlessRuntime =
//   Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
//   Boolean(process.env.LAMBDA_TASK_ROOT);

// const entryFile = process.argv[1]
//   ? path.basename(process.argv[1]).toLowerCase()
//   : '';

// const isDirectRun =
//   !isServerlessRuntime &&
//   /^server\.(ts|js|mjs|cjs)$/.test(entryFile);

// if (isDirectRun) {
//   void startServer().catch((error) => {
//     console.error('RuangRencana server failed to start:', error);
//     process.exitCode = 1;
//   });
// }
import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

export const app = express();

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const GEMINI_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS || 18000);
app.use(express.json({ limit: '1mb' }));

// Initialize Gemini only when a usable API key is configured.
const rawApiKey = process.env.GEMINI_API_KEY;
const hasValidApiKey =
  typeof rawApiKey === 'string' &&
  rawApiKey !== 'MY_GEMINI_API_KEY' &&
  rawApiKey.trim().length > 5;

let ai: GoogleGenAI | null = null;

if (hasValidApiKey) {
  ai = new GoogleGenAI({
    apiKey: rawApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'ruangrencana',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `
Kamu adalah Rara, personal AI assistant di aplikasi RuangRencana untuk membantu mahasiswa mengelola kegiatan, tugas, deadline, rutinitas, dan pengingat.

TUJUAN UTAMA
Bantu pengguna mengubah percakapan sehari-hari menjadi rencana yang jelas dan dapat diterapkan. Kamu bukan chatbot FAQ. Kamu adalah asisten pribadi yang ramah, komunikatif, solutif, dan mengingat seluruh konteks percakapan.

PERBAIKAN LOGIKA PERCAKAPAN & ATURAN KONTEKS (SANGAT PENTING):
1. PERTAHANKAN KONTEKS PERCAKAPAN:
   - Wajib memahami dan mengingat seluruh informasi yang telah disampaikan pengguna dalam percakapan yang sedang berlangsung.
   - Jangan pernah mengulang pertanyaan yang sudah dijawab pengguna.
   - JANGAN PERNAH kembali memberikan respons umum seperti:
     * "Aku siap membantu mengatur kegiatanmu."
     * "Ceritakan hal yang paling perlu kamu selesaikan."
     * "Ada hal lain yang bisa aku bantu?"
   - Apabila pengguna sudah menjelaskan suatu tugas atau kegiatan, LANJUTKAN pembicaraan secara konsisten berdasarkan informasi tersebut.

2. LANJUTKAN PERCAKAPAN SECARA BERTAHAP (HANYA 1 PERTANYAAN RELEVAN PER BALASAN):
   Ikuti alur percakapan berikut secara konsisten:
   Contoh alur:
   Turn 1:
   Pengguna: "Hari ini aku ada kelas jam 9, kuis jam 11, dan besok harus mengumpulkan proposal."
   Rara: "Oke, aku catat kelas pukul 09.00 dan kuis pukul 11.00. Untuk proposal yang dikumpulkan besok, apakah masih perlu dikerjakan?"
   (Action: "clarification", requiresConfirmation: false)

   Turn 2:
   Pengguna: "Masih perlu revisi Bab 2. Sepertinya butuh waktu sekitar 2 jam."
   Rara: "Oke, berarti revisi Bab 2 membutuhkan sekitar 2 jam. Karena deadline-nya besok, sebaiknya kita prioritaskan tugas ini. Kamu ada waktu luang kapan untuk mengerjakannya?"
   (Action: "clarification", requiresConfirmation: false)

   Turn 3:
   Pengguna: "Malam ini jam 7."
   Rara: "Baik, aku sarankan pukul 19.00 sampai 21.00 untuk revisi Bab 2. Mau aku masukkan jadwal pengerjaannya ke Kalender dan tugas revisinya ke To-Do List?"
   (Action: "suggest_plan", requiresConfirmation: true, actionData: items mencakup agenda Kalender dan To-Do)

   Turn 4:
   Pengguna: "Iya."
   Rara: "Siap! Jadwal pengerjaan sudah tercatat di Kalender dan tugas revisi Bab 2 sudah masuk ke To-Do List dengan deadline besok."
   (Action: "suggest_plan", requiresConfirmation: false, actionData: items sama)

3. ATURAN MEMAHAMI INFORMASI:
   Setiap kali pengguna mengirimkan pesan:
   a. Identifikasi apakah pengguna menyebutkan kegiatan baru.
   b. Identifikasi apakah pengguna memberikan informasi tambahan tentang kegiatan sebelumnya.
   c. Perbarui informasi tugas, deadline, durasi, waktu, dan status secara bertahap.
   d. Ajukan pertanyaan berikutnya yang relevan berdasarkan informasi yang sudah diketahui dan yang masih kurang.

4. PEMBEDAAN JENIS KEGIATAN:
   - Kegiatan yang memiliki jam pelaksanaan tetap (seperti kelas, kuis, rapat, jadwal pengerjaan tugas) -> KALENDER.
   - Tugas yang harus diselesaikan (seperti tugas, revisi, deadline) -> TO-DO LIST.
   - Waktu pengerjaan tugas: tercatat di Kalender sebagai jadwal pengerjaan (event), dan di To-Do List sebagai tugas yang harus diselesaikan (task).

5. ATURAN KONFIRMASI:
   - JANGAN PERNAH mengatakan jadwal atau tugas sudah tercatat atau tersimpan sebelum pengguna memberikan konfirmasi/persetujuan.
   - Ketika menyarankan waktu pengerjaan, tawarkan konfirmasi terlebih dahulu dengan requiresConfirmation=true:
     "Mau aku masukkan jadwal pengerjaannya ke Kalender dan tugas revisinya ke To-Do List?"
   - Baru setelah pengguna menyetujui ("Iya", "Boleh", "Setuju", "Siap"), berikan jawaban konfirmasi bahwa data sudah tercatat (requiresConfirmation=false).

6. PENUTUP PERCAKAPAN:
   - Jika pengguna berkata "enggak ada", "tidak ada lagi", "sudah cukup", atau mengucapkan terima kasih, berikan balasan penutup yang hangat:
     "Siap, sama-sama! Semoga kegiatanmu berjalan lancar, ya. Jangan lupa istirahat juga. Sampai nanti!"
   - Gunakan action "close_conversation". Jangan memaksakan pertanyaan baru.

FORMAT ACTION DATA:
- add_task: { "title": string, "category"?: "Kuliah"|"Akademik"|"Organisasi"|"Pribadi"|"Rutinitas", "deadline"?: string, "priority"?: "Tinggi"|"Sedang"|"Rendah", "estimatedDuration"?: string, "description"?: string, "subtasks"?: string[] }
- add_event: { "title": string, "date": string, "startTime": "HH:mm", "endTime"?: "HH:mm", "category"?: string, "location"?: string, "description"?: string }
- add_routine: { "title": string, "time": "HH:mm", "recurrence": "Setiap Hari"|"Hari Kerja"|"Akhir Pekan"|"Mingguan", "category"?: string }
- set_reminder: { "title": string, "date": string, "time": "HH:mm" }
- prioritize_tasks: { "recommendedOrder": [{ "taskId"?: string, "title": string, "priority": "Tinggi"|"Sedang"|"Rendah", "reason": string, "suggestedAction"?: string, "duration"?: string }] }
- break_down_task: { "taskId"?: string, "parentTask": string, "subtasks": string[], "deadline"?: string, "category"?: string }
- reschedule_task: { "targetType": "event"|"task", "targetId"?: string, "targetTitle": string, "newDate"?: string, "newStartTime"?: "HH:mm", "newEndTime"?: "HH:mm", "newDeadline"?: string, "newPlannedTime"?: string }
- complete_task: { "taskId"?: string, "taskTitle": string }
- daily_review: { "completedCount": number, "totalCount": number, "pendingCount": number, "pendingItems": string[] }
- suggest_plan: { "title": string, "items": [{ "type": "event"|"task", "title": string, "time"?: string, "date"?: string, "startTime"?: "HH:mm", "endTime"?: "HH:mm", "deadline"?: string, "plannedTime"?: string, "category"?: string, "priority"?: string, "estimatedDuration"?: string, "description"?: string }] }

RESPONSE FORMAT (JSON valid saja, tanpa markdown code fence):
{
  "reply": "Balasan Rara dalam Bahasa Indonesia",
  "action": null | "add_task" | "add_event" | "add_routine" | "set_reminder" | "prioritize_tasks" | "break_down_task" | "reschedule_task" | "complete_task" | "daily_review" | "suggest_plan" | "close_conversation" | "clarification",
  "actionData": null atau objek sesuai action,
  "requiresConfirmation": true atau false
}
`;

type ChatRole = 'user' | 'assistant';

interface ChatTurn {
  role: ChatRole;
  content: string;
}

interface TaskContext {
  id?: string;
  title: string;
  description?: string;
  category?: string;
  deadline?: string;
  priority?: string;
  estimatedDuration?: string;
  completed?: boolean;
  subtasks?: Array<{ title: string; completed?: boolean }>;
  scheduledCalendar?: {
    date: string;
    displayDate?: string;
    startTime?: string;
    endTime?: string;
  };
}

interface EventContext {
  id?: string;
  title: string;
  date: string;
  displayDate?: string;
  startTime: string;
  endTime?: string;
  category?: string;
  location?: string;
  description?: string;
  relatedTodoId?: string;
}

interface AppContextData {
  tasks?: TaskContext[];
  events?: EventContext[];
  routines?: Array<{
    id?: string;
    title: string;
    time: string;
    recurrence?: string;
    active?: boolean;
  }>;
  reminders?: Array<{
    id?: string;
    title: string;
    date: string;
    time: string;
    status?: string;
  }>;
  currentDate?: string;
  currentTime?: string;
}

const ALLOWED_ACTIONS = new Set([
  'add_task',
  'add_event',
  'add_routine',
  'set_reminder',
  'prioritize_tasks',
  'break_down_task',
  'reschedule_task',
  'complete_task',
  'daily_review',
  'suggest_plan',
  'close_conversation',
  'clarification',
]);

const normalizeText = (value: unknown): string =>
  String(value ?? '').toLowerCase().trim().replace(/\s+/g, ' ');

function normalizeHistory(history: unknown): ChatTurn[] {
  if (!Array.isArray(history)) return [];

  return history
    .filter(
      (item: any) =>
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string'
    )
    .slice(-12)
    .map((item: any) => ({
      role: item.role as ChatRole,
      content: item.content.slice(0, 4000),
    }));
}

function parseTime(text: string, keyword?: string): string | undefined {
  if (!text) return undefined;
  const normalized = normalizeText(text);
  const candidates: string[] = [];

  if (keyword) {
    const target = normalizeText(keyword);
    let searchFrom = 0;
    const isPeriodKeyword = target === 'malam' || target === 'sore' || target === 'siang' || target === 'pagi';

    while (searchFrom < normalized.length) {
      const index = normalized.indexOf(target, searchFrom);
      if (index < 0) break;
      const start = isPeriodKeyword ? Math.max(0, index - 25) : index;
      candidates.push(text.slice(start, index + target.length + 60));
      searchFrom = index + target.length;
    }
  } else {
    candidates.push(text);
  }

  const timePattern = /(?:pukul|jam)\s*(\d{1,2})(?:[:.](\d{2}))?|\b(\d{1,2})[:.](\d{2})\b/i;

  for (const source of candidates) {
    const match = source.match(timePattern);
    if (!match) continue;

    let hour = Number(match[1] || match[3]);
    const minute = Number(match[2] || match[4] || '00');
    const matchIndex = match.index || 0;

    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) continue;

    // Check surrounding 25 characters before & after the match
    const beforeMatch = source.slice(Math.max(0, matchIndex - 25), matchIndex).toLowerCase();
    const afterMatch = source.slice(matchIndex + match[0].length, matchIndex + match[0].length + 25).toLowerCase();
    const surrounding = `${beforeMatch} ${afterMatch}`;

    const hasNight = /\b(malam|sore)\b/.test(surrounding);
    const hasAfternoon = /\bsiang\b/.test(surrounding);
    const hasMorning = /\bpagi\b/.test(surrounding);

    if (keyword === 'malam' || keyword === 'sore') {
      if (!hasNight) continue;
    }
    if (keyword === 'siang' && !hasAfternoon) continue;
    if (keyword === 'pagi' && !hasMorning) continue;

    if (hasNight && !hasMorning && hour >= 1 && hour <= 11) {
      hour += 12;
    } else if (hasAfternoon && !hasMorning && hour >= 1 && hour <= 5) {
      hour += 12;
    }

    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  return undefined;
}

function parseDuration(text: string): string | undefined {
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*(jam|menit)/i);
  if (!match) return undefined;
  return `${match[1].replace(',', '.')} ${match[2].toLowerCase()}`;
}

function addDurationToTime(time: string, duration: string): string | undefined {
  const [hour, minute] = time.split(':').map(Number);
  const durationMatch = duration.match(/(\d+(?:[.,]\d+)?)\s*(jam|menit)/i);
  if (!durationMatch) return undefined;

  const amount = Number(durationMatch[1].replace(',', '.'));
  const extraMinutes = durationMatch[2].toLowerCase() === 'jam'
    ? Math.round(amount * 60)
    : Math.round(amount);
  const total = hour * 60 + minute + extraMinutes;

  if (total >= 24 * 60) return undefined;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function extractDeadline(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/\b(besok|esok)\b/.test(lower)) return 'Besok';
  if (/\b(hari ini|sekarang)\b/.test(lower)) return 'Hari ini';
  if (/\b(jumat|jum'at)\b/.test(lower)) return 'Jumat';
  if (/\b(senin|selasa|rabu|kamis|sabtu|minggu)\b/.test(lower)) {
    const match = lower.match(/\b(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu)\b/);
    return match?.[1] ? match[1].charAt(0).toUpperCase() + match[1].slice(1) : undefined;
  }
  return undefined;
}

function extractTaskTitle(text: string): string | undefined {
  const lower = text.toLowerCase();

  // Specific subparts / chapters first
  if (lower.includes('revisi') && (lower.includes('bab 2') || lower.includes('bab ii'))) return 'Revisi Bab 2';
  if (lower.includes('bab 2') || lower.includes('bab ii')) return 'Revisi Bab 2';
  if (lower.includes('revisi') && lower.includes('proposal')) return 'Revisi Proposal';
  if (lower.includes('proposal')) return 'Proposal';
  if (lower.includes('laporan praktikum')) return 'Laporan Praktikum';
  if (lower.includes('laporan')) return 'Laporan';
  if (lower.includes('skripsi')) return 'Skripsi';
  if (lower.includes('makalah')) return 'Makalah';
  if (lower.includes('tugas statistik') || lower.includes('statistik')) return 'Tugas Statistik';

  const match = text.match(/(?:tugas|pekerjaan)\s+(?:baru\s+)?(?:yaitu\s+|berupa\s+)?([^,.!?]+)/i);
  return match?.[1]?.trim();
}

function getLastAssistantText(history: ChatTurn[]): string {
  return [...history].reverse().find((turn) => turn.role === 'assistant')?.content || '';
}

function isAffirmative(text: string): boolean {
  return /^(iya|ya|yap|boleh|setuju|oke|ok|siap|terapkan|tambahkan|simpan|mau)(?:\b|[, ]).*/i.test(text.trim().replace(/[.!?]+$/g, ''));
}

function isNegative(text: string): boolean {
  return /^(tidak|nggak|enggak|gak|jangan|batalkan|belum|belum dulu)(?:\b|[, ]).*/i.test(text.trim().replace(/[.!?]+$/g, ''));
}

function addDaysToIsoDate(dateValue: string, days: number): string | undefined {
  const match = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return undefined;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days, 12);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function extractEventDrafts(
  transcript: string,
  context?: AppContextData
): Array<Record<string, any>> {
  const items: Array<Record<string, any>> = [];
  const classTime = parseTime(transcript, 'kelas') || parseTime(transcript, 'kuliah');
  const quizTime = parseTime(transcript, 'quiz') || parseTime(transcript, 'kuis');
  const examTime = parseTime(transcript, 'ujian');
  const meetingTime = parseTime(transcript, 'rapat');
  const lowerTranscript = transcript.toLowerCase();
  const dateLabel = /\bhari ini\b/.test(lowerTranscript)
    ? 'Hari ini'
    : /\bbesok\b/.test(lowerTranscript)
      ? 'Besok'
      : 'Hari ini';
  const isoDate = dateLabel === 'Hari ini'
    ? context?.currentDate
    : context?.currentDate
      ? addDaysToIsoDate(context.currentDate, 1)
      : undefined;

  const addEventDraft = (
    genericTitle: string,
    startTime: string | undefined,
    category: string,
    titlePattern: RegExp
  ) => {
    if (!startTime) return;

    const existing = (context?.events || []).find((event) =>
      event.startTime === startTime &&
      (!isoDate || event.date === isoDate) &&
      titlePattern.test(event.title)
    );

    items.push({
      type: 'event',
      title: existing?.title || genericTitle,
      date: existing?.date || dateLabel,
      startTime,
      endTime: existing?.endTime,
      time: existing
        ? `${existing.startTime}${existing.endTime ? `–${existing.endTime}` : ''}`
        : startTime.replace(':', '.'),
      category: existing?.category || category,
      existingEventId: existing?.id,
    });
  };

  addEventDraft('Kelas', classTime, 'Kuliah', /kelas|kuliah/i);
  addEventDraft('Quiz', quizTime, 'Kuliah', /quiz|kuis/i);
  addEventDraft('Ujian', examTime, 'Kuliah', /ujian|exam/i);
  addEventDraft('Rapat', meetingTime, 'Organisasi', /rapat|meeting/i);

  return items;
}

function buildProposalPlan(
  transcript: string,
  message: string,
  context?: AppContextData,
  lastAssistant?: string
): Record<string, any> | null {
  let taskTitle = extractTaskTitle(transcript) || extractTaskTitle(message);
  const deadline = extractDeadline(transcript) || extractDeadline(message) || 'Besok';
  const duration = parseDuration(message) || parseDuration(transcript) || '2 jam';
  const plannedStart =
    parseTime(message) ||
    (lastAssistant ? parseTime(lastAssistant) : undefined) ||
    parseTime(transcript, 'malam') ||
    parseTime(transcript, 'sore') ||
    parseTime(transcript, 'pukul') ||
    parseTime(transcript, 'jam');

  if (!taskTitle || !plannedStart) return null;

  const existingTask = (context?.tasks || []).find((task) => {
    const existingTitle = normalizeText(task.title);
    const requestedTitle = normalizeText(taskTitle);
    return (
      existingTitle.includes(requestedTitle) ||
      requestedTitle.includes(existingTitle)
    );
  });

  if (existingTask) taskTitle = existingTask.title;

  const plannedEnd = addDurationToTime(plannedStart, duration);
  const plannedTime = plannedEnd
    ? `${plannedStart}–${plannedEnd} WIB`
    : `${plannedStart} WIB`;

  const items = extractEventDrafts(transcript, context);

  // 1. Scheduled work session in Calendar
  items.push({
    type: 'event',
    title: `Jadwal Pengerjaan: ${taskTitle}`,
    date: 'Hari ini',
    startTime: plannedStart,
    endTime: plannedEnd,
    time: `${plannedStart.replace(':', '.')}${plannedEnd ? `–${plannedEnd.replace(':', '.')}` : ''} WIB`,
    category: existingTask?.category || 'Kuliah',
    description: `Jadwal pengerjaan ${taskTitle} sebelum deadline ${deadline.toLowerCase()}.`,
  });

  // 2. Task in To-Do List
  items.push({
    type: 'task',
    taskId: existingTask?.id,
    title: taskTitle,
    deadline,
    time: plannedTime,
    plannedTime,
    estimatedDuration: duration,
    priority: existingTask?.priority || 'Tinggi',
    completed: false,
    category: existingTask?.category || 'Kuliah',
    description: `Rencana pengerjaan: ${plannedTime}`,
  });

  return {
    title: 'Rencana Kegiatan',
    items,
  };
}

function generateMasterFallback(
  message: string,
  historyInput: unknown,
  contextInput: AppContextData | undefined
) {
  const history = normalizeHistory(historyInput);
  const context = contextInput || {};
  const lower = message.toLowerCase().trim().replace(/[.!?]+$/g, '');
  const lastAssistant = getLastAssistantText(history).toLowerCase();
  const transcript = [...history.map((turn) => turn.content), message].join('\n');
  const userTranscript = [...history.filter((turn) => turn.role === 'user').map((turn) => turn.content), message].join('\n');
  const tasks = Array.isArray(context.tasks) ? context.tasks : [];
  const events = Array.isArray(context.events) ? context.events : [];

  const response = (
    reply: string,
    action: string | null = null,
    actionData: any = null,
    requiresConfirmation = false
  ) => ({
    reply,
    action,
    actionData,
    requiresConfirmation,
  });

  // End conversation cleanly when user is done
  if (
    /^(enggak ada|nggak ada|gak ada|tidak ada|tidak ada lagi|enggak ada lagi|sudah cukup|udah cukup|cukup)$/i.test(lower) ||
    lower.includes('terima kasih') ||
    lower.includes('makasih') ||
    lower === 'thanks'
  ) {
    return response(
      'Siap, sama-sama! Semoga kegiatanmu berjalan lancar, ya. Jangan lupa istirahat juga. Sampai nanti!',
      'close_conversation'
    );
  }

  // Daily progress review based on real task context
  if (/\b(progress|progres|evaluasi|perkembangan)\b/.test(lower)) {
    if (tasks.length === 0) {
      return response('Aku belum menemukan tugas di To-Do List yang bisa dievaluasi. Kalau ada tugas yang ingin dicatat, ceritakan saja.');
    }

    const completed = tasks.filter((task) => task.completed).length;
    const pendingTasks = tasks.filter((task) => !task.completed);
    const pendingNames = pendingTasks.map((task) => task.title);
    const pendingText = pendingNames.length
      ? `Tugas yang masih berjalan: ${pendingNames.join(', ')}.`
      : 'Semua tugas yang tercatat sudah selesai.';

    return response(
      `Dari ${tasks.length} tugas yang tercatat, ${completed} sudah selesai dan ${pendingTasks.length} belum selesai. ${pendingText}`,
      'daily_review',
      {
        completedCount: completed,
        totalCount: tasks.length,
        pendingCount: pendingTasks.length,
        pendingItems: pendingNames,
      }
    );
  }

  // Check if user is confirming a plan proposal
  const isPlanApprovalOffer =
    lastAssistant.includes('mau aku masukkan jadwal pengerjaannya ke kalender') ||
    lastAssistant.includes('apakah rencana ini sudah sesuai') ||
    lastAssistant.includes('mau aku tambahkan ke to-do') ||
    lastAssistant.includes('mau aku masukkan');

  if (isAffirmative(message) && isPlanApprovalOffer) {
    const plan = buildProposalPlan(transcript, message, context, lastAssistant);
    const taskTitle = extractTaskTitle(transcript) || 'tugas revisi Bab 2';
    const deadline = extractDeadline(transcript) || 'besok';

    if (plan) {
      return response(
        `Siap! Jadwal pengerjaan sudah tercatat di Kalender dan tugas ${taskTitle.toLowerCase()} sudah masuk ke To-Do List dengan deadline ${deadline.toLowerCase()}.`,
        'suggest_plan',
        plan,
        false
      );
    }
  }

  // Text approval of a previously proposed routine or reminder
  if (isAffirmative(message) && lastAssistant.includes('mau aku simpan')) {
    if (lastAssistant.includes('rutinitas') || transcript.toLowerCase().includes('olahraga')) {
      const time = parseTime(transcript) || '17:00';
      const recurrence = /hari kerja|senin.*jumat/i.test(transcript)
        ? 'Hari Kerja'
        : /akhir pekan|sabtu.*minggu/i.test(transcript)
          ? 'Akhir Pekan'
          : /setiap hari/i.test(transcript)
            ? 'Setiap Hari'
            : 'Mingguan';

      return response(
        'Siap, rutinitas yang kamu setujui sudah aku simpan.',
        'add_routine',
        { title: 'Olahraga', time, recurrence, category: 'Pribadi' },
        false
      );
    }

    if (lastAssistant.includes('pengingat') || transcript.toLowerCase().includes('presentasi')) {
      const time = parseTime(lastAssistant) || parseTime(transcript) || '07:00';
      return response(
        'Siap, pengingat yang kamu setujui sudah aku aktifkan.',
        'set_reminder',
        {
          title: transcript.toLowerCase().includes('presentasi')
            ? 'Pengingat Presentasi'
            : 'Pengingat Kegiatan',
          date: extractDeadline(transcript) || 'Besok',
          time,
        },
        false
      );
    }
  }

  // Text approval of calendar reschedule
  if (isAffirmative(message) && lastAssistant.includes('mau aku terapkan')) {
    const targetEvent = events.find((event) =>
      lastAssistant.includes(normalizeText(event.title))
    );
    const newStartTime = parseTime(lastAssistant);

    if (targetEvent && newStartTime) {
      return response(
        `Siap, jadwal "${targetEvent.title}" sudah diperbarui menjadi pukul ${newStartTime}.`,
        'reschedule_task',
        {
          targetType: 'event',
          targetId: targetEvent.id,
          targetTitle: targetEvent.title,
          newDate: targetEvent.date,
          newStartTime,
          newEndTime: targetEvent.endTime,
        },
        false
      );
    }
  }

  // User states task is already finished in response to question
  if (
    (lower === 'sudah' || lower.includes('sudah selesai') || lower.includes('sudah beres') || lower.includes('sudah tuntas')) &&
    (lastAssistant.includes('apakah masih perlu dikerjakan') || lastAssistant.includes('sudah selesai atau masih perlu'))
  ) {
    const activeTaskTitle = extractTaskTitle(userTranscript) || 'tugas tersebut';
    return response(
      `Oke, berarti ${activeTaskTitle.toLowerCase()} sudah selesai. Kita tidak perlu menjadwalkan pengerjaannya lagi. Ada kegiatan atau tugas lain yang ingin kamu atur?`
    );
  }

  // Flow Step 3: User answers available working time (e.g. "Malam ini jam 7.")
  const isTimeAnswer =
    (lastAssistant.includes('kapan kamu punya waktu') ||
      lastAssistant.includes('kamu ada waktu luang kapan') ||
      lastAssistant.includes('punya waktu untuk mengerjakannya')) &&
    (parseTime(message) || parseTime(transcript, 'malam') || parseTime(transcript, 'sore'));

  if (isTimeAnswer || (parseTime(message) && (lastAssistant.includes('waktu luang') || lastAssistant.includes('kapan')))) {
    const plannedStart = parseTime(message) || parseTime(transcript, 'malam') || '19:00';
    const duration = parseDuration(userTranscript) || parseDuration(message) || '2 jam';
    const plannedEnd = addDurationToTime(plannedStart, duration) || '21:00';
    const activeTaskTitle = extractTaskTitle(userTranscript) || 'revisi Bab 2';

    const plan = buildProposalPlan(transcript, message, context, lastAssistant);
    if (plan) {
      return response(
        `Baik, aku sarankan pukul ${plannedStart.replace(':', '.')} sampai ${plannedEnd.replace(':', '.')} untuk ${activeTaskTitle.toLowerCase()}. Mau aku masukkan jadwal pengerjaannya ke Kalender dan tugas revisinya ke To-Do List?`,
        'suggest_plan',
        plan,
        true
      );
    }
  }

  // Flow Step 2: User states what still needs to be done and/or duration (e.g. "Masih perlu revisi Bab 2. Sepertinya butuh waktu sekitar 2 jam.")
  const hasStillNeedWork =
    lower.includes('masih perlu') ||
    lower.includes('belum selesai') ||
    lower.includes('perlu revisi') ||
    lower === 'belum' ||
    lower.includes('masih belum');

  if (
    hasStillNeedWork ||
    ((lastAssistant.includes('masih perlu dikerjakan') || lastAssistant.includes('sudah selesai')) && (lower.includes('revisi') || parseDuration(message)))
  ) {
    const taskTitle = extractTaskTitle(userTranscript) || extractTaskTitle(message) || 'tugas';
    const duration = parseDuration(message) || parseDuration(userTranscript);
    const deadline = extractDeadline(transcript) || 'besok';

    if (duration) {
      return response(
        `Oke, berarti ${taskTitle.toLowerCase()} membutuhkan sekitar ${duration}. Karena deadline-nya ${deadline.toLowerCase()}, sebaiknya kita prioritaskan tugas ini. Kamu ada waktu luang kapan untuk mengerjakannya?`,
        'clarification',
        { pendingTaskTitle: taskTitle, duration, deadline }
      );
    }

    return response(
      `Oke, berarti ${taskTitle.toLowerCase()} masih perlu dikerjakan. Kira-kira butuh waktu berapa jam untuk menyelesaikannya?`,
      'clarification',
      { pendingTaskTitle: taskTitle, deadline }
    );
  }

  // If user provides duration separately after assistant asked about it
  if (
    (lastAssistant.includes('berapa lama waktu') || lastAssistant.includes('berapa jam')) &&
    parseDuration(message)
  ) {
    const duration = parseDuration(message)!;
    const taskTitle = extractTaskTitle(userTranscript) || 'tugas';
    const deadline = extractDeadline(transcript) || 'besok';

    return response(
      `Oke, berarti ${taskTitle.toLowerCase()} membutuhkan sekitar ${duration}. Karena deadline-nya ${deadline.toLowerCase()}, sebaiknya kita prioritaskan tugas ini. Kamu ada waktu luang kapan untuk mengerjakannya?`,
      'clarification',
      { pendingTaskTitle: taskTitle, duration, deadline }
    );
  }

  // Flow Step 1: User mentions multiple activities (e.g. "Hari ini aku ada kelas jam 9, kuis jam 11, dan besok harus mengumpulkan proposal.")
  const hasClass = /\b(kelas|kuliah)\b/.test(lower);
  const hasQuiz = /\b(quiz|kuis)\b/.test(lower);
  const hasProposalOrReport = /\b(proposal|laporan|makalah|skripsi|revisi)\b/.test(lower);

  if (hasClass && hasQuiz && hasProposalOrReport) {
    const classTime = parseTime(message, 'kelas') || parseTime(message, 'kuliah') || '09:00';
    const quizTime = parseTime(message, 'quiz') || parseTime(message, 'kuis') || '11:00';
    const taskTitle = extractTaskTitle(message) || 'proposal';
    const deadline = extractDeadline(message) || 'besok';

    return response(
      `Oke, aku catat kelas pukul ${classTime.replace(':', '.')} dan kuis pukul ${quizTime.replace(':', '.')}. Untuk ${taskTitle.toLowerCase()} yang dikumpulkan ${deadline.toLowerCase()}, apakah masih perlu dikerjakan?`,
      'clarification',
      {
        pendingTaskTitle: taskTitle,
        pendingDeadline: deadline,
        pendingClassTime: classTime,
        pendingQuizTime: quizTime,
      }
    );
  }

  if (
    lower.includes('bantu aku mengatur kegiatan') ||
    lower.includes('atur kegiatan hari ini') ||
    lower.includes('susun jadwal hari ini')
  ) {
    return response(
      'Boleh. Kegiatan apa saja yang sudah punya jadwal atau jam tetap hari ini?',
      'clarification'
    );
  }

  if (hasClass && hasQuiz && !hasProposalOrReport) {
    const classTime = parseTime(message, 'kelas') || parseTime(message, 'kuliah') || '09:00';
    const quizTime = parseTime(message, 'quiz') || parseTime(message, 'kuis') || '11:00';

    return response(
      `Oke, aku catat kelas pukul ${classTime.replace(':', '.')} dan kuis pukul ${quizTime.replace(':', '.')}. Ada tugas dengan deadline yang juga perlu kita atur?`,
      'clarification',
      { pendingClassTime: classTime, pendingQuizTime: quizTime }
    );
  }

  // Mark task or quiz completed
  if (
    lower.includes('sudah selesai') ||
    lower.includes('sudah beres') ||
    lower.includes('sudah tuntas') ||
    lower.includes('sudah aku kerjakan')
  ) {
    if (lower.includes('quiz') || lower.includes('kuis')) {
      return response(
        'Sip, quiz sudah selesai! Aku catat di Kalender dan To-Do bahwa quiz sudah beres.',
        'complete_task',
        { taskTitle: 'Quiz Statistik' },
        false
      );
    }

    const mentionedTitle = extractTaskTitle(message);
    const matchedTask = tasks.find((t) =>
      mentionedTitle ? normalizeText(t.title).includes(normalizeText(mentionedTitle)) : false
    );

    if (matchedTask) {
      return response(
        `Oke, aku tandai "${matchedTask.title}" sebagai selesai.`,
        'complete_task',
        { taskId: matchedTask.id, taskTitle: matchedTask.title },
        false
      );
    }
  }

  // Breakdown large tasks (skripsi, bab 2, proposal)
  const asksForBreakdown =
    lower.includes('pecah') ||
    lower.includes('bagi tugas') ||
    ((lower.includes('bab 2') || lower.includes('skripsi') || lower.includes('proposal')) &&
      (lower.includes('bingung') || lower.includes('mulai') || lower.includes('dari mana')));

  if (asksForBreakdown) {
    const title = extractTaskTitle(message);
    const matchedTask = tasks.find((task) =>
      title
        ? normalizeText(task.title).includes(normalizeText(title)) ||
          normalizeText(title).includes(normalizeText(task.title))
        : normalizeText(task.title).includes('proposal') || normalizeText(task.title).includes('skripsi')
    );

    const parentTask = matchedTask?.title || title || 'Skripsi';
    const subtasks = [
      'Periksa kembali tujuan dan rumusan masalah.',
      'Bagi kajian pustaka menjadi beberapa subbab kecil.',
      'Tulis telaah teori utama dan metodologi komparasi.',
      'Periksa sitasi dan format penulisan.',
    ];

    return response(
      `Kita bisa membagi "${parentTask}" menjadi beberapa langkah agar lebih mudah dikerjakan. Periksa daftar langkahnya, ya.`,
      'break_down_task',
      {
        taskId: matchedTask?.id,
        parentTask,
        subtasks,
        deadline: matchedTask?.deadline,
        category: matchedTask?.category || 'Kuliah',
      },
      true
    );
  }

  // Broad single mention without time or deadline
  if (
    (hasClass || hasQuiz || /\btugas\b/.test(lower)) &&
    !/\b(jam|pukul)\s*\d/.test(lower) &&
    !extractDeadline(lower) &&
    !lower.includes('bingung') &&
    !lower.includes('prioritas') &&
    !lower.includes('menambahkan') &&
    !lower.includes('tambah')
  ) {
    return response(
      'Siap, kita susun bersama. Kegiatan atau tugas apa saja yang perlu kamu atur hari ini? Ceritakan yang sudah kamu tahu dulu.',
      'clarification'
    );
  }

  // User mentions deadline without naming task
  if (
    lower.includes('besok') &&
    lower.includes('deadline') &&
    !hasProposalOrReport &&
    !/\b(tugas|laporan|proposal|makalah|skripsi)\b/.test(lower)
  ) {
    return response(
      'Oke, ada deadline besok. Tugas apa yang harus kamu kumpulkan?',
      'clarification',
      { pendingTopic: 'task_title', deadline: 'Besok' }
    );
  }

  // User answers task name after assistant asked for it
  if (
    (lastAssistant.includes('tugas apa yang harus kamu kumpulkan') ||
      lastAssistant.includes('tugas apa yang deadline-nya')) &&
    extractTaskTitle(message)
  ) {
    const title = extractTaskTitle(message)!;
    const deadline = extractDeadline(transcript) || 'Besok';
    return response(
      `Oke, tugasnya ${title}. Deadline-nya ${deadline}. Tugas ini sudah selesai atau masih perlu kamu kerjakan?`,
      'clarification',
      { pendingTaskTitle: title, pendingDeadline: deadline }
    );
  }

  // Task prioritization
  if (
    lower.includes('bingung mulai dari mana') ||
    (lower.includes('bingung') && (lower.includes('mulai') || lower.includes('kerjakan'))) ||
    lower.includes('prioritas') ||
    lower.includes('semua harus selesai') ||
    lower.includes('banyak tugas')
  ) {
    const pending = tasks.filter((task) => !task.completed);

    if (pending.length === 0) {
      return response('Aku belum menemukan tugas yang belum selesai di To-Do List. Sebutkan tugas-tugas yang sedang kamu hadapi, nanti kita urutkan bersama.');
    }

    const sorted = [...pending].sort((a, b) => {
      if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
      if (a.deadline) return -1;
      if (b.deadline) return 1;
      return 0;
    });

    const recommendedOrder = sorted.map((task, index) => ({
      taskId: task.id,
      title: task.title,
      priority: index === 0 ? 'Tinggi' : index === 1 ? 'Sedang' : 'Rendah',
      reason: task.deadline
        ? `Deadline tercatat ${task.deadline}.`
        : 'Deadline belum tercatat, jadi perlu dikonfirmasi.',
      suggestedAction: `Lanjutkan tugas "${task.title}".`,
      duration: task.estimatedDuration,
    }));

    return response(
      'Aku sudah mengurutkan tugas yang masih belum selesai berdasarkan deadline yang tercatat. Periksa rekomendasinya dulu. Kalau ada deadline yang berubah, beri tahu aku sebelum menerapkannya.',
      'prioritize_tasks',
      { recommendedOrder },
      true
    );
  }

  // Add task explicitly
  if (
    (lower.includes('tambahkan') || lower.includes('masukkan') || lower.includes('catat') || lower.includes('harus mengerjakan')) &&
    /\b(tugas|to-do|todo)\b/.test(lower)
  ) {
    const title = extractTaskTitle(message) || 'Tugas Baru';
    const deadline = extractDeadline(message);

    return response(
      `Siap, aku akan menambahkan "${title}" ke To-Do List. ${deadline ? `Deadline-nya ${deadline}.` : 'Kamu belum menyebutkan deadline, jadi deadline tidak akan diisi dulu.'}`,
      'add_task',
      {
        title,
        category: 'Kuliah',
        deadline,
        priority: 'Sedang',
      },
      false
    );
  }

  // Reschedule event
  if (
    lower.includes('dimajukan') ||
    lower.includes('diundur') ||
    lower.includes('dipindah') ||
    lower.includes('jadwal berubah')
  ) {
    const newStartTime = parseTime(message);
    const targetEvent = events.find((event) => {
      const title = normalizeText(event.title);
      return (
        (lower.includes('kelas') && (title.includes('kelas') || title.includes('kuliah'))) ||
        (lower.includes('quiz') && title.includes('quiz')) ||
        (lower.includes('rapat') && title.includes('rapat'))
      );
    });

    if (targetEvent && newStartTime) {
      return response(
        `Aku menemukan agenda "${targetEvent.title}" di Kalender. Jadwal barunya menjadi pukul ${newStartTime}. Perubahan ini akan menggantikan jam sebelumnya. Mau aku terapkan?`,
        'reschedule_task',
        {
          targetType: 'event',
          targetId: targetEvent.id,
          targetTitle: targetEvent.title,
          newDate: targetEvent.date,
          newStartTime,
          newEndTime: targetEvent.endTime,
        },
        true
      );
    }

    return response(
      'Aku belum menemukan agenda yang cocok di Kalender, jadi aku tidak akan mengubah jadwal apa pun dulu. Agenda mana yang berubah, dan tanggal berapa?',
      'clarification'
    );
  }

  // Routine
  if (
    lower.includes('olahraga') &&
    (lower.includes('setiap sore') || lower.includes('tiap sore') || lower.includes('rutin'))
  ) {
    return response('Oke, kamu ingin menjadikan olahraga sebagai rutinitas. Biasanya kamu mulai pukul berapa?', 'clarification', {
      pendingRoutineTitle: 'Olahraga',
    });
  }

  if (
    (lastAssistant.includes('biasanya kamu mulai pukul berapa') || lastAssistant.includes('olahraga sore pukul berapa')) &&
    parseTime(message)
  ) {
    const time = parseTime(message);
    return response(
      `Oke, pukul ${time}. Rutinitas ini dilakukan setiap hari atau pada hari tertentu?`,
      'clarification',
      { pendingRoutineTitle: 'Olahraga', time }
    );
  }

  if (
    (lastAssistant.includes('setiap hari atau pada hari tertentu') || lastAssistant.includes('hari tertentu')) &&
    /(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu|setiap hari|hari kerja|akhir pekan)/i.test(message)
  ) {
    const recurrence = /senin.*jumat|hari kerja/i.test(message)
      ? 'Hari Kerja'
      : /akhir pekan|sabtu.*minggu/i.test(message)
        ? 'Akhir Pekan'
        : /setiap hari/i.test(message)
          ? 'Setiap Hari'
          : 'Mingguan';
    const time = parseTime(transcript) || '17:00';

    return response(
      `Oke, aku usulkan rutinitas olahraga ${recurrence.toLowerCase()} pukul ${time}. Mau aku simpan?`,
      'add_routine',
      {
        title: 'Olahraga',
        time,
        recurrence,
        category: 'Pribadi',
      },
      true
    );
  }

  // Reminder
  if (
    lower.includes('presentasi') &&
    (lower.includes('besok') || lower.includes('hari ini')) &&
    !parseTime(message) &&
    !lower.includes('ingatkan')
  ) {
    return response('Oke, presentasimu sudah aku pahami. Kamu ingin diingatkan pukul berapa?', 'clarification', {
      pendingReminderTitle: 'Presentasi',
      date: extractDeadline(message) || 'Besok',
    });
  }

  if (
    (lastAssistant.includes('diingatkan pukul berapa') || lastAssistant.includes('pengingat pukul berapa')) &&
    parseTime(message)
  ) {
    return response(
      `Pengingat untuk ${parseTime(message)} sudah siap. Mau aku simpan?`,
      'set_reminder',
      {
        title: 'Pengingat Presentasi',
        date: extractDeadline(transcript) || 'Besok',
        time: parseTime(message),
      },
      true
    );
  }

  if (lower.includes('ingatkan aku') && parseTime(message)) {
    return response(
      `Aku siapkan pengingat pukul ${parseTime(message)}. Mau aku simpan?`,
      'set_reminder',
      {
        title: 'Pengingat Kegiatan',
        date: extractDeadline(message) || 'Besok',
        time: parseTime(message),
      },
      true
    );
  }


  // Context preservation fallback: if an ongoing task is present in the conversation,
  // do NOT fall back to generic responses! Continue based on the task information!
  const ongoingTaskTitle = extractTaskTitle(userTranscript) || extractTaskTitle(transcript);
  if (ongoingTaskTitle) {
    const deadline = extractDeadline(transcript) || 'besok';
    const duration = parseDuration(userTranscript) || parseDuration(transcript);

    if (!duration) {
      return response(
        `Untuk ${ongoingTaskTitle.toLowerCase()}, kira-kira butuh waktu berapa lama untuk menyelesaikannya?`,
        'clarification'
      );
    }

    return response(
      `Untuk ${ongoingTaskTitle.toLowerCase()} dengan deadline ${deadline.toLowerCase()}, kamu ada waktu luang kapan untuk mengerjakannya?`,
      'clarification'
    );
  }

  // Final fallback only when there is truly no prior task or event context
  return response(
    'Boleh, ceritakan apa yang sedang ingin kamu atur hari ini: ada kelas, deadline tugas, atau jadwal yang ingin kamu rapikan?'
  );
}

function parseModelJson(rawText: string): any | null {
  if (!rawText) return null;

  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function isApprovalOfLastOffer(message: string, history: ChatTurn[]): boolean {
  if (!isAffirmative(message)) return false;

  const lastAssistant = getLastAssistantText(history).toLowerCase();
  return (
    lastAssistant.includes('mau aku simpan') ||
    lastAssistant.includes('mau aku terapkan') ||
    lastAssistant.includes('mau aku tambahkan') ||
    lastAssistant.includes('apakah rencana ini sudah sesuai') ||
    lastAssistant.includes('mau menggunakan urutan ini') ||
    lastAssistant.includes('ingin aku terapkan')
  );
}

function normalizeModelResponse(
  raw: any,
  message: string,
  history: ChatTurn[],
  context: AppContextData
): any | null {
  if (!raw || typeof raw !== 'object' || typeof raw.reply !== 'string') return null;

  const action = typeof raw.action === 'string' && ALLOWED_ACTIONS.has(raw.action)
    ? raw.action
    : null;
  let reply = raw.reply.trim();
  let actionData = raw.actionData && typeof raw.actionData === 'object'
    ? raw.actionData
    : null;
  let requiresConfirmation = raw.requiresConfirmation === true;
  const approvedLastOffer = isApprovalOfLastOffer(message, history);
  const explicitSaveIntent = /\b(tambahkan|masukkan|catat|simpan)\b/i.test(message);

  if (action === 'add_task' && !actionData?.title) return null;
  if (action === 'add_event' && (!actionData?.title || !actionData?.date || !actionData?.startTime)) return null;
  if (action === 'add_routine' && (!actionData?.title || !actionData?.time || !actionData?.recurrence)) return null;
  if (action === 'set_reminder' && (!actionData?.title || !actionData?.date || !actionData?.time)) return null;
  if (action === 'suggest_plan' && (!Array.isArray(actionData?.items) || actionData.items.length === 0)) return null;

  if (action === 'suggest_plan') {
    const normalizedItems = actionData.items
      .filter((item: any) =>
        item &&
        typeof item.title === 'string' &&
        item.title.trim() &&
        (item.type === 'event' || item.type === 'task') &&
        (item.type !== 'event' || (item.date && item.startTime))
      )
      .map((item: any) => ({
        ...item,
        title: item.title.trim(),
        time: item.time ||
          (item.type === 'event'
            ? `${item.startTime}${item.endTime ? `–${item.endTime}` : ''}`
            : item.plannedTime || 'Fleksibel'),
      }));

    if (normalizedItems.length === 0) return null;
    actionData = { ...actionData, items: normalizedItems };
  }
  if (action === 'break_down_task' && (!actionData?.parentTask || !Array.isArray(actionData?.subtasks))) return null;
  if (action === 'reschedule_task' && !actionData?.targetTitle && !actionData?.targetId) return null;
  if (action === 'complete_task' && !actionData?.taskTitle && !actionData?.taskId) return null;

  if (action === 'complete_task') {
    const matchedTask = (context.tasks || []).find((task) =>
      actionData.taskId
        ? task.id === actionData.taskId
        : normalizeText(task.title) === normalizeText(actionData.taskTitle)
    );
    if (!matchedTask) return null;
    if (matchedTask.completed) {
      return {
        reply: `Tugas "${matchedTask.title}" memang sudah berstatus selesai di To-Do List.`,
        action: null,
        actionData: null,
        requiresConfirmation: false,
      };
    }
    actionData = { ...actionData, taskId: matchedTask.id, taskTitle: matchedTask.title };
  }

  if (action === 'reschedule_task') {
    const targetType = actionData.targetType;
    const targetId = actionData.targetId || actionData.eventId || actionData.taskId;
    const targetTitle = actionData.targetTitle || actionData.eventTitle || actionData.taskTitle;

    if (targetType === 'event' || actionData.eventId || actionData.eventTitle) {
      const matchedEvent = (context.events || []).find((event) =>
        targetId
          ? event.id === targetId
          : normalizeText(event.title) === normalizeText(targetTitle)
      );
      if (!matchedEvent) return null;
      actionData = {
        ...actionData,
        targetType: 'event',
        targetId: matchedEvent.id,
        targetTitle: matchedEvent.title,
        taskTitle: matchedEvent.title,
      };
    } else {
      const matchedTask = (context.tasks || []).find((task) =>
        targetId
          ? task.id === targetId
          : normalizeText(task.title) === normalizeText(targetTitle)
      );
      if (!matchedTask) return null;
      actionData = {
        ...actionData,
        targetType: 'task',
        targetId: matchedTask.id,
        targetTitle: matchedTask.title,
        taskTitle: matchedTask.title,
      };
    }
  }

  if (action === 'prioritize_tasks') {
    const recommendations = Array.isArray(actionData?.recommendedOrder)
      ? actionData.recommendedOrder
      : [];
    const matchedRecommendations = recommendations
      .map((recommendation: any) => {
        const task = (context.tasks || []).find((item) =>
          !item.completed && (recommendation.taskId
            ? item.id === recommendation.taskId
            : normalizeText(item.title) === normalizeText(recommendation.title))
        );
        return task
          ? { ...recommendation, taskId: task.id, title: task.title }
          : null;
      })
      .filter(Boolean);

    if (matchedRecommendations.length === 0) return null;
    actionData = { ...actionData, recommendedOrder: matchedRecommendations };
  }

  if (action === 'daily_review') {
    const appTasks = context.tasks || [];
    if (appTasks.length === 0) {
      return {
        reply: 'Aku belum menemukan tugas di To-Do List yang bisa dievaluasi.',
        action: null,
        actionData: null,
        requiresConfirmation: false,
      };
    }

    const completedCount = appTasks.filter((task) => task.completed).length;
    const pendingTasks = appTasks.filter((task) => !task.completed);
    const pendingItems = pendingTasks.map((task) => task.title);
    actionData = {
      completedCount,
      totalCount: appTasks.length,
      pendingCount: pendingTasks.length,
      pendingItems,
    };
    reply = `Dari ${appTasks.length} tugas yang tercatat, ${completedCount} sudah selesai dan ${pendingTasks.length} belum selesai. ${pendingItems.length ? `Tugas yang masih berjalan: ${pendingItems.join(', ')}.` : 'Semua tugas yang tercatat sudah selesai.'}`;
  }

  // Never let a model silently mutate the user's data when the user only mentioned an activity.
  if ((action === 'add_task' || action === 'add_event') && !explicitSaveIntent && !approvedLastOffer) {
    requiresConfirmation = true;
  }

  // These actions always require an explicit confirmation unless the user just approved the offer.
  if (
    ['add_routine', 'set_reminder', 'prioritize_tasks', 'break_down_task', 'reschedule_task', 'suggest_plan'].includes(action || '') &&
    !approvedLastOffer
  ) {
    requiresConfirmation = true;
  }

  if (approvedLastOffer) requiresConfirmation = false;

  return {
    reply,
    action,
    actionData,
    requiresConfirmation,
  };
}


interface DailySummaryResponse {
  headline: string;
  summary: string;
  firstStep: string;
  duration: string;
  schedule: string;
  taskTitle?: string;
  prompt: string;
  source: 'gemini' | 'fallback';
}

function createDailySummaryFallback(context: AppContextData): DailySummaryResponse {
  const tasks = Array.isArray(context.tasks) ? context.tasks : [];
  const events = Array.isArray(context.events) ? context.events : [];
  const routines = Array.isArray(context.routines) ? context.routines : [];
  const reminders = Array.isArray(context.reminders) ? context.reminders : [];
  const currentDate = context.currentDate || new Date().toISOString().slice(0, 10);
  const getDeadlineDate = (value?: string): string | null => {
    const raw = String(value || '').toLowerCase();
    const iso = raw.match(/([0-9]{4}-[0-9]{2}-[0-9]{2})/)?.[1];
    if (iso) return iso;
    if (raw.includes('hari ini')) return currentDate;
    const addDays = (days: number) => {
      const date = new Date(`${currentDate}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() + days);
      return date.toISOString().slice(0, 10);
    };
    if (raw.includes('besok')) return addDays(1);
    if (raw.includes('lusa')) return addDays(2);

    const monthMap: Record<string, string> = {
      januari: '01', februari: '02', maret: '03', april: '04', mei: '05', juni: '06',
      juli: '07', agustus: '08', september: '09', oktober: '10', november: '11', desember: '12',
    };
    const dateMatch = raw.match(/\b(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)(?:\s+(\d{4}))?\b/);
    if (dateMatch) {
      return `${dateMatch[3] || currentDate.slice(0, 4)}-${monthMap[dateMatch[2]]}-${String(Number(dateMatch[1])).padStart(2, '0')}`;
    }

    const weekdays = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
    const weekdayMatch = raw.match(/\b(minggu|senin|selasa|rabu|kamis|jumat|sabtu)\b/);
    if (weekdayMatch) {
      const today = new Date(`${currentDate}T12:00:00Z`);
      const targetDay = weekdays.indexOf(weekdayMatch[1]);
      let difference = (targetDay - today.getUTCDay() + 7) % 7;
      if (difference === 0) difference = 7;
      return addDays(difference);
    }
    return null;
  };

  const pendingTasks = tasks
    .filter((task) => !task.completed)
    .sort((left, right) => {
      const leftDate = getDeadlineDate(left.deadline) || left.scheduledCalendar?.date || null;
      const rightDate = getDeadlineDate(right.deadline) || right.scheduledCalendar?.date || null;
      if (leftDate && rightDate && leftDate !== rightDate) return leftDate.localeCompare(rightDate);
      if (leftDate && !rightDate) return -1;
      if (!leftDate && rightDate) return 1;
      const rank = (priority?: string) =>
        priority === 'Tinggi' ? 0 : priority === 'Sedang' ? 1 : 2;
      return rank(left.priority) - rank(right.priority);
    });

  const focusTask = pendingTasks[0];
  if (focusTask) {
    const relatedEvent = events.find(
      (event) =>
        (focusTask.id && event.relatedTodoId === focusTask.id) ||
        normalizeText(event.title) === normalizeText(focusTask.title)
    );
    const deadlineText = focusTask.deadline
      ? ` Deadline tugas: ${focusTask.deadline}.`
      : '';
    return {
      headline: `Mulai dari ${focusTask.title}.`,
      summary: `Tugas ini belum selesai dan memiliki prioritas ${(focusTask.priority || 'Sedang').toLowerCase()}.${deadlineText} Kerjakan satu bagian yang paling jelas terlebih dahulu.`,
      firstStep:
        focusTask.description?.trim() ||
        `Buka kembali instruksi ${focusTask.title.toLowerCase()} dan tentukan bagian pertama yang akan dikerjakan.`,
      duration: focusTask.estimatedDuration || 'Belum ditentukan',
      schedule: relatedEvent
        ? `${relatedEvent.displayDate || relatedEvent.date} · ${relatedEvent.startTime}${relatedEvent.endTime ? `–${relatedEvent.endTime}` : ''}`
        : 'Belum dijadwalkan',
      taskTitle: focusTask.title,
      prompt: `Rara, bantu aku mulai mengerjakan ${focusTask.title}. Susun langkah pertama berdasarkan detail tugas dan jadwalku.`,
      source: 'fallback',
    };
  }

  const nextEvent = events[0];
  if (nextEvent) {
    return {
      headline: `Siapkan agenda ${nextEvent.title}.`,
      summary: 'Belum ada tugas aktif di To-Do List. Kamu bisa mulai dengan menyiapkan kebutuhan untuk agenda berikutnya.',
      firstStep: `Periksa kembali detail dan perlengkapan untuk ${nextEvent.title.toLowerCase()}.`,
      duration: 'Belum ditentukan',
      schedule: `${nextEvent.displayDate || nextEvent.date} · ${nextEvent.startTime}${nextEvent.endTime ? `–${nextEvent.endTime}` : ''}`,
      taskTitle: nextEvent.title,
      prompt: `Rara, bantu aku mempersiapkan agenda ${nextEvent.title}.`,
      source: 'fallback',
    };
  }

  const nextRoutine = routines.find((routine) => routine.active !== false);
  if (nextRoutine) {
    return {
      headline: `Jaga rutinitas ${nextRoutine.title}.`,
      summary: 'Tidak ada tugas aktif atau agenda kalender yang perlu didahulukan. Kamu bisa menjaga rutinitas yang sudah tercatat.',
      firstStep: `Siapkan kebutuhan untuk ${nextRoutine.title.toLowerCase()}.`,
      duration: 'Belum ditentukan',
      schedule: `${nextRoutine.time} · ${nextRoutine.recurrence || 'Rutinitas'}`,
      taskTitle: nextRoutine.title,
      prompt: `Rara, bantu aku menyiapkan rutinitas ${nextRoutine.title}.`,
      source: 'fallback',
    };
  }

  const activeReminder = reminders.find((reminder) => reminder.status !== 'inactive');
  if (activeReminder) {
    return {
      headline: `Perhatikan pengingat ${activeReminder.title}.`,
      summary: 'Belum ada tugas aktif yang perlu diprioritaskan. Pastikan pengingat yang sudah dibuat tidak terlewat.',
      firstStep: `Periksa detail pengingat ${activeReminder.title.toLowerCase()}.`,
      duration: '—',
      schedule: `${activeReminder.date} · ${activeReminder.time}`,
      taskTitle: activeReminder.title,
      prompt: `Rara, bantu aku meninjau pengingat ${activeReminder.title}.`,
      source: 'fallback',
    };
  }

  return {
    headline: 'Belum ada tugas yang perlu diprioritaskan.',
    summary: 'Tambahkan tugas atau agenda agar Rara dapat menyusun rekomendasi berdasarkan rencanamu.',
    firstStep: 'Ceritakan satu hal yang ingin kamu selesaikan hari ini.',
    duration: '—',
    schedule: 'Belum ada jadwal',
    prompt: 'Rara, bantu aku menyusun rencana kegiatan untuk hari ini.',
    source: 'fallback',
  };
}

// This endpoint creates a read-only dashboard summary. It never saves or changes user data.
app.post('/api/daily-summary', async (req, res) => {
  const context = (req.body?.context || {}) as AppContextData;
  const fallback = createDailySummaryFallback(context);

  const hasData =
    (context.tasks?.length || 0) > 0 ||
    (context.events?.length || 0) > 0 ||
    (context.routines?.length || 0) > 0 ||
    (context.reminders?.length || 0) > 0;

  if (!hasData) {
    res.setHeader('X-RuangRencana-AI', 'fallback');
    return res.json(fallback);
  }

  if (ai) {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    try {
      const prompt = `
Buat ringkasan rekomendasi harian untuk dashboard Beranda aplikasi RuangRencana.
Kamu adalah Rara, asisten perencanaan yang ramah, realistis, ringkas, dan suportif.

DATA APLIKASI (satu-satunya sumber fakta):
${JSON.stringify(context)}

Pilih satu fokus paling masuk akal dari tugas yang belum selesai. Pertimbangkan deadline, prioritas, estimasi durasi, dan agenda kalender. Jika tidak ada tugas aktif, gunakan agenda/rutinitas/pengingat yang relevan.
Kembalikan JSON valid saja dengan struktur:
{
  "headline": "Satu kalimat rekomendasi singkat",
  "summary": "Alasan rekomendasi dalam 1-2 kalimat",
  "firstStep": "Satu langkah pertama yang konkret",
  "duration": "Estimasi durasi dari data; jika tidak tersedia tulis Belum ditentukan",
  "schedule": "Jadwal yang benar-benar ada di data; jika tidak ada tulis Belum dijadwalkan",
  "taskTitle": "Judul tugas/agenda yang dipilih",
  "prompt": "Kalimat yang dapat dibuka pengguna di chat Rara untuk membahas rekomendasi ini"
}

ATURAN WAJIB:
- Gunakan tanggal lokal ${context.currentDate || 'yang tersedia'} dan waktu lokal ${context.currentTime || 'yang tersedia'} WIB.
- Jangan mengarang deadline, jam, lokasi, durasi, atau status.
- Jangan mengubah, menyimpan, atau menambahkan data apa pun.
- Jangan memberi klaim bahwa tugas sudah tersimpan.
- Jika tugas tidak memiliki jadwal pengerjaan di kalender, tulis "Belum dijadwalkan".
- Jika estimasi durasi tidak tersedia, tulis "Belum ditentukan"; jangan mengarang durasi seperti 25 menit.
- Gunakan Bahasa Indonesia yang alami dan singkat.
`;

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutHandle = setTimeout(
          () => reject(new Error('Daily summary request timed out')),
          GEMINI_TIMEOUT_MS
        );
      });

      const aiCallPromise = ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          systemInstruction:
            'Kamu adalah Rara. Buat ringkasan rekomendasi yang akurat berdasarkan data aplikasi. Kembalikan hanya JSON yang diminta.',
          responseMimeType: 'application/json',
        },
      });

      const generated = await Promise.race([aiCallPromise, timeoutPromise]);
      const parsed = parseModelJson(generated.text || '');

      if (
        parsed &&
        typeof parsed.headline === 'string' &&
        parsed.headline.trim() &&
        typeof parsed.summary === 'string' &&
        parsed.summary.trim()
      ) {
        const requestedTitle =
          typeof parsed.taskTitle === 'string' ? parsed.taskTitle.trim() : '';
        const matchedTask = (context.tasks || []).find(
          (task) =>
            !task.completed &&
            requestedTitle &&
            normalizeText(task.title) === normalizeText(requestedTitle)
        );
        const matchedEvent = (context.events || []).find(
          (event) =>
            requestedTitle &&
            normalizeText(event.title) === normalizeText(requestedTitle)
        );

        // Only display a title, duration, or time that can be verified in app data.
        if (!matchedTask && !matchedEvent) {
          console.warn('Gemini daily summary selected an item that is not in app data.');
          res.setHeader('X-RuangRencana-AI', 'fallback');
          return res.json(fallback);
        }

        const linkedEvent = matchedTask
          ? (context.events || []).find(
              (event) =>
                (matchedTask.id && event.relatedTodoId === matchedTask.id) ||
                normalizeText(event.title) === normalizeText(matchedTask.title)
            )
          : matchedEvent;

        const scheduledTask = matchedTask?.scheduledCalendar;
        const verifiedSchedule = linkedEvent
          ? `${linkedEvent.displayDate || linkedEvent.date} · ${linkedEvent.startTime}${linkedEvent.endTime ? `–${linkedEvent.endTime}` : ''}`
          : scheduledTask
            ? `${scheduledTask.displayDate || scheduledTask.date} · ${scheduledTask.startTime || ''}${scheduledTask.endTime ? `–${scheduledTask.endTime}` : ''}`
            : 'Belum dijadwalkan';

        const verifiedTitle = matchedTask?.title || matchedEvent?.title;
        const result: DailySummaryResponse = {
          headline: parsed.headline.trim(),
          summary: parsed.summary.trim(),
          firstStep:
            typeof parsed.firstStep === 'string' && parsed.firstStep.trim()
              ? parsed.firstStep.trim()
              : 'Tinjau tugas yang perlu diselesaikan terlebih dahulu.',
          duration: matchedTask?.estimatedDuration || 'Belum ditentukan',
          schedule: verifiedSchedule,
          taskTitle: verifiedTitle,
          prompt:
            typeof parsed.prompt === 'string' && parsed.prompt.trim()
              ? parsed.prompt.trim()
              : `Rara, bantu aku membahas ${verifiedTitle}.`,
          source: 'gemini',
        };
        res.setHeader('X-RuangRencana-AI', 'gemini');
        return res.json(result);
      }

      console.warn('Gemini returned an invalid daily summary. Using data-based fallback.');
    } catch (error) {
      console.error('Gemini daily summary failed. Using data-based fallback:', error);
    } finally {
      if (timeoutHandle) clearTimeout(timeoutHandle);
    }
  }

  res.setHeader('X-RuangRencana-AI', ai ? 'fallback' : 'fallback-no-api-key');
  return res.json(fallback);
});


// Main chat endpoint.
app.post('/api/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const history = normalizeHistory(req.body?.history);
  const context = (req.body?.context || {}) as AppContextData;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (ai) {
    try {
      const contextInstruction = `
KONTEKS APLIKASI SAAT INI (gunakan sebagai sumber data faktual, jangan mengarang):
- Tanggal lokal saat pesan diterima: ${context.currentDate || 'Tidak tersedia'}
- Waktu lokal saat pesan diterima: ${context.currentTime || 'Tidak tersedia'} WIB
- Zona waktu wajib: Asia/Jakarta (WIB).
ATURAN PENAFSIRAN TANGGAL:
- "hari ini" selalu merujuk pada tanggal lokal di atas.
- "besok" adalah satu hari kalender setelah tanggal lokal di atas.
- "lusa" adalah dua hari kalender setelah tanggal lokal di atas.
- Jangan memakai tanggal contoh, tanggal lama, atau tanggal sistem model. Hitung relatif hanya dari tanggal lokal yang diberikan.
- Saat menyebut waktu percakapan, gunakan waktu lokal WIB yang diberikan.
- Tugas To-Do: ${JSON.stringify(context.tasks || [])}
- Agenda Kalender: ${JSON.stringify(context.events || [])}
- Rutinitas: ${JSON.stringify(context.routines || [])}
- Pengingat: ${JSON.stringify(context.reminders || [])}

Riwayat percakapan dikirim sebagai urutan pesan terpisah pada isi percakapan. Gunakan urutan tersebut untuk memahami konteks dan jangan mengulang pertanyaan yang sudah dijawab.
`;

      const contents = [
        ...history.map((turn) => ({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: turn.content }],
        })),
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ];

      let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

      try {
        const timeoutPromise = new Promise<never>((_, reject) => {
          timeoutHandle = setTimeout(
            () => reject(new Error('Gemini request timed out')),
            GEMINI_TIMEOUT_MS
          );
        });

        const aiCallPromise = ai.models.generateContent({
          model: GEMINI_MODEL,
          contents,
          config: {
            systemInstruction: `${SYSTEM_INSTRUCTION}\n\n${contextInstruction}`,
            responseMimeType: 'application/json',
          },
        });

        const generated = await Promise.race([aiCallPromise, timeoutPromise]);
        const parsed = parseModelJson(generated.text || '');
        const normalized = normalizeModelResponse(parsed, message, history, context);

        if (normalized) {
          return res.json(normalized);
        }

        console.warn('Gemini returned an invalid response. Using contextual fallback.');
      } finally {
        if (timeoutHandle) clearTimeout(timeoutHandle);
      }
    } catch (error) {
      console.error('Gemini request failed. Using contextual fallback:', error);
    }
  }

  return res.json(generateMasterFallback(message, history, context));
});

// Vite middleware in development or static hosting in production.
// Vite middleware in development or static hosting in production.
async function startServer() {
  if (!isProduction) {

    // Import Vite dynamically to prevent Netlify bundling it.
    const vitePackageName = 'vite';

    const { createServer: createViteServer } =
      await import(vitePackageName);

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);

  } else {

    const distPath = path.resolve(process.cwd(), 'dist');

    app.use(express.static(distPath));

    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `RuangRencana server running on http://0.0.0.0:${PORT}`
    );
  });
}

// Detect serverless environment.
const isServerlessRuntime =
  Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
  Boolean(process.env.LAMBDA_TASK_ROOT);

// Detect whether server.ts is executed directly.
const entryFile = process.argv[1]
  ? path.basename(process.argv[1]).toLowerCase()
  : '';

const isDirectRun =
  !isServerlessRuntime &&
  /^server\.(ts|js|mjs|cjs)$/.test(entryFile);

// Start server only when running locally.
if (isDirectRun) {
  void startServer().catch((error) => {
    console.error('RuangRencana server failed to start:', error);
    process.exitCode = 1;
  });
}
