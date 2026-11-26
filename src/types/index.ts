// export interface CalendarEvent {
//   id: string;
//   title: string;
//   date: string; // e.g. "2026-11-02"
//   displayDate: string; // e.g. "Senin, 2 November"
//   startTime: string; // e.g. "19.00"
//   endTime: string; // e.g. "21.00"
//   category: 'Kuliah' | 'Akademik' | 'Ujian' | 'Diskusi' | 'Pribadi';
//   isStudySession?: boolean;
//   location?: string;
//   notes?: string;
//   relatedTodoId?: string;
// }

// export interface TodoItem {
//   id: string;
//   title: string;
//   deadline: string; // e.g. "Rabu, 4 November 2026"
//   estimatedDuration: string; // e.g. "2 jam"
//   priority: 'Tinggi' | 'Sedang' | 'Rendah';
//   category: string;
//   completed: boolean;
//   completedAt?: string;
//   description?: string;
//   scheduledCalendar?: {
//     date: string;
//     displayDate: string;
//     startTime: string;
//     endTime: string;
//   };
//   isManual?: boolean;
//   source?: 'manual' | 'rara';
// }

// export interface ReminderItem {
//   id: string;
//   title: string;
//   date: string; // e.g. "Senin, 2 November"
//   time: string; // e.g. "18.45 WIB"
//   active: boolean;
//   notes?: string;
// }

// export interface ConfirmationTodoEntry {
//   title: string;
//   deadline: string;
//   duration: string;
//   priority: 'Tinggi' | 'Sedang' | 'Rendah';
// }

// export interface ConfirmationPlanData {
//   calendarEntries: {
//     day: string;
//     items: string[];
//   }[];
//   todoEntries: ConfirmationTodoEntry[];
//   reminderEntry: {
//     time: string;
//     label: string;
//   };
// }

// export interface ChatMessage {
//   id: string;
//   sender: 'rara' | 'user' | 'system';
//   text: string;
//   timestamp: string;
//   confirmationCard?: ConfirmationPlanData;
//   isCalendarCheck?: boolean;
//   isStatusIndicator?: boolean;
//   statusText?: string;
//   isErrorNotice?: boolean;
//   hasRetryButton?: boolean;
//   isSystemBubble?: boolean;
// }

// export type EventType =
//   | 'rara_balas'
//   | 'user_kirim'
//   | 'fallback_tampil'
//   | 'kartu_tampil'
//   | 'simpan_ditekan'
//   | 'simpan_gagal'
//   | 'simpan_berhasil'
//   | 'coba_lagi_ditekan'
//   | 'tab_dibuka'
//   | 'skenario_diulang'
//   | 'skenario_selesai'
//   | 'toggle_berubah'
//   | 'tugas_ditambah';

// export interface EventLog {
//   id: string;
//   type: EventType;
//   timestamp: string;
//   data?: any;
// }

// export interface VerificationRule {
//   id: number;
//   label: string;
//   caraMencoba: string;
//   buktiMessage: string | ((logs: EventLog[], state?: any) => string);
//   checkSyarat: (logs: EventLog[], state: any) => boolean;
// }

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // e.g. "2026-11-02"
  displayDate: string; // e.g. "Senin, 2 November"
  startTime: string; // e.g. "19.00"
  endTime: string; // e.g. "21.00"
  category: 'Kuliah' | 'Akademik' | 'Ujian' | 'Diskusi' | 'Pribadi';
  isStudySession?: boolean;
  location?: string;
  notes?: string;
  relatedTodoId?: string;
}

export interface TodoItem {
  id: string;
  title: string;
  deadline: string; // e.g. "Rabu, 4 November 2026"
  estimatedDuration: string; // e.g. "2 jam"
  priority: 'Tinggi' | 'Sedang' | 'Rendah';
  category: string;
  completed: boolean;
  completedAt?: string;
  description?: string;
  scheduledCalendar?: {
    date: string;
    displayDate: string;
    startTime: string;
    endTime: string;
  };
  isManual?: boolean;
  source?: 'manual' | 'rara';
}

export interface ReminderItem {
  id: string;
  title: string;
  date: string; // e.g. "Senin, 2 November"
  time: string; // e.g. "18.45 WIB"
  active: boolean;
  notes?: string;
}


export interface DailySummary {
  headline: string;
  summary: string;
  firstStep: string;
  duration: string;
  schedule: string;
  taskTitle?: string;
  prompt?: string;
  source?: 'gemini' | 'fallback';
}

export interface ConfirmationTodoEntry {
  title: string;
  deadline: string;
  duration: string;
  priority: 'Tinggi' | 'Sedang' | 'Rendah';
}

export interface ConfirmationPlanData {
  calendarEntries: {
    day: string;
    items: string[];
  }[];
  todoEntries: ConfirmationTodoEntry[];
  reminderEntry: {
    time: string;
    label: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'rara' | 'user' | 'system';
  text: string;
  timestamp: string;
  confirmationCard?: ConfirmationPlanData;
  isCalendarCheck?: boolean;
  isStatusIndicator?: boolean;
  statusText?: string;
  isErrorNotice?: boolean;
  hasRetryButton?: boolean;
  isSystemBubble?: boolean;
}

export type EventType =
  | 'rara_balas'
  | 'user_kirim'
  | 'fallback_tampil'
  | 'kartu_tampil'
  | 'simpan_ditekan'
  | 'simpan_gagal'
  | 'simpan_berhasil'
  | 'coba_lagi_ditekan'
  | 'tab_dibuka'
  | 'skenario_diulang'
  | 'skenario_selesai'
  | 'toggle_berubah'
  | 'tugas_ditambah';

export interface EventLog {
  id: string;
  type: EventType;
  timestamp: string;
  data?: any;
}

export interface VerificationRule {
  id: number;
  label: string;
  caraMencoba: string;
  buktiMessage: string | ((logs: EventLog[], state?: any) => string);
  checkSyarat: (logs: EventLog[], state: any) => boolean;
}
