import { Task, TaskStatus, Goal } from './types';

// Updated to a Clean Nature / Greenery style image to match the new theme
export const BACKGROUND_IMAGE_URL = "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=2527&auto=format&fit=crop"; 

const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const INITIAL_TASKS: Task[] = [
  {
    id: 't1',
    title: '复习微积分第三章',
    category: '数学',
    dueDate: formatDate(today),
    status: TaskStatus.Completed,
    progress: 100,
    priority: 'High',
    goalId: 'g1'
  },
  {
    id: 't2',
    title: '背诵 50 个考研单词',
    category: '英语',
    dueDate: formatDate(today),
    status: TaskStatus.Pending,
    progress: 20,
    priority: 'Medium',
    goalId: 'g2'
  },
  {
    id: 't3',
    title: '撰写现代文学论文大纲',
    category: '专业课',
    dueDate: formatDate(today),
    status: TaskStatus.InProgress,
    progress: 60,
    priority: 'High',
    goalId: 'g3'
  },
  {
    id: 't4',
    title: '线性代数习题集',
    category: '数学',
    dueDate: formatDate(today),
    status: TaskStatus.Pending,
    progress: 0,
    priority: 'Medium',
    goalId: 'g1'
  }
];

// Helper to calculate start date based on deadline and duration roughly for mock data
const getStartDate = (deadlineStr: string, days: number) => {
  const d = new Date(deadlineStr);
  d.setDate(d.getDate() - days);
  return formatDate(d);
};

export const INITIAL_GOALS: Goal[] = [
  {
    id: 'g1',
    title: '考研数学强化计划',
    description: '完成所有微积分和代数复习',
    startDate: getStartDate('2024-12-25', 120),
    deadline: '2024-12-25',
    totalDays: 120,
    daysLeft: 42,
    progress: 65,
    tasks: ['t1', 't4'],
    color: 'bg-emerald-500' // Updated to green
  },
  {
    id: 'g2',
    title: '英语词汇突破',
    description: '掌握 3000 个核心词汇',
    startDate: getStartDate('2024-11-30', 90),
    deadline: '2024-11-30',
    totalDays: 90,
    daysLeft: 18,
    progress: 80,
    tasks: ['t2'],
    color: 'bg-teal-500' // Updated to teal
  },
  {
    id: 'g3',
    title: '专业课阅读',
    description: '阅读主要参考书目',
    startDate: getStartDate('2025-01-15', 150),
    deadline: '2025-01-15',
    totalDays: 150,
    daysLeft: 60,
    progress: 45,
    tasks: ['t3'],
    color: 'bg-green-600' // Updated to green
  }
];