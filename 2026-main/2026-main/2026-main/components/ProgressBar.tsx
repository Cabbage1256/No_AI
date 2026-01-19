import React from 'react';

interface ProgressBarProps {
  progress: number;
  colorClass?: string;
  heightClass?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  progress, 
  colorClass = "bg-blue-500", 
  heightClass = "h-2" 
}) => {
  return (
    <div className={`w-full bg-gray-200/50 dark:bg-gray-700/50 rounded-full ${heightClass} overflow-hidden`}>
      <div 
        className={`${heightClass} ${colorClass} rounded-full transition-all duration-500 ease-out`} 
        style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
      />
    </div>
  );
};

export default ProgressBar;