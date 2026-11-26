import React, { useState } from 'react';
import { X, Plus, Calendar, Clock, Flag, FileText, AlertCircle } from 'lucide-react';

import { TodoItem } from '../types';

// Ambil tanggal hari ini berdasarkan zona waktu Jakarta, bukan tanggal statis.
const getJakartaTodayISO = (): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const getDurationInMinutes = (duration: string): number => {
  const match = String(duration || '').match(/(\d+)\s*(jam|menit)/i);
  if (!match) return 60;
  const amount = Number(match[1]);
  return match[2].toLowerCase() === 'jam' ? amount * 60 : amount;
};

// Buat sesi pada TANGGAL DEADLINE yang dipilih pengguna.
// Semua perhitungan jam dilakukan sebagai menit dalam satu hari (WIB),
// sehingga tidak ada pergeseran tanggal akibat konversi timezone JavaScript.
const buildScheduledCalendar = (
  dateISO: string,
  deadlineTime: string,
  durationMinutes: number
): NonNullable<TodoItem['scheduledCalendar']> => {
  const [hour, minute] = deadlineTime.split(':').map(Number);
  const deadlineTotalMinutes = hour * 60 + minute;
  const startTotalMinutes = Math.max(0, deadlineTotalMinutes - durationMinutes);
  const startHour = Math.floor(startTotalMinutes / 60);
  const startMinute = startTotalMinutes % 60;

  const [year, month, day] = dateISO.split('-').map(Number);
  const dateForLabel = new Date(Date.UTC(year, month - 1, day, 12));
  const displayDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateForLabel);

  const startTime = `${String(startHour).padStart(2, '0')}.${String(startMinute).padStart(2, '0')}`;
  const endTime = `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')}`;

  return { date: dateISO, displayDate, startTime, endTime };
};

interface ManualTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: TodoItem) => void;
}

export const ManualTaskModal: React.FC<ManualTaskModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
}) => {
  const [title, setTitle] = useState('');
  const [deadlineDate, setDeadlineDate] = useState<string>(getJakartaTodayISO);
  const [deadlineTime, setDeadlineTime] = useState('23:59');
  const [estimationPreset, setEstimationPreset] = useState<'15 menit' | '30 menit' | '1 jam' | '2 jam' | 'custom'>('1 jam');
  const [customMinutes, setCustomMinutes] = useState('45');
  const [priority, setPriority] = useState<'Tinggi' | 'Sedang' | 'Rendah'>('Sedang');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const formatDeadlineString = (dateStr: string, timeStr: string): string => {
    if (!dateStr) return '';
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const dayName = dayNames[dateObj.getDay()] || '';
      const monthName = monthNames[m - 1] || '';
      const timeClean = timeStr ? `${timeStr.replace(':', '.')} WIB` : '';
      return `${dayName}, ${d} ${monthName} ${y}${timeClean ? `, ${timeClean}` : ''}`;
    } catch {
      return `${dateStr} ${timeStr}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: Title and Deadline are mandatory
    if (!title.trim() || !deadlineDate.trim() || !deadlineTime.trim()) {
      setErrorMessage('Judul dan deadline wajib diisi.');
      return;
    }

    setErrorMessage(null);

    const customValue = Number(customMinutes);
    if (estimationPreset === 'custom' && (!Number.isFinite(customValue) || customValue < 5 || customValue > 600)) {
      setErrorMessage('Estimasi khusus harus antara 5 sampai 600 menit.');
      return;
    }

    const calculatedEstimasi =
      estimationPreset === 'custom'
        ? `${customValue} menit`
        : estimationPreset;
    const durationMinutes = getDurationInMinutes(calculatedEstimasi);
    const [deadlineHour, deadlineMinute] = deadlineTime.trim().split(':').map(Number);
    const deadlineTotalMinutes = deadlineHour * 60 + deadlineMinute;
    if (deadlineTotalMinutes < durationMinutes) {
      setErrorMessage(
        'Estimasi pengerjaan tidak muat sebelum deadline pada tanggal tersebut. Pilih jam deadline yang lebih lambat atau kurangi estimasi.'
      );
      return;
    }

    const scheduledCalendar = buildScheduledCalendar(
      deadlineDate.trim(),
      deadlineTime.trim(),
      durationMinutes
    );

    const formattedDeadline = formatDeadlineString(deadlineDate.trim(), deadlineTime.trim());

    const newTask: TodoItem = {
      id: `manual-todo-${Date.now()}`,
      title: title.trim(),
      description: notes.trim() || undefined,
      deadline: formattedDeadline,
      priority,
      estimatedDuration: calculatedEstimasi,
      category: 'Kuliah',
      completed: false,
      scheduledCalendar,
      isManual: true,
      source: 'manual',
    };

    onAddTask(newTask);
    // Reset form
    setTitle('');
    setNotes('');
    setErrorMessage(null);
    onClose();
  };

  const handleClose = () => {
    setErrorMessage(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1100] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs p-0 md:p-4 animate-fadeIn">
      {/* Modal / Bottom Sheet Box */}
      <div className="bg-white w-full md:max-w-md rounded-t-3xl md:rounded-2xl border border-[#E7EAE2] shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden animate-slideUp md:animate-scaleIn">
        {/* Grab Handle for Mobile */}
        <div className="pt-3 pb-1 flex justify-center md:hidden shrink-0">
          <div className="w-10 h-1 bg-[#CBD5E1] rounded-full" />
        </div>

        {/* Header */}
        <div className="p-4 bg-[#E8F5D8] border-b border-[#C3E69F] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#7EC151] text-white flex items-center justify-center shadow-xs shrink-0">
              <Plus className="w-4 h-4" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#263126] truncate">Tambah Tugas Manual</h3>
              <p className="text-[11px] text-[#687267] truncate">Tugas otomatis masuk ke To-Do dan Kalender</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-[#687267] hover:text-[#263126] p-1.5 rounded-lg hover:bg-white/60 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
            aria-label="Tutup form"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto text-xs flex-1">
          {/* Validation Alert */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span className="font-semibold text-xs">{errorMessage}</span>
            </div>
          )}

          {/* Judul (Wajib) */}
          <div>
            <label className="block text-[11px] font-bold text-[#263126] mb-1">
              Judul Tugas <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Contoh: Belajar mandiri Bab 3"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="w-full px-3.5 py-2.5 bg-white border border-[#E7EAE2] rounded-xl text-base sm:text-xs text-[#263126] focus:outline-none focus:ring-2 focus:ring-[#7EC151]/30 focus:border-[#7EC151] min-h-[44px]"
            />
          </div>

          {/* Deadline: Tanggal & Jam (Wajib) */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-[#263126] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#7EC151]" />
              <span>Deadline (Tanggal & Jam) <span className="text-red-500">*</span></span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  type="date"
                  value={deadlineDate}
                  onChange={(e) => {
                    setDeadlineDate(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full px-3 py-2 bg-white border border-[#E7EAE2] rounded-xl text-base sm:text-xs text-[#263126] focus:outline-none focus:border-[#7EC151] min-h-[44px]"
                />
              </div>
              <div>
                <input
                  type="time"
                  value={deadlineTime}
                  onChange={(e) => {
                    setDeadlineTime(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="w-full px-3 py-2 bg-white border border-[#E7EAE2] rounded-xl text-base sm:text-xs text-[#263126] focus:outline-none focus:border-[#7EC151] min-h-[44px]"
                />
              </div>
            </div>
            {deadlineDate && deadlineTime && (
              <p className="text-[10px] text-[#687267] italic">
                Terbaca: {formatDeadlineString(deadlineDate, deadlineTime)}
              </p>
            )}
          </div>

          {/* Estimasi Waktu */}
          <div>
            <label className="block text-[11px] font-bold text-[#263126] mb-1.5 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#7EC151]" />
              <span>Estimasi Pengerjaan</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['15 menit', '30 menit', '1 jam', '2 jam'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setEstimationPreset(preset)}
                  className={`py-2 px-1 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer min-h-[38px] ${
                    estimationPreset === preset
                      ? 'bg-[#7EC151] text-white shadow-xs'
                      : 'bg-[#F8FAF5] border border-[#E7EAE2] text-[#687267] hover:bg-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            {/* Custom Minutes option */}
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEstimationPreset('custom')}
                className={`py-1.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer min-h-[36px] ${
                  estimationPreset === 'custom'
                    ? 'bg-[#7EC151] text-white shadow-xs'
                    : 'bg-[#F8FAF5] border border-[#E7EAE2] text-[#687267]'
                }`}
              >
                Isi menit sendiri
              </button>
              {estimationPreset === 'custom' && (
                <div className="flex items-center gap-1 flex-1">
                  <input
                    type="number"
                    min="5"
                    max="600"
                    placeholder="45"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    className="w-20 px-3 py-1.5 bg-white border border-[#E7EAE2] rounded-xl text-base sm:text-xs text-[#263126] focus:outline-none focus:border-[#7EC151] min-h-[36px]"
                  />
                  <span className="text-[#687267] text-xs">menit</span>
                </div>
              )}
            </div>
          </div>

          {/* Prioritas (Default: Sedang) */}
          <div>
            <label className="block text-[11px] font-bold text-[#263126] mb-1.5 flex items-center gap-1">
              <Flag className="w-3.5 h-3.5 text-[#7EC151]" />
              <span>Prioritas</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Tinggi', label: 'Tinggi', desc: 'Mendesak', color: 'border-red-300 text-red-700 bg-red-50' },
                { id: 'Sedang', label: 'Sedang', desc: 'Perlu', color: 'border-amber-300 text-amber-800 bg-amber-50' },
                { id: 'Rendah', label: 'Rendah', desc: 'Santai', color: 'border-emerald-300 text-emerald-800 bg-emerald-50' },
              ].map((p) => {
                const isSelected = priority === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id as any)}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer min-h-[44px] flex flex-col justify-center items-center ${
                      isSelected
                        ? `${p.color} ring-2 ring-[#7EC151] font-bold shadow-xs`
                        : 'bg-[#F8FAF5] border-[#E7EAE2] text-[#687267] hover:bg-white'
                    }`}
                  >
                    <span className="text-xs">{p.label}</span>
                    <span className="text-[10px] opacity-75">{p.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Catatan (Opsional) */}
          <div>
            <label className="block text-[11px] font-bold text-[#263126] mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-[#7EC151]" />
              <span>Catatan (Opsional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="Catatan tambahan pengerjaan tugas..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-[#E7EAE2] rounded-xl text-base sm:text-xs text-[#263126] focus:outline-none focus:ring-2 focus:ring-[#7EC151]/30 focus:border-[#7EC151] resize-none"
            />
          </div>

          <div className="p-2.5 bg-[#F8FAF5] rounded-xl border border-[#E7EAE2] text-[11px] text-[#687267] leading-relaxed">
            ℹ️ Tugas akan otomatis masuk ke Kalender. Sesi pengerjaan dihitung mundur dari deadline sesuai estimasi durasi.
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E7EAE2] shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#687267] hover:text-[#263126] hover:bg-[#F8FAF5] transition-colors min-h-[44px] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#7EC151] hover:bg-[#589732] active:bg-[#4d862b] text-white rounded-xl text-xs font-bold transition-all shadow-xs min-h-[44px] cursor-pointer"
            >
              Simpan Tugas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
