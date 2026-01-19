
import React from 'react';
import { Goal } from '../types';

interface GanttChartProps {
  goals: Goal[];
  onAddClick: () => void;
}

const GanttChart: React.FC<GanttChartProps> = ({ goals, onAddClick }) => {
  // 1. Month labels for the top grid header
  const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  
  // Display current goals (max 10 for a cleaner scrollable list)
  const displayGoals = goals;

  // Helper: Convert date string to percentage of a year (365 days)
  const getTimelinePos = (dateStr: string) => {
    const date = new Date(dateStr);
    const dayOfYear = (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 24 / 60 / 60 / 1000;
    return (dayOfYear / 365) * 100;
  };

  const getTimelineWidth = (startStr: string, endStr: string) => {
    return Math.max(8, getTimelinePos(endStr) - getTimelinePos(startStr));
  };

  return (
    <div className="flex flex-col h-full space-y-4 animate-fade-in pb-16 px-1">
      
      {/* --- MINIMAL HEADER --- */}
      <div className="flex justify-between items-center py-2">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-6 bg-[#2D4F1E] rounded-full"></div>
          <h3 className="text-xl font-bold text-[#2D4F1E]">学年进度甘特图</h3>
        </div>
        <button 
          onClick={onAddClick}
          className="bg-[#2D4F1E] hover:bg-[#1A3012] text-white px-5 py-2 rounded-md font-bold text-xs shadow-md transition-all active:scale-95"
        >
          + 录入新规划
        </button>
      </div>

      {/* --- GANTT GRID: BUSINESS TEMPLATE STYLE --- */}
      <div className="bg-white border border-gray-200 shadow-[0_10px_30px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col">
        
        {/* Months Row */}
        <div className="flex h-12">
          <div className="w-40 flex-shrink-0 bg-[#1A3012] flex items-center px-4 border-r border-white/10">
             <span className="text-white text-[9px] font-black tracking-widest uppercase opacity-40">Timeline</span>
          </div>
          <div className="flex-1 bg-[#2D4F1E] grid grid-cols-12">
            {months.map((m, i) => (
              <div key={i} className="flex items-center justify-center border-l border-white/10 text-white text-[10px] font-bold">
                {m}
              </div>
            ))}
          </div>
        </div>

        {/* Task Rows */}
        <div className="flex flex-col relative min-h-[400px]">
           {/* Vertical Grid Lines */}
           <div className="absolute inset-0 pointer-events-none grid grid-cols-12 pl-40">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="border-r border-[#2D4F1E]/5"></div>
              ))}
           </div>

           {displayGoals.map((goal, index) => {
             const leftPos = getTimelinePos(goal.startDate);
             const barWidth = getTimelineWidth(goal.startDate, goal.deadline);
             const isEven = index % 2 === 0;

             return (
               <div key={goal.id} className={`flex h-14 border-b border-gray-100 ${isEven ? 'bg-gray-50/30' : 'bg-white'} relative group`}>
                  
                  {/* Left Column: Project Name */}
                  <div className="w-40 flex-shrink-0 flex items-center px-4 bg-inherit z-10 border-r border-gray-100 shadow-[2px_0_10px_rgba(0,0,0,0.01)]">
                    <span className="text-[12px] font-bold text-[#2D4F1E] leading-tight">
                      {goal.title}
                    </span>
                  </div>

                  {/* Right Column: Bars */}
                  <div className="flex-1 relative my-auto h-full flex items-center px-2">
                    <div 
                      className="relative h-6 flex items-center"
                      style={{ left: `${leftPos}%`, width: `${barWidth}%`, minWidth: '50px' }}
                    >
                      {/* Planned Bar */}
                      <div className="absolute inset-0 bg-[#DAE5DD] rounded-full"></div>
                      
                      {/* Completed Bar */}
                      <div 
                        className="absolute inset-y-0 left-0 bg-[#2D4F1E] rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-1 shadow-sm"
                        style={{ width: `${goal.progress}%` }}
                      >
                         {/* Checkmark */}
                         {goal.progress > 5 && (
                           <div className="w-3.5 h-3.5 bg-white rounded-full flex items-center justify-center border-2 border-[#2D4F1E] shadow-sm z-10">
                              <svg className="w-2 h-2 text-[#2D4F1E]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={6}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                           </div>
                         )}
                      </div>

                      {/* Info Label */}
                      <div className="absolute left-full ml-4 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                         <span className="text-[10px] font-bold text-[#2D4F1E]/60 bg-white px-2 py-0.5 rounded border border-gray-100 shadow-sm">
                           {goal.progress}%
                         </span>
                      </div>
                    </div>
                  </div>
               </div>
             );
           })}

           {displayGoals.length === 0 && (
             <div className="flex-1 flex flex-col items-center justify-center py-24 opacity-20">
                <p className="text-[#2D4F1E] font-bold">暂无计划记录</p>
             </div>
           )}
        </div>
      </div>
      
      <p className="text-[10px] text-gray-400 text-center font-medium">
        * 提示：色条深色部分代表当前完成进度，勾选点标注当前阶段。
      </p>

    </div>
  );
};

export default GanttChart;
