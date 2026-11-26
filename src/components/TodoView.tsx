import React, { useState } from 'react';
import {
  ListTodo,
  Plus,
  Search,
  CheckCircle2,
  CalendarClock,
  Clock3,
  ArrowRight,
  Trash2,
  Tag,
  Sparkles,
  MoreVertical,
  Flag,
} from 'lucide-react';
import { TodoItem } from '../types';

interface TodoViewProps {
  todoItems: TodoItem[];
  onToggleTodo: (id: string) => void;
  onOpenChat: () => void;
  onOpenManualModal: () => void;
  onNavigateToCalendar: (dateStr?: string) => void;
  onDeleteTodo?: (id: string) => void;
}

type FilterType = 'semua' | 'hari-ini' | 'mendatang' | 'terlambat' | 'selesai';

const getJakartaTodayISO = (): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const parseDeadlineISO = (value: string): string | null => {
  const raw = String(value || '').trim().toLowerCase();
  const today = getJakartaTodayISO();

  if (!raw) return null;
  const isoMatch = raw.match(/\d{4}-\d{2}-\d{2}/);
  if (isoMatch) return isoMatch[0];
  if (raw.includes('hari ini')) return today;

  const base = new Date(`${today}T12:00:00`);
  if (raw.includes('besok')) {
    base.setDate(base.getDate() + 1);
    return `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
  }

  const monthNames: Record<string, number> = {
    januari: 1, jan: 1,
    februari: 2, feb: 2,
    maret: 3, mar: 3,
    april: 4, apr: 4,
    mei: 5,
    juni: 6, jun: 6,
    juli: 7, jul: 7,
    agustus: 8, agu: 8, agt: 8,
    september: 9, sep: 9,
    oktober: 10, okt: 10,
    november: 11, nov: 11,
    desember: 12, des: 12,
  };
  const monthPattern = Object.keys(monthNames).join('|');
  const match = raw.match(new RegExp(`\\b(\\d{1,2})\\s+(${monthPattern})(?:\\s+(\\d{4}))?\\b`));
  if (!match) return null;

  const day = Number(match[1]);
  const month = monthNames[match[2]];
  const year = Number(match[3] || today.slice(0, 4));
  const date = new Date(year, month - 1, day, 12);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export const TodoView: React.FC<TodoViewProps> = ({
  todoItems,
  onToggleTodo,
  onOpenChat,
  onOpenManualModal,
  onNavigateToCalendar,
  onDeleteTodo,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('semua');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Filter tasks
  const filteredTodos = todoItems.filter((item) => {
    // Search query
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    // Filter dates dynamically using the user's Jakarta-local date.
    const todayISO = getJakartaTodayISO();
    const deadlineISO = parseDeadlineISO(item.deadline);

    if (activeFilter === 'selesai') return item.completed;
    if (activeFilter === 'hari-ini') {
      return !item.completed && deadlineISO === todayISO;
    }
    if (activeFilter === 'mendatang') {
      return !item.completed && (!deadlineISO || deadlineISO >= todayISO);
    }
    if (activeFilter === 'terlambat') {
      return !item.completed && Boolean(deadlineISO && deadlineISO < todayISO);
    }

    return true; // 'semua'
  });

  const pendingCount = todoItems.filter((t) => !t.completed).length;

  return (
    <div className="p-3 sm:p-5 lg:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-6 relative">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#263126] tracking-tight truncate">
            Kelola Tugas
          </h1>
          <p className="text-xs sm:text-sm text-[#687267] mt-0.5 truncate">
            Ubah daftar pekerjaanmu menjadi langkah yang jelas dan terukur.
          </p>
        </div>

        {/* Desktop-only Add Task Button (Mobile uses FAB) */}
        <button
          onClick={onOpenManualModal}
          className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 bg-[#7EC151] hover:bg-[#589732] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Tugas</span>
        </button>
      </div>

      {/* Legenda Prioritas */}
      <div className="bg-white rounded-2xl border border-[#E7EAE2] p-3 sm:p-4 shadow-xs">
        <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider block mb-1.5">
          LEGENDA PRIORITAS
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#FDE8E8] border border-[#F87171]/40">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E02424] shrink-0" />
            <div className="text-[11px] sm:text-xs">
              <span className="font-bold text-[#9B1C1C]">Tinggi:</span>{' '}
              <span className="text-[#687267]">Mendesak</span>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#FEF3C7] border border-[#FED24F]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] shrink-0" />
            <div className="text-[11px] sm:text-xs">
              <span className="font-bold text-[#78350F]">Sedang:</span>{' '}
              <span className="text-[#687267]">Perlu dijadwalkan</span>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#E8F5D8] border border-[#B2D959]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#7EC151] shrink-0" />
            <div className="text-[11px] sm:text-xs">
              <span className="font-bold text-[#276719]">Rendah:</span>{' '}
              <span className="text-[#687267]">Dapat ditunda</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar: Full width, scroll horizontal pills */}
      <div className="space-y-2.5">
        {/* Full-width Search Bar */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#687267] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari tugas..."
            className="w-full pl-10 pr-4 h-11 bg-white border border-[#E7EAE2] rounded-xl text-base sm:text-xs text-[#263126] placeholder:text-[#92998F] focus:outline-none focus:ring-2 focus:ring-[#7EC151]/30 focus:border-[#7EC151]"
          />
        </div>

        {/* Filter Pills in a single horizontally scrollable row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 w-full">
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'hari-ini', label: 'Hari Ini' },
              { id: 'mendatang', label: 'Mendatang' },
              { id: 'terlambat', label: 'Terlambat' },
              { id: 'selesai', label: 'Selesai' },
            ] as { id: FilterType; label: string }[]
          ).map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer min-h-[40px] flex items-center justify-center ${
                activeFilter === filter.id
                  ? 'bg-[#7EC151] text-white shadow-xs'
                  : 'bg-white text-[#687267] border border-[#E7EAE2] hover:bg-[#F8FAF5]'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="bg-white rounded-2xl border border-[#E7EAE2] p-3.5 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-[#E7EAE2]">
          <h2 className="text-xs sm:text-sm font-bold text-[#263126]">
            Daftar Tugas ({filteredTodos.length})
          </h2>
          <span className="text-xs font-semibold text-[#687267]">
            {pendingCount} aktif
          </span>
        </div>

        {filteredTodos.length === 0 ? (
          <div className="p-6 sm:p-8 text-center bg-[#F8FAF5] rounded-xl border border-dashed border-[#E7EAE2]">
            <ListTodo className="w-8 h-8 text-[#7EC151] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#263126]">Tidak ada tugas ditemukan</p>
            <p className="text-[11px] text-[#687267] mt-0.5 max-w-xs mx-auto">
              Gunakan Chat Rara untuk mendiskusikan tugas dan deadline, atau tambahkan tugas manual.
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                onClick={onOpenChat}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#7EC151] hover:bg-[#589732] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer min-h-[44px]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tanya Rara</span>
              </button>
              <button
                onClick={onOpenManualModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#7EC151] text-[#263126] hover:bg-[#E8F5D8] text-xs font-bold rounded-xl cursor-pointer min-h-[44px]"
              >
                <span>Tambah Manual</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTodos.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
                  item.completed
                    ? 'bg-[#F8FAF5] border-[#E7EAE2] opacity-65'
                    : 'bg-white border-[#E7EAE2] shadow-xs hover:border-[#7EC151]/40'
                }`}
              >
                <div className="flex items-start gap-1">
                  {/* 44px Touch Target Checkbox */}
                  <div
                    onClick={() => onToggleTodo(item.id)}
                    className="w-11 h-11 -ml-2 -mt-2 flex items-center justify-center cursor-pointer shrink-0"
                    role="checkbox"
                    aria-checked={item.completed}
                    tabIndex={0}
                  >
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        item.completed
                          ? 'bg-[#7EC151] border-[#7EC151] text-white'
                          : 'border-[#CBD5E1] bg-white hover:border-[#7EC151]'
                      }`}
                    >
                      {item.completed && <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />}
                    </div>
                  </div>

                  {/* Single-Column Task Card Details */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    {/* Top Row: Title + HP Menu Action */}
                    <div className="flex items-start justify-between gap-1">
                      <h3
                        onClick={() => onToggleTodo(item.id)}
                        className={`text-xs sm:text-sm font-bold cursor-pointer leading-snug break-words ${
                          item.completed ? 'line-through text-[#92998F]' : 'text-[#263126]'
                        }`}
                      >
                        {item.title}
                      </h3>

                      {/* HP single action menu button (44x44px touch target) */}
                      <div className="relative shrink-0 md:hidden">
                        <button
                          onClick={() => setActiveMenuId(activeMenuId === item.id ? null : item.id)}
                          className="w-11 h-11 -mr-2 -mt-2 flex items-center justify-center text-[#687267] hover:text-[#263126] cursor-pointer"
                          aria-label="Opsi tugas"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {activeMenuId === item.id && (
                          <div className="absolute right-0 top-9 bg-white border border-[#E7EAE2] rounded-xl shadow-lg py-1 z-30 min-w-[120px] animate-fadeIn">
                            {onDeleteTodo && (
                              <button
                                onClick={() => {
                                  onDeleteTodo(item.id);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer min-h-[40px]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Desktop Delete button */}
                      {onDeleteTodo && (
                        <button
                          onClick={() => onDeleteTodo(item.id)}
                          className="hidden md:flex text-[#92998F] hover:text-red-600 p-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Hapus tugas"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Priority & Source Badge */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 border ${
                          item.priority === 'Tinggi'
                            ? 'bg-[#FDE8E8] text-[#9B1C1C] border-[#F87171]/40'
                            : item.priority === 'Sedang'
                            ? 'bg-[#FEF3C7] text-[#78350F] border-[#FED24F]'
                            : 'bg-[#E8F5D8] text-[#276719] border-[#B2D959]'
                        }`}
                      >
                        <Flag className="w-3 h-3" />
                        Prioritas {item.priority}
                      </span>

                      {item.isManual && (
                        <span className="text-[10px] font-semibold bg-[#F8FAF5] text-[#475569] border border-[#CBD5E1] px-2 py-0.5 rounded-full inline-flex items-center">
                          Dibuat manual
                        </span>
                      )}
                    </div>

                    {item.description && (
                      <p className="text-xs text-[#687267] mt-1.5 leading-relaxed">
                        {item.description}
                      </p>
                    )}

                    {/* Metadata Row: Deadline, Estimasi, Kategori (Stacked/cleanly wrapped) */}
                    <div className="flex flex-wrap items-center gap-y-1 gap-x-2 text-[11px] text-[#687267] mt-2 font-medium">
                      <span className="flex items-center gap-1 font-semibold text-[#263126]">
                        <CalendarClock className="w-3.5 h-3.5 text-[#7EC151]" />
                        <span>Deadline: {item.deadline}</span>
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock3 className="w-3.5 h-3.5 text-[#7EC151]" />
                        <span>{item.estimatedDuration}</span>
                      </span>
                      {item.category && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Tag className="w-3.5 h-3.5 text-[#7EC151]" />
                            <span>{item.category}</span>
                          </span>
                        </>
                      )}
                    </div>

                    {/* Section: Hubungan dengan Kalender (Terjadwal di Kalender) */}
                    {item.scheduledCalendar ? (
                      <div className="mt-2.5 pt-2 border-t border-[#E7EAE2] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 bg-[#F8FAF5] p-2.5 rounded-lg text-xs">
                        <span className="text-[#263126] font-semibold text-[11px] sm:text-xs">
                          📅 Terjadwal: {item.scheduledCalendar.displayDate}, {item.scheduledCalendar.startTime}–{item.scheduledCalendar.endTime} WIB
                        </span>
                        <button
                          onClick={() => onNavigateToCalendar(item.scheduledCalendar?.date)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#263126] hover:text-[#7EC151] hover:underline cursor-pointer min-h-[32px]"
                        >
                          <span>Lihat Kalender</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 text-[11px] text-[#92998F] italic">
                        Belum dijadwalkan di Kalender
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button (FAB) for Tambah Tugas on HP (< 768px) */}
      <button
        onClick={onOpenManualModal}
        className="fixed right-4 bottom-20 z-40 w-14 h-14 min-w-[56px] min-h-[56px] rounded-full bg-[#7EC151] hover:bg-[#589732] active:bg-[#4d862b] text-white flex items-center justify-center shadow-lg active:scale-95 transition-all md:hidden cursor-pointer"
        title="Tambah Tugas"
        aria-label="Tambah Tugas"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>
    </div>
  );
};

