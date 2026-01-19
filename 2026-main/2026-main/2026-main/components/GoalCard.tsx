import React from 'react';
import { Goal } from '../types';
import ProgressBar from './ProgressBar';

interface GoalCardProps {
  goal: Goal;
  onClick: () => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ goal, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-white/50 dark:border-white/10 mb-4 active:scale-95 transition-all duration-300 cursor-pointer"
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{goal.title}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{goal.description}</p>
        </div>
        <div className="bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-300 text-xs font-bold px-2 py-1 rounded-lg">
          剩余 {goal.daysLeft} 天
        </div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>当前进度</span>
          <span>{goal.progress}%</span>
        </div>
        <ProgressBar progress={goal.progress} colorClass={goal.color} />
      </div>
    </div>
  );
};

export default GoalCard;