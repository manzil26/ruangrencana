// import React, { useState } from 'react';
// import {
//   RotateCcw,
//   AlertTriangle,
//   CalendarDays,
//   Circle,
//   CircleCheck,
//   Flag,
//   Info,
//   SlidersHorizontal,
// } from 'lucide-react';
// import { VERIFICATION_RULES, getSaranPengujianBerikutnya } from '../utils/verificationEngine';
// import { EventLog } from '../types';

// interface ModeUjiPanelProps {
//   isOpen: boolean;
//   onClose: () => void;
//   simulateConflict: boolean;
//   onToggleConflict: (val: boolean) => void;
//   simulateSaveFailure: boolean;
//   onToggleSaveFailure: (val: boolean) => void;
//   simulatePriorityConfusion: boolean;
//   onTogglePriorityConfusion: (val: boolean) => void;
//   isMidConversation: boolean;
//   conflictNeedsReset: boolean;
//   priorityNeedsReset: boolean;
//   onResetScenario: () => void;
//   verifiedIds: Set<number>;
//   onResetProgress: () => void;
//   appState: any;
//   currentStepId?: string;
//   eventLogs?: EventLog[];
// }

// export const ModeUjiPanel: React.FC<ModeUjiPanelProps> = ({
//   isOpen,
//   onClose,
//   simulateConflict,
//   onToggleConflict,
//   simulateSaveFailure,
//   onToggleSaveFailure,
//   simulatePriorityConfusion,
//   onTogglePriorityConfusion,
//   conflictNeedsReset,
//   priorityNeedsReset,
//   onResetScenario,
//   verifiedIds,
//   onResetProgress,
//   appState,
//   currentStepId,
//   eventLogs = [],
// }) => {
//   const [showResetConfirm, setShowResetConfirm] = useState(false);

//   if (!isOpen) return null;

//   const verifiedCount = verifiedIds.size;
//   const progressPercent = Math.round((verifiedCount / 14) * 100);
//   const isAllVerified = verifiedCount === 14;

//   const hasManualTask =
//     eventLogs.some((l) => l.type === 'tugas_ditambah' && l.data?.sumber === 'manual') ||
//     appState?.todoItems?.some((t: any) => t.isManual) ||
//     verifiedIds.has(14);

//   const saranPengujian = getSaranPengujianBerikutnya(verifiedIds, currentStepId, {
//     hasConflict: simulateConflict,
//     hasPriority: simulatePriorityConfusion,
//     isSaveFailed: simulateSaveFailure,
//   });

//   const handleConfirmResetProgress = () => {
//     onResetProgress();
//     setShowResetConfirm(false);
//   };

//   const getBuktiText = (rule: (typeof VERIFICATION_RULES)[number]) => {
//     if (typeof rule.buktiMessage === 'function') {
//       return rule.buktiMessage(eventLogs, appState);
//     }
//     return rule.buktiMessage;
//   };

//   return (
//     <>
//       {/* Reset Confirmation Modal */}
//       {showResetConfirm && (
//         <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[1100] flex items-center justify-center p-4 animate-fadeIn">
//           <div className="bg-white rounded-2xl p-5 max-w-sm w-full border border-[#E7EAE2] shadow-2xl text-center space-y-3">
//             <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-100">
//               <AlertTriangle className="w-6 h-6" strokeWidth={2} />
//             </div>
//             <h3 className="font-bold text-base text-[#263126]">Reset Progres Pengujian?</h3>
//             <p className="text-xs text-[#687267] font-normal leading-relaxed">
//               Apakah Anda yakin ingin mengosongkan status verifikasi dari {verifiedCount} item teruji? Tindakan ini tidak dapat dibatalkan.
//             </p>
//             <div className="flex items-center gap-2 pt-2">
//               <button
//                 onClick={() => setShowResetConfirm(false)}
//                 className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-[#687267] text-xs font-semibold rounded-xl transition-colors cursor-pointer min-h-[44px]"
//               >
//                 Batal
//               </button>
//               <button
//                 onClick={handleConfirmResetProgress}
//                 className="flex-1 py-2.5 px-3 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer min-h-[44px]"
//               >
//                 Ya, Reset Progres
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Mobile & Tablet Bottom Sheet (< 1024px) */}
//       <div className="lg:hidden">
//         {/* Backdrop */}
//         <div
//           onClick={onClose}
//           className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[1050] animate-fadeIn"
//         />

//         {/* Bottom Sheet Container */}
//         <div className="fixed bottom-0 left-0 right-0 max-h-[85dvh] bg-[#F8FAF5] rounded-t-3xl border-t border-[#E7EAE2] shadow-2xl z-[1060] flex flex-col overflow-hidden animate-slideUp">
//           {/* Grab Handle */}
//           <div className="pt-3 pb-1 flex justify-center shrink-0">
//             <div className="w-10 h-1 bg-[#CBD5E1] rounded-full" />
//           </div>

//           {/* Sheet Header */}
//           <div className="px-4 py-2.5 bg-white border-b border-[#E7EAE2] flex items-center justify-between gap-2 shrink-0">
//             <div className="flex items-center gap-2 min-w-0">
//               <div className="w-8 h-8 rounded-lg bg-[#E8F5D8] flex items-center justify-center text-[#7EC151] shrink-0">
//                 <SlidersHorizontal className="w-4 h-4 text-[#7EC151]" strokeWidth={2} />
//               </div>
//               <div className="min-w-0">
//                 <h2 className="font-bold text-sm text-[#263126] truncate">Mode Uji Rara</h2>
//                 <p className="text-[11px] text-[#687267] truncate">Verifikasi otomatis aksi nyata</p>
//               </div>
//             </div>

//             <div className="flex items-center gap-1.5 shrink-0">
//               <button
//                 onClick={onResetScenario}
//                 className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#7EC151] hover:bg-[#589732] text-white text-[11px] font-bold rounded-lg shadow-xs transition-all cursor-pointer min-h-[36px]"
//                 title="Ulangi skenario ke kondisi awal"
//               >
//                 <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
//                 <span>Ulangi Skenario</span>
//               </button>

//               <button
//                 onClick={onClose}
//                 className="p-2 text-[#687267] hover:text-[#263126] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
//                 title="Tutup Mode Uji"
//                 aria-label="Tutup"
//               >
//                 <span className="text-lg font-bold leading-none">✕</span>
//               </button>
//             </div>
//           </div>

//           {/* Sticky Score & Progress Bar */}
//           <div className="sticky top-0 bg-white border-b border-[#E7EAE2] px-4 py-3 z-10 shadow-xs shrink-0">
//             <div className="flex items-center justify-between mb-2">
//               <div className="flex items-center gap-2 min-w-0">
//                 <CircleCheck className="w-4 h-4 text-[#7EC151] shrink-0" strokeWidth={2} />
//                 <span className="text-xs font-bold text-[#263126]">Checklist Verifikasi</span>
//                 <span className="text-[11px] font-bold text-[#7EC151] bg-[#E8F5D8] px-2 py-0.5 rounded-full border border-[#C3E69F] shrink-0">
//                   {verifiedCount}/14 fitur terverifikasi ({progressPercent}%)
//                 </span>
//               </div>
//               <button
//                 onClick={() => setShowResetConfirm(true)}
//                 className="text-[11px] text-[#687267] hover:text-[#263126] font-semibold underline cursor-pointer min-h-[32px] flex items-center"
//               >
//                 Reset progres
//               </button>
//             </div>

//             {/* Progress Bar */}
//             <div className="w-full bg-[#F8FAF5] h-2 rounded-full overflow-hidden border border-[#E7EAE2]">
//               <div
//                 className="bg-[#7EC151] h-full transition-all duration-500 ease-out rounded-full"
//                 style={{ width: `${progressPercent}%` }}
//               />
//             </div>
//           </div>

//           {/* Scrollable Body Content */}
//           <div className="flex-1 overflow-y-auto p-4 space-y-4">
//             {/* 3 Toggles: Label Left, Switch Right, Min Height 56px */}
//             <div className="space-y-2.5">
//               <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider block">
//                 TOGGLE SIMULASI PENGUJIAN
//               </span>

//               {/* Toggle 1: Bentrok */}
//               <div
//                 onClick={() => onToggleConflict(!simulateConflict)}
//                 className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 select-none min-h-[56px] shadow-xs ${
//                   simulateConflict ? 'bg-red-50/90 border-red-200' : 'bg-white border-[#E7EAE2]'
//                 }`}
//               >
//                 <div className="flex items-center gap-2.5 min-w-0 flex-1">
//                   <div
//                     className={`p-2 rounded-lg shrink-0 ${
//                       simulateConflict ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'
//                     }`}
//                   >
//                     <CalendarDays className="w-4 h-4" strokeWidth={2} />
//                   </div>
//                   <div className="min-w-0">
//                     <p className="text-xs font-bold text-[#263126] leading-tight">Simulasikan bentrok jadwal</p>
//                     <p className="text-[11px] text-[#687267] mt-0.5 leading-tight">
//                       Agenda &quot;Kerja kelompok&quot; jam 19.00–20.00 hari ini
//                     </p>
//                   </div>
//                 </div>
//                 <div
//                   className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors shrink-0 ${
//                     simulateConflict ? 'bg-red-600' : 'bg-slate-300'
//                   }`}
//                 >
//                   <div
//                     className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
//                       simulateConflict ? 'translate-x-5' : 'translate-x-0'
//                     }`}
//                   />
//                 </div>
//               </div>
//               {conflictNeedsReset && (
//                 <div className="text-[11px] bg-amber-50 text-amber-800 px-3 py-1.5 rounded-lg border border-amber-200 flex items-center gap-1.5 font-medium">
//                   <Info className="w-3.5 h-3.5 shrink-0 text-amber-600" />
//                   <span>Tekan Ulangi skenario agar perubahan berlaku.</span>
//                 </div>
//               )}

//               {/* Toggle 2: Bingung Prioritas */}
//               <div
//                 onClick={() => onTogglePriorityConfusion(!simulatePriorityConfusion)}
//                 className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 select-none min-h-[56px] shadow-xs ${
//                   simulatePriorityConfusion ? 'bg-[#FEF3C7] border-[#FED24F]' : 'bg-white border-[#E7EAE2]'
//                 }`}
//               >
//                 <div className="flex items-center gap-2.5 min-w-0 flex-1">
//                   <div
//                     className={`p-2 rounded-lg shrink-0 ${
//                       simulatePriorityConfusion ? 'bg-[#FED24F] text-[#263126]' : 'bg-slate-100 text-slate-500'
//                     }`}
//                   >
//                     <Flag className="w-4 h-4" strokeWidth={2} />
//                   </div>
//                   <div className="min-w-0">
//                     <p className="text-xs font-bold text-[#263126] leading-tight">Simulasikan bingung prioritas</p>
//                     <p className="text-[11px] text-[#687267] mt-0.5 leading-tight">
//                       Bingung antara proposal, kuis, & email dosen
//                     </p>
//                   </div>
//                 </div>
//                 <div
//                   className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors shrink-0 ${
//                     simulatePriorityConfusion ? 'bg-[#FED24F]' : 'bg-slate-300'
//                   }`}
//                 >
//                   <div
//                     className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
//                       simulatePriorityConfusion ? 'translate-x-5' : 'translate-x-0'
//                     }`}
//                   />
//                 </div>
//               </div>
//               {priorityNeedsReset && (
//                 <div className="text-[11px] bg-amber-50 text-amber-800 px-3 py-1.5 rounded-lg border border-amber-200 flex items-center gap-1.5 font-medium">
//                   <Info className="w-3.5 h-3.5 shrink-0 text-amber-600" />
//                   <span>Tekan Ulangi skenario agar perubahan berlaku.</span>
//                 </div>
//               )}

//               {/* Toggle 3: Gagal Simpan */}
//               <div
//                 onClick={() => onToggleSaveFailure(!simulateSaveFailure)}
//                 className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 select-none min-h-[56px] shadow-xs ${
//                   simulateSaveFailure ? 'bg-amber-50 border-amber-200' : 'bg-white border-[#E7EAE2]'
//                 }`}
//               >
//                 <div className="flex items-center gap-2.5 min-w-0 flex-1">
//                   <div
//                     className={`p-2 rounded-lg shrink-0 ${
//                       simulateSaveFailure ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
//                     }`}
//                   >
//                     <AlertTriangle className="w-4 h-4" strokeWidth={2} />
//                   </div>
//                   <div className="min-w-0">
//                     <p className="text-xs font-bold text-[#263126] leading-tight">Simulasikan gagal simpan</p>
//                     <p className="text-[11px] text-[#687267] mt-0.5 leading-tight">
//                       Bisa diubah sebelum menekan Simpan
//                     </p>
//                   </div>
//                 </div>
//                 <div
//                   className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors shrink-0 ${
//                     simulateSaveFailure ? 'bg-amber-600' : 'bg-slate-300'
//                   }`}
//                 >
//                   <div
//                     className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
//                       simulateSaveFailure ? 'translate-x-5' : 'translate-x-0'
//                     }`}
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Completion or Recommendation */}
//             {isAllVerified ? (
//               <div className="p-4 bg-[#E8F5D8] border border-[#C3E69F] rounded-xl text-[#263126] shadow-xs animate-fadeIn">
//                 <div className="flex items-center gap-2 mb-1">
//                   <CircleCheck className="w-5 h-5 text-[#7EC151]" strokeWidth={2.5} />
//                   <h3 className="font-bold text-xs text-[#263126]">Semua 14 Fitur Teruji! 🎉</h3>
//                 </div>
//                 <p className="text-[11px] text-[#687267]">
//                   Seluruh skenario telah terbukti berjalan sesuai spesifikasi aksi nyata.
//                 </p>
//                 <div className="mt-2.5 pt-2 border-t border-[#C3E69F] text-[11px] flex items-center justify-between">
//                   <span className="text-[#687267]">Tugas manual ditambahkan:</span>
//                   <span className="font-bold text-[#263126]">{hasManualTask ? 'ya' : 'belum'}</span>
//                 </div>
//               </div>
//             ) : (
//               <div className="p-3.5 bg-white rounded-xl border border-[#E7EAE2] flex items-start gap-2.5 shadow-xs">
//                 <Info className="w-4 h-4 text-[#7EC151] shrink-0 mt-0.5" />
//                 <div className="text-xs min-w-0">
//                   <p className="font-bold text-[#263126]">Saran pengujian berikutnya:</p>
//                   <p className="text-[#687267] text-[11px] mt-0.5 leading-relaxed">{saranPengujian}</p>
//                 </div>
//               </div>
//             )}

//             {/* Checklist Items: Single Column, Full Text Wrap */}
//             <div className="space-y-2">
//               <span className="text-[10px] font-bold text-[#7EC151] uppercase tracking-wider block">
//                 DAFTAR ITEM VERIFIKASI (14 ITEM)
//               </span>
//               {VERIFICATION_RULES.map((rule) => {
//                 const isVerified = verifiedIds.has(rule.id);
//                 const bukti = getBuktiText(rule);
//                 return (
//                   <div
//                     key={rule.id}
//                     className={`p-3 rounded-xl border text-xs transition-all select-none shadow-xs ${
//                       isVerified
//                         ? 'bg-[#E8F5D8]/80 border-[#C3E69F] text-[#263126]'
//                         : 'bg-white border-[#E7EAE2] text-[#687267]'
//                     }`}
//                   >
//                     <div className="flex items-start gap-2.5">
//                       {isVerified ? (
//                         <CircleCheck
//                           className="w-4 h-4 mt-0.5 shrink-0 text-[#7EC151]"
//                           strokeWidth={2}
//                         />
//                       ) : (
//                         <Circle
//                           className="w-4 h-4 mt-0.5 shrink-0 text-slate-300"
//                           strokeWidth={1.8}
//                         />
//                       )}
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-start justify-between gap-2">
//                           <p className="font-bold text-xs text-[#263126] leading-tight">
//                             <span className="text-[#7EC151] mr-1 font-mono">#{rule.id}</span>
//                             {rule.label}
//                           </p>
//                           <span
//                             className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
//                               isVerified
//                                 ? 'bg-white text-[#7EC151] border border-[#C3E69F]'
//                                 : 'bg-slate-100 text-[#687267]'
//                             }`}
//                           >
//                             {isVerified ? 'Terverifikasi' : 'Belum'}
//                           </span>
//                         </div>
//                         <p className="text-[11px] mt-1 leading-snug">
//                           {isVerified ? (
//                             <span className="font-semibold text-[#276719]">✓ {bukti}</span>
//                           ) : (
//                             <span className="text-[#687267] italic font-normal">
//                               Cara mencoba: {rule.caraMencoba}
//                             </span>
//                           )}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Desktop Panel (>= 1024px) - Clean Collapsible Top Section */}
//       <div className="hidden lg:block bg-[#F8FAF5] border-b border-[#E7EAE2] p-5 text-[#263126] transition-all animate-fadeIn">
//         <div className="max-w-6xl mx-auto space-y-4">
//           {/* Header Bar */}
//           <div className="flex items-center justify-between gap-3">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 rounded-xl bg-[#E8F5D8] flex items-center justify-center text-[#7EC151] shrink-0 border border-[#C3E69F]">
//                 <SlidersHorizontal className="w-5 h-5 text-[#7EC151]" strokeWidth={2} />
//               </div>
//               <div>
//                 <h2 className="font-bold text-base text-[#263126]">Panel Pengujian Percakapan Rara</h2>
//                 <p className="text-xs text-[#687267]">Verifikasi otomatis berdasarkan aksi nyata penguji di aplikasi.</p>
//               </div>
//             </div>
//             <div className="flex items-center gap-2">
//               <button
//                 onClick={onResetScenario}
//                 className="flex items-center gap-2 px-3.5 py-2 bg-[#7EC151] hover:bg-[#68a73f] text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
//               >
//                 <RotateCcw className="w-4 h-4" strokeWidth={2} />
//                 <span>Ulangi Skenario</span>
//               </button>
//               <button
//                 onClick={onClose}
//                 className="p-2 text-[#687267] hover:text-[#263126] rounded-xl hover:bg-white transition-colors cursor-pointer border border-[#E7EAE2]"
//                 title="Tutup Panel"
//               >
//                 ✕
//               </button>
//             </div>
//           </div>

//           {/* Desktop Toggles */}
//           <div className="grid grid-cols-3 gap-3">
//             {/* Toggle 1 */}
//             <div
//               onClick={() => onToggleConflict(!simulateConflict)}
//               className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-2 select-none shadow-sm min-h-[56px] ${
//                 simulateConflict ? 'bg-red-50/80 border-red-200' : 'bg-white border-[#E7EAE2] hover:border-slate-300'
//               }`}
//             >
//               <div className="flex items-center gap-2.5 min-w-0">
//                 <div className={`p-2 rounded-xl shrink-0 ${simulateConflict ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
//                   <CalendarDays className="w-4 h-4" strokeWidth={1.8} />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="text-xs font-bold text-[#263126] truncate">Simulasikan bentrok jadwal</p>
//                   <p className="text-[11px] text-[#687267] truncate">Kerja kelompok 19.00-20.00</p>
//                 </div>
//               </div>
//               <div className={`w-10 h-6 flex items-center rounded-full p-0.5 transition-colors shrink-0 ${simulateConflict ? 'bg-red-600' : 'bg-slate-300'}`}>
//                 <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${simulateConflict ? 'translate-x-4' : 'translate-x-0'}`} />
//               </div>
//             </div>

//             {/* Toggle 2 */}
//             <div
//               onClick={() => onTogglePriorityConfusion(!simulatePriorityConfusion)}
//               className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-2 select-none shadow-sm min-h-[56px] ${
//                 simulatePriorityConfusion ? 'bg-[#FEF3C7] border-[#FED24F]' : 'bg-white border-[#E7EAE2] hover:border-slate-300'
//               }`}
//             >
//               <div className="flex items-center gap-2.5 min-w-0">
//                 <div className={`p-2 rounded-xl shrink-0 ${simulatePriorityConfusion ? 'bg-[#FED24F] text-[#263126]' : 'bg-slate-100 text-slate-500'}`}>
//                   <Flag className="w-4 h-4" strokeWidth={1.8} />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="text-xs font-bold text-[#263126] truncate">Simulasikan bingung prioritas</p>
//                   <p className="text-[11px] text-[#687267] truncate">Proposal, kuis, & email dosen</p>
//                 </div>
//               </div>
//               <div className={`w-10 h-6 flex items-center rounded-full p-0.5 transition-colors shrink-0 ${simulatePriorityConfusion ? 'bg-[#FED24F]' : 'bg-slate-300'}`}>
//                 <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${simulatePriorityConfusion ? 'translate-x-4' : 'translate-x-0'}`} />
//               </div>
//             </div>

//             {/* Toggle 3 */}
//             <div
//               onClick={() => onToggleSaveFailure(!simulateSaveFailure)}
//               className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-2 select-none shadow-sm min-h-[56px] ${
//                 simulateSaveFailure ? 'bg-amber-50 border-amber-200' : 'bg-white border-[#E7EAE2] hover:border-slate-300'
//               }`}
//             >
//               <div className="flex items-center gap-2.5 min-w-0">
//                 <div className={`p-2 rounded-xl shrink-0 ${simulateSaveFailure ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
//                   <AlertTriangle className="w-4 h-4" strokeWidth={1.8} />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="text-xs font-bold text-[#263126] truncate">Simulasikan gagal simpan</p>
//                   <p className="text-[11px] text-[#687267] truncate">Dapat diubah sebelum Simpan</p>
//                 </div>
//               </div>
//               <div className={`w-10 h-6 flex items-center rounded-full p-0.5 transition-colors shrink-0 ${simulateSaveFailure ? 'bg-amber-600' : 'bg-slate-300'}`}>
//                 <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${simulateSaveFailure ? 'translate-x-4' : 'translate-x-0'}`} />
//               </div>
//             </div>
//           </div>

//           {/* Desktop Recommendation or Completion Card */}
//           {isAllVerified ? (
//             <div className="p-4 bg-[#E8F5D8] border border-[#C3E69F] rounded-2xl text-[#263126] shadow-sm animate-fadeIn">
//               <div className="flex items-center gap-2 mb-1">
//                 <CircleCheck className="w-5 h-5 text-[#7EC151]" strokeWidth={2.5} />
//                 <h3 className="font-bold text-sm text-[#263126]">Semua 14 Fitur Teruji! 🎉</h3>
//               </div>
//               <p className="text-xs text-[#687267]">
//                 Seluruh skenario telah terbukti berjalan sesuai spesifikasi aksi nyata.
//               </p>
//               <div className="mt-2 pt-2 border-t border-[#C3E69F] text-xs flex items-center justify-between">
//                 <span className="text-[#687267]">Tugas manual ditambahkan:</span>
//                 <span className="font-bold text-[#263126]">{hasManualTask ? 'ya' : 'belum'}</span>
//               </div>
//             </div>
//           ) : (
//             <div className="p-3.5 bg-white rounded-xl border border-[#E7EAE2] flex items-center justify-between gap-3 shadow-xs">
//               <div className="flex items-center gap-2.5 min-w-0">
//                 <Info className="w-4 h-4 text-[#7EC151] shrink-0" />
//                 <div className="text-xs min-w-0">
//                   <span className="font-bold text-[#263126] mr-1">Saran pengujian berikutnya:</span>
//                   <span className="text-[#687267]">{saranPengujian}</span>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Desktop Checklist Card */}
//           <div className="bg-white rounded-2xl border border-[#E7EAE2] p-5 shadow-sm space-y-3">
//             <div className="flex items-center justify-between pb-2 border-b border-[#E7EAE2]">
//               <div className="flex items-center gap-2">
//                 <CircleCheck className="w-5 h-5 text-[#7EC151]" strokeWidth={2} />
//                 <span className="text-sm font-bold text-[#263126]">Checklist Verifikasi Otomatis</span>
//                 <span className="text-xs font-bold text-[#7EC151] bg-[#E8F5D8] px-3 py-0.5 rounded-full border border-[#C3E69F]">
//                   {verifiedCount} / 14 fitur terverifikasi ({progressPercent}%)
//                 </span>
//               </div>
//               <button
//                 onClick={() => setShowResetConfirm(true)}
//                 className="text-xs text-[#687267] hover:text-[#263126] font-semibold transition-colors cursor-pointer"
//               >
//                 Reset progres uji
//               </button>
//             </div>

//             {/* Progress Bar */}
//             <div className="w-full bg-[#F8FAF5] h-2.5 rounded-full overflow-hidden border border-[#E7EAE2]">
//               <div
//                 className="bg-[#7EC151] h-full transition-all duration-500 ease-out rounded-full"
//                 style={{ width: `${progressPercent}%` }}
//               />
//             </div>

//             {/* 14 Items grid */}
//             <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
//               {VERIFICATION_RULES.map((rule) => {
//                 const isVerified = verifiedIds.has(rule.id);
//                 const bukti = getBuktiText(rule);
//                 return (
//                   <div
//                     key={rule.id}
//                     className={`p-3 rounded-xl border text-xs transition-all select-none ${
//                       isVerified ? 'bg-[#E8F5D8] border-[#C3E69F] text-[#263126]' : 'bg-white border-[#E7EAE2] text-[#687267]'
//                     }`}
//                   >
//                     <div className="flex items-start gap-2 min-w-0">
//                       {isVerified ? (
//                         <CircleCheck
//                           className="w-4 h-4 mt-0.5 shrink-0 text-[#7EC151]"
//                           strokeWidth={2}
//                         />
//                       ) : (
//                         <Circle
//                           className="w-4 h-4 mt-0.5 shrink-0 text-slate-300"
//                           strokeWidth={1.8}
//                         />
//                       )}
//                       <div className="min-w-0 flex-1">
//                         <div className="flex items-center justify-between gap-1">
//                           <p className="font-bold text-xs text-[#263126] truncate">
//                             <span className="text-[#7EC151] mr-1 font-mono">#{rule.id}</span>
//                             {rule.label}
//                           </p>
//                           <span
//                             className={`text-[9px] font-bold px-2 py-0.2 rounded-full shrink-0 ${
//                               isVerified ? 'bg-white text-[#7EC151] border border-[#C3E69F]' : 'bg-slate-100 text-[#687267]'
//                             }`}
//                           >
//                             {isVerified ? 'Teruji' : 'Belum'}
//                           </span>
//                         </div>
//                         <p className="text-[11px] mt-1 leading-snug truncate">
//                           {isVerified ? (
//                             <span className="font-semibold text-[#263126]">✓ {bukti}</span>
//                           ) : (
//                             <span className="text-[#687267] italic font-normal">Cara: {rule.caraMencoba}</span>
//                           )}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };
