import React, { useState, useEffect, useRef } from 'react';
import { FocusCategory, FocusRecord } from '../types';

const MOCK_RECORDS: FocusRecord[] = [
  { id: '1', category: 'study', startTime: '09:00', duration: 25, date: new Date().toISOString().split('T')[0] },
  { id: '2', category: 'rest', startTime: '09:25', duration: 5, date: new Date().toISOString().split('T')[0] },
];

interface FocusViewProps {
  onPlaySound: (type: 'click' | 'complete') => void;
}

const FocusView: React.FC<FocusViewProps> = ({ onPlaySound }) => {
  // Mode: 'work' or 'break'
  const [isWorkMode, setIsWorkMode] = useState(true);
  
  // Settings
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60); 
  const [isActive, setIsActive] = useState(false);
  
  // Data State
  const [todayRecords, setTodayRecords] = useState<FocusRecord[]>(MOCK_RECORDS);
  const timerRef = useRef<number | null>(null);

  // Stats
  const totalMinutes = todayRecords.reduce((acc, curr) => acc + curr.duration, 0);

  // Sync timeLeft when settings change AND timer is not active
  useEffect(() => {
    if (!isActive) {
      if (isWorkMode) {
        setTimeLeft(workDuration * 60);
      } else {
        setTimeLeft(breakDuration * 60);
      }
    }
  }, [workDuration, breakDuration, isWorkMode, isActive]);

  // Timer Logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleComplete(); 
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const toggleTimer = () => {
    onPlaySound('click');
    setIsActive(!isActive);
  };

  const handleComplete = () => {
    setIsActive(false);
    onPlaySound('complete');
    
    const now = new Date();
    const startTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const durationRecorded = isWorkMode ? workDuration : breakDuration;
    
    const newRecord: FocusRecord = {
      id: Date.now().toString(),
      category: isWorkMode ? 'study' : 'rest',
      startTime,
      duration: durationRecorded,
      date: now.toISOString().split('T')[0]
    };

    setTodayRecords(prev => [newRecord, ...prev].sort((a, b) => b.startTime.localeCompare(a.startTime)));
    
    // Auto switch mode suggestion (simple toggle logic for now)
    if (isWorkMode) {
       setIsWorkMode(false); 
    } else {
       setIsWorkMode(true);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- SVG Ring Calculations ---
  const radius = 110; 
  const circumference = 2 * Math.PI * radius;
  const totalSeconds = isWorkMode ? workDuration * 60 : breakDuration * 60;
  // Progress decreases as time passes. 
  // We want the ring to be full at start and empty at 0.
  const strokeDashoffset = circumference - (timeLeft / totalSeconds) * circumference;

  return (
    <div className="pb-24 animate-fade-in relative min-h-screen flex flex-col">
       
       <div className="relative z-20 px-4 pt-4">
         
         {/* Header */}
         <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-brand-text drop-shadow-sm font-calligraphy tracking-wider">专注时刻</h2>
            <div className="bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-brand-light shadow-sm">
               <span className="text-xs font-bold text-brand-DEFAULT">今日积累: {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</span>
            </div>
         </div>

         {/* MAIN FOCUS UI */}
         <div className="flex flex-col items-center mb-6">
            
            {/* 1. Beautified Ring Timer */}
            <div className="relative w-72 h-72 flex items-center justify-center mb-8">
               
               {/* Background Blur Circle (Glow) */}
               <div className={`absolute inset-0 rounded-full bg-brand-light blur-2xl opacity-40 transition-transform duration-1000 ${isActive ? 'scale-110' : 'scale-90'}`}></div>
               
               {/* Glass Container Circle */}
               <div className="absolute inset-4 rounded-full bg-white/30 backdrop-blur-md shadow-2xl border border-white/40"></div>

               {/* SVG Progress Ring */}
               <svg className="w-full h-full transform -rotate-90 relative z-10 drop-shadow-lg">
                  <defs>
                    <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--color-brand-default)" />
                      <stop offset="100%" stopColor="var(--color-brand-text)" />
                    </linearGradient>
                  </defs>
                  
                  {/* Track */}
                  <circle 
                    cx="50%" cy="50%" r={radius} 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    fill="transparent" 
                    className="text-gray-100/50 dark:text-gray-700/30" 
                  />
                  {/* Progress Indicator */}
                  <circle 
                    cx="50%" cy="50%" r={radius} 
                    stroke="url(#timerGradient)" 
                    strokeWidth="10" 
                    fill="transparent" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={strokeDashoffset} 
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-linear"
                  />
               </svg>

               {/* Center Text */}
               <div className="absolute flex flex-col items-center z-20">
                  <div 
                    className="text-5xl font-black tracking-widest font-timer drop-shadow-sm tabular-nums bg-clip-text text-transparent"
                    style={{ 
                      backgroundImage: 'linear-gradient(135deg, var(--color-brand-default), var(--color-brand-text))',
                      padding: '0.5rem' // Ensure text gradient isn't clipped by line-height issues
                    }}
                  >
                     {formatTime(timeLeft)}
                  </div>
                  
                  {/* Status Indicator */}
                  <div className="mt-2 flex items-center gap-2">
                     {isActive && (
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-DEFAULT opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-DEFAULT"></span>
                        </span>
                     )}
                     <span className="text-sm font-bold text-brand-text/60 tracking-widest uppercase">
                       {isActive ? (isWorkMode ? 'Working' : 'Resting') : 'Ready'}
                     </span>
                  </div>
               </div>
            </div>

            {/* 2. Controls - Segmented Pills */}
            <div className="w-full max-w-sm space-y-6 bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/50 shadow-sm">
               
               {/* Work Duration Selector */}
               <div>
                  <div className="flex items-center gap-2 mb-3">
                     <span className="w-1.5 h-4 bg-brand-DEFAULT rounded-full"></span>
                     <span className="text-sm font-bold text-brand-text">工作时长 (分钟)</span>
                  </div>
                  <div className="flex bg-gray-100/50 rounded-2xl p-1.5 shadow-inner">
                     {[25, 35, 45].map(min => (
                        <button
                           key={min}
                           disabled={isActive}
                           onClick={() => { setWorkDuration(min); setIsWorkMode(true); onPlaySound('click'); }}
                           className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all relative overflow-hidden ${
                              isWorkMode && workDuration === min 
                                ? 'bg-white text-brand-DEFAULT shadow-md scale-100' 
                                : 'text-gray-400 hover:text-gray-600'
                           }`}
                        >
                           {isWorkMode && workDuration === min && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-DEFAULT">✓</span>}
                           {min}
                        </button>
                     ))}
                  </div>
               </div>

               {/* Break Duration Selector */}
               <div>
                  <div className="flex items-center gap-2 mb-3">
                     <span className="w-1.5 h-4 bg-gray-400 rounded-full"></span>
                     <span className="text-sm font-bold text-brand-text">休息时长 (分钟)</span>
                  </div>
                  <div className="flex bg-gray-100/50 rounded-2xl p-1.5 shadow-inner">
                     {[5, 15].map(min => (
                        <button
                           key={min}
                           disabled={isActive}
                           onClick={() => { setBreakDuration(min); setIsWorkMode(false); onPlaySound('click'); }}
                           className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all relative overflow-hidden ${
                              !isWorkMode && breakDuration === min 
                                ? 'bg-white text-brand-DEFAULT shadow-md scale-100' 
                                : 'text-gray-400 hover:text-gray-600'
                           }`}
                        >
                           {!isWorkMode && breakDuration === min && <span className="absolute left-8 top-1/2 -translate-y-1/2 text-brand-DEFAULT">✓</span>}
                           {min}
                        </button>
                     ))}
                  </div>
               </div>

            </div>

            {/* 3. Floating Action Button (Start/Pause) */}
            <div className="mt-8">
               <button 
                 onClick={toggleTimer}
                 className={`
                    w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-95
                    ${isActive ? 'bg-white text-red-500 border-2 border-red-100' : 'bg-brand-DEFAULT text-white shadow-brand-DEFAULT/40 hover:bg-brand-hover'}
                 `}
               >
                 {isActive ? (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 9v6m4-6v6" />
                    </svg>
                 ) : (
                    <svg className="w-7 h-7 ml-1" fill="currentColor" viewBox="0 0 24 24">
                       <path d="M8 5v14l11-7z" />
                    </svg>
                 )}
               </button>
            </div>

         </div>

         {/* 4. Mini Timeline */}
         <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-5 border border-white/20 mb-8">
            <h3 className="text-xs font-bold text-brand-text/60 mb-3 uppercase tracking-wider">近期记录</h3>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
               {todayRecords.length > 0 ? todayRecords.map((record) => (
                   <div key={record.id} className="flex-shrink-0 flex flex-col items-center bg-white/60 p-2 rounded-xl min-w-[70px]">
                      <span className="text-[10px] text-gray-400 font-mono mb-1">{record.startTime}</span>
                      <div className={`w-2 h-2 rounded-full mb-1 ${record.category === 'study' ? 'bg-brand-DEFAULT' : 'bg-orange-400'}`}></div>
                      <span className="text-xs font-bold text-gray-700">{record.duration}m</span>
                   </div>
               )) : (
                 <span className="text-xs text-gray-400 w-full text-center py-2">暂无记录，开始专注吧！</span>
               )}
            </div>
         </div>

       </div>
    </div>
  );
};

export default FocusView;