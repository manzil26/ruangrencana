import React from 'react';
import { House, ListTodo, CalendarDays, MessageCircle, UserRound } from 'lucide-react';
import { NavTabType } from './Header';

export type TabType = NavTabType;

interface BottomNavProps {
  activeTab: NavTabType;
  onChangeTab: (tab: NavTabType) => void;
  calendarCount: number;
  todoCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  calendarCount,
  todoCount,
}) => {
  return (
    <nav className="bottom-navigation md:hidden">
      <div className="grid grid-cols-3 h-full items-center w-full px-2">
        {/* Chat / AI Assistant Tab */}
        <button
          onClick={() => onChangeTab('chat')}
          className="flex flex-col items-center justify-center h-full min-h-[44px] min-w-[44px] gap-1 cursor-pointer transition-colors"
          aria-label="Tab Chat Rara"
        >
          {activeTab === 'chat' ? (
            <div className="w-12 h-7 rounded-xl bg-[#E8F5D8] flex items-center justify-center shadow-xs">
              <MessageCircle className="w-4 h-4 text-[#263126]" strokeWidth={2.2} />
            </div>
          ) : (
            <div className="w-12 h-7 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-[#687267]" strokeWidth={1.8} />
            </div>
          )}
          <span
            className={`text-[11px] leading-none ${
              activeTab === 'chat' ? 'font-bold text-[#263126]' : 'font-medium text-[#687267]'
            }`}
          >
            Chat Rara
          </span>
        </button>

        {/* Kalender Tab */}
        <button
          onClick={() => onChangeTab('kalender')}
          className="flex flex-col items-center justify-center h-full min-h-[44px] min-w-[44px] gap-1 relative cursor-pointer transition-colors"
          aria-label="Tab Kalender"
        >
          {activeTab === 'kalender' ? (
            <div className="w-12 h-7 rounded-xl bg-[#E8F5D8] flex items-center justify-center relative shadow-xs">
              <CalendarDays className="w-4 h-4 text-[#263126]" strokeWidth={2.2} />
              {calendarCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#7EC151] text-white text-[9px] font-bold px-1 rounded-full leading-none">
                  {calendarCount}
                </span>
              )}
            </div>
          ) : (
            <div className="w-12 h-7 flex items-center justify-center relative">
              <CalendarDays className="w-4 h-4 text-[#687267]" strokeWidth={1.8} />
              {calendarCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#687267] text-white text-[9px] font-bold px-1 rounded-full leading-none">
                  {calendarCount}
                </span>
              )}
            </div>
          )}
          <span
            className={`text-[11px] leading-none ${
              activeTab === 'kalender' ? 'font-bold text-[#263126]' : 'font-medium text-[#687267]'
            }`}
          >
            Kalender
          </span>
        </button>

        {/* Tugas Tab */}
        <button
          onClick={() => onChangeTab('todo')}
          className="flex flex-col items-center justify-center h-full min-h-[44px] min-w-[44px] gap-1 relative cursor-pointer transition-colors"
          aria-label="Tab To-Do"
        >
          {activeTab === 'todo' ? (
            <div className="w-12 h-7 rounded-xl bg-[#E8F5D8] flex items-center justify-center relative shadow-xs">
              <ListTodo className="w-4 h-4 text-[#263126]" strokeWidth={2.2} />
              {todoCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#7EC151] text-white text-[9px] font-bold px-1 rounded-full leading-none">
                  {todoCount}
                </span>
              )}
            </div>
          ) : (
            <div className="w-12 h-7 flex items-center justify-center relative">
              <ListTodo className="w-4 h-4 text-[#687267]" strokeWidth={1.8} />
              {todoCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#687267] text-white text-[9px] font-bold px-1 rounded-full leading-none">
                  {todoCount}
                </span>
              )}
            </div>
          )}
          <span
            className={`text-[11px] leading-none ${
              activeTab === 'todo' ? 'font-bold text-[#263126]' : 'font-medium text-[#687267]'
            }`}
          >
            To-Do
          </span>
        </button>
      </div>
    </nav>
  );
};

