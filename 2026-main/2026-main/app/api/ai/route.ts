import { NextRequest, NextResponse } from 'next/server';
import { Task, AIReviewResponse } from "@/types";

// 这个函数只在服务器端运行，API Key 不会暴露到客户端
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tasks, type }: { tasks: Task[]; type: 'daily' | 'weekly' | 'encouragement' } = body;

    // 从服务器端环境变量获取 API Key
    const apiKey = process.env.DEEPSEEK_API_KEY;
    
    if (!apiKey) {
      console.error("DEEPSEEK_API_KEY is not set in environment variables");
      return NextResponse.json(
        { 
          error: "API Key not configured",
          score: 85,
          summary: "AI 服务暂时无法连接。请检查服务器配置。",
          suggestions: ["检查服务器环境变量配置"],
          tone: "neutral"
        },
        { status: 500 }
      );
    }

    const taskSummary = tasks.map(t => 
      `- ${t.title} (${t.category}): ${t.status}, 进度: ${t.progress}%`
    ).join('\n');

    let systemMessage = "";
    if (type === 'daily') {
      systemMessage = `你是一位睿智的中国学长。请分析这名在读学生的今日任务。语气要专业、温暖且富有洞察力。`;
    } else if (type === 'weekly') {
      systemMessage = `你是一位资深学业导师。请根据本周模拟任务数据，总结用户的进步，并给出针对性的建议。`;
    } else if (type === 'encouragement') {
      systemMessage = `你是一位治愈系导师。请给用户一段温暖的鼓励。不需要输出分析过程，直接给出动人心弦的总结。Score 设为 100。`;
    }

    const userMessage = `
      任务数据:
      ${taskSummary}

      请根据指令分析数据，并严格按照 JSON 格式返回（不要包含任何其他文本，只返回 JSON）：
      { "score": 数字, "summary": "中文评语", "suggestions": ["建议1", "建议2"], "tone": "encouraging|strict|neutral" }
    `;

    // 调用 Deepseek API
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Deepseek API error: ${response.status} ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("Empty response from AI");
    }

    // 解析 JSON 响应
    let aiResponse: AIReviewResponse;
    try {
      aiResponse = JSON.parse(content) as AIReviewResponse;
    } catch (parseError) {
      // 如果解析失败，尝试提取 JSON 部分
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResponse = JSON.parse(jsonMatch[0]) as AIReviewResponse;
      } else {
        throw new Error("Invalid JSON response from AI");
      }
    }

    return NextResponse.json(aiResponse);

  } catch (error: any) {
    console.error("Deepseek API Error:", error);
    
    // 返回安全的错误响应
    const safeResponse: AIReviewResponse = {
      score: 85,
      summary: error.message?.includes("401") || error.message?.includes("unauthorized")
        ? "AI 服务配置错误。请检查 API Key 是否正确。"
        : "AI 服务暂时无法连接。请稍后重试。",
      suggestions: ["检查网络连接", "稍后重试"],
      tone: "neutral"
    };

    return NextResponse.json(safeResponse, { status: 500 });
  }
}
