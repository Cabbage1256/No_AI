import React from 'react';
import { Task, Goal, TaskStatus } from '../types';

interface StatsViewProps {
  tasks: Task[];
  goals: Goal[];
}

const StatsView: React.FC<StatsViewProps> = ({ tasks, goals }) => {
  const completedTasks = tasks.filter(t => t.status === TaskStatus.Completed);
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  
  // Categorization
  const categories = Array.from(new Set(tasks.map(t => t.category)));
  const catStats = categories.map(cat => {
    const catTasks = tasks.filter(t => t.category === cat);
    const catDone = catTasks.filter(t => t.status === TaskStatus.Completed).length;
    return { name: cat, total: catTasks.length, done: catDone };
  });

  // Weekly simulated data (Mon-Sun)
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const activityData = [45, 80, 55, 90, 70, 40, 60]; // Mock activity %

  return (
    <div className="pb-32 animate-fade-in px-1">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-brand-text font-calligraphy tracking-wider">成就看板</h2>
        <div className="bg-white/40 backdrop-blur-md px-3 py-1 rounded-full border border-brand-light">
          <span className="text-xs font-bold text-brand-DEFAULT">本周统计</span>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="glass-card rounded-3xl p-6 mb-6 shadow-sm border border-brand-light relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-brand-light rounded-full opacity-30 blur-xl"></div>
        <div className="flex items-end justify-between relative z-10">
          <div>
            <p className="text-xs font-bold text-brand-text/60 mb-1 uppercase tracking-widest">总体完成率</p>
            <h3 className="text-5xl font-black text-brand-DEFAULT tabular-nums">{completionRate}%</h3>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-brand-text/60 mb-1 uppercase">累计任务</p>
            <p className="text-xl font-bold text-brand-text">{tasks.length}</p>
          </div>
        </div>
        <div className="mt-6 h-3 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-brand-DEFAULT transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(111,143,123,0.3)]"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Task Distribution (Bar Chart) */}
      <div className="glass-card rounded-3xl p-6 mb-6 shadow-sm border border-brand-light">
        <h3 className="text-sm font-bold text-brand-text mb-6 flex items-center gap-2">
          <span className="w-1.5 h-4 bg-brand-DEFAULT rounded-full"></span>
          科目分布
        </h3>
        <div className="space-y-4">
          {catStats.map(cat => (
            <div key={cat.name}>
              <div className="flex justify-between text-xs font-bold text-gray-500 mb-1.5 px-1">
                <span>{cat.name}</span>
                <span>{cat.done}/{cat.total}</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-DEFAULT opacity-70 transition-all duration-1000 ease-out rounded-full"
                  style={{ width: `${cat.total > 0 ? (cat.done / cat.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
          {catStats.length === 0 && <p className="text-center py-4 text-xs text-gray-400">暂无科目数据</p>}
        </div>
      </div>

      {/* Activity Chart (SVG Line) */}
      <div className="glass-card rounded-3xl p-6 shadow-sm border border-brand-light">
        <h3 className="text-sm font-bold text-brand-text mb-6 flex items-center gap-2">
          <span className="w-1.5 h-4 bg-orange-400 rounded-full"></span>
          本周专注趋势
        </h3>
        <div className="h-40 flex items-end justify-between gap-1 px-1">
           {activityData.map((val, i) => (
             <div key={i} className="flex-1 flex flex-col items-center group">
               <div 
                 className="w-full max-w-[12px] bg-brand-DEFAULT/40 group-hover:bg-brand-DEFAULT rounded-full transition-all duration-500 relative"
                 style={{ height: `${val}%` }}
               >
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 text-[10px] font-bold text-brand-DEFAULT transition-opacity">
                    {val}%
                  </div>
               </div>
               <span className="text-[10px] text-gray-400 mt-3 font-bold">{days[i]}</span>
             </div>
           ))}
        </div>
      </div>

      <div className="mt-8 text-center px-4">
         <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
           "积土成山，风雨兴焉；积水成渊，蛟龙生焉。" <br/>
           你的一点一滴进步，AI 助手都为你精准记录。
         </p>
      </div>
    </div>
  );
};

export default StatsView;