import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY || 'dummy',
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});

const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'openUrl',
      description: 'Opens a specific website or URL. Infer the URL from the user query (e.g. "open youtube" -> "https://youtube.com").',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'The absolute URL to open' },
        },
        required: ['url'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'searchGoogle',
      description: 'Searches Google for a specific query.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The search term' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'playMusic',
      description: 'Plays music based on the user request. Use this when the user says "play some music", "play jazz", etc.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Artist or song name' },
          genre: { type: 'string', description: 'Music genre' },
        },
      },
    },
  }
];

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'dummy') {
      return NextResponse.json({ 
        role: 'assistant', 
        content: 'System Error: Provide GEMINI_API_KEY in the environment variables to activate my neural networks.' 
      });
    }

    const { messages } = await req.json();

    const systemPrompt = {
      role: 'system',
      content: 'You are Jarvis, a highly intelligent, concise, and helpful AI assistant. Always be polite and direct without unnecessary fluff. Use tools when the user requests an action like opening sites or playing music.'
    };

    // Filter out intent metadata from messages so OpenAI doesn't break
    const cleanMessages = messages.map((m: any) => ({
      role: m.role,
      content: m.content || '',
    }));

    const response = await openai.chat.completions.create({
      model: 'gemini-2.5-flash',
      messages: [systemPrompt, ...cleanMessages],
      tools: tools,
      tool_choice: 'auto',
    });

    const responseMessage = response.choices[0].message;

    if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
      const toolCall = responseMessage.tool_calls[0];
      
      if (toolCall.type === 'function') {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);

        return NextResponse.json({
          role: 'assistant',
          content: '', // content can be empty when tools are called
          intent: {
            name: functionName,
            args: functionArgs,
          }
        });
      }
    }

    return NextResponse.json({
      role: 'assistant',
      content: responseMessage.content,
    });

  } catch (error: any) {
    console.error('API Error:', error);

    const errorMessage = error?.error?.message || error.message || "Unknown error";
    
    // Provide a graceful fallback response if we hit a quota or network issue
    // This prevents the frontend from failing to render the message and allows text-to-speech to work.
    return NextResponse.json({
      role: 'assistant',
      content: `System Override: The neural network backend is currently unavailable due to an API error. ${errorMessage}`
    });
  }
}
