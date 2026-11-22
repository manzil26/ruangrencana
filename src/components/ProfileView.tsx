import React, { useState } from 'react';
import { UserRound, Pencil, Bell, Moon, Clock, CheckCircle2, X } from 'lucide-react';

interface ProfileViewProps {
  onShowToast: (msg: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ onShowToast }) => {
  const [name, setName] = useState('Nadia Arum');
  const [role, setRole] = useState('Mahasiswa Sistem Informasi');
  const [email, setEmail] = useState('nadia.arum@kampus.ac.id');

  // Preferences
  const [reminderToggle, setReminderToggle] = useState(true);
  const [dailyCheckIn, setDailyCheckIn] = useState('07.30');
  const [eveningReview, setEveningReview] = useState(true);
  const [quietHours, setQuietHours] = useState('22.00–06.30');
  const [focusDuration, setFocusDuration] = useState('25 menit');

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [tempName, setTempName] = useState(name);
  const [tempRole, setTempRole] = useState(role);
  const [tempEmail, setTempEmail] = useState(email);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setName(tempName);
    setRole(tempRole);
    setEmail(tempEmail);
    setIsEditModalOpen(false);
    onShowToast('Profil berhasil diperbarui ✓');
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <span className="text-xs font-bold text-[#7EC151] uppercase tracking-wider">AKUN</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#263126] tracking-tight mt-0.5">
          Profil {name.split(' ')[0]}
        </h1>
        <p className="text-sm text-[#687267] mt-1">
          Atur preferensi agar RuangRencana bekerja sesuai ritmemu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="bg-white rounded-2xl border border-[#E7EAE2] p-6 shadow-card-std flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-[#7EC151] text-white flex items-center justify-center text-2xl font-extrabold shadow-md mb-4 border-4 border-[#E8F5D8]">
            NA
          </div>
          <h2 className="text-lg font-bold text-[#263126]">{name}</h2>
          <p className="text-xs text-[#687267] mt-0.5">{role}</p>
          <p className="text-[11px] text-[#7EC151] font-semibold mt-1">{email}</p>

          <button
            onClick={() => {
              setTempName(name);
              setTempRole(role);
              setTempEmail(email);
              setIsEditModalOpen(true);
            }}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#E7EAE2] hover:border-[#7EC151] hover:bg-[#F8FAF5] text-xs font-bold text-[#263126] rounded-xl transition-all shadow-2xs cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-[#7EC151]" />
            <span>Edit Profil</span>
          </button>
        </div>

        {/* Right Column: Preferences (2 cols) */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-[#E7EAE2] p-6 shadow-card-std space-y-5">
          <h3 className="text-base font-bold text-[#263126]">Preferensi</h3>

          <div className="space-y-4 text-xs divide-y divide-[#E7EAE2]">
            {/* Setting 1 */}
            <div className="flex items-center justify-between pt-2">
              <div className="pr-4">
                <h4 className="font-bold text-[#263126] flex items-center gap-2">
                  <span>Pengingat tugas</span>
                </h4>
                <p className="text-[#687267] text-[11px] mt-0.5">
                  Dapatkan pengingat untuk deadline mendatang.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReminderToggle(!reminderToggle)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer ${
                  reminderToggle ? 'bg-[#7EC151]' : 'bg-[#CBD5E1]'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                    reminderToggle ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Setting 2 */}
            <div className="flex items-center justify-between pt-4">
              <div className="pr-4">
                <h4 className="font-bold text-[#263126]">Check-in harian</h4>
                <p className="text-[#687267] text-[11px] mt-0.5">
                  Rara menyapa untuk membantu menyusun aktivitas hari ini.
                </p>
              </div>
              <select
                value={dailyCheckIn}
                onChange={(e) => setDailyCheckIn(e.target.value)}
                className="px-3 py-1.5 bg-[#F8FAF5] border border-[#E7EAE2] rounded-xl text-xs font-semibold text-[#263126] focus:outline-none focus:border-[#7EC151] cursor-pointer"
              >
                <option value="07.00">07.00</option>
                <option value="07.30">07.30</option>
                <option value="08.00">08.00</option>
                <option value="08.30">08.30</option>
              </select>
            </div>

            {/* Setting 3 */}
            <div className="flex items-center justify-between pt-4">
              <div className="pr-4">
                <h4 className="font-bold text-[#263126]">Evaluasi malam</h4>
                <p className="text-[#687267] text-[11px] mt-0.5">
                  Tinjau tugas selesai dan jadwalkan ulang yang tertunda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEveningReview(!eveningReview)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer ${
                  eveningReview ? 'bg-[#7EC151]' : 'bg-[#CBD5E1]'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                    eveningReview ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Setting 4 */}
            <div className="flex items-center justify-between pt-4">
              <div className="pr-4">
                <h4 className="font-bold text-[#263126]">Jam tenang</h4>
                <p className="text-[#687267] text-[11px] mt-0.5">
                  Tidak ada pengingat selain deadline penting.
                </p>
              </div>
              <select
                value={quietHours}
                onChange={(e) => setQuietHours(e.target.value)}
                className="px-3 py-1.5 bg-[#F8FAF5] border border-[#E7EAE2] rounded-xl text-xs font-semibold text-[#263126] focus:outline-none focus:border-[#7EC151] cursor-pointer"
              >
                <option value="22.00–06.30">22.00–06.30</option>
                <option value="23.00–07.00">23.00–07.00</option>
                <option value="00.00–08.00">00.00–08.00</option>
              </select>
            </div>

            {/* Setting 5 */}
            <div className="flex items-center justify-between pt-4">
              <div className="pr-4">
                <h4 className="font-bold text-[#263126]">Durasi fokus utama</h4>
                <p className="text-[#687267] text-[11px] mt-0.5">
                  Digunakan AI untuk menyusun rekomendasi sesi.
                </p>
              </div>
              <select
                value={focusDuration}
                onChange={(e) => setFocusDuration(e.target.value)}
                className="px-3 py-1.5 bg-[#F8FAF5] border border-[#E7EAE2] rounded-xl text-xs font-semibold text-[#263126] focus:outline-none focus:border-[#7EC151] cursor-pointer"
              >
                <option value="25 menit">25 menit</option>
                <option value="45 menit">45 menit</option>
                <option value="50 menit">50 menit</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl border border-[#E7EAE2] shadow-modal max-w-sm w-full overflow-hidden">
            <div className="p-4 bg-[#E8F5D8] border-b border-[#D2EBB0] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#263126]">Edit Profil</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-[#687267] hover:text-[#263126] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#263126] mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E7EAE2] rounded-xl text-xs focus:outline-none focus:border-[#7EC151]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#263126] mb-1">Status / Prodi</label>
                <input
                  type="text"
                  required
                  value={tempRole}
                  onChange={(e) => setTempRole(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E7EAE2] rounded-xl text-xs focus:outline-none focus:border-[#7EC151]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#263126] mb-1">Email Kampus</label>
                <input
                  type="email"
                  required
                  value={tempEmail}
                  onChange={(e) => setTempEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E7EAE2] rounded-xl text-xs focus:outline-none focus:border-[#7EC151]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-[#E7EAE2]">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#687267] hover:bg-[#F8FAF5] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#7EC151] text-white rounded-lg text-xs font-bold shadow-xs hover:bg-[#589732] cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

