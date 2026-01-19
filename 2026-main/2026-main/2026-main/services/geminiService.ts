import { Task, AIReviewResponse } from "../types";

// 前端服务：调用后端 API，而不是直接调用 Deepseek API
export const generateAIAnalysis = async (
  tasks: Task[], 
  type: 'daily' | 'weekly' | 'encouragement'
): Promise<AIReviewResponse> => {
  
  try {
    // 调用后端 API route
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tasks, type }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      // 如果后端返回了错误响应，但包含了安全的 fallback 数据，使用它
      if (errorData.score !== undefined) {
        return errorData as AIReviewResponse;
      }
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data as AIReviewResponse;

  } catch (error: any) {
    console.error("AI Service Error:", error);
    
    // 返回安全的 fallback 响应
    if (type === 'encouragement') {
      return {
        score: 100,
        summary: "无论前路多么漫长，只要迈出步伐，就在通往星辰的路上。加油，同学！",
        suggestions: ["相信自己", "记得喝水休息"],
        tone: "encouraging"
      };
    }
    
    return {
      score: 85,
      summary: "AI 服务暂时无法连接。请检查网络或稍后重试。",
      suggestions: ["检查网络连接", "稍后重试"],
      tone: "neutral"
    };
  }
};
