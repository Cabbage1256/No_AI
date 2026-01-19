
import React from 'react';
import { AIReviewResponse } from '../types';

interface AIFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: AIReviewResponse | null;
  isLoading: boolean;
  onActivateAI: () => void;
}

const AIFeedbackModal: React.FC<AIFeedbackModalProps> = ({ isOpen, onClose, review, isLoading, onActivateAI }) => {
  if (!isOpen) return null;

  const isMockResponse = review?.summary.includes("未配置") || review?.summary.includes("模拟回复") || review?.summary.includes("重新配置");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in transition-colors duration-300">
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 relative border border-white/60 dark:border-white/10">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="relative w-16 h-16 mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-100 dark:border-emerald-900/30"></div>
              <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-[#2D4F1E] dark:text-gray-300 font-bold tracking-widest animate-pulse">Deepseek 正在分析中...</p>
          </div>
        ) : review ? (
          <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-black text-[#2D4F1E] dark:text-white font-calligraphy tracking-wider">今日总结</h2>
              <div className={`px-4 py-1.5 rounded-full text-white font-black text-sm shadow-md
                ${review.score >= 80 ? 'bg-emerald-500' : review.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}>
                得分: {review.score}
              </div>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-6 mb-8 border border-emerald-100 dark:border-emerald-900/30 relative">
              <p className="text-[#2D4F1E] dark:text-emerald-100 italic text-sm leading-relaxed text-justify">
                "{review.summary}"
              </p>
              {isMockResponse && (
                <button 
                  onClick={onActivateAI}
                  className="mt-4 w-full bg-[#2D4F1E] text-white py-2 rounded-xl text-xs font-bold shadow-lg active:scale-95 transition-all"
                >
                  配置 AI 服务
                </button>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-2">改进建议</h3>
              {review.suggestions.map((s, i) => (
                <div key={i} className="flex items-start group">
                  <span className="flex-shrink-0 w-6 h-6 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 rounded-full flex items-center justify-center text-xs font-black mr-3 shadow-sm transition-transform group-hover:scale-110">
                    {i + 1}
                  </span>
                  <p className="text-sm font-bold text-gray-600 dark:text-gray-300 pt-0.5">{s}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-10 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
              <p className="text-[10px] text-gray-300 dark:text-gray-600 flex items-center justify-center gap-2 font-bold tracking-widest">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                Powered by Deepseek-v3.1
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-rose-500 font-bold mb-4">加载失败，请检查网络</p>
            <button onClick={onActivateAI} className="bg-gray-100 px-6 py-2 rounded-xl text-xs font-bold text-gray-600">重试配置</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIFeedbackModal;
