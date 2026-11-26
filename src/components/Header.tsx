import React, { useState } from 'react';
import {
  Bell,
  Check,
  ChevronRight,
} from 'lucide-react';
import { NotificationDropdown } from './NotificationDropdown';
import { ReminderItem, TodoItem } from '../types';

export type NavTabType = 'beranda' | 'todo' | 'kalender' | 'chat' | 'profil';

interface HeaderProps {
  activeTab: NavTabType;
  onChangeTab: (tab: NavTabType) => void;
  isTestModeOpen: boolean;
  onToggleTestMode: () => void;
  simulateConflict: boolean;
  simulateSaveFailure: boolean;
  simulatePriorityConfusion: boolean;
  testedCount: number;
  reminders: ReminderItem[];
  tasks: TodoItem[];
  simulationTime?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onChangeTab,
  isTestModeOpen,
  onToggleTestMode,
  simulateConflict,
  simulateSaveFailure,
  simulatePriorityConfusion,
  testedCount,
  reminders,
  tasks,
}) => {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Jumlah badge diambil langsung dari NotificationDropdown, sehingga selalu
  // sama dengan jumlah pengingat yang tampil di panel (tidak dihitung ulang di sini).
  const [activeReminderCount, setActiveReminderCount] = useState(0);

  return (
    <header className="bg-white border-b border-[#E7EAE2] sticky top-0 z-30 transition-all shadow-card-std pt-[env(safe-area-inset-top,0px)]">
      {/* Main Navigation Bar - Max 56px on mobile */}
      <div className="h-14 px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Left: Brand Logo & Simulation Clock */}
        <div className="flex items-center gap-2 min-w-0">
          <div
            onClick={() => onChangeTab('beranda')}
            className="flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-[#7EC151] text-white flex items-center justify-center shadow-xs">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div className="flex items-baseline">
              <span className="text-base sm:text-lg font-extrabold text-[#263126] tracking-tight">Ruang</span>
              <span className="text-base sm:text-lg font-extrabold text-[#7EC151] tracking-tight">Rencana</span>
            </div>
          </div>
        </div>

        {/* Center: Desktop-only Navigation Links (HIDDEN on HP < 768px) */}
        <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
          {(
            [
              { id: 'beranda', label: 'Beranda' },
              { id: 'todo', label: 'Tugas' },
              { id: 'kalender', label: 'Kalender' },
              { id: 'chat', label: 'AI Assistant' },
              { id: 'profil', label: 'Profil' },
            ] as { id: NavTabType; label: string }[]
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#E8F5D8] text-[#263126] shadow-xs'
                    : 'text-[#687267] hover:text-[#263126] hover:bg-[#F8FAF5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right Action Icons: Mode Uji, Bell, Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2 relative shrink-0">
          {/* Mode Uji sengaja disembunyikan saat pengujian pengguna. */}

          {/* Bell Notification Icon with Badge */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                isNotificationOpen || activeReminderCount > 0
                  ? 'border-[#7EC151]/50 bg-[#E8F5D8] text-[#263126]'
                  : 'border-[#E7EAE2] bg-white text-[#687267] hover:bg-[#F8FAF5]'
              }`}
              title="Notifikasi Pengingat"
              aria-label="Notifikasi"
            >
              <Bell className="w-4 h-4" />
              {activeReminderCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FED24F] text-[#263126] text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse border border-white">
                  {activeReminderCount}
                </span>
              )}
            </button>

            {/* Notification Panel (Bottom Sheet on HP, Dropdown on >= 768px) */}
            <NotificationDropdown
              isOpen={isNotificationOpen}
              onClose={() => setIsNotificationOpen(false)}
              reminders={reminders}
              tasks={tasks}
              onNavigateToTasks={() => onChangeTab('todo')}
              onCountChange={setActiveReminderCount}
            />
          </div>

          {/* Nadia User Avatar */}
          <button
            onClick={() => onChangeTab('profil')}
            className="flex items-center gap-1.5 p-0.5 sm:p-1 sm:pl-1.5 sm:pr-2.5 rounded-full border border-[#E7EAE2] hover:border-[#7EC151]/40 hover:bg-[#F8FAF5] transition-all cursor-pointer min-w-[36px] min-h-[36px] justify-center"
            title="Buka Profil"
            aria-label="Profil Nadia"
          >
            <div className="w-7 h-7 rounded-full bg-[#7EC151] text-white text-[11px] font-extrabold flex items-center justify-center shadow-xs">
              NA
            </div>
            <div className="hidden lg:block text-left text-xs leading-none">
              <span className="font-bold text-[#263126] block">Nadia</span>
              <span className="text-[10px] text-[#687267] font-medium block">Mahasiswa</span>
            </div>
            <ChevronRight className="w-3 h-3 text-[#687267] hidden sm:block" />
          </button>
        </div>
      </div>

      {/* Quick summary strip if any toggle is active and panel is collapsed */}
      {!isTestModeOpen && (simulateConflict || simulateSaveFailure || simulatePriorityConfusion) && (
        <div className="bg-[#FFFCEB] border-t border-[#FED24F]/50 px-3 sm:px-4 py-1.5 text-xs text-[#263126] flex items-center justify-between font-medium">
          <span className="truncate flex items-center gap-1 text-[11px]">
            <span className="font-bold text-[#263126]">Aktif:</span>
            {simulateConflict && (
              <span className="bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded-full font-bold text-[9px]">
                Bentrok
              </span>
            )}
            {simulatePriorityConfusion && (
              <span className="bg-[#FEF3C7] text-[#78350F] border border-[#FED24F] px-1.5 py-0.2 rounded-full font-bold text-[9px]">
                Prioritas
              </span>
            )}
            {simulateSaveFailure && (
              <span className="bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.2 rounded-full font-bold text-[9px]">
                Gagal
              </span>
            )}
          </span>
          <button
            onClick={onToggleTestMode}
            className="text-[11px] underline font-bold hover:text-[#589732] shrink-0 ml-2 cursor-pointer"
          >
            Buka Panel
          </button>
        </div>
      )}
    </header>
  );
};
