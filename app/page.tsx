'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  LayoutDashboard, Users, LogOut, Play, Square, Plus, Heart, Clock, BookOpen, User as UserIcon,
  Moon, Sun, Coffee, Timer, RotateCcw
} from 'lucide-react';
import { format, subDays, isSameDay } from 'date-fns';
import Image from 'next/image';

// --- Types & Mock Data ---

type User = {
  id: string;
  name: string;
  avatar: string;
};

type StudyRecord = {
  id: string;
  userId: string;
  subject: string;
  durationMinutes: number;
  timestamp: string;
  likes: number;
  likedByMe: boolean;
};

const MOCK_USERS: Record<string, User> = {
  'user1': { id: 'user1', name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
  'user2': { id: 'user2', name: 'Alice', avatar: 'https://picsum.photos/seed/alice/100/100' },
  'user3': { id: 'user3', name: 'Bob', avatar: 'https://picsum.photos/seed/bob/100/100' },
};

const generateInitialRecords = (): StudyRecord[] => {
  const now = new Date();
  return [
    { id: '1', userId: 'user2', subject: 'English', durationMinutes: 45, timestamp: new Date(now.getTime() - 1000 * 60 * 30).toISOString(), likes: 2, likedByMe: false },
    { id: '2', userId: 'user3', subject: 'Math', durationMinutes: 120, timestamp: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(), likes: 5, likedByMe: true },
    { id: '3', userId: 'user1', subject: 'Programming', durationMinutes: 60, timestamp: new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString(), likes: 1, likedByMe: false },
    { id: '4', userId: 'user1', subject: 'Math', durationMinutes: 90, timestamp: subDays(now, 1).toISOString(), likes: 0, likedByMe: false },
    { id: '5', userId: 'user1', subject: 'English', durationMinutes: 30, timestamp: subDays(now, 2).toISOString(), likes: 3, likedByMe: false },
  ];
};

const COLORS = ['#3B82F6', '#14B8A6', '#F59E0B', '#EF4444', '#8B5CF6'];

const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

// --- Components ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'timeline'>('dashboard');
  const [records, setRecords] = useState<StudyRecord[]>(generateInitialRecords);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login: just set to user1
    setCurrentUser(MOCK_USERS['user1']);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const addRecord = (subject: string, durationMinutes: number) => {
    if (!currentUser) return;
    const newRecord: StudyRecord = {
      id: Date.now().toString(),
      userId: currentUser.id,
      subject,
      durationMinutes,
      timestamp: new Date().toISOString(),
      likes: 0,
      likedByMe: false,
    };
    setRecords([newRecord, ...records]);
  };

  const toggleLike = (recordId: string) => {
    setRecords(records.map(rec => {
      if (rec.id === recordId) {
        return {
          ...rec,
          likes: rec.likedByMe ? rec.likes - 1 : rec.likes + 1,
          likedByMe: !rec.likedByMe
        };
      }
      return rec;
    }));
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-sans transition-colors">
        {!currentUser ? (
          <LoginView onLogin={handleLogin} />
        ) : (
          <div className="flex h-screen">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-colors">
              <div className="p-6">
                <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
                  <BookOpen className="w-6 h-6" />
                  StudySync
                </h1>
              </div>
              <nav className="flex-1 px-4 space-y-2">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    currentView === 'dashboard' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <LayoutDashboard className="w-5 h-5" />
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentView('timeline')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    currentView === 'timeline' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  Timeline
                </button>
              </nav>
              <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors mb-2"
                >
                  {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                </button>
                <div className="flex items-center gap-3 mb-4 px-2">
                  <Image src={currentUser.avatar} alt="Avatar" width={40} height={40} className="rounded-full bg-slate-100 dark:bg-slate-700" referrerPolicy="no-referrer" />
                  <div>
                    <p className="text-sm font-medium">{currentUser.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Online</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
              {/* Mobile Header */}
              <header className="md:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex justify-between items-center sticky top-0 z-10 transition-colors">
                <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  StudySync
                </h1>
                <div className="flex items-center gap-3">
                  <button onClick={() => setIsDarkMode(!isDarkMode)} className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                    {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                  </button>
                  <button onClick={handleLogout} className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </header>

              <div className="p-4 md:p-8 max-w-5xl mx-auto">
                {currentView === 'dashboard' ? (
                  <DashboardView records={records} currentUser={currentUser} onAddRecord={addRecord} isDarkMode={isDarkMode} />
                ) : (
                  <TimelineView records={records} currentUser={currentUser} onToggleLike={toggleLike} />
                )}
              </div>
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-around p-2 pb-safe z-20 transition-colors">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex flex-col items-center p-2 min-w-[64px] ${
                  currentView === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <LayoutDashboard className="w-6 h-6 mb-1" />
                <span className="text-[10px] font-medium">Dashboard</span>
              </button>
              <button
                onClick={() => setCurrentView('timeline')}
                className={`flex flex-col items-center p-2 min-w-[64px] ${
                  currentView === 'timeline' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Users className="w-6 h-6 mb-1" />
                <span className="text-[10px] font-medium">Timeline</span>
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Login View ---

function LoginView({ onLogin }: { onLogin: (e: React.FormEvent) => void }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-100 dark:border-slate-700 transition-colors">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-4">
            <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">StudySync</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Track, share, and achieve together.</p>
        </div>
        
        <form onSubmit={onLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
            <input 
              type="email" 
              defaultValue="demo@example.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
            <input 
              type="password" 
              defaultValue="password"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors mt-6"
          >
            Sign In
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            This is a prototype. Click Sign In to continue.
          </p>
        </div>
      </div>
    </div>
  );
}

// --- Dashboard View ---

function DashboardView({ 
  records, 
  currentUser, 
  onAddRecord,
  isDarkMode
}: { 
  records: StudyRecord[], 
  currentUser: User,
  onAddRecord: (subject: string, duration: number) => void,
  isDarkMode: boolean
}) {
  const myRecords = records.filter(r => r.userId === currentUser.id);
  
  // Calculate stats
  const today = new Date();
  const todayRecords = myRecords.filter(r => isSameDay(new Date(r.timestamp), today));
  const todayMinutes = todayRecords.reduce((sum, r) => sum + r.durationMinutes, 0);
  
  const weekRecords = myRecords.filter(r => new Date(r.timestamp) >= subDays(today, 7));
  const weekMinutes = weekRecords.reduce((sum, r) => sum + r.durationMinutes, 0);

  // Prepare chart data
  const subjectData = myRecords.reduce((acc, record) => {
    const existing = acc.find(item => item.name === record.subject);
    if (existing) {
      existing.value += record.durationMinutes;
    } else {
      acc.push({ name: record.subject, value: record.durationMinutes });
    }
    return acc;
  }, [] as {name: string, value: number}[]);

  const dailyData = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(today, 6 - i);
    const dayRecords = myRecords.filter(r => isSameDay(new Date(r.timestamp), date));
    const minutes = dayRecords.reduce((sum, r) => sum + r.durationMinutes, 0);
    return {
      date: format(date, 'EEE'), // Mon, Tue, etc.
      minutes
    };
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">My Dashboard</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Today&apos;s Study</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {Math.floor(todayMinutes / 60)}h {todayMinutes % 60}m
            </p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
          <div className="p-4 bg-teal-50 dark:bg-teal-900/30 rounded-xl text-teal-600 dark:text-teal-400">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">This Week</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {Math.floor(weekMinutes / 60)}h {weekMinutes % 60}m
            </p>
          </div>
        </div>
      </div>

      {/* Timer & Manual Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <StudyInput onAddRecord={onAddRecord} />
        </div>
        
        {/* Charts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Daily Progress (Last 7 Days)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#334155' : '#E2E8F0'} />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#94A3B8' : '#64748B', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#94A3B8' : '#64748B', fontSize: 12 }} />
                  <Tooltip 
                    cursor={{ fill: isDarkMode ? '#1E293B' : '#F1F5F9' }}
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                      borderColor: isDarkMode ? '#334155' : '#E2E8F0',
                      color: isDarkMode ? '#F8FAFC' : '#0F172A',
                      borderRadius: '8px', 
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                    }}
                  />
                  <Bar dataKey="minutes" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {subjectData.length > 0 && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Subject Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {subjectData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                        borderColor: isDarkMode ? '#334155' : '#E2E8F0',
                        color: isDarkMode ? '#F8FAFC' : '#0F172A',
                        borderRadius: '8px', 
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                      }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Study Input Component (Timer + Pomodoro + Manual) ---

function StudyInput({ onAddRecord }: { onAddRecord: (subject: string, duration: number) => void }) {
  const [mode, setMode] = useState<'timer' | 'pomodoro' | 'manual'>('timer');
  const [subject, setSubject] = useState('');
  
  // Timer state
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Pomodoro state
  const [pomodoroPhase, setPomodoroPhase] = useState<'work' | 'break'>('work');
  const [pomodoroTimeLeft, setPomodoroTimeLeft] = useState(WORK_TIME);
  const [isPomodoroRunning, setIsPomodoroRunning] = useState(false);

  // Manual state
  const [manualMinutes, setManualMinutes] = useState('');

  // Standard Timer Effect
  useEffect(() => {
    if (mode !== 'timer') return;
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode]);

  // Pomodoro Effect
  useEffect(() => {
    if (mode !== 'pomodoro') return;
    let interval: NodeJS.Timeout;
    if (isPomodoroRunning && pomodoroTimeLeft > 0) {
      interval = setInterval(() => {
        setPomodoroTimeLeft(t => t - 1);
      }, 1000);
    } else if (isPomodoroRunning && pomodoroTimeLeft === 0) {
      setTimeout(() => {
        if (pomodoroPhase === 'work') {
          onAddRecord(subject || 'Pomodoro Session', 25);
          alert('Pomodoro finished! Take a 5 minute break.');
          setPomodoroPhase('break');
          setPomodoroTimeLeft(BREAK_TIME);
          setIsPomodoroRunning(false);
        } else {
          alert('Break finished! Ready to focus?');
          setPomodoroPhase('work');
          setPomodoroTimeLeft(WORK_TIME);
          setIsPomodoroRunning(false);
        }
      }, 0);
    }
    return () => clearInterval(interval);
  }, [isPomodoroRunning, pomodoroTimeLeft, pomodoroPhase, subject, onAddRecord, mode]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleTimerToggle = () => {
    if (!subject.trim()) {
      alert('Please enter a subject first.');
      return;
    }
    setIsRunning(!isRunning);
  };

  const handleTimerStop = () => {
    setIsRunning(false);
    const minutes = Math.floor(seconds / 60);
    if (minutes > 0) {
      onAddRecord(subject, minutes);
      setSeconds(0);
      setSubject('');
    } else {
      alert('Study session too short to record (less than 1 minute).');
      setSeconds(0);
    }
  };

  const handlePomodoroToggle = () => {
    if (pomodoroPhase === 'work' && !subject.trim()) {
      alert('Please enter a subject first.');
      return;
    }
    setIsPomodoroRunning(!isPomodoroRunning);
  };

  const handlePomodoroReset = () => {
    setIsPomodoroRunning(false);
    setPomodoroPhase('work');
    setPomodoroTimeLeft(WORK_TIME);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(manualMinutes, 10);
    if (subject.trim() && mins > 0) {
      onAddRecord(subject, mins);
      setSubject('');
      setManualMinutes('');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors">
      <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-lg mb-6">
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'timer' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
          onClick={() => setMode('timer')}
        >
          Timer
        </button>
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'pomodoro' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
          onClick={() => setMode('pomodoro')}
        >
          Pomodoro
        </button>
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${mode === 'manual' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
          onClick={() => setMode('manual')}
        >
          Manual
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject / Category</label>
          <input 
            type="text" 
            placeholder="e.g., Math, Programming, Reading"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            disabled={isRunning || isPomodoroRunning}
          />
        </div>

        {mode === 'timer' && (
          <div className="text-center pt-4">
            <div className="text-5xl font-mono font-light text-slate-800 dark:text-slate-100 mb-6">
              {formatTime(seconds)}
            </div>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleTimerToggle}
                className={`flex items-center justify-center w-14 h-14 rounded-full text-white shadow-md transition-transform hover:scale-105 active:scale-95 ${
                  isRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isRunning ? <Square className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
              </button>
              {seconds > 0 && !isRunning && (
                <button
                  onClick={handleTimerStop}
                  className="flex items-center justify-center px-6 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium shadow-md transition-transform hover:scale-105 active:scale-95"
                >
                  Save Record
                </button>
              )}
            </div>
          </div>
        )}

        {mode === 'pomodoro' && (
          <div className="text-center pt-4">
            <div className="flex justify-center items-center gap-2 mb-2">
              {pomodoroPhase === 'work' ? <BookOpen className="w-5 h-5 text-blue-500" /> : <Coffee className="w-5 h-5 text-emerald-500" />}
              <span className={`font-medium ${pomodoroPhase === 'work' ? 'text-blue-500' : 'text-emerald-500'}`}>
                {pomodoroPhase === 'work' ? 'Focus Time' : 'Short Break'}
              </span>
            </div>
            <div className="text-5xl font-mono font-light text-slate-800 dark:text-slate-100 mb-6">
              {formatTime(pomodoroTimeLeft)}
            </div>
            <div className="flex justify-center gap-4">
              <button
                onClick={handlePomodoroToggle}
                className={`flex items-center justify-center w-14 h-14 rounded-full text-white shadow-md transition-transform hover:scale-105 active:scale-95 ${
                  isPomodoroRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isPomodoroRunning ? <Square className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
              </button>
              <button
                onClick={handlePomodoroReset}
                className="flex items-center justify-center w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-md transition-transform hover:scale-105 active:scale-95"
                title="Reset Pomodoro"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {mode === 'manual' && (
          <form onSubmit={handleManualSubmit} className="pt-2 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Duration (minutes)</label>
              <input 
                type="number" 
                min="1"
                placeholder="e.g., 60"
                value={manualMinutes}
                onChange={(e) => setManualMinutes(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                required
              />
            </div>
            <button 
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Record
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// --- Timeline View ---

function TimelineView({ 
  records, 
  currentUser,
  onToggleLike
}: { 
  records: StudyRecord[], 
  currentUser: User,
  onToggleLike: (id: string) => void
}) {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Timeline</h2>
        <span className="text-sm text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">Live Feed</span>
      </div>

      <div className="space-y-4">
        {records.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 transition-colors">
            <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400">No study records yet. Be the first!</p>
          </div>
        ) : (
          records.map(record => {
            const user = MOCK_USERS[record.userId] || { name: 'Unknown', avatar: 'https://picsum.photos/seed/unknown/100/100' };
            const isMe = record.userId === currentUser.id;
            
            return (
              <div key={record.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-all hover:shadow-md">
                <div className="flex items-start gap-4">
                  <Image src={user.avatar} alt={user.name} width={48} height={48} className="rounded-full bg-slate-100 dark:bg-slate-700" referrerPolicy="no-referrer" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {user.name} {isMe && <span className="text-xs font-normal text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-2">You</span>}
                      </p>
                      <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap ml-2">
                        {formatDistanceToNow(new Date(record.timestamp))}
                      </span>
                    </div>
                    
                    <p className="text-slate-700 dark:text-slate-300 mb-3">
                      Studied <span className="font-semibold text-blue-600 dark:text-blue-400">{record.subject}</span> for <span className="font-semibold">{Math.floor(record.durationMinutes / 60) > 0 ? `${Math.floor(record.durationMinutes / 60)}h ` : ''}{record.durationMinutes % 60}m</span>.
                    </p>
                    
                    <div className="flex items-center gap-4 pt-3 border-t border-slate-50 dark:border-slate-700/50">
                      <button 
                        onClick={() => onToggleLike(record.id)}
                        className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                          record.likedByMe ? 'text-pink-500' : 'text-slate-400 hover:text-pink-500'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${record.likedByMe ? 'fill-current' : ''}`} />
                        {record.likes > 0 && <span>{record.likes}</span>}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// Helper for relative time
function formatDistanceToNow(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
}
