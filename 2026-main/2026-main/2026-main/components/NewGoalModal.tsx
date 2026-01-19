import React, { useState } from 'react';
import { Goal } from '../types';

interface NewGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: Omit<Goal, 'id' | 'daysLeft' | 'progress' | 'tasks'>) => void;
}

const NewGoalModal: React.FC<NewGoalModalProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [deadline, setDeadline] = useState(new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]);
  const [color, setColor] = useState('bg-emerald-500');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    // Calculate total days
    const start = new Date(startDate);
    const end = new Date(deadline);
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));

    onSave({
      title,
      description,
      startDate,
      deadline,
      totalDays: totalDays > 0 ? totalDays : 1,
      color,
    });
    
    // Reset
    setTitle('');
    setDescription('');
    onClose();
  };

  const colors = [
    { class: 'bg-emerald-500', label: '深绿' },
    { class: 'bg-teal-500', label: '青色' },
    { class: 'bg-green-600', label: '绿色' },
    { class: 'bg-cyan-600', label: '蓝色' },
    { class: 'bg-lime-600', label: '草绿' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-3xl shadow-2xl p-6 relative border border-white/20">
        <h3 className="text-xl font-bold text-brand-text dark:text-white mb-6">🚩 制定新计划</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">计划名称</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 border-transparent focus:border-brand-DEFAULT focus:outline-none text-gray-800 dark:text-white"
              placeholder="例如：考研数学一轮复习"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">描述/备注</label>
            <input 
              type="text" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 border-transparent focus:border-brand-DEFAULT focus:outline-none text-gray-800 dark:text-white"
              placeholder="简要描述目标..."
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">开始日期</label>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-2 rounded-xl bg-gray-50 dark:bg-slate-700/50 text-gray-800 dark:text-white text-sm"
                />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase">截止日期</label>
                <input 
                  type="date" 
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full p-2 rounded-xl bg-gray-50 dark:bg-slate-700/50 text-gray-800 dark:text-white text-sm"
                />
             </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase">主题颜色</label>
             <div className="flex justify-between">
                {colors.map((c) => (
                  <button
                    key={c.class}
                    type="button"
                    onClick={() => setColor(c.class)}
                    className={`w-8 h-8 rounded-full ${c.class} transition-transform ${color === c.class ? 'scale-125 ring-2 ring-offset-2 ring-gray-300 dark:ring-gray-600' : 'opacity-70 hover:opacity-100'}`}
                  />
                ))}
             </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 transition-colors"
            >
              取消
            </button>
            <button 
              type="submit"
              className="px-6 py-2 text-sm bg-brand-DEFAULT text-white rounded-xl shadow-lg shadow-brand-DEFAULT/30 font-bold active:scale-95 transition-transform"
            >
              创建计划
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewGoalModal;