
import React, { useState, useEffect, useRef } from 'react';
import { BACKGROUND_IMAGE_URL, INITIAL_GOALS, INITIAL_TASKS } from './constants';
import { Task, Goal, TaskStatus, AIReviewResponse, AppTheme } from './types';
import TaskItem from './components/TaskItem';
import GanttChart from './components/GanttChart';
import AIFeedbackModal from './components/AIFeedbackModal';
import Sidebar from './components/Sidebar';
import NewTaskModal from './components/NewTaskModal';
import NewGoalModal from './components/NewGoalModal';
import FocusView from './components/FocusView';
import CalendarView from './components/CalendarView';
import StatsView from './components/StatsView';
import { generateAIAnalysis } from './services/geminiService';

// Removed the explicit Window interface augmentation for aistudio to resolve the 
// "All declarations of 'aistudio' must have identical modifiers" error.
// The environment already provides these types globally.

enum Tab {
  Dashboard = 'DASHBOARD',
  Calendar = 'CALENDAR',
  Focus = 'FOCUS', 
  Gantt = 'GANTT',
  Stats = 'STATS',
  Profile = 'PROFILE'
}

type AudioType = 'bgm' | 'click' | 'complete';

const PRESET_AVATARS = [
  'https://i1.hdslb.com/bfs/new_dyn/53c9ab8c1f79c14c3ddff0aaf719a74d580598816.jpg@270w_360h_1s.avif',
  'https://i1.hdslb.com/bfs/new_dyn/6024abb9f0e2e58fb6b000d122cb2a921513413920.jpg@480w_270h_1s.avif',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Coco',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Bella'
];

const APP_THEMES: AppTheme[] = [
  {
    id: 'green',
    name: '芦汀初雪',
    colors: {
      default: '#6F8F7B', 
      light: '#E6F3EE',
      hover: '#5A7865',
      text: '#2C4A3E',
      gradientFrom: '#F5F9F8',
      gradientTo: '#D1E8E0',
      cardFrom: '#6F8F7B',
      cardVia: '#527863',
      cardTo: '#3D5C4E'
    }
  },
  {
    id: 'blue',
    name: '远山素影',
    colors: {
      default: '#6488A5', 
      light: '#EFF6FA',
      hover: '#4A6A85',
      text: '#374B5C',
      gradientFrom: '#F6F8FC',
      gradientTo: '#C8D9EB',
      cardFrom: '#6488A5',
      cardVia: '#4F7291',
      cardTo: '#374B5C'
    }
  },
  {
    id: 'pink',
    name: '桃枝照水',
    colors: {
      default: '#DB8590', 
      light: '#FFF0F3',
      hover: '#C26A74',
      text: '#8F3D47',
      gradientFrom: '#FFFAFB',
      gradientTo: '#FADADD',
      cardFrom: '#DB8590',
      cardVia: '#C76B76',
      cardTo: '#8F3D47'
    }
  },
  {
    id: 'dream',
    name: '霓裳羽衣',
    colors: {
      default: '#8B5CF6', 
      light: '#F3E8FF',
      hover: '#7C3AED',
      text: '#4C1D95',
      gradientFrom: '#E0E7FF',
      gradientTo: '#FCE7F3',
      cardFrom: '#6366f1',
      cardVia: '#a855f7',
      cardTo: '#ec4899'
    }
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Dashboard);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<AppTheme>(APP_THEMES[0]);
  const [glassOpacity, setGlassOpacity] = useState<number>(0.85);
  const [bgImage, setBgImage] = useState<string>(BACKGROUND_IMAGE_URL);
  
  const [userInfo, setUserInfo] = useState({
    name: '同学',
    bio: '保持热爱，奔赴山海',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
  });
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReview, setAiReview] = useState<AIReviewResponse | null>(null);

  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  const [audioSources, setAudioSources] = useState<{
    bgm: string[];
    click: string[];
    complete: string[];
  }>({ bgm: [], click: [], complete: [] });

  const [lastAudioIndex, setLastAudioIndex] = useState<{
    bgm: number;
    click: number;
    complete: number;
  }>({ bgm: -1, click: -1, complete: -1 });

  const bgmPlayerRef = useRef<HTMLAudioElement | null>(null);
  const hasInteractedRef = useRef(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const c = currentTheme.colors;
    
    root.style.setProperty('--color-brand-default', c.default);
    root.style.setProperty('--color-brand-light', c.light);
    root.style.setProperty('--color-brand-hover', c.hover);
    root.style.setProperty('--color-brand-text', c.text);
    root.style.setProperty('--bg-gradient-from', c.gradientFrom);
    root.style.setProperty('--bg-gradient-to', c.gradientTo);
    root.style.setProperty('--color-card-from', c.cardFrom);
    root.style.setProperty('--color-card-via', c.cardVia);
    root.style.setProperty('--color-card-to', c.cardTo);
    root.style.setProperty('--glass-opacity', glassOpacity.toString());
  }, [currentTheme, glassOpacity]);

  const playRandomAudio = (type: AudioType) => {
    const sources = audioSources[type];
    if (sources.length === 0) return;
    const newIndex = getRandomIndex(sources.length, lastAudioIndex[type]);
    setLastAudioIndex(prev => ({ ...prev, [type]: newIndex }));
    const src = sources[newIndex];

    if (type === 'bgm') {
      if (!bgmPlayerRef.current) {
        bgmPlayerRef.current = new Audio();
        bgmPlayerRef.current.addEventListener('ended', () => playRandomAudio('bgm'));
      }
      bgmPlayerRef.current.src = src;
      bgmPlayerRef.current.volume = 0.3;
      bgmPlayerRef.current.play().catch(e => console.log("BGM error", e));
    } else {
      const sfx = new Audio(src);
      sfx.volume = type === 'click' ? 0.4 : 0.6;
      sfx.play().catch(e => console.log("SFX error", e));
    }
  };

  const getRandomIndex = (total: number, lastIndex: number): number => {
    if (total <= 1) return 0;
    let newIndex = Math.floor(Math.random() * total);
    while (newIndex === lastIndex) newIndex = Math.floor(Math.random() * total);
    return newIndex;
  };

  const handleUploadAudio = (type: AudioType, files: FileList) => {
    const newUrls = Array.from(files).map(file => URL.createObjectURL(file));
    setAudioSources(prev => ({ ...prev, [type]: [...prev[type], ...newUrls] }));
  };

  const handleInteraction = () => {
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      if (audioSources.bgm.length > 0 && bgmPlayerRef.current?.paused) playRandomAudio('bgm');
    }
  };

  const handleTabChange = (tab: Tab) => {
    playRandomAudio('click');
    setActiveTab(tab);
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const newStatus = t.status === TaskStatus.Completed ? TaskStatus.Pending : TaskStatus.Completed;
        if (newStatus === TaskStatus.Completed) playRandomAudio('complete');
        else playRandomAudio('click');
        return { ...t, status: newStatus, progress: newStatus === TaskStatus.Completed ? 100 : 0 };
      }
      return t;
    }));
  };

  const handleAddTask = (taskData: Omit<Task, 'id' | 'progress' | 'status' | 'goalId'>) => {
    setTasks(prev => [{ id: Date.now().toString(), ...taskData, status: TaskStatus.Pending, progress: 0 }, ...prev]);
    playRandomAudio('click');
  };
  
  const handleAddGoal = (goalData: Omit<Goal, 'id' | 'daysLeft' | 'progress' | 'tasks'>) => {
    setGoals(prev => [...prev, { id: `g-${Date.now()}`, ...goalData, daysLeft: goalData.totalDays, progress: 0, tasks: [] }]);
    playRandomAudio('click');
  };

  const handleActivateAI = async () => {
    try {
      // Cast window as any to safely access aistudio if the current environment's typings vary
      const aistudio = (window as any).aistudio;
      if (aistudio) {
        await aistudio.openSelectKey();
        // After key selection, assume success and re-trigger request
        if (isAIModalOpen) {
          handleAIRequest('daily');
        }
      }
    } catch (e) {
      console.error("Failed to activate AI:", e);
    }
  };

  const handleAIRequest = async (type: 'daily' | 'weekly' | 'encouragement') => {
    playRandomAudio('click');
    setIsAIModalOpen(true);
    setAiLoading(true);
    setAiReview(null);
    try {
      const review = await generateAIAnalysis(tasks, type);
      setAiReview(review);
    } catch (e: any) {
      console.error(e);
      // Reset and prompt for key if the project/key is missing or invalid
      if (e.message?.includes("Requested entity was not found")) {
        const aistudio = (window as any).aistudio;
        if (aistudio) {
          await aistudio.openSelectKey();
        }
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleBackgroundChange = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => e.target?.result && setBgImage(e.target.result as string);
    reader.readAsDataURL(file);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => ev.target?.result && setUserInfo(prev => ({ ...prev, avatar: ev.target.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handlePresetSelect = (url: string) => {
    setUserInfo(prev => ({ ...prev, avatar: url }));
    playRandomAudio('click');
  };

  const handleCustomUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customAvatarUrl.trim()) {
      setUserInfo(prev => ({ ...prev, avatar: customAvatarUrl }));
      playRandomAudio('click');
      setCustomAvatarUrl('');
      setShowUrlInput(false);
    }
  };

  const renderDashboard = () => (
    <div className="pb-24 animate-fade-in">
      <header className="flex justify-between items-center mb-6 pt-2">
        <div className="flex items-center gap-3 text-brand-text">
          <button onClick={() => { playRandomAudio('click'); setIsSidebarOpen(true); }} className="p-2 -ml-2 rounded-full hover:bg-white/20 transition-colors">
            <svg className="w-7 h-7 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h7" /></svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold font-calligraphy tracking-wider">你好，{userInfo.name}</h1>
            <p className="text-sm font-medium opacity-70">{userInfo.bio}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { playRandomAudio('click'); setIsDarkMode(!isDarkMode); }} className="w-10 h-10 rounded-full bg-white/50 backdrop-blur-md border border-brand-light flex items-center justify-center transition-transform active:scale-90">
            {isDarkMode ? <svg className="w-5 h-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg> : <svg className="w-5 h-5 text-brand-DEFAULT" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>}
          </button>
          <button onClick={() => handleTabChange(Tab.Profile)} className="w-10 h-10 rounded-full bg-white/50 border border-brand-light overflow-hidden transition-transform active:scale-90">
            <img src={userInfo.avatar} alt="Avatar" className="w-full h-full object-cover" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="glass-card p-4 rounded-2xl shadow-sm border border-brand-light/30 dark:border-white/10 transition-all">
          <p className="text-xs text-brand-text/60 dark:text-gray-400 mb-1 font-bold">已完成任务</p>
          <div className="flex items-baseline gap-1">
             <span className="text-2xl font-bold text-brand-DEFAULT dark:text-gray-100">{tasks.filter(t => t.status === TaskStatus.Completed).length}</span>
             <span className="text-sm text-brand-text/50 dark:text-gray-500">/ {tasks.length}</span>
          </div>
        </div>
        <div className="glass-card p-4 rounded-2xl shadow-sm border border-brand-light/30 dark:border-white/10 transition-all">
          <p className="text-xs text-brand-text/60 dark:text-gray-400 mb-1 font-bold">专注时长</p>
          <span className="text-2xl font-bold text-brand-DEFAULT dark:text-gray-100">4.5</span>
          <span className="text-sm text-brand-text/50 dark:text-gray-500 ml-1">小时</span>
        </div>
      </div>

      <div className="mb-6">
        <button onClick={() => handleAIRequest('encouragement')} className="w-full relative overflow-hidden p-6 rounded-[2rem] shadow-xl group active:scale-[0.98] transition-all">
          <div className="absolute inset-0 z-0 transition-transform group-hover:scale-110 duration-700" style={{ background: 'linear-gradient(135deg, var(--color-card-from), var(--color-card-via), var(--color-card-to))' }}></div>
          <div className="absolute inset-0 opacity-20 z-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
          <div className="relative z-10 flex items-center justify-between text-white">
            <div className="flex items-center gap-4 text-left">
              <div className="bg-white/20 backdrop-blur-md p-3 rounded-full border border-white/30 group-hover:rotate-12 transition-transform"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg></div>
              <div><h3 className="text-xl font-bold font-calligraphy tracking-wider">今日能量补给</h3><p className="text-xs opacity-90 font-medium">✨ 点击获取专属鼓励</p></div>
            </div>
            <svg className="w-6 h-6 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </div>
        </button>
      </div>

      <div className="mb-4 flex justify-between items-center text-brand-text">
        <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold">今日任务</h2>
            <button onClick={() => { playRandomAudio('click'); setIsTaskModalOpen(true); }} className="bg-brand-light hover:bg-white text-brand-DEFAULT rounded-lg p-1 border border-brand-DEFAULT/20 transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg></button>
        </div>
        <span className="text-xs bg-white/40 dark:bg-black/30 backdrop-blur-md px-2 py-1 rounded font-medium">{new Date().toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric'})}</span>
      </div>
      
      <div className="space-y-2">
        {tasks.map(task => <TaskItem key={task.id} task={task} onToggleStatus={toggleTaskStatus} />)}
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="pb-24 animate-fade-in pt-6">
       <div className="flex items-center mb-8">
            <button onClick={() => handleTabChange(Tab.Dashboard)} className="bg-white/40 p-2 rounded-full text-brand-text hover:bg-white/60 transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
            <h2 className="text-2xl font-bold text-brand-text ml-4">个人中心</h2>
        </div>
        <div className="glass-card rounded-[2.5rem] p-8 shadow-2xl border border-white/50 dark:border-white/10 max-w-md mx-auto transition-all">
            <div className="flex flex-col items-center mb-8">
                 <div className="w-28 h-28 rounded-full bg-white border-4 border-brand-light overflow-hidden shadow-xl mb-4"><img src={userInfo.avatar} alt="Avatar" className="w-full h-full object-cover" /></div>
                 <div className="flex items-center gap-2 mb-4">
                    <button onClick={() => avatarInputRef.current?.click()} className="text-xs text-brand-DEFAULT font-bold px-4 py-2 bg-brand-light rounded-full hover:bg-brand-light/80 transition-all">上传头像</button>
                    <button onClick={() => { setShowUrlInput(!showUrlInput); playRandomAudio('click'); }} className="text-xs text-gray-500 font-bold px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 transition-all">{showUrlInput ? '取消' : '网络链接'}</button>
                 </div>
                 <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarFileChange} />
                 {showUrlInput && <form onSubmit={handleCustomUrlSubmit} className="w-full mb-4 flex gap-2 animate-fade-in"><input type="text" placeholder="链接..." value={customAvatarUrl} onChange={(e) => setCustomAvatarUrl(e.target.value)} className="flex-1 p-2 rounded-lg bg-gray-50 border border-brand-light focus:outline-none text-xs" /><button type="submit" className="px-3 py-1 bg-brand-DEFAULT text-white text-xs font-bold rounded-lg">确认</button></form>}
                 <div className="w-full"><div className="flex justify-center gap-3 flex-wrap">{PRESET_AVATARS.map((url, i) => <button key={i} onClick={() => handlePresetSelect(url)} className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all ${userInfo.avatar === url ? 'border-brand-DEFAULT scale-110' : 'border-transparent'}`}><img src={url} alt={`Preset ${i}`} className="w-full h-full object-cover" /></button>)}</div></div>
            </div>
            <div className="space-y-5 text-left">
                 <div><label className="block text-xs font-bold text-gray-400 mb-2 uppercase">昵称</label><input type="text" value={userInfo.name} onChange={e => setUserInfo({...userInfo, name: e.target.value})} className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-brand-DEFAULT outline-none transition-all" /></div>
                 <div><label className="block text-xs font-bold text-gray-400 mb-2 uppercase">签名</label><textarea value={userInfo.bio} onChange={e => setUserInfo({...userInfo, bio: e.target.value})} rows={3} className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-brand-DEFAULT outline-none transition-all resize-none" /></div>
                 <button onClick={() => { playRandomAudio('complete'); setActiveTab(Tab.Dashboard); }} className="w-full bg-brand-DEFAULT text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-brand-DEFAULT/30 transition-all mt-4">保存修改</button>
            </div>
        </div>
    </div>
  );

  return (
    <div className={`${isDarkMode ? 'dark' : ''} transition-all duration-500`} onClick={handleInteraction}>
      <div className="relative min-h-screen overflow-hidden font-sans bg-white/50">
        <div className="fixed inset-0 bg-cover bg-center bg-no-repeat z-0 transition-opacity duration-700 opacity-25" style={{ backgroundImage: `url(${bgImage})` }} />
        <main className="relative z-10 h-screen overflow-y-auto px-6 pt-10 no-scrollbar">
          {activeTab === Tab.Dashboard && renderDashboard()}
          {activeTab === Tab.Focus && <FocusView onPlaySound={playRandomAudio} />} 
          {activeTab === Tab.Gantt && <div className="pb-24 animate-fade-in"><GanttChart goals={goals} onAddClick={() => { playRandomAudio('click'); setIsGoalModalOpen(true); }} /></div>}
          {activeTab === Tab.Calendar && <div className="pb-24 animate-fade-in"><CalendarView tasks={tasks} goals={goals} /></div>}
          {activeTab === Tab.Stats && <StatsView tasks={tasks} goals={goals} />}
          {activeTab === Tab.Profile && renderProfile()}
        </main>

        {activeTab !== Tab.Profile && (
          <nav className="fixed bottom-6 left-6 right-6 glass-card rounded-2xl shadow-xl z-20 h-16 flex items-center justify-around border border-white/40 dark:border-white/10 px-2 transition-all">
            {[Tab.Dashboard, Tab.Focus, Tab.Gantt, Tab.Calendar, Tab.Stats].map((tab, idx) => (
              <button key={tab} onClick={() => handleTabChange(tab)} className={`flex flex-col items-center justify-center w-10 h-10 rounded-xl transition-all ${activeTab === tab ? 'text-brand-DEFAULT bg-brand-light/50 dark:bg-brand-DEFAULT/20' : 'text-gray-400 hover:text-gray-500'}`}>
                {idx === 0 && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>}
                {idx === 1 && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                {idx === 2 && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
                {idx === 3 && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>}
                {idx === 4 && <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>}
              </button>
            ))}
          </nav>
        )}
        
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} themes={APP_THEMES} currentThemeId={currentTheme.id} onThemeSelect={setCurrentTheme} onBackgroundImageChange={handleBackgroundChange} onTriggerAI={handleAIRequest} onUploadAudio={handleUploadAudio} audioCounts={{ bgm: audioSources.bgm.length, click: audioSources.click.length, complete: audioSources.complete.length }} glassOpacity={glassOpacity} onOpacityChange={setGlassOpacity} />
        <NewTaskModal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} onSave={handleAddTask} />
        <NewGoalModal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} onSave={handleAddGoal} />
        <AIFeedbackModal isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} review={aiReview} isLoading={aiLoading} onActivateAI={handleActivateAI} />
      </div>
    </div>
  );
};

export default App;
