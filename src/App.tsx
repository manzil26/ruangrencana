import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ModeUjiPanel } from './components/ModeUjiPanel';
import { BottomNav, TabType } from './components/BottomNav';
import { ChatView } from './components/ChatView';
import { CalendarView } from './components/CalendarView';
import { TodoView } from './components/TodoView';
import { HomeView } from './components/HomeView';
import { ProfileView } from './components/ProfileView';
import { ManualTaskModal } from './components/ManualTaskModal';
import { CircleCheck } from 'lucide-react';
import {
  CONFLICT_EVENT,
  createSavedCalendarEvents,
  createSavedTodoItems,
  createSavedReminder,
  getConfirmationCardData,
} from './utils/scenarioData';
import {
  SCRIPT_STEPS,
  INITIAL_GREETING_TEXT,
  ambilChip,
  ChipItem,
} from './utils/scriptStateMachine';
import { evaluateVerifiedItems } from './utils/verificationEngine';
import { ChatMessage, CalendarEvent, TodoItem, ReminderItem, EventLog, EventType } from './types';

const INITIAL_TODOS: TodoItem[] = [
  {
    id: 'todo-default-1',
    title: 'Revisi Bab 2 proposal',
    deadline: 'Hari ini, 18.00',
    estimatedDuration: '60 menit',
    priority: 'Tinggi',
    category: 'Skripsi',
    completed: false,
    description: 'Perbaiki landasan teori sesuai catatan dosen pembimbing.',
    scheduledCalendar: {
      date: '2026-11-02',
      displayDate: 'Senin, 2 November 2026',
      startTime: '18.00',
      endTime: '19.00',
    },
  },
  {
    id: 'todo-default-2',
    title: 'Mengerjakan tugas statistik',
    deadline: 'Besok, 10.00',
    estimatedDuration: '45 menit',
    priority: 'Tinggi',
    category: 'Kuliah',
    completed: false,
    description: 'Selesaikan latihan regresi nomor 1–5.',
  },
  {
    id: 'todo-default-3',
    title: 'Membaca jurnal penelitian',
    deadline: 'Jumat, 20.00',
    estimatedDuration: '30 menit',
    priority: 'Sedang',
    category: 'Riset',
    completed: true,
    description: 'Buat catatan dari dua jurnal utama.',
  },
  {
    id: 'todo-default-4',
    title: 'Menyelesaikan presentasi kelompok',
    deadline: 'Sabtu, 14.00',
    estimatedDuration: '90 menit',
    priority: 'Rendah',
    category: 'Kelompok',
    completed: false,
    description: 'Finalisasi visual dan pembagian bagian presentasi.',
  },
];

const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'cal-default-1',
    title: 'Revisi Bab 2 proposal',
    date: '2026-11-02',
    displayDate: 'Senin, 2 November',
    startTime: '18.00',
    endTime: '19.00',
    category: 'Akademik',
    isStudySession: true,
    location: 'Meja Belajar',
    notes: 'Perbaiki landasan teori sesuai catatan dosen pembimbing.',
    relatedTodoId: 'todo-default-1',
  },
  {
    id: 'cal-default-2',
    title: 'Mengerjakan tugas statistik',
    date: '2026-11-03',
    displayDate: 'Selasa, 3 November',
    startTime: '10.00',
    endTime: '10.45',
    category: 'Kuliah',
    isStudySession: false,
    location: 'Ruang Kuliah',
    relatedTodoId: 'todo-default-2',
  },
];

export default function App() {
  // Navigation: default starts at 'chat' or 'beranda'
  const [activeTab, setActiveTab] = useState<TabType>('chat');
  const [isTestModeOpen, setIsTestModeOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Toggle controls in UI
  const [simulateConflict, setSimulateConflict] = useState(false);
  const [simulateSaveFailure, setSimulateSaveFailure] = useState(false);
  const [simulatePriorityConfusion, setSimulatePriorityConfusion] = useState(false);

  // Locked configuration for current scenario run
  const [activeConflict, setActiveConflict] = useState(false);
  const [activePriority, setActivePriority] = useState(false);

  // Automatic Verification Engine States (Persists across scenario resets)
  const [verifiedIds, setVerifiedIds] = useState<Set<number>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Event Log Buffer (In-Memory)
  const eventLogsRef = useRef<EventLog[]>([]);

  // Application Data States (In-Memory)
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [todoItems, setTodoItems] = useState<TodoItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [hasSaved, setHasSaved] = useState(false);
  const [customTimeSlot, setCustomTimeSlot] = useState<string | undefined>(undefined);

  // Simulation Clock Tracker (Single number variable: menitSimulasi initialized to 960 = 16.00 WIB)
  const menitSimulasiRef = useRef<number>(960);
  const [, setMenitSimulasi] = useState<number>(960);

  const formatMenit = (menit: number): string => {
    let m = Number(menit);
    if (isNaN(m) || typeof m !== 'number') {
      m = 960;
    }
    const hours = Math.floor(m / 60) % 24;
    const mins = m % 60;
    const hStr = hours.toString().padStart(2, '0');
    const mStr = mins.toString().padStart(2, '0');
    return `${hStr}.${mStr} WIB`;
  };

  /**
   * Generates timestamp for message bubble: increments menitSimulasi by +1 min and returns "HH.MM WIB".
   */
  const jamPesan = (): string => {
    let current = menitSimulasiRef.current;
    if (typeof current !== 'number' || isNaN(current)) {
      current = 960;
    }
    const next = current + 1;
    menitSimulasiRef.current = next;
    setMenitSimulasi(next);
    return formatMenit(next);
  };

  // State Machine Step Tracker: 'S1', 'S2', 'S3', 'P8', 'P10', 'K1', 'K3', 'K5', 'K7', 'END'
  const [currentStepId, setCurrentStepId] = useState<string>('S1');

  // Save Failure / Retry state
  const [isFailedSaveState, setIsFailedSaveState] = useState(false);

  // Processing & Lock State
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusIndicatorText, setStatusIndicatorText] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quickReplies, setQuickReplies] = useState<ChipItem[]>([]);

  const isScenarioFinished = currentStepId === 'END';

  // Event Logger Function: catat(namaEvent, data)
  const catat = (type: EventType, data?: any) => {
    const newLog: EventLog = {
      id: `evt-${Date.now()}-${Math.random()}`,
      type,
      timestamp: formatMenit(menitSimulasiRef.current),
      data,
    };

    eventLogsRef.current.push(newLog);

    // Evaluate rules after new event
    const currentState = { calendarEvents, todoItems, reminders };
    setVerifiedIds((prevVerified) => {
      const nextVerified = evaluateVerifiedItems(eventLogsRef.current, currentState, prevVerified);

      // Check for newly verified items to display Toast
      nextVerified.forEach((id) => {
        if (!prevVerified.has(id)) {
          showVerificationToast(`Item #${id} terverifikasi ✓`);
        }
      });

      return nextVerified;
    });
  };

  const showVerificationToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3000);
  };

  const handleTabChange = (newTab: TabType) => {
    setActiveTab(newTab);
    catat('tab_dibuka', { nama: newTab });
  };

  /**
   * Unified Scenario Initialization and Reset Function
   * Guarantees identical behavior on initial load and when "Ulangi skenario" is clicked.
   */
  const mulaiSkenario = (conflictVal: boolean, priorityVal: boolean) => {
    setActiveConflict(conflictVal);
    setActivePriority(priorityVal);

    setCurrentStepId('S1');
    setHasSaved(false);
    setIsFailedSaveState(false);
    setCustomTimeSlot(undefined);
    setIsProcessing(false);
    setStatusIndicatorText(null);
    menitSimulasiRef.current = 960;
    setMenitSimulasi(960);

    // Render ONLY Rara's initial greeting at 16.00 WIB
    setMessages([
      {
        id: `initial-greeting-${Date.now()}`,
        sender: 'rara',
        text: INITIAL_GREETING_TEXT,
        timestamp: '16.00 WIB',
      },
    ]);

    // First chip calculated via ambilChip
    const firstChips = ambilChip('S1', {
      hasConflict: conflictVal,
      hasPriority: priorityVal,
      isSaveFailedState: false,
    });
    setQuickReplies(firstChips);

    // Calendar state initialization
    if (conflictVal) {
      setCalendarEvents([CONFLICT_EVENT, ...INITIAL_CALENDAR_EVENTS]);
    } else {
      setCalendarEvents([...INITIAL_CALENDAR_EVENTS]);
    }
    setTodoItems([...INITIAL_TODOS]);
    setReminders([]);

    setActiveTab('chat');

    catat('skenario_diulang', { conflict: conflictVal, priority: priorityVal });
  };

  // Initialize scenario once on component mount
  useEffect(() => {
    mulaiSkenario(simulateConflict, simulatePriorityConfusion);
  }, []);

  // Detect whether toggles were changed in the middle of a running scenario
  const isMidConversation = currentStepId !== 'S1';
  const conflictNeedsReset = isMidConversation && simulateConflict !== activeConflict;
  const priorityNeedsReset = isMidConversation && simulatePriorityConfusion !== activePriority;

  const handleResetProgress = () => {
    eventLogsRef.current = [];
    setVerifiedIds(new Set());
    mulaiSkenario(simulateConflict, simulatePriorityConfusion);
    showVerificationToast('Progres pengujian telah di-reset');
  };

  const handleResetScenario = () => {
    mulaiSkenario(simulateConflict, simulatePriorityConfusion);
  };

  // Toggle handlers
  const handleToggleConflict = (val: boolean) => {
    setSimulateConflict(val);
    catat('toggle_berubah', { name: 'bentrok', value: val });
    if (!isMidConversation) {
      mulaiSkenario(val, simulatePriorityConfusion);
    }
  };

  const handleTogglePriorityConfusion = (val: boolean) => {
    setSimulatePriorityConfusion(val);
    catat('toggle_berubah', { name: 'priority', value: val });
    if (!isMidConversation) {
      mulaiSkenario(simulateConflict, val);
    }
  };

  const handleToggleSaveFailure = (val: boolean) => {
    setSimulateSaveFailure(val);
    catat('toggle_berubah', { name: 'gagal_simpan', value: val });
  };

  // Execute Save (K5 / K6 / K6_GAGAL)
  const executeSave = () => {
    if (isProcessing) return;
    if (isScenarioFinished) return;
    catat('simpan_ditekan', {});

    setIsProcessing(true);

    if (simulateSaveFailure) {
      setIsFailedSaveState(true);
      catat('simpan_gagal', {});
      setCurrentStepId('K6_GAGAL');

      setTimeout(() => {
        setIsProcessing(false);
        const raraTs = jamPesan();
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'rara',
            text: 'Maaf, sepertinya ada kendala saat menyimpan rencanamu. Belum ada perubahan yang berhasil disimpan. Tenang, detail rencanamu masih ada di percakapan ini. Mau coba simpan lagi?',
            timestamp: raraTs,
            isErrorNotice: true,
            hasRetryButton: true,
          },
        ]);

        const retryChips = ambilChip('K6_GAGAL', {
          hasConflict: activeConflict,
          hasPriority: activePriority,
          isSaveFailedState: true,
        });
        setQuickReplies(retryChips);
      }, 800);
    } else {
      // Successful Save
      setIsFailedSaveState(false);
      const events = createSavedCalendarEvents(activeConflict, activePriority, customTimeSlot);
      const todos = createSavedTodoItems(activePriority, activeConflict, customTimeSlot);
      const reminder = createSavedReminder(activeConflict, customTimeSlot);

      setCalendarEvents(events);
      setTodoItems((prev) => {
        const filtered = prev.filter(
          (t) => !todos.some((st) => st.id === t.id || st.title.toLowerCase().includes('revisi bab 2'))
        );
        return [...todos, ...filtered];
      });
      setReminders([reminder]);
      setHasSaved(true);

      catat('simpan_berhasil', { calendarEvents: events, todoItems: todos, reminders: [reminder] });

      const reminderTime = activeConflict ? '19.45' : '18.45';
      const successText = `Siap, semuanya berhasil disimpan! Tugas revisi Bab 2 ${
        activePriority ? 'dan belajar kuis ' : ''
      }sudah masuk ke To-Do List, jadwal pengerjaannya sudah tercatat di Kalender, dan pengingat sudah diatur pukul ${reminderTime}. Semoga revisinya lancar, ya! Jangan lupa istirahat juga. 😊`;

      setTimeout(() => {
        setIsProcessing(false);
        const raraTs = jamPesan();
        setMessages((prev) => [
          ...prev,
          {
            id: `success-${Date.now()}`,
            sender: 'rara',
            text: successText,
            timestamp: raraTs,
          },
        ]);
        setCurrentStepId('K7');

        const k7Chips = ambilChip('K7', {
          hasConflict: activeConflict,
          hasPriority: activePriority,
          isSaveFailedState: false,
        });
        setQuickReplies(k7Chips);
      }, 800);
    }
  };

  const handleRetrySave = () => {
    catat('coba_lagi_ditekan', {});
    executeSave();
  };

  const handleModifyNotice = () => {
    if (isProcessing || isScenarioFinished) return;
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      const raraTs = jamPesan();
      setMessages((prev) => [
        ...prev,
        {
          id: `modify-notice-${Date.now()}`,
          sender: 'rara',
          text: 'Baik, bagian mana yang mau diubah?',
          timestamp: raraTs,
        },
      ]);
    }, 600);
  };

  const handleUpdateConfirmationSlot = (newSlot: string) => {
    setCustomTimeSlot(newSlot);
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.confirmationCard) {
          return {
            ...msg,
            confirmationCard: getConfirmationCardData(activeConflict, activePriority, newSlot),
          };
        }
        return msg;
      })
    );
  };

  // Core State Machine Engine
  const handleSendMessage = (userText: string) => {
    if (isProcessing || isScenarioFinished) return;

    catat('user_kirim', { idLangkah: currentStepId, text: userText });

    const userTs = jamPesan();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: userTs,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuickReplies([]);
    setIsProcessing(true);

    const stepDef = SCRIPT_STEPS[currentStepId];
    if (!stepDef) {
      setIsProcessing(false);
      return;
    }

    const lowerText = userText.toLowerCase();
    const isKeywordMatched = stepDef.keywords.some((kw) => lowerText.includes(kw));

    if (currentStepId === 'K5' || currentStepId === 'K6_GAGAL') {
      if (isKeywordMatched) {
        if (currentStepId === 'K6_GAGAL') {
          catat('coba_lagi_ditekan', {});
        }
        executeSave();
        return;
      }
    }

    if (isKeywordMatched) {
      let resolvedNextStepId = stepDef.nextStepId;
      if (currentStepId === 'S3' && stepDef.nextStepId === 'BRANCH_PATH') {
        resolvedNextStepId = activePriority ? 'P8' : 'K1';
      }

      const hasStatusIndicator = Boolean(stepDef.statusIndicator);
      if (hasStatusIndicator) {
        setStatusIndicatorText(stepDef.statusIndicator || null);
      }

      const statusDelay = hasStatusIndicator ? 800 : 0;

      setTimeout(() => {
        setStatusIndicatorText(null);

        setTimeout(() => {
          setIsProcessing(false);

          const raraTs = jamPesan();

          const raraText = stepDef.raraResponse({
            hasConflict: activeConflict,
            hasPriority: activePriority,
            customSlot: customTimeSlot,
          });

          const confirmationCardData = stepDef.showConfirmationCard
            ? getConfirmationCardData(activeConflict, activePriority, customTimeSlot)
            : undefined;

          if (confirmationCardData) {
            catat('kartu_tampil', { data: confirmationCardData });
          }

          catat('rara_balas', { idLangkah: currentStepId, text: raraText });

          // Check if this step finishes the scenario (K7 -> END)
          if (resolvedNextStepId === 'END') {
            const systemTs = jamPesan();

            setMessages((prev) => [
              ...prev,
              {
                id: `rara-${Date.now()}`,
                sender: 'rara',
                text: raraText,
                timestamp: raraTs,
              },
              {
                id: `system-end-${Date.now()}`,
                sender: 'system',
                text: 'Skenario selesai. Tekan Ulangi skenario untuk mengulang dari awal.',
                timestamp: systemTs,
                isSystemBubble: true,
              },
            ]);

            setCurrentStepId('END');
            setQuickReplies([]);
            catat('skenario_selesai', {});
          } else {
            setMessages((prev) => [
              ...prev,
              {
                id: `rara-${Date.now()}`,
                sender: 'rara',
                text: raraText,
                timestamp: raraTs,
                confirmationCard: confirmationCardData,
              },
            ]);

            setCurrentStepId(resolvedNextStepId);

            const nextChips = ambilChip(resolvedNextStepId, {
              hasConflict: activeConflict,
              hasPriority: activePriority,
              isSaveFailedState: false,
            });
            setQuickReplies(nextChips);
          }
        }, 800);
      }, statusDelay);
    } else {
      // Keyword fallback match failure
      catat('fallback_tampil', { idLangkah: currentStepId });

      setTimeout(() => {
        setIsProcessing(false);

        const fallbackTs = jamPesan();

        const fallbackMessage = `Maaf, aku belum paham maksudmu. Bisa kamu jelaskan lagi?\n\n${stepDef.repeatQuestion(
          {
            hasConflict: activeConflict,
            hasPriority: activePriority,
            customSlot: customTimeSlot,
          }
        )}`;

        setMessages((prev) => [
          ...prev,
          {
            id: `fallback-${Date.now()}`,
            sender: 'rara',
            text: fallbackMessage,
            timestamp: fallbackTs,
          },
        ]);

        const currentChips = ambilChip(currentStepId, {
          hasConflict: activeConflict,
          hasPriority: activePriority,
          isSaveFailedState: isFailedSaveState,
        });
        setQuickReplies(currentChips);
      }, 800);
    }
  };

  const toggleTodoItem = (id: string) => {
    setTodoItems((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTodo = (id: string) => {
    setTodoItems((prev) => prev.filter((t) => t.id !== id));
    setCalendarEvents((prev) => prev.filter((e) => e.relatedTodoId !== id));
    showVerificationToast('Tugas berhasil dihapus');
  };

  const handleAddManualTask = (newTask: TodoItem) => {
    const taskWithMeta: TodoItem = {
      ...newTask,
      isManual: true,
      source: 'manual',
    };
    setTodoItems((prev) => [taskWithMeta, ...prev]);

    // Tugas manual TIDAK masuk ke Kalender dan TIDAK membuat pengingat
    catat('tugas_ditambah', {
      judul: taskWithMeta.title,
      deadline: taskWithMeta.deadline,
      estimasi: taskWithMeta.estimatedDuration,
      prioritas: taskWithMeta.priority,
      sumber: 'manual',
    });

    showVerificationToast('Tugas ditambahkan');
    setIsManualModalOpen(false);
  };

  const verifiedCount = verifiedIds.size;

  return (
    <div className="min-h-screen bg-[#F8FAF5] text-[#263126] flex flex-col items-center antialiased selection:bg-[#E8F5D8] selection:text-[#263126] relative font-sans">
      {/* Toast Notification Banner: Placed above bottom nav on mobile, max-width 90% */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 transform -translate-x-1/2 z-[1050] bg-[#7EC151] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-[#C3E69F] flex items-center gap-2 text-xs font-semibold animate-fadeIn max-w-[90%] text-center">
          <CircleCheck className="w-4 h-4 text-white shrink-0" strokeWidth={2} />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Mobile & Desktop App Shell Wrapper */}
      <div className="app-shell border-x border-[#E7EAE2] shadow-sm">
        {/* App Header with simulation clock & Mode Uji toggle */}
        <Header
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          isTestModeOpen={isTestModeOpen}
          onToggleTestMode={() => setIsTestModeOpen(!isTestModeOpen)}
          simulateConflict={simulateConflict}
          simulateSaveFailure={simulateSaveFailure}
          simulatePriorityConfusion={simulatePriorityConfusion}
          testedCount={verifiedCount}
          reminders={reminders}
          simulationTime={formatMenit(menitSimulasiRef.current)}
        />

        {/* Collapsible Mode Uji Panel */}
        <ModeUjiPanel
          isOpen={isTestModeOpen}
          onClose={() => setIsTestModeOpen(false)}
          simulateConflict={simulateConflict}
          onToggleConflict={handleToggleConflict}
          simulateSaveFailure={simulateSaveFailure}
          onToggleSaveFailure={handleToggleSaveFailure}
          simulatePriorityConfusion={simulatePriorityConfusion}
          onTogglePriorityConfusion={handleTogglePriorityConfusion}
          isMidConversation={isMidConversation}
          conflictNeedsReset={conflictNeedsReset}
          priorityNeedsReset={priorityNeedsReset}
          onResetScenario={handleResetScenario}
          verifiedIds={verifiedIds}
          onResetProgress={handleResetProgress}
          appState={{ calendarEvents, todoItems, reminders }}
          currentStepId={currentStepId}
          eventLogs={eventLogsRef.current}
        />

        {/* Main Content Area */}
        <main className="main-content">
          {activeTab === 'beranda' && (
            <HomeView
              todoItems={todoItems}
              calendarEvents={calendarEvents}
              reminders={reminders}
              onToggleTodo={toggleTodoItem}
              onNavigateToTab={handleTabChange}
              onOpenManualModal={() => setIsManualModalOpen(true)}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              messages={messages}
              onSendMessage={handleSendMessage}
              isTyping={isProcessing}
              statusIndicatorText={statusIndicatorText}
              quickReplies={quickReplies}
              onSaveConfirmation={executeSave}
              onUpdateConfirmationSlot={handleUpdateConfirmationSlot}
              onModifyNotice={handleModifyNotice}
              onRetrySave={handleRetrySave}
              hasSaved={hasSaved}
              simulateSaveFailure={simulateSaveFailure}
              isScenarioFinished={isScenarioFinished}
              onResetScenario={handleResetScenario}
            />
          )}

          {activeTab === 'kalender' && (
            <CalendarView
              events={calendarEvents}
              onOpenChat={() => handleTabChange('chat')}
              onNavigateToTasks={() => handleTabChange('todo')}
              simulateConflict={activeConflict}
            />
          )}

          {activeTab === 'todo' && (
            <TodoView
              todoItems={todoItems}
              onToggleTodo={toggleTodoItem}
              onOpenChat={() => handleTabChange('chat')}
              onOpenManualModal={() => setIsManualModalOpen(true)}
              onNavigateToCalendar={() => handleTabChange('kalender')}
              onDeleteTodo={handleDeleteTodo}
            />
          )}

          {activeTab === 'profil' && (
            <ProfileView onShowToast={showVerificationToast} />
          )}
        </main>

        {/* Fixed Bottom Tab Navigation */}
        <BottomNav
          activeTab={activeTab}
          onChangeTab={handleTabChange}
          calendarCount={calendarEvents.length}
          todoCount={todoItems.filter((t) => !t.completed).length}
        />
      </div>

      {/* Manual Task Modal */}
      <ManualTaskModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onAddTask={handleAddManualTask}
      />
    </div>
  );
}
