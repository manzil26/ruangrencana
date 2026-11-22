import {
  CalendarEvent,
  TodoItem,
  ReminderItem,
  ConfirmationPlanData,
  ConfirmationTodoEntry,
} from '../types';

export const SIMULATION_CLOCK = 'Senin, 2 November 2026, 16.00 WIB';

export const CONFLICT_EVENT: CalendarEvent = {
  id: 'conflict-agenda-1',
  title: 'Kerja kelompok',
  date: '2026-11-02',
  displayDate: 'Senin, 2 November',
  startTime: '19.00',
  endTime: '20.00',
  category: 'Diskusi',
  isStudySession: false,
  location: 'Perpustakaan Kampus',
  notes: 'Diskusi proyek kelompok',
};

export const createSavedCalendarEvents = (
  hasConflict: boolean,
  hasPriorityBranch: boolean,
  customSlot?: string
): CalendarEvent[] => {
  const isShifted = customSlot ? customSlot.includes('20.00') : hasConflict;
  const startTime = isShifted ? '20.00' : '19.00';
  const endTime = isShifted ? '22.00' : '21.00';

  const events: CalendarEvent[] = [];

  // 1. Senin: Kerja kelompok if conflict
  if (hasConflict) {
    events.push(CONFLICT_EVENT);
  }

  // 2. Senin: Revisi Bab 2
  events.push({
    id: 'event-revisi-bab2',
    title: 'Revisi Bab 2',
    date: '2026-11-02',
    displayDate: 'Senin, 2 November',
    startTime,
    endTime,
    category: 'Akademik',
    isStudySession: true,
    location: 'Meja Belajar',
    notes: 'Sesi pengerjaan revisi Bab 2 proposal',
    relatedTodoId: 'todo-revisi-bab2',
  });

  // 3. Selasa: Belajar kuis (earliest at 07.30 if priority active)
  if (hasPriorityBranch) {
    events.push({
      id: 'event-belajar-kuis',
      title: 'Belajar kuis',
      date: '2026-11-03',
      displayDate: 'Selasa, 3 November',
      startTime: '07.30',
      endTime: '08.30',
      category: 'Akademik',
      isStudySession: true,
      notes: 'Sesi pengerjaan persiapan materi kuis',
      relatedTodoId: 'todo-belajar-kuis',
    });
  }

  // 4. Selasa: Kelas
  events.push({
    id: 'event-kelas',
    title: 'Kelas',
    date: '2026-11-03',
    displayDate: 'Selasa, 3 November',
    startTime: '09.00',
    endTime: '10.30',
    category: 'Kuliah',
    isStudySession: false,
    notes: 'Perkuliahan',
  });

  // 5. Selasa: Kuis
  events.push({
    id: 'event-kuis',
    title: 'Kuis',
    date: '2026-11-03',
    displayDate: 'Selasa, 3 November',
    startTime: '11.00',
    endTime: '12.00',
    category: 'Ujian',
    isStudySession: false,
    notes: 'Evaluasi kuis',
  });

  // Sort events by date then startTime
  return events.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });
};

export const createSavedTodoItems = (
  hasPriorityBranch: boolean,
  hasConflict: boolean = false,
  customSlot?: string
): TodoItem[] => {
  const isShifted = customSlot ? customSlot.includes('20.00') : hasConflict;
  const startTime = isShifted ? '20.00' : '19.00';
  const endTime = isShifted ? '22.00' : '21.00';

  const items: TodoItem[] = [];

  // Tinggi first:
  items.push({
    id: 'todo-revisi-bab2',
    title: 'Revisi Bab 2 proposal',
    deadline: 'Rabu, 4 November 2026',
    estimatedDuration: '2 jam',
    priority: 'Tinggi',
    category: 'Skripsi',
    completed: false,
    description: 'Perbaiki landasan teori dan catatan metodologi sesuai koreksi dosen pembimbing.',
    scheduledCalendar: {
      date: '2026-11-02',
      displayDate: 'Senin, 2 November 2026',
      startTime,
      endTime,
    },
  });

  // Sedang second:
  if (hasPriorityBranch) {
    items.push({
      id: 'todo-belajar-kuis',
      title: 'Belajar kuis',
      deadline: 'Selasa, 3 November 2026, 11.00 WIB',
      estimatedDuration: '1 jam',
      priority: 'Sedang',
      category: 'Akademik',
      completed: false,
      description: 'Review materi kuliah bab 1-3 untuk persiapan kuis.',
      scheduledCalendar: {
        date: '2026-11-03',
        displayDate: 'Selasa, 3 November 2026',
        startTime: '07.30',
        endTime: '08.30',
      },
    });
  }

  return items;
};

export const createSavedReminder = (
  hasConflict: boolean,
  customSlot?: string
): ReminderItem => {
  const isShifted = customSlot ? customSlot.includes('20.00') : hasConflict;
  const time = isShifted ? '19.45 WIB' : '18.45 WIB';

  return {
    id: 'reminder-revisi',
    title: 'Pengingat revisi Bab 2',
    date: 'Senin, 2 November',
    time,
    active: true,
    notes: 'mulai revisi Bab 2 (15 menit sebelumnya)',
  };
};

export const getConfirmationCardData = (
  hasConflict: boolean,
  hasPriorityBranch: boolean,
  customSlot?: string
): ConfirmationPlanData => {
  const isShifted = customSlot ? customSlot.includes('20.00') : hasConflict;
  const mondayRevisiTime = isShifted ? '20.00-22.00' : '19.00-21.00';
  const reminderTime = isShifted ? '19.45 WIB' : '18.45 WIB';

  const tuesdayItems: string[] = [];
  if (hasPriorityBranch) {
    tuesdayItems.push('Belajar kuis (07.30-08.30) [Sesi pengerjaan]');
  }
  tuesdayItems.push('Kelas (09.00-10.30)');
  tuesdayItems.push('Kuis (11.00-12.00)');

  const todos: ConfirmationTodoEntry[] = [
    {
      title: 'Revisi Bab 2 proposal',
      deadline: 'Rabu, 4 Nov',
      duration: 'est. 2 jam',
      priority: 'Tinggi',
    },
  ];

  if (hasPriorityBranch) {
    todos.push({
      title: 'Belajar kuis',
      deadline: 'Selasa, 3 Nov 11.00',
      duration: 'est. 1 jam',
      priority: 'Sedang',
    });
  }

  return {
    calendarEntries: [
      {
        day: 'Senin, 2 Nov',
        items: [`Revisi Bab 2 (${mondayRevisiTime}) [Sesi pengerjaan]`],
      },
      {
        day: 'Selasa, 3 Nov',
        items: tuesdayItems,
      },
    ],
    todoEntries: todos,
    reminderEntry: {
      time: `Senin, 2 Nov ${reminderTime}`,
      label: 'mulai revisi Bab 2',
    },
  };
};
