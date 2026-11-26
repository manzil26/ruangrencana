// import React, { useState, useRef, useEffect } from 'react';
// import { Send, RotateCcw, CircleCheck, Clock3 } from 'lucide-react';
// import { ChatMessage } from '../types';
// import { ChipItem } from '../utils/scriptStateMachine';
// import { ConfirmationCard } from './ConfirmationCard';

// interface ChatViewProps {
//   messages: ChatMessage[];
//   onSendMessage: (text: string) => void;
//   isTyping: boolean;
//   statusIndicatorText: string | null;
//   quickReplies: ChipItem[];
//   onSaveConfirmation: () => void;
//   onUpdateConfirmationSlot?: (newSlot: string) => void;
//   onModifyNotice?: () => void;
//   onRetrySave: () => void;
//   hasSaved: boolean;
//   simulateSaveFailure: boolean;
//   isScenarioFinished: boolean;
//   onResetScenario: () => void;
// }

// export const ChatView: React.FC<ChatViewProps> = ({
//   messages,
//   onSendMessage,
//   isTyping,
//   statusIndicatorText,
//   quickReplies,
//   onSaveConfirmation,
//   onUpdateConfirmationSlot,
//   onModifyNotice,
//   onRetrySave,
//   hasSaved,
//   simulateSaveFailure,
//   isScenarioFinished,
//   onResetScenario,
// }) => {
//   const [inputText, setInputText] = useState('');
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages, isTyping, statusIndicatorText, isScenarioFinished]);

//   const handleSubmit = (e?: React.FormEvent) => {
//     if (e) e.preventDefault();
//     if (isScenarioFinished) return;
//     const trimmed = inputText.trim();
//     if (!trimmed || isTyping || statusIndicatorText) return;
//     onSendMessage(trimmed);
//     setInputText('');
//   };

//   const handleQuickReplyClick = (value: string) => {
//     if (isScenarioFinished || isTyping || statusIndicatorText) return;
//     onSendMessage(value);
//   };

//   return (
//     <div className="flex flex-col bg-[#F8FAF5] h-[calc(100vh-56px-64px)] h-[calc(100dvh-56px-64px)] md:h-[calc(100vh-56px)] md:h-[calc(100dvh-56px)] max-w-[720px] mx-auto w-full overflow-hidden">
//       {/* Messages Scroll Area */}
//       <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 min-h-0">
//         {messages.map((msg) => {
//           // Render System Bubble (not Rara bubble)
//           if (msg.isSystemBubble || msg.sender === 'system') {
//             return (
//               <div
//                 key={msg.id}
//                 className="my-3 mx-auto max-w-sm sm:max-w-md bg-[#E8F5D8] border border-[#C3E69F] rounded-2xl p-4 sm:p-5 text-center shadow-sm animate-fadeIn"
//               >
//                 <div className="flex items-center justify-center gap-2 mb-1.5 text-[#263126] font-bold text-sm sm:text-base">
//                   <CircleCheck className="w-5 h-5 text-[#7EC151]" strokeWidth={2} />
//                   <span>Skenario Selesai</span>
//                 </div>
//                 <p className="text-xs text-[#263126] font-normal leading-relaxed mb-3">
//                   {msg.text}
//                 </p>
//                 <button
//                   onClick={onResetScenario}
//                   className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#7EC151] hover:bg-[#589732] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer min-h-[44px]"
//                 >
//                   <RotateCcw className="w-4 h-4" strokeWidth={2} />
//                   <span>Ulangi skenario</span>
//                 </button>
//               </div>
//             );
//           }

//           const isRara = msg.sender === 'rara';

//           return (
//             <div
//               key={msg.id}
//               className={`flex items-start gap-2.5 sm:gap-3 animate-fadeIn ${
//                 isRara ? 'justify-start' : 'justify-end'
//               }`}
//             >
//               {/* Rara Avatar */}
//               {isRara && (
//                 <img
//                   src="/assets/aistudio/image_168e39f6.png"
//                   alt="Rara"
//                   className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover bg-[#E8F5D8] border border-[#B2D959] shrink-0 mt-0.5 shadow-2xs"
//                 />
//               )}

//               {/* Message Bubble Container */}
//               <div
//                 className={`flex flex-col max-w-[85%] md:max-w-[70%] min-w-0 ${
//                   isRara ? 'items-start' : 'items-end'
//                 }`}
//               >
//                 {/* Bubble Text */}
//                 <div
//                   className={`px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
//                     isRara
//                       ? msg.isErrorNotice
//                         ? 'bg-red-50 text-red-900 border border-red-200 rounded-2xl rounded-tl-xs shadow-sm font-medium'
//                         : 'bg-white text-[#263126] border border-[#E7EAE2] rounded-2xl rounded-tl-xs shadow-sm font-normal'
//                       : 'bg-[#E8F5D8] text-[#263126] border border-[#C3E69F] rounded-2xl rounded-tr-xs shadow-sm font-semibold'
//                   }`}
//                 >
//                   {msg.text}
//                 </div>

//                 {/* Inline Confirmation Card if present */}
//                 {msg.confirmationCard && (
//                   <div className="w-full max-w-full">
//                     <ConfirmationCard
//                       data={msg.confirmationCard}
//                       onSave={onSaveConfirmation}
//                       onUpdatePlan={onUpdateConfirmationSlot}
//                       onModifyNotice={onModifyNotice}
//                       isSaved={hasSaved}
//                     />
//                   </div>
//                 )}

//                 {/* Retry Button if Save Failed */}
//                 {msg.hasRetryButton && !hasSaved && (
//                   <div className="mt-2.5 flex flex-col gap-1.5 w-full">
//                     <button
//                       onClick={onRetrySave}
//                       className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer min-h-[44px] w-full sm:w-fit"
//                     >
//                       <RotateCcw className="w-4 h-4" strokeWidth={2} />
//                       <span>Coba lagi</span>
//                     </button>
//                     {simulateSaveFailure && (
//                       <span className="text-[11px] text-amber-900 bg-[#FEF3C7] px-3 py-1.5 rounded-lg border border-[#FED24F] font-medium leading-snug">
//                         Toggle &quot;Simulasikan gagal simpan&quot; masih aktif di Mode Uji.
//                       </span>
//                     )}
//                   </div>
//                 )}

//                 {/* Timestamp */}
//                 <span className="text-[11px] text-[#687267] mt-1 px-1 font-medium flex items-center gap-1">
//                   <Clock3 className="w-3 h-3 inline text-[#7EC151]" strokeWidth={2} />
//                   {isRara ? 'Rara · ' : 'Kamu · '}
//                   {msg.timestamp}
//                 </span>
//               </div>
//             </div>
//           );
//         })}

//         {/* Status Indicator (Menimbang prioritas... / Mengecek Kalender...) */}
//         {statusIndicatorText && (
//           <div className="flex items-center gap-2 text-xs font-bold text-[#263126] bg-[#E8F5D8] border border-[#B2D959] px-3.5 py-2 rounded-xl w-fit shadow-xs animate-pulse">
//             <Clock3 className="w-3.5 h-3.5 text-[#7EC151] animate-spin" strokeWidth={2} />
//             <span>{statusIndicatorText}</span>
//           </div>
//         )}

//         {/* Typing indicator */}
//         {isTyping && !statusIndicatorText && (
//           <div className="flex items-center gap-2.5">
//             <img
//               src="/assets/aistudio/image_168e39f6.png"
//               alt="Rara sedang mengetik"
//               className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover bg-[#E8F5D8] border border-[#B2D959] shrink-0"
//             />
//             <div className="bg-white border border-[#E7EAE2] rounded-2xl rounded-tl-xs px-3.5 py-2.5 shadow-sm flex items-center gap-2">
//               <span className="text-xs text-[#687267] font-medium">Rara sedang mengetik</span>
//               <span className="flex gap-1 items-center">
//                 <span className="w-1.5 h-1.5 bg-[#7EC151] rounded-full animate-bounce" />
//                 <span className="w-1.5 h-1.5 bg-[#7EC151] rounded-full animate-bounce [animation-delay:0.2s]" />
//                 <span className="w-1.5 h-1.5 bg-[#7EC151] rounded-full animate-bounce [animation-delay:0.4s]" />
//               </span>
//             </div>
//           </div>
//         )}

//         <div ref={messagesEndRef} />
//       </div>

//       {/* Bottom Area: Quick Reply Chips + Input Composer */}
//       <div className="shrink-0 bg-white border-t border-[#E7EAE2] z-20 shadow-xs">
//         {/* Quick Reply Chips Area - Hidden when scenario is finished */}
//         {!isScenarioFinished && quickReplies.length > 0 && !isTyping && !statusIndicatorText && (
//           <div className="p-2.5 sm:p-3 bg-[#F8FAF5] border-b border-[#E7EAE2] w-full">
//             <p className="text-[10px] sm:text-[11px] font-bold text-[#687267] mb-1.5 uppercase tracking-wider">
//               Saran Balasan Cepat:
//             </p>
//             {/* 1 column, full width, text wrapped up to 3 lines (or 2 on landscape) */}
//             <div className="flex flex-col gap-2 w-full">
//               {quickReplies.map((chip, idx) => (
//                 <button
//                   key={idx}
//                   onClick={() => handleQuickReplyClick(chip.value)}
//                   className="w-full text-left text-xs sm:text-sm bg-white hover:bg-[#E8F5D8] active:bg-[#D4EDB5] text-[#263126] border border-[#E7EAE2] hover:border-[#7EC151] p-3 rounded-xl transition-all shadow-xs font-semibold leading-relaxed cursor-pointer min-h-[44px] flex items-center"
//                 >
//                   <span className="line-clamp-2 sm:line-clamp-3 text-xs sm:text-sm">{chip.label}</span>
//                 </button>
//               ))}
//             </div>
//           </div>
//         )}

//         {/* Message Composer - 48px Height, 16px font */}
//         <div className="p-2.5 sm:p-3">
//           <form
//             onSubmit={handleSubmit}
//             className="flex items-center gap-2"
//           >
//             <input
//               type="text"
//               value={inputText}
//               onChange={(e) => setInputText(e.target.value)}
//               placeholder={
//                 isScenarioFinished
//                   ? 'Skenario selesai. Tekan Ulangi skenario.'
//                   : isTyping
//                   ? 'Rara sedang merespons...'
//                   : 'Ketik balasan atau klik chip...'
//               }
//               disabled={isScenarioFinished || isTyping || Boolean(statusIndicatorText)}
//               className="flex-1 bg-white border border-[#E7EAE2] rounded-xl px-3.5 h-12 text-base text-[#263126] focus:outline-none focus:ring-2 focus:ring-[#7EC151]/30 focus:border-[#7EC151] disabled:opacity-50 transition-all placeholder:text-[#92998F] font-normal"
//             />
//             <button
//               type="submit"
//               disabled={!inputText.trim() || isScenarioFinished || isTyping || Boolean(statusIndicatorText)}
//               className="w-12 h-12 rounded-xl bg-[#7EC151] hover:bg-[#589732] active:bg-[#4d862b] text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-all cursor-pointer shrink-0"
//               title="Kirim pesan"
//               aria-label="Kirim pesan"
//             >
//               <Send className="w-5 h-5" strokeWidth={2} />
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

import React, { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw, CircleCheck, Clock3 } from 'lucide-react';
import { ChatMessage } from '../types';
import { ChipItem } from '../utils/scriptStateMachine';
import { ConfirmationCard } from './ConfirmationCard';

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  /** Draft from another screen (e.g. Beranda). It is placed in the composer, never auto-sent. */
  draftMessage?: string;
  onDraftMessageConsumed?: () => void;
  isTyping: boolean;
  statusIndicatorText: string | null;
  quickReplies: ChipItem[];
  onSaveConfirmation: () => void;
  onUpdateConfirmationSlot?: (newSlot: string) => void;
  onModifyNotice?: () => void;
  onRetrySave: () => void;
  hasSaved: boolean;
  simulateSaveFailure: boolean;
  isScenarioFinished: boolean;
  onResetScenario: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  draftMessage,
  onDraftMessageConsumed,
  isTyping,
  statusIndicatorText,
  quickReplies,
  onSaveConfirmation,
  onUpdateConfirmationSlot,
  onModifyNotice,
  onRetrySave,
  hasSaved,
  simulateSaveFailure,
  isScenarioFinished,
  onResetScenario,
}) => {
  const [inputText, setInputText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, statusIndicatorText, isScenarioFinished]);

  // A prompt selected on Beranda is only prefilled here. The user must still
  // press the Send button (or Enter) to start the conversation.
  useEffect(() => {
    if (!draftMessage?.trim()) return;
    setInputText(draftMessage);
    inputRef.current?.focus();
    onDraftMessageConsumed?.();
  }, [draftMessage, onDraftMessageConsumed]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isScenarioFinished) return;
    const trimmed = inputText.trim();
    if (!trimmed || isTyping || statusIndicatorText) return;
    onSendMessage(trimmed);
    setInputText('');
  };

  const handleQuickReplyClick = (value: string) => {
    if (isScenarioFinished || isTyping || statusIndicatorText) return;
    onSendMessage(value);
  };

  return (
    <div className="flex flex-col bg-[#F8FAF5] h-[calc(100vh-56px-64px)] h-[calc(100dvh-56px-64px)] md:h-[calc(100vh-56px)] md:h-[calc(100dvh-56px)] max-w-[720px] mx-auto w-full overflow-hidden">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 min-h-0">
        {messages.map((msg) => {
          // Render System Bubble (not Rara bubble)
          if (msg.isSystemBubble || msg.sender === 'system') {
            return (
              <div
                key={msg.id}
                className="my-3 mx-auto max-w-sm sm:max-w-md bg-[#E8F5D8] border border-[#C3E69F] rounded-2xl p-4 sm:p-5 text-center shadow-sm animate-fadeIn"
              >
                <div className="flex items-center justify-center gap-2 mb-1.5 text-[#263126] font-bold text-sm sm:text-base">
                  <CircleCheck className="w-5 h-5 text-[#7EC151]" strokeWidth={2} />
                  <span>Skenario Selesai</span>
                </div>
                <p className="text-xs text-[#263126] font-normal leading-relaxed mb-3">
                  {msg.text}
                </p>
                <button
                  onClick={onResetScenario}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#7EC151] hover:bg-[#589732] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer min-h-[44px]"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={2} />
                  <span>Ulangi skenario</span>
                </button>
              </div>
            );
          }

          const isRara = msg.sender === 'rara';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 sm:gap-3 animate-fadeIn ${
                isRara ? 'justify-start' : 'justify-end'
              }`}
            >
              {/* Rara Avatar */}
              {isRara && (
                <img
                  src="/assets/aistudio/image_168e39f6.png"
                  alt="Rara"
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover bg-[#E8F5D8] border border-[#B2D959] shrink-0 mt-0.5 shadow-2xs"
                />
              )}

              {/* Message Bubble Container */}
              <div
                className={`flex flex-col max-w-[85%] md:max-w-[70%] min-w-0 ${
                  isRara ? 'items-start' : 'items-end'
                }`}
              >
                {/* Bubble Text */}
                <div
                  className={`px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isRara
                      ? msg.isErrorNotice
                        ? 'bg-red-50 text-red-900 border border-red-200 rounded-2xl rounded-tl-xs shadow-sm font-medium'
                        : 'bg-white text-[#263126] border border-[#E7EAE2] rounded-2xl rounded-tl-xs shadow-sm font-normal'
                      : 'bg-[#E8F5D8] text-[#263126] border border-[#C3E69F] rounded-2xl rounded-tr-xs shadow-sm font-semibold'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Inline Confirmation Card if present */}
                {msg.confirmationCard && (
                  <div className="w-full max-w-full">
                    <ConfirmationCard
                      data={msg.confirmationCard}
                      onSave={onSaveConfirmation}
                      onUpdatePlan={onUpdateConfirmationSlot}
                      onModifyNotice={onModifyNotice}
                      isSaved={hasSaved}
                    />
                  </div>
                )}

                {/* Retry Button if Save Failed */}
                {msg.hasRetryButton && !hasSaved && (
                  <div className="mt-2.5 flex flex-col gap-1.5 w-full">
                    <button
                      onClick={onRetrySave}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer min-h-[44px] w-full sm:w-fit"
                    >
                      <RotateCcw className="w-4 h-4" strokeWidth={2} />
                      <span>Coba lagi</span>
                    </button>
                    {/* {simulateSaveFailure && (
                      <span className="text-[11px] text-amber-900 bg-[#FEF3C7] px-3 py-1.5 rounded-lg border border-[#FED24F] font-medium leading-snug">
                        Toggle &quot;Simulasikan gagal simpan&quot; masih aktif di Mode Uji.
                      </span>
                    )} */}
                  </div>
                )}

                {/* Timestamp */}
                <span className="text-[11px] text-[#687267] mt-1 px-1 font-medium flex items-center gap-1">
                  <Clock3 className="w-3 h-3 inline text-[#7EC151]" strokeWidth={2} />
                  {isRara ? 'Rara · ' : 'Kamu · '}
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {/* Status Indicator (Menimbang prioritas... / Mengecek Kalender...) */}
        {statusIndicatorText && (
          <div className="flex items-center gap-2 text-xs font-bold text-[#263126] bg-[#E8F5D8] border border-[#B2D959] px-3.5 py-2 rounded-xl w-fit shadow-xs animate-pulse">
            <Clock3 className="w-3.5 h-3.5 text-[#7EC151] animate-spin" strokeWidth={2} />
            <span>{statusIndicatorText}</span>
          </div>
        )}

        {/* Typing indicator */}
        {isTyping && !statusIndicatorText && (
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/image_168e39f6.png"
              alt="Rara sedang mengetik"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover bg-[#E8F5D8] border border-[#B2D959] shrink-0"
            />
            <div className="bg-white border border-[#E7EAE2] rounded-2xl rounded-tl-xs px-3.5 py-2.5 shadow-sm flex items-center gap-2">
              <span className="text-xs text-[#687267] font-medium">Rara sedang mengetik</span>
              <span className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-[#7EC151] rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[#7EC151] rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-[#7EC151] rounded-full animate-bounce [animation-delay:0.4s]" />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Area: Quick Reply Chips + Input Composer */}
      <div className="shrink-0 bg-white border-t border-[#E7EAE2] z-20 shadow-xs">
        {/* Quick Reply Chips Area - Hidden when scenario is finished */}
        {!isScenarioFinished && quickReplies.length > 0 && !isTyping && !statusIndicatorText && (
          <div className="p-2.5 sm:p-3 bg-[#F8FAF5] border-b border-[#E7EAE2] w-full">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#687267] mb-1.5 uppercase tracking-wider">
              Saran Balasan Cepat:
            </p>
            {/* 1 column, full width, text wrapped up to 3 lines (or 2 on landscape) */}
            <div className="flex flex-col gap-2 w-full">
              {quickReplies.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickReplyClick(chip.value)}
                  className="w-full text-left text-xs sm:text-sm bg-white hover:bg-[#E8F5D8] active:bg-[#D4EDB5] text-[#263126] border border-[#E7EAE2] hover:border-[#7EC151] p-3 rounded-xl transition-all shadow-xs font-semibold leading-relaxed cursor-pointer min-h-[44px] flex items-center"
                >
                  <span className="line-clamp-2 sm:line-clamp-3 text-xs sm:text-sm">{chip.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Composer - 48px Height, 16px font */}
        <div className="p-2.5 sm:p-3">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isScenarioFinished
                  ? 'Skenario selesai. Tekan Ulangi skenario.'
                  : isTyping
                  ? 'Rara sedang merespons...'
                  : 'Ketik balasan atau klik chip...'
              }
              disabled={isScenarioFinished || isTyping || Boolean(statusIndicatorText)}
              className="flex-1 bg-white border border-[#E7EAE2] rounded-xl px-3.5 h-12 text-base text-[#263126] focus:outline-none focus:ring-2 focus:ring-[#7EC151]/30 focus:border-[#7EC151] disabled:opacity-50 transition-all placeholder:text-[#92998F] font-normal"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isScenarioFinished || isTyping || Boolean(statusIndicatorText)}
              className="w-12 h-12 rounded-xl bg-[#7EC151] hover:bg-[#589732] active:bg-[#4d862b] text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-all cursor-pointer shrink-0"
              title="Kirim pesan"
              aria-label="Kirim pesan"
            >
              <Send className="w-5 h-5" strokeWidth={2} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};



