import React, { useState } from 'react';
import { CalendarCheck, CalendarDays, ListChecks, Bell, CircleCheck, PencilLine, Clock3, Flag } from 'lucide-react';
import { ConfirmationPlanData } from '../types';

interface ConfirmationCardProps {
  data: ConfirmationPlanData;
  onSave: () => void;
  onUpdatePlan?: (newTimeSlot: string) => void;
  onModifyNotice?: () => void;
  isSaved?: boolean;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  data,
  onSave,
  onUpdatePlan,
  onModifyNotice,
  isSaved = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const currentSlot = data.calendarEntries[0]?.items[0]?.includes('20.00')
    ? '20.00-22.00'
    : '19.00-21.00';
  const [selectedSlot, setSelectedSlot] = useState(currentSlot);

  const handleApplyEdit = () => {
    if (onUpdatePlan) {
      onUpdatePlan(selectedSlot);
    }
    setIsEditing(false);
  };

  const handleUbahClick = () => {
    setIsEditing(!isEditing);
    if (onModifyNotice) {
      onModifyNotice();
    }
  };

return (
  <div className="relative bg-white rounded-2xl border border-[#E7EAE2] shadow-sm overflow-visible my-2.5 w-full max-w-full animate-fadeIn">

    {/* Card Header - Sticky */}
    <div className="sticky top-0 z-50 bg-[#E8F5D8] px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-[#D2EBB0] rounded-t-2xl flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <CalendarCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#263126] shrink-0" strokeWidth={2} />
          <span className="text-xs sm:text-sm font-bold text-[#263126] truncate">Kartu Konfirmasi</span>
        </div>
        {isSaved ? (
          <span className="text-[11px] sm:text-xs text-[#276719] font-bold bg-white px-2 sm:px-2.5 py-0.5 rounded-full border border-[#B2D959] flex items-center gap-1 shrink-0 shadow-2xs">
            <CircleCheck className="w-3.5 h-3.5 text-[#7EC151]" strokeWidth={2} />
            Tersimpan
          </span>
        ) : (
          <span className="text-[11px] sm:text-xs text-[#78350F] font-bold bg-[#FEF3C7] px-2 sm:px-2.5 py-0.5 rounded-full border border-[#FED24F] flex items-center gap-1 shrink-0">
            <Clock3 className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={2} />
            <span className="truncate">Menunggu persetujuan</span>
          </span>
        )}
      </div>

      <div className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 text-xs text-[#263126]">
        {/* Section 1: Kalender (1 Column Stacked) */}
        <div>
          <div className="flex items-center gap-1.5 font-bold text-[#263126] mb-1.5">
            <CalendarDays className="w-4 h-4 text-[#7EC151] shrink-0" strokeWidth={2} />
            <span className="text-xs sm:text-sm">Kalender</span>
          </div>
          <div className="space-y-1.5">
            {data.calendarEntries.map((entry, idx) => (
              <div key={idx} className="bg-[#F8FAF5] p-2.5 sm:p-3 rounded-xl border border-[#E7EAE2]">
                <p className="font-bold text-xs text-[#263126]">{entry.day}</p>
                <ul className="list-disc list-inside text-xs text-[#263126] mt-1 space-y-0.5 font-normal">
                  {entry.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="leading-snug">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: To-Do (1 Column Stacked) */}
        <div>
          <div className="flex items-center gap-1.5 font-bold text-[#263126] mb-1.5">
            <ListChecks className="w-4 h-4 text-[#7EC151] shrink-0" strokeWidth={2} />
            <span className="text-xs sm:text-sm">To-Do</span>
          </div>
          <div className="space-y-1.5">
            {data.todoEntries.map((todo, tIdx) => (
              <div key={tIdx} className="bg-[#F8FAF5] p-2.5 sm:p-3 rounded-xl border border-[#E7EAE2]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="font-bold text-xs text-[#263126]">{todo.title}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.2 rounded-full inline-flex items-center gap-1 border w-fit ${
                      todo.priority === 'Tinggi'
                        ? 'bg-[#FDE8E8] text-[#9B1C1C] border-[#F87171]/40'
                        : 'bg-[#FEF3C7] text-[#78350F] border-[#FED24F]'
                    }`}
                  >
                    <Flag className="w-3 h-3" />
                    Prioritas {todo.priority}
                  </span>
                </div>
                <p className="text-[11px] text-[#687267] font-medium mt-1">
                  Deadline: {todo.deadline} · {todo.duration}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Pengingat (1 Column Stacked) */}
        <div>
          <div className="flex items-center gap-1.5 font-bold text-[#263126] mb-1.5">
            <Bell className="w-4 h-4 text-[#7EC151] shrink-0" strokeWidth={2} />
            <span className="text-xs sm:text-sm">Pengingat</span>
          </div>
          <div className="bg-[#F8FAF5] p-2.5 sm:p-3 rounded-xl border border-[#E7EAE2] flex items-center justify-between shadow-2xs">
            <div className="min-w-0">
              <p className="font-bold text-xs text-[#263126]">{data.reminderEntry.time}</p>
              <p className="text-[11px] text-[#687267] font-medium truncate">{data.reminderEntry.label}</p>
            </div>
            <CircleCheck className="w-4 h-4 text-[#7EC151] shrink-0 ml-2" strokeWidth={2} />
          </div>
        </div>

        {/* Edit inline options */}
        {isEditing && (
          <div className="p-3 bg-[#FFFCEB] rounded-xl border border-[#FED24F] space-y-2 mt-2">
            <p className="font-bold text-xs text-[#263126]">Sesuaikan Waktu Revisi Bab 2:</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedSlot('19.00-21.00')}
                className={`py-2 px-2 text-xs rounded-xl border text-center transition-all font-semibold cursor-pointer min-h-[44px] ${
                  selectedSlot === '19.00-21.00'
                    ? 'bg-[#7EC151] text-white border-[#7EC151] shadow-xs'
                    : 'bg-white text-[#263126] border-[#E7EAE2]'
                }`}
              >
                19.00 - 21.00 WIB
              </button>
              <button
                type="button"
                onClick={() => setSelectedSlot('20.00-22.00')}
                className={`py-2 px-2 text-xs rounded-xl border text-center transition-all font-semibold cursor-pointer min-h-[44px] ${
                  selectedSlot === '20.00-22.00'
                    ? 'bg-[#7EC151] text-white border-[#7EC151] shadow-xs'
                    : 'bg-white text-[#263126] border-[#E7EAE2]'
                }`}
              >
                20.00 - 22.00 WIB
              </button>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs px-3 py-1.5 text-[#687267] hover:text-[#263126] font-semibold cursor-pointer min-h-[36px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleApplyEdit}
                className="text-xs px-3.5 py-1.5 bg-[#7EC151] hover:bg-[#589732] text-white rounded-lg font-bold shadow-xs cursor-pointer min-h-[36px]"
              >
                Terapkan
              </button>
            </div>
          </div>
        )}

        {/* Action Buttons: Simpan & Ubah, Exactly 48px Height */}
        {!isSaved && (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E7EAE2] w-full">
            <button
              onClick={onSave}
              className="h-12 min-h-[48px] flex items-center justify-center gap-2 px-4 bg-[#7EC151] hover:bg-[#589732] active:bg-[#4d862b] text-white rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
            >
              <CircleCheck className="w-4 h-4" strokeWidth={2} />
              <span>Simpan</span>
            </button>
            <button
              onClick={handleUbahClick}
              className="h-12 min-h-[48px] flex items-center justify-center gap-2 px-4 bg-white hover:bg-[#F8FAF5] active:bg-[#F0F2ED] border border-[#E7EAE2] text-[#263126] rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
            >
              <PencilLine className="w-4 h-4" strokeWidth={2} />
              <span>Ubah</span>
            </button>
          </div>
        )}

        {isSaved && (
          <div className="pt-1 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#276719] font-bold bg-[#E8F5D8] px-3.5 py-2 rounded-xl border border-[#B2D959] shadow-xs w-full justify-center min-h-[44px]">
              <CircleCheck className="w-4 h-4 text-[#7EC151]" strokeWidth={2} />
              Tersimpan ke Kalender & To-Do
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

