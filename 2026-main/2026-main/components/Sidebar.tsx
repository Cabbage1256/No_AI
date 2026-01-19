import React, { useRef } from 'react';
import { AppTheme } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  themes: AppTheme[];
  currentThemeId: string;
  onThemeSelect: (theme: AppTheme) => void;
  onBackgroundImageChange: (file: File) => void;
  onTriggerAI: (type: 'daily' | 'weekly' | 'encouragement') => void;
  onUploadAudio: (type: 'bgm' | 'click' | 'complete', files: FileList) => void;
  audioCounts: { bgm: number; click: number; complete: number };
  // New props for transparency
  glassOpacity: number;
  onOpacityChange: (value: number) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose, 
  themes,
  currentThemeId,
  onThemeSelect,
  onBackgroundImageChange, 
  onTriggerAI,
  onUploadAudio,
  audioCounts,
  glassOpacity,
  onOpacityChange
}) => {
  const bgInputRef = useRef<HTMLInputElement>(null);
  const bgmAudioRef = useRef<HTMLInputElement>(null);
  const clickAudioRef = useRef<HTMLInputElement>(null);
  const completeAudioRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onBackgroundImageChange(file);
    }
  };

  const handleAudioUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'bgm' | 'click' | 'complete') => {
    if (event.target.files && event.target.files.length > 0) {
      onUploadAudio(type, event.target.files);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} border-r border-white/20 dark:border-white/5`}>
        
        <div className="p-6 h-full flex flex-col overflow-y-auto no-scrollbar">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">功能菜单</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Section 0: Theme Selection */}
          <div className="mb-6">
             <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">国风主题</h3>
             <div className="grid grid-cols-1 gap-3">
                {themes.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => onThemeSelect(theme)}
                    className={`flex items-center p-2 rounded-xl border transition-all ${
                      currentThemeId === theme.id 
                        ? 'border-gray-400 bg-gray-50 dark:bg-white/5 shadow-sm' 
                        : 'border-transparent hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg shadow-sm flex-shrink-0 mr-3 overflow-hidden grid grid-cols-2">
                       <div style={{ backgroundColor: theme.colors.default }} className="h-full"></div>
                       <div style={{ backgroundColor: theme.colors.light }} className="h-full"></div>
                    </div>
                    <div className="text-left">
                       <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{theme.name}</p>
                       <div className="flex gap-1 mt-1">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.default }}></span>
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.text }}></span>
                          <span className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: theme.colors.light }}></span>
                       </div>
                    </div>
                    {currentThemeId === theme.id && (
                       <div className="ml-auto text-gray-500">
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                       </div>
                    )}
                  </button>
                ))}
             </div>
          </div>

          {/* Section 1: Visual Adjustments (New) */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">视觉调整</h3>
            
            {/* Opacity Slider */}
            <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4 border border-gray-100 dark:border-white/5">
              <div className="flex justify-between items-center mb-2">
                 <span className="text-sm font-bold text-gray-700 dark:text-gray-300">卡片透明度</span>
                 <span className="text-xs font-mono text-gray-500">{(glassOpacity * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" 
                min="0.2" 
                max="1.0" 
                step="0.05"
                value={glassOpacity}
                onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-DEFAULT"
              />
              <p className="text-[10px] text-gray-400 mt-2">调整背景透明度，让界面更具空气感。</p>
            </div>
          </div>

          {/* Section 2: Personalization */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">个性化</h3>
            
            <button 
              onClick={() => bgInputRef.current?.click()}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="font-medium text-sm">更换背景壁纸</span>
            </button>
            <input 
              type="file" 
              ref={bgInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          {/* Section 3: Audio Studio */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">声音工坊</h3>
            <div className="space-y-2">
              <button 
                onClick={() => bgmAudioRef.current?.click()}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 flex items-center justify-center bg-indigo-100 text-indigo-600 rounded-lg text-xs">♫</span>
                  <span className="font-medium text-sm">背景音乐</span>
                </div>
                <span className="text-xs text-gray-400">{audioCounts.bgm}首</span>
              </button>
              <input type="file" ref={bgmAudioRef} className="hidden" accept="audio/*" multiple onChange={(e) => handleAudioUpload(e, 'bgm')} />

              <button 
                onClick={() => clickAudioRef.current?.click()}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 flex items-center justify-center bg-amber-100 text-amber-600 rounded-lg text-xs">👆</span>
                  <span className="font-medium text-sm">点击音效</span>
                </div>
                <span className="text-xs text-gray-400">{audioCounts.click}首</span>
              </button>
              <input type="file" ref={clickAudioRef} className="hidden" accept="audio/*" multiple onChange={(e) => handleAudioUpload(e, 'click')} />

              <button 
                onClick={() => completeAudioRef.current?.click()}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 flex items-center justify-center bg-green-100 text-green-600 rounded-lg text-xs">✨</span>
                  <span className="font-medium text-sm">完成音效</span>
                </div>
                <span className="text-xs text-gray-400">{audioCounts.complete}首</span>
              </button>
              <input type="file" ref={completeAudioRef} className="hidden" accept="audio/*" multiple onChange={(e) => handleAudioUpload(e, 'complete')} />
            </div>
          </div>

          {/* Section 4: AI Lab */}
          <div className="mb-8">
            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">Deepseek 实验室</h3>
            <div className="space-y-2">
              <button 
                onClick={() => { onTriggerAI('daily'); onClose(); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 transition-colors"
              >
                <span className="w-6 h-6 flex items-center justify-center bg-blue-100 text-blue-600 rounded-lg text-xs">日</span>
                <span className="font-medium text-sm">今日复盘</span>
              </button>

              <button 
                onClick={() => { onTriggerAI('weekly'); onClose(); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 transition-colors"
              >
                <span className="w-6 h-6 flex items-center justify-center bg-emerald-100 text-emerald-600 rounded-lg text-xs">周</span>
                <span className="font-medium text-sm">本周总结</span>
              </button>

              <button 
                onClick={() => { onTriggerAI('encouragement'); onClose(); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 transition-colors"
              >
                <span className="w-6 h-6 flex items-center justify-center bg-pink-100 text-pink-600 rounded-lg text-xs">♥</span>
                <span className="font-medium text-sm">给我鼓励</span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-auto">
             <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 text-white shadow-lg">
                <p className="font-bold text-sm mb-1">YuruPlan Pro</p>
                <p className="text-xs opacity-80 mb-3">调整透明度，打造你的专属书桌。</p>
             </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Sidebar;