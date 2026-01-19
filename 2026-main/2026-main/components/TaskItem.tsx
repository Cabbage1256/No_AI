import React from 'react';
import { Task, TaskStatus } from '../types';
import ProgressBar from './ProgressBar';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (id: string) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleStatus }) => {
  const isCompleted = task.status === TaskStatus.Completed;

  return (
    <div className="flex items-center bg-white/80 dark:bg-slate-900/70 backdrop-blur-md p-4 rounded-xl mb-3 shadow-sm border border-white/40 dark:border-white/10 transition-colors duration-300">
      {/* Icon/Category Indicator */}
      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 text-white font-bold text-sm shrink-0
        ${task.priority === 'High' ? 'bg-rose-400' : task.priority === 'Medium' ? 'bg-amber-400' : 'bg-blue-400'}`}>
        {task.category.substring(0, 1)}
      </div>

      <div className="flex-1 mr-3">
        <h4 className={`text-sm font-bold text-gray-800 dark:text-gray-100 ${isCompleted ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
          {task.title}
        </h4>
        <div className="mt-1">
          <ProgressBar 
            progress={isCompleted ? 100 : task.progress} 
            colorClass={isCompleted ? "bg-green-400" : "bg-blue-400"} 
            heightClass="h-1.5"
          />
        </div>
        <div className="flex justify-between mt-1 text-[10px] text-gray-500 dark:text-gray-400">
           <span>{task.category}</span>
           <span>{isCompleted ? '已完成' : `${task.progress}%`}</span>
        </div>
      </div>

      {/* Checkbox */}
      <button 
        onClick={() => onToggleStatus(task.id)}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
          ${isCompleted ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800'}`}
      >
        {isCompleted && (
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
    </div>
  );
};

export default TaskItem;