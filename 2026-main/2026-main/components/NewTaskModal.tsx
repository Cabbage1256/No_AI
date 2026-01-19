import React, { useState } from 'react';
import { Task } from '../types';

interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'progress' | 'status' | 'goalId'>) => void;
}

const NewTaskModal: React.FC<NewTaskModalProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('其他');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    onSave({
      title,
      category,
      priority,
      dueDate: new Date().toISOString().split('T')[0] // Default to today
    });
    
    // Reset and close
    setTitle('');
    setCategory('其他');
    setPriority('Medium');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-3xl shadow-2xl p-6 relative border border-white/20">
        <h3 className="text-xl font-bold text-brand-text dark:text-white mb-6">✨ 新增计划</h3>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">任务名称</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 border-2 border-transparent focus:border-brand-DEFAULT focus:bg-white dark:focus:bg-slate-700 focus:outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400"
              placeholder="例如：背 20 个单词..."
              autoFocus
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">分类</label>
              <div className="relative">
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 border-none text-gray-800 dark:text-white appearance-none focus:ring-2 focus:ring-brand-DEFAULT"
                >
                  <option value="数学">数学</option>
                  <option value="英语">英语</option>
                  <option value="专业课">专业课</option>
                  <option value="政治">政治</option>
                  <option value="生活">生活</option>
                  <option value="其他">其他</option>
                </select>
                <div className="absolute right-3 top-3.5 pointer-events-none text-gray-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">优先级</label>
              <div className="relative">
                <select 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 border-none text-gray-800 dark:text-white appearance-none focus:ring-2 focus:ring-brand-DEFAULT"
                >
                  <option value="High">高 🔥</option>
                  <option value="Medium">中 ⚡</option>
                  <option value="Low">低 ☕</option>
                </select>
                <div className="absolute right-3 top-3.5 pointer-events-none text-gray-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-2">
            <button 
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              取消
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 text-sm bg-brand-DEFAULT text-white rounded-xl hover:shadow-lg hover:shadow-brand-DEFAULT/30 font-bold transition-all active:scale-95"
            >
              确认添加
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTaskModal;