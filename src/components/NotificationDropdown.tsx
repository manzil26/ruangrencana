import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  CircleCheck,
  ArrowRight,
  X,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { ReminderItem, TodoItem } from '../types';

interface NotificationDropdownProps {
  reminders: ReminderItem[];
  tasks: TodoItem[];
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTasks: () => void;
  // Dipanggil saat jumlah pengingat aktif berubah, agar badge di Header selalu sama dengan isi panel.
  onCountChange?: (count: number) => void;
}

interface NotificationView {
  id: string;
  title: string;
  date: string;
  time: string;
  notes?: string;
  statusLabel: string;
  statusType: 'active' | 'scheduled' | 'soon' | 'overdue';
  sortTime: number;
}

type BrowserPermission = 'default' | 'granted' | 'denied' | 'unsupported';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const CHECK_INTERVAL_MS = 15 * 1000;
const TRIGGER_GRACE_MS = 2 * 60 * 1000;
const SENT_STORAGE_KEY = 'ruangrencana.deadlineNotifications.sent.v1';
const FIRST_SEEN_STORAGE_KEY = 'ruangrencana.deadlineNotifications.firstSeen.v1';

const REMINDER_RULES = [
  {
    key: '24h',
    offset: DAY_MS,
    title: 'Pengingat H-1',
    message: (taskTitle: string, date: string, time: string) =>
      `Besok deadline "${taskTitle}" (${date}, ${time} WIB). Pastikan tugasmu selesai tepat waktu.`,
  },
  {
    key: '1h',
    offset: HOUR_MS,
    title: 'Pengingat 1 jam',
    message: (taskTitle: string, date: string, time: string) =>
      `Deadline "${taskTitle}" tinggal 1 jam lagi (${date}, ${time} WIB). Yuk, segera selesaikan.`,
  },
  {
    key: '15m',
    offset: FIFTEEN_MINUTES_MS,
    title: 'Pengingat 15 menit',
    message: (taskTitle: string, date: string, time: string) =>
      `Deadline "${taskTitle}" tinggal 15 menit lagi (${date}, ${time} WIB). Segera periksa dan kumpulkan tugasmu.`,
  },
] as const;

const getJakartaDateISO = (date: Date = new Date()): string => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((part) => part.type === 'year')?.value ?? '';
  const month = parts.find((part) => part.type === 'month')?.value ?? '';
  const day = parts.find((part) => part.type === 'day')?.value ?? '';

  return `${year}-${month}-${day}`;
};

const getDateFromDeadlineText = (rawValue: string): string | null => {
  const raw = rawValue.toLowerCase();
  const isoMatch = raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];

  const todayISO = getJakartaDateISO();
  const [year, month, day] = todayISO.split('-').map(Number);
  const today = new Date(Date.UTC(year, month - 1, day, 12));

  if (raw.includes('hari ini')) return todayISO;

  if (raw.includes('besok') || raw.includes('lusa')) {
    today.setUTCDate(today.getUTCDate() + (raw.includes('lusa') ? 2 : 1));
    return `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, '0')}-${String(today.getUTCDate()).padStart(2, '0')}`;
  }

  const monthNames: Record<string, string> = {
    januari: '01', jan: '01',
    februari: '02', feb: '02',
    maret: '03', mar: '03',
    april: '04', apr: '04',
    mei: '05',
    juni: '06', jun: '06',
    juli: '07', jul: '07',
    agustus: '08', agu: '08',
    september: '09', sep: '09',
    oktober: '10', okt: '10',
    november: '11', nov: '11',
    desember: '12', des: '12',
  };

  const monthPattern =
    /\b(\d{1,2})\s+(januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|september|sep|oktober|okt|november|nov|desember|des)(?:\s+(\d{4}))?\b/;
  const monthMatch = raw.match(monthPattern);

  if (monthMatch) {
    const dayOfMonth = Number(monthMatch[1]);
    const monthNumber = Number(monthNames[monthMatch[2]]);
    const yearNumber = Number(monthMatch[3] || year);
    const candidate = new Date(Date.UTC(yearNumber, monthNumber - 1, dayOfMonth, 12));

    if (
      candidate.getUTCFullYear() === yearNumber &&
      candidate.getUTCMonth() + 1 === monthNumber &&
      candidate.getUTCDate() === dayOfMonth
    ) {
      return `${yearNumber}-${String(monthNumber).padStart(2, '0')}-${String(dayOfMonth).padStart(2, '0')}`;
    }
  }

  const weekdayNames = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
  const weekdayMatch = raw.match(/\b(minggu|senin|selasa|rabu|kamis|jumat|sabtu)\b/);

  if (weekdayMatch) {
    const targetDay = weekdayNames.indexOf(weekdayMatch[1]);
    const currentDay = today.getUTCDay();
    let difference = (targetDay - currentDay + 7) % 7;
    if (difference === 0) difference = 7;

    today.setUTCDate(today.getUTCDate() + difference);
    return `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, '0')}-${String(today.getUTCDate()).padStart(2, '0')}`;
  }

  return null;
};

// Deadline dibaca dari jadwal kalender; teks deadline menjadi fallback
// untuk tugas lama yang belum memiliki scheduledCalendar.
const parseTaskDeadline = (task: TodoItem): Date | null => {
  const rawDeadline = String(task.deadline ?? '').trim();
  const scheduleDate = task.scheduledCalendar?.date?.trim();
  const scheduleTime = task.scheduledCalendar?.endTime?.trim();

  const dateISO =
    scheduleDate && /^\d{4}-\d{2}-\d{2}$/.test(scheduleDate)
      ? scheduleDate
      : getDateFromDeadlineText(rawDeadline);

  const timeText =
    scheduleTime ||
    rawDeadline.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/)?.[0];

  if (!dateISO || !timeText) return null;

  const timeMatch = timeText.match(/^(\d{1,2})[.:](\d{2})$/);
  if (!timeMatch) return null;

  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);

  if (hour > 23 || minute > 59) return null;

  const deadline = new Date(
    `${dateISO}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+07:00`
  );

  if (Number.isNaN(deadline.getTime())) return null;
  if (getJakartaDateISO(deadline) !== dateISO) return null;

  return deadline;
};

const formatDate = (date: Date): string =>
  new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

const formatTime = (date: Date): string =>
  new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);

type ReminderKey = (typeof REMINDER_RULES)[number]['key'];

const REMINDER_STATUS: Record<
  ReminderKey,
  { statusLabel: string; statusType: 'scheduled' | 'soon'; notes: string }
> = {
  '24h': {
    statusLabel: 'H-1',
    statusType: 'scheduled',
    notes: 'Deadline kurang dari 24 jam lagi. Pengingat berikutnya dikirim 1 jam sebelum deadline.',
  },
  '1h': {
    statusLabel: '1 jam lagi',
    statusType: 'soon',
    notes: 'Deadline tinggal sekitar 1 jam. Pengingat berikutnya dikirim 15 menit sebelum deadline.',
  },
  '15m': {
    statusLabel: 'Segera',
    statusType: 'soon',
    notes: 'Deadline kurang dari 15 menit lagi. Segera selesaikan tugasmu!',
  },
};

// Tugas hanya tampil di panel jika salah satu pengingatnya benar-benar sudah tiba
// SETELAH tugas itu terlihat oleh aplikasi. Tugas baru yang pemicunya sudah lewat
// (atau belum tiba) tidak ditampilkan.
const getReminderStatus = (deadline: Date, now: Date, firstSeenAt: number) => {
  const deadlineMs = deadline.getTime();
  const nowMs = now.getTime();

  if (deadlineMs <= nowMs) {
    // Terlambat hanya untuk tugas yang sudah dipantau sebelum deadline.
    if (firstSeenAt >= deadlineMs) return null;
    return {
      statusLabel: 'Terlambat',
      statusType: 'overdue' as const,
      notes: 'Deadline tugas sudah terlewati. Segera periksa dan selesaikan tugas ini.',
    };
  }

  const triggered = REMINDER_RULES.filter((rule) => {
    const triggerAt = deadlineMs - rule.offset;
    return triggerAt >= firstSeenAt && triggerAt <= nowMs;
  });

  if (triggered.length === 0) return null;

  // REMINDER_RULES berurutan dari 24h ke 15m, jadi elemen terakhir = pengingat terbaru.
  return REMINDER_STATUS[triggered[triggered.length - 1].key];
};

const readSentReminderKeys = (): Set<string> => {
  try {
    const raw = window.localStorage.getItem(SENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []);
  } catch {
    return new Set<string>();
  }
};

const saveSentReminderKeys = (keys: Set<string>) => {
  try {
    // Batasi jumlah key agar localStorage tidak terus membesar.
    window.localStorage.setItem(
      SENT_STORAGE_KEY,
      JSON.stringify(Array.from(keys).slice(-500))
    );
  } catch {
    // Pengingat tetap dapat berjalan selama tab aktif walau storage diblokir.
  }
};

const readFirstSeen = (): Record<string, number> => {
  try {
    const raw = window.localStorage.getItem(FIRST_SEEN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const result: Record<string, number> = {};
    Object.entries(parsed).forEach(([key, value]) => {
      if (typeof value === 'number' && Number.isFinite(value)) result[key] = value;
    });
    return result;
  } catch {
    return {};
  }
};

const saveFirstSeen = (map: Record<string, number>) => {
  try {
    // Simpan 500 catatan terbaru saja agar localStorage tidak terus membesar.
    const trimmed = Object.fromEntries(
      Object.entries(map)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 500)
    );
    window.localStorage.setItem(FIRST_SEEN_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Abaikan jika storage diblokir.
  }
};

const loadFirstSeen = (
  ref: React.MutableRefObject<Record<string, number> | null>
): Record<string, number> => {
  if (!ref.current) ref.current = readFirstSeen();
  return ref.current;
};

const getBrowserPermission = (): BrowserPermission => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  return Notification.permission;
};

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  reminders,
  tasks,
  isOpen,
  onClose,
  onNavigateToTasks,
  onCountChange,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [browserPermission, setBrowserPermission] =
    useState<BrowserPermission>(getBrowserPermission);

  // Mencatat kapan sebuah tugas (id + deadline) pertama kali terlihat, disimpan di
  // localStorage agar tetap ada setelah reload. Pemicu yang waktunya sudah lewat
  // sebelum tugas terlihat tidak dikirim dan tidak ditampilkan di panel,
  // sehingga menambah tugas tidak memunculkan notifikasi atau item pengingat.
  const firstSeenRef = useRef<Record<string, number> | null>(null);

  // Pemeriksaan berjalan terus meskipun panel lonceng sedang ditutup.
  // Dengan begitu, notifikasi tidak bergantung pada dropdown sedang dibuka.
  useEffect(() => {
    const checkDeadlineNotifications = () => {
      const currentTime = new Date();
      const currentTimeMs = currentTime.getTime();
      setNow(currentTime);

      // Catat tugas yang baru terlihat, terlepas dari status izin notifikasi.
      const firstSeenMap = loadFirstSeen(firstSeenRef);
      let firstSeenChanged = false;

      tasks.forEach((task) => {
        if (task.completed) return;

        const deadline = parseTaskDeadline(task);
        if (!deadline) return;

        const taskKey = `${task.id}:${deadline.getTime()}`;
        if (firstSeenMap[taskKey] === undefined) {
          firstSeenMap[taskKey] = currentTimeMs;
          firstSeenChanged = true;
        }
      });

      if (firstSeenChanged) saveFirstSeen(firstSeenMap);

      if (
        typeof window === 'undefined' ||
        !('Notification' in window) ||
        Notification.permission !== 'granted'
      ) {
        return;
      }

      const sentKeys = readSentReminderKeys();
      let hasNewSentKey = false;

      tasks.forEach((task) => {
        if (task.completed) return;

        const deadline = parseTaskDeadline(task);
        if (!deadline) return;

        const deadlineMs = deadline.getTime();
        if (deadlineMs <= currentTimeMs) return;

        const firstSeenAt = firstSeenMap[`${task.id}:${deadlineMs}`] ?? currentTimeMs;

        REMINDER_RULES.forEach((rule) => {
          const triggerAt = deadlineMs - rule.offset;

          // Hanya mendekati deadline: kirim saat waktu pemicu tiba,
          // bukan saat tugas baru ditambahkan.
          if (triggerAt < firstSeenAt) return;

          const isWithinTriggerWindow =
            currentTimeMs >= triggerAt &&
            currentTimeMs - triggerAt <= TRIGGER_GRACE_MS;

          const reminderKey = `${task.id}:${deadlineMs}:${rule.key}`;

          if (!isWithinTriggerWindow || sentKeys.has(reminderKey)) return;

          try {
            const notification = new Notification(`RuangRencana • ${rule.title}`, {
              body: rule.message(
                task.title,
                formatDate(deadline),
                formatTime(deadline)
              ),
              tag: `ruangrencana-${reminderKey}`,
            });

            notification.onclick = () => {
              window.focus();
              notification.close();
            };

            sentKeys.add(reminderKey);
            hasNewSentKey = true;
          } catch (error) {
            console.error('Gagal menampilkan notifikasi deadline:', error);
          }
        });
      });

      if (hasNewSentKey) saveSentReminderKeys(sentKeys);
    };

    checkDeadlineNotifications();
    const intervalId = window.setInterval(
      checkDeadlineNotifications,
      CHECK_INTERVAL_MS
    );

    return () => window.clearInterval(intervalId);
  }, [tasks, browserPermission]);

  const handleEnableBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserPermission('unsupported');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setBrowserPermission(permission);
    } catch (error) {
      console.error('Permintaan izin notifikasi gagal:', error);
      setBrowserPermission(Notification.permission);
    }
  };

  const taskNotifications = useMemo<NotificationView[]>(() => {
    const currentTime = now.getTime();
    const firstSeenMap = loadFirstSeen(firstSeenRef);

    return tasks.flatMap((task) => {
      if (task.completed) return [];

      const deadline = parseTaskDeadline(task);
      if (!deadline) return [];

      const firstSeenAt = firstSeenMap[`${task.id}:${deadline.getTime()}`];
      if (firstSeenAt === undefined) return [];

      // null = belum ada pengingat yang tiba, jadi tidak ditampilkan di panel.
      const info = getReminderStatus(deadline, now, firstSeenAt);
      if (!info) return [];

      return [{
        id: `task-${task.id}`,
        title: task.title,
        date: formatDate(deadline),
        time: formatTime(deadline),
        notes: info.notes,
        statusLabel: info.statusLabel,
        statusType: info.statusType,
        sortTime: deadline.getTime() > currentTime ? deadline.getTime() : currentTime,
      }];
    });
  }, [tasks, now]);

  const existingReminders = useMemo<NotificationView[]>(
    () =>
      reminders
        .filter((reminder) => reminder.active)
        .map((reminder) => ({
          id: `reminder-${reminder.id}`,
          title: reminder.title,
          date: reminder.date,
          time: reminder.time,
          notes: reminder.notes,
          statusLabel: 'Aktif',
          statusType: 'active',
          sortTime: 0,
        })),
    [reminders]
  );

  const activeReminders = useMemo(
    () =>
      [...taskNotifications, ...existingReminders].sort((a, b) => {
        if (a.sortTime === 0) return 1;
        if (b.sortTime === 0) return -1;
        return a.sortTime - b.sortTime;
      }),
    [taskNotifications, existingReminders]
  );

  // Laporkan jumlah ke Header. Komponen ini selalu ter-mount, jadi tetap
  // berjalan walau panel sedang ditutup.
  const activeCount = activeReminders.length;
  useEffect(() => {
    onCountChange?.(activeCount);
  }, [activeCount, onCountChange]);

  const permissionMessage =
    browserPermission === 'granted'
      ? 'Notifikasi browser aktif. Rara akan mengingatkanmu pada H-1, 1 jam, dan 15 menit sebelum deadline.'
      : browserPermission === 'denied'
        ? 'Izin notifikasi diblokir. Ubah izin Notifications menjadi Allow melalui pengaturan situs di browser.'
        : browserPermission === 'unsupported'
          ? 'Browser ini tidak mendukung notifikasi desktop. Pengingat tetap dapat dilihat melalui panel lonceng.'
          : 'Aktifkan notifikasi browser agar pengingat deadline muncul sebagai pop-up meskipun panel lonceng tertutup. Tab aplikasi harus tetap terbuka.';

  const permissionPanel = (
    <div className="mx-3 mt-3 rounded-xl border border-[#E7EAE2] bg-[#F8FAF5] p-3">
      <div className="flex items-start gap-2">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#7EC151]/15 text-[#589732]">
          {browserPermission === 'granted' ? (
            <CircleCheck className="h-4 w-4" />
          ) : (
            <BellRing className="h-4 w-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-[#263126]">
            {browserPermission === 'granted'
              ? 'Pengingat browser aktif'
              : 'Pengingat deadline otomatis'}
          </p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-[#687267]">
            {permissionMessage}
          </p>

          {browserPermission === 'default' && (
            <button
              type="button"
              onClick={handleEnableBrowserNotifications}
              className="mt-2 inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[#7EC151] px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#589732]"
            >
              <Bell className="h-3.5 w-3.5" />
              Aktifkan Notifikasi Browser
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const content = (
    <>
      {permissionPanel}

      <div className="p-3 max-h-[60dvh] md:max-h-80 overflow-y-auto space-y-2">
        {activeReminders.length === 0 ? (
          <div className="p-6 text-center text-[#687267]">
            <div className="w-10 h-10 rounded-full bg-[#F8FAF5] border border-[#E7EAE2] flex items-center justify-center mx-auto mb-2 text-[#92998F]">
              <Bell className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-[#263126]">Belum ada pengingat</p>
            <p className="text-[11px] mt-0.5 text-[#687267]">
              Pengingat akan muncul di sini saat deadline tugas sudah dekat (H-1, 1 jam, atau 15 menit sebelumnya).
            </p>
          </div>
        ) : (
          activeReminders.map((rem) => (
            <div
              key={rem.id}
              className="p-3.5 bg-[#F8FAF5] hover:bg-[#E8F5D8]/60 rounded-xl border border-[#E7EAE2] transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#7EC151]/15 text-[#7EC151] flex items-center justify-center shrink-0 mt-0.5">
                    {rem.statusType === 'overdue' ? (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#263126] break-words">{rem.title}</h4>
                    <p className="text-[11px] font-semibold text-[#276719] mt-0.5">
                      {rem.date} · {rem.time}
                    </p>
                    {rem.notes && (
                      <p className="text-[11px] text-[#687267] mt-0.5">{rem.notes}</p>
                    )}
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                    rem.statusType === 'overdue'
                      ? 'text-red-700 bg-red-50 border-red-200'
                      : rem.statusType === 'soon'
                        ? 'text-amber-800 bg-amber-50 border-amber-200'
                        : rem.statusType === 'active'
                          ? 'text-[#276719] bg-[#E8F5D8] border-[#B2D959]'
                          : 'text-[#52634B] bg-white border-[#DCE6D4]'
                  }`}
                >
                  {rem.statusType === 'active' && (
                    <CircleCheck className="w-3 h-3 text-[#7EC151]" />
                  )}
                  {rem.statusLabel}
                </span>
              </div>

              <div className="mt-2.5 pt-2 border-t border-[#E7EAE2] flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToTasks();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#263126] hover:text-[#7EC151] hover:underline cursor-pointer min-h-[32px] px-2"
                >
                  <span>Lihat Tugas</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Bottom Sheet (< 768px) */}
      <div className="md:hidden">
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[1050] animate-fadeIn"
        />

        <div className="fixed bottom-0 left-0 right-0 max-h-[80dvh] bg-white rounded-t-3xl border-t border-[#E7EAE2] shadow-2xl z-[1060] flex flex-col overflow-hidden animate-slideUp">
          <div className="pt-3 pb-1 flex justify-center">
            <div className="w-10 h-1 bg-[#CBD5E1] rounded-full" />
          </div>

          <div className="p-4 bg-[#E8F5D8] border-b border-[#D2EBB0] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#7EC151] text-white flex items-center justify-center">
                <Bell className="w-4 h-4" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#263126]">Notifikasi Pengingat</h3>
                <p className="text-[11px] text-[#687267] font-medium">
                  {activeReminders.length > 0
                    ? `${activeReminders.length} pengingat aktif`
                    : 'Pusat pengingat deadline'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-[#687267] hover:text-[#263126] p-2 rounded-lg hover:bg-white/60 transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="Tutup Notifikasi"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {content}
        </div>
      </div>

      {/* Desktop Dropdown (>= 768px) */}
      <div className="hidden md:block absolute right-0 top-full mt-2 w-96 max-w-[360px] bg-white rounded-2xl border border-[#E7EAE2] shadow-modal z-50 overflow-hidden animate-fadeIn">
        <div className="p-4 bg-[#E8F5D8] border-b border-[#D2EBB0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#7EC151] text-white flex items-center justify-center">
              <Bell className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#263126]">Notifikasi</h3>
              <p className="text-[11px] text-[#687267] font-medium">
                {activeReminders.length > 0
                  ? `${activeReminders.length} pengingat aktif`
                  : 'Pusat pengingat deadline'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#687267] hover:text-[#263126] p-1.5 rounded-lg hover:bg-white/60 transition-colors cursor-pointer"
            title="Tutup Notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {content}
      </div>
    </>
  );
};
