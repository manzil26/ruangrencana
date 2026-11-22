import React from 'react';
import { Bell, CircleCheck, ArrowRight, X } from 'lucide-react';
import { ReminderItem } from '../types';

interface NotificationDropdownProps {
  reminders: ReminderItem[];
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTasks: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  reminders,
  isOpen,
  onClose,
  onNavigateToTasks,
}) => {
  if (!isOpen) return null;

  const activeReminders = reminders.filter((r) => r.active);

  const content = (
    <div className="p-3 max-h-[60dvh] md:max-h-80 overflow-y-auto space-y-2">
      {activeReminders.length === 0 ? (
        <div className="p-6 text-center text-[#687267]">
          <div className="w-10 h-10 rounded-full bg-[#F8FAF5] border border-[#E7EAE2] flex items-center justify-center mx-auto mb-2 text-[#92998F]">
            <Bell className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-[#263126]">Belum ada pengingat</p>
          <p className="text-[11px] mt-0.5 text-[#687267]">
            Rara akan membuat pengingat saat kamu menyetujui jadwal di Chat Rara.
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
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#263126] truncate">{rem.title}</h4>
                  <p className="text-[11px] font-semibold text-[#276719] mt-0.5">
                    {rem.date} · {rem.time}
                  </p>
                  {rem.notes && (
                    <p className="text-[11px] text-[#687267] mt-0.5">{rem.notes}</p>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#276719] bg-[#E8F5D8] px-2 py-0.5 rounded-full border border-[#B2D959] shrink-0">
                <CircleCheck className="w-3 h-3 text-[#7EC151]" />
                Aktif
              </span>
            </div>

            {/* Action Link: Lihat Tugas */}
            <div className="mt-2.5 pt-2 border-t border-[#E7EAE2] flex justify-end">
              <button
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
  );

  return (
    <>
      {/* Mobile Bottom Sheet (< 768px) */}
      <div className="md:hidden">
        {/* Backdrop */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[1050] animate-fadeIn"
        />

        {/* Sheet Content */}
        <div className="fixed bottom-0 left-0 right-0 max-h-[80dvh] bg-white rounded-t-3xl border-t border-[#E7EAE2] shadow-2xl z-[1060] flex flex-col overflow-hidden animate-slideUp">
          {/* Grab handle */}
          <div className="pt-3 pb-1 flex justify-center">
            <div className="w-10 h-1 bg-[#CBD5E1] rounded-full" />
          </div>

          {/* Header */}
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
                    : 'Pusat pengingat jadwal'}
                </p>
              </div>
            </div>
            <button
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
                  : 'Pusat pengingat jadwal'}
              </p>
            </div>
          </div>
          <button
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

