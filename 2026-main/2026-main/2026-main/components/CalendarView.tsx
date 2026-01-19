import React, { useState, useMemo } from 'react';
import { Task, Goal, TaskStatus } from '../types';

interface CalendarViewProps {
  tasks: Task[];
  goals: Goal[];
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const CalendarView: React.FC<CalendarViewProps> = ({ tasks }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Helper: Get days in month
  const getCalendarDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    const daysInMonth = lastDayOfMonth.getDate();
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sunday
    
    const days = [];
    
    // Previous month padding
    for (let i = 0; i < startDayOfWeek; i++) {
      const d = new Date(year, month, 0 - (startDayOfWeek - 1 - i));
      days.push({ date: d, isCurrentMonth: false });
    }
    
    // Current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }
    
    // Next month padding to fill 6 rows (42 days) standard grid
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }
    
    return days;
  };

  const calendarDays = useMemo(() => getCalendarDays(currentDate), [currentDate]);

  // Helper: Get tasks for a specific date
  const getTasksForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(t => t.dueDate === dateStr);
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getDate() === d2.getDate() && 
           d1.getMonth() === d2.getMonth() && 
           d1.getFullYear() === d2.getFullYear();
  };

  const isToday = (date: Date) => isSameDay(date, new Date());

  // --- REFINED COLOR PALETTE ---
  // Using stronger pastel backgrounds with matching borders and text for distinctiveness
  const getTaskStyles = (category: string, isCompleted: boolean) => {
    if (isCompleted) {
      return {
        container: 'bg-gray-100 dark:bg-slate-800 border-gray-200 dark:border-gray-700 opacity-60',
        text: 'text-gray-400 dark:text-gray-500 line-through',
        accent: 'border-l-gray-300 dark:border-l-gray-600',
        tag: 'bg-gray-200 text-gray-500'
      };
    }
    
    switch (category) {
      case '数学': 
        return {
          container: 'bg-[#EFF6FF] border-[#BFDBFE] dark:bg-blue-900/20 dark:border-blue-800',
          text: 'text-[#1E40AF] dark:text-blue-200',
          accent: 'border-l-[#3B82F6]', // Blue
          tag: 'bg-blue-100 text-blue-700 dark:bg-blue-800/50 dark:text-blue-200'
        };
      case '英语': 
        return {
          container: 'bg-[#FFF7ED] border-[#FED7AA] dark:bg-orange-900/20 dark:border-orange-800',
          text: 'text-[#9A3412] dark:text-orange-200',
          accent: 'border-l-[#F97316]', // Orange
          tag: 'bg-orange-100 text-orange-700 dark:bg-orange-800/50 dark:text-orange-200'
        };
      case '专业课': 
        return {
          container: 'bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-900/20 dark:border-emerald-800',
          text: 'text-[#166534] dark:text-emerald-200',
          accent: 'border-l-[#10B981]', // Emerald
          tag: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-800/50 dark:text-emerald-200'
        };
      case '政治': 
        return {
          container: 'bg-[#FEF2F2] border-[#FECACA] dark:bg-rose-900/20 dark:border-rose-800',
          text: 'text-[#9F1239] dark:text-rose-200',
          accent: 'border-l-[#F43F5E]', // Rose
          tag: 'bg-rose-100 text-rose-700 dark:bg-rose-800/50 dark:text-rose-200'
        };
      case '生活':
        return {
          container: 'bg-[#FAF5FF] border-[#E9D5FF] dark:bg-purple-900/20 dark:border-purple-800',
          text: 'text-[#6B21A8] dark:text-purple-200',
          accent: 'border-l-[#A855F7]', // Purple
          tag: 'bg-purple-100 text-purple-700 dark:bg-purple-800/50 dark:text-purple-200'
        };
      default: 
        return {
          container: 'bg-[#F8FAFC] border-[#E2E8F0] dark:bg-slate-800 dark:border-slate-700',
          text: 'text-[#334155] dark:text-slate-200',
          accent: 'border-l-[#64748B]', // Slate
          tag: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
        };
    }
  };
  
  // Vibrant dots for the calendar grid
  const getDotColor = (category: string) => {
    switch (category) {
      case '数学': return 'bg-blue-500';
      case '英语': return 'bg-orange-500';
      case '专业课': return 'bg-emerald-500';
      case '政治': return 'bg-rose-500';
      case '生活': return 'bg-purple-500';
      default: return 'bg-slate-400';
    }
  };

  const selectedTasks = getTasksForDate(selectedDate);

  return (
    <div className="flex flex-col h-full pb-6">
      
      {/* 1. Header */}
      <div className="flex justify-between items-center mb-4 pt-2 px-1">
        <h2 className="text-2xl font-bold text-brand-text flex items-baseline">
          {currentDate.getMonth() + 1} <span className="text-sm ml-1">月</span> 
          <span className="text-lg font-normal opacity-40 ml-2">/ {currentDate.getFullYear()}</span>
        </h2>
        <div className="flex gap-2">
          <button onClick={handlePrevMonth} className="w-8 h-8 flex items-center justify-center hover:bg-white/50 rounded-full text-brand-text transition-colors border border-transparent hover:border-brand-light">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button onClick={handleNextMonth} className="w-8 h-8 flex items-center justify-center hover:bg-white/50 rounded-full text-brand-text transition-colors border border-transparent hover:border-brand-light">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* 2. Calendar Grid */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-4 shadow-sm border border-brand-light dark:border-white/10 mb-6 transition-colors duration-300">
        
        {/* Weekdays */}
        <div className="grid grid-cols-7 mb-2 border-b border-gray-100 dark:border-gray-800 pb-2">
          {WEEKDAYS.map((day, index) => (
            <div key={day} className={`text-center text-xs font-bold py-2 ${index === 0 || index === 6 ? 'text-orange-400' : 'text-gray-400'}`}>
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-y-1">
          {calendarDays.map((dayObj, index) => {
            const dayTasks = getTasksForDate(dayObj.date);
            const isSelected = isSameDay(dayObj.date, selectedDate);
            const isTodayDate = isToday(dayObj.date);

            return (
              <div 
                key={index} 
                onClick={() => setSelectedDate(dayObj.date)}
                className={`
                  relative min-h-[60px] rounded-xl flex flex-col items-center pt-2 cursor-pointer transition-all duration-200 border-2
                  ${!dayObj.isCurrentMonth ? 'opacity-30 grayscale' : ''}
                  ${isSelected 
                    ? 'bg-brand-light/50 border-brand-DEFAULT shadow-sm scale-95' 
                    : 'border-transparent hover:bg-white hover:shadow-sm'
                  }
                `}
              >
                {/* Day Number */}
                <span className={`
                  text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full mb-1 transition-colors
                  ${isTodayDate 
                    ? 'bg-brand-DEFAULT text-white shadow-md shadow-brand-DEFAULT/30' 
                    : isSelected ? 'text-brand-text' : 'text-gray-700 dark:text-gray-300'}
                `}>
                  {dayObj.date.getDate()}
                </span>

                {/* Task Indicators (Dots) */}
                <div className="flex flex-wrap justify-center gap-0.5 px-1 w-full max-w-[2rem]">
                  {dayTasks.slice(0, 5).map((t, i) => (
                    <div 
                      key={i} 
                      className={`h-1 w-1 rounded-full ${getDotColor(t.category)}`} 
                    />
                  ))}
                  {dayTasks.length > 5 && <span className="h-1 w-1 rounded-full bg-gray-300"></span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Schedule List (Bottom) */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-4 px-2">
           <div className="flex items-baseline gap-2">
              <h3 className="text-lg font-bold text-brand-text">
                {selectedDate.getDate()} <span className="text-sm font-normal">日</span>
              </h3>
              <span className="text-xs font-bold text-gray-400 bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                周{WEEKDAYS[selectedDate.getDay()]}
              </span>
           </div>
           <span className="text-xs text-gray-400">{selectedTasks.length} 个任务</span>
        </div>

        <div className="space-y-3 px-1">
          {selectedTasks.length > 0 ? (
            selectedTasks.map(task => {
              const isDone = task.status === TaskStatus.Completed;
              const styles = getTaskStyles(task.category, isDone);
              
              return (
                <div key={task.id} className="group flex items-start animate-fade-in">
                   {/* Time Column (Simulated) */}
                   <div className="w-14 text-right pr-3 pt-3 text-xs font-bold text-gray-300 shrink-0">
                      全天
                   </div>
                   
                   {/* Task Card */}
                   <div className={`
                      flex-1 rounded-xl p-3 border border-l-4 transition-all active:scale-[0.98] shadow-sm
                      ${styles.container} ${styles.accent}
                   `}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className={`font-bold text-sm mb-2 ${styles.text}`}>
                             {task.title}
                          </h4>
                          <div className="flex flex-wrap gap-2 items-center">
                             <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${styles.tag}`}>
                                #{task.category}
                             </span>
                             {task.priority === 'High' && !isDone && (
                               <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                                 <span>🔥</span> 重要
                               </span>
                             )}
                          </div>
                        </div>
                        
                        {/* Status Icon */}
                        <div className={`
                          w-6 h-6 rounded-full border-2 flex items-center justify-center ml-3
                          ${isDone ? 'border-brand-DEFAULT bg-brand-DEFAULT' : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-slate-800'}
                        `}>
                          {isDone ? (
                             <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                             </svg>
                          ) : (
                             <div className={`w-2 h-2 rounded-full ${styles.tag.split(' ')[0]}`}></div>
                          )}
                        </div>
                      </div>
                   </div>
                </div>
              );
            })
          ) : (
             <div className="flex flex-col items-center justify-center py-12 opacity-60">
                <div className="w-20 h-20 bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-gray-100 dark:border-gray-700">
                   <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                   </svg>
                </div>
                <p className="text-sm text-gray-400 font-medium">这一天没有安排哦</p>
                <p className="text-xs text-gray-300 mt-1">好好休息，或者添加新计划</p>
             </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default CalendarView;