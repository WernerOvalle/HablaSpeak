import { withAiThrottle } from '@/lib/groq';

export type LlmRole = 'system' | 'user' | 'assistant' | 'tool';

export type LlmToolCall = {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
};

export type LlmMessage = {
  role: LlmRole;
  content: string | null;
  tool_calls?: LlmToolCall[];
  tool_call_id?: string;
  name?: string;
};

export type LlmTool = {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
};

export type LlmCompletion = {
  content: string;
  toolCalls: LlmToolCall[];
  provider: 'groq' | 'openrouter';
  model: string;
};

const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 20000);

function preferredProvider(): 'groq' | 'openrouter' | 'auto' {
  const value = process.env.AI_PROVIDER?.toLowerCase();
  if (value === 'groq' || value === 'openrouter') return value;
  return 'auto';
}

export function hasLlmProvider() {
  return Boolean(process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY);
}

function providerOrder(): Array<'groq' | 'openrouter'> {
  const preferred = preferredProvider();
  if (preferred === 'groq') return process.env.GROQ_API_KEY ? ['groq'] : [];
  if (preferred === 'openrouter') return process.env.OPENROUTER_API_KEY ? ['openrouter'] : [];
  const order: Array<'groq' | 'openrouter'> = [];
  if (process.env.GROQ_API_KEY) order.push('groq');
  if (process.env.OPENROUTER_API_KEY) order.push('openrouter');
  return order;
}

function endpoint(provider: 'groq' | 'openrouter') {
  if (provider === 'groq') {
    return {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      key: process.env.GROQ_API_KEY || '',
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      headers: {} as Record<string, string>,
    };
  }
  return {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    key: process.env.OPENROUTER_API_KEY || '',
    model: process.env.OPENROUTER_MODEL || 'openrouter/free',
    headers: { 'HTTP-Referer': process.env.NEXTAUTH_URL || 'http://localhost:3000' },
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestCompletion(
  provider: 'groq' | 'openrouter',
  messages: LlmMessage[],
  tools?: LlmTool[]
): Promise<LlmCompletion> {
  const config = endpoint(provider);
  if (!config.key) throw new Error(`${provider} no configurado`);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(config.url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.key}`,
        ...config.headers,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.35,
        max_tokens: 700,
        messages,
        ...(tools?.length ? { tools, tool_choice: 'auto' } : {}),
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error?.message || `Error de ${provider}`;
      const error = new Error(message) as Error & { status?: number };
      error.status = response.status;
      throw error;
    }

    const choice = data?.choices?.[0]?.message;
    const toolCalls = Array.isArray(choice?.tool_calls) ? choice.tool_calls as LlmToolCall[] : [];
    const content = typeof choice?.content === 'string' ? choice.content : '';
    if (!content && toolCalls.length === 0) {
      throw new Error(`Respuesta vacía de ${provider}`);
    }
    return { content, toolCalls, provider, model: config.model };
  } finally {
    clearTimeout(timer);
  }
}

export async function completeWithTools(messages: LlmMessage[], tools?: LlmTool[]): Promise<LlmCompletion> {
  return withAiThrottle(async () => {
    const providers = providerOrder();
    if (!providers.length) throw new Error('No hay proveedor de IA configurado');

    let lastError: unknown;
    for (const provider of providers) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          return await requestCompletion(provider, messages, tools);
        } catch (error) {
          lastError = error;
          const status = typeof error === 'object' && error && 'status' in error ? Number(error.status) : 0;
          const retryable = status === 429 || status >= 500 || (error instanceof Error && /abort|timeout|network|fetch/i.test(error.message));
          if (!retryable || attempt === 1) break;
          await sleep(status === 429 ? 1200 : 400);
        }
      }
    }
    throw lastError instanceof Error ? lastError : new Error('No se pudo completar la solicitud de IA');
  });
}
