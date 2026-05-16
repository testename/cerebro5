import { createMcpServer } from '../shared/mcpBase.mjs';
import { log } from '../shared/logger.mjs';

const OPENAI_BASE = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || 'http://localhost:1106/modelfarm/openai';
const ANTHROPIC_BASE = process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL || 'http://localhost:1106/modelfarm/anthropic';
const GEMINI_BASE = process.env.AI_INTEGRATIONS_GEMINI_BASE_URL || 'http://localhost:1106/modelfarm/gemini';
const OPENROUTER_BASE = process.env.AI_INTEGRATIONS_OPENROUTER_BASE_URL || 'http://localhost:1106/modelfarm/openrouter';

const OPENAI_KEY = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || '_DUMMY_API_KEY_';
const ANTHROPIC_KEY = process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY || '_DUMMY_API_KEY_';
const GEMINI_KEY = process.env.AI_INTEGRATIONS_GEMINI_API_KEY || '_DUMMY_API_KEY_';
const OPENROUTER_KEY = process.env.AI_INTEGRATIONS_OPENROUTER_API_KEY || '_DUMMY_API_KEY_';

const DEFAULT_MAX_TOKENS = 4096;
const FETCH_TIMEOUT_MS = 60000;

const TOOLS = [
  {
    name: 'ask_openai',
    description: 'Send a prompt to an OpenAI model via Replit AI proxy. model defaults to gpt-4.1-mini.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'The user prompt to send' },
        model: { type: 'string', description: 'OpenAI model name (default: gpt-4.1-mini). Options: gpt-4.1, gpt-4.1-mini, gpt-4.1-nano, gpt-4o, o4-mini, o3' },
        system: { type: 'string', description: 'Optional system prompt' },
        max_tokens: { type: 'number', description: 'Max tokens in response (default 4096)' }
      },
      required: ['prompt']
    }
  },
  {
    name: 'ask_anthropic',
    description: 'Send a prompt to an Anthropic Claude model via Replit AI proxy. model defaults to claude-haiku-4-5.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'The user prompt to send' },
        model: { type: 'string', description: 'Anthropic model name (default: claude-haiku-4-5). Options: claude-haiku-4-5, claude-sonnet-4-5, claude-opus-4-5' },
        system: { type: 'string', description: 'Optional system prompt' },
        max_tokens: { type: 'number', description: 'Max tokens in response (default 4096)' }
      },
      required: ['prompt']
    }
  },
  {
    name: 'ask_gemini',
    description: 'Send a prompt to a Gemini model via Replit AI proxy. model defaults to gemini-2.5-flash.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'The user prompt to send' },
        model: { type: 'string', description: 'Gemini model name (default: gemini-2.5-flash). Options: gemini-2.5-flash, gemini-2.5-pro' },
        system: { type: 'string', description: 'Optional system prompt' },
        max_tokens: { type: 'number', description: 'Max tokens in response (default 4096)' }
      },
      required: ['prompt']
    }
  },
  {
    name: 'ask_best',
    description: 'Auto-route to the best model based on task complexity. style: "fast" (cheap/quick), "quality" (thorough), "reasoning" (complex logic/architecture). If style is omitted, complexity is auto-detected from the prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'The user prompt to send' },
        style: { type: 'string', description: '"fast" (gpt-4.1-mini), "quality" (gpt-4.1), "reasoning" (o4-mini). Auto-detected if omitted.' },
        system: { type: 'string', description: 'Optional system prompt' },
        max_tokens: { type: 'number', description: 'Max tokens in response (default 4096)' }
      },
      required: ['prompt']
    }
  },
  {
    name: 'ask_parallel',
    description: 'Ask the same prompt to multiple models in parallel and return all responses for comparison.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'The prompt to send to all models' },
        models: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of models to query: "openai:gpt-4.1", "anthropic:claude-haiku-4-5", "gemini:gemini-2.5-flash"'
        },
        system: { type: 'string', description: 'Optional system prompt' }
      },
      required: ['prompt', 'models']
    }
  }
];

function fetchWithTimeout(url, options, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
}

async function callOpenAI(prompt, model, system, maxTokens) {
  const messages = [];
  if (system) messages.push({ role: 'system', content: system });
  messages.push({ role: 'user', content: prompt });
  const res = await fetchWithTimeout(`${OPENAI_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENAI_KEY}` },
    body: JSON.stringify({ model: model || 'gpt-4.1-mini', messages, max_tokens: maxTokens || DEFAULT_MAX_TOKENS })
  });
  if (!res.ok) throw new Error(`OpenAI error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';
  const usage = data.usage || {};
  return `[model: ${data.model}] [tokens: ${usage.total_tokens || '?'}]\n${text}`;
}

async function callAnthropic(prompt, model, system, maxTokens) {
  const body = {
    model: model || 'claude-haiku-4-5',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: maxTokens || DEFAULT_MAX_TOKENS
  };
  if (system) body.system = system;
  const res = await fetchWithTimeout(`${ANTHROPIC_BASE}/v1/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_KEY,
      'Authorization': `Bearer ${ANTHROPIC_KEY}`,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Anthropic error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.content?.[0]?.text || '';
  const usage = data.usage || {};
  return `[model: ${data.model}] [in: ${usage.input_tokens || '?'}, out: ${usage.output_tokens || '?'}]\n${text}`;
}

async function callGemini(prompt, model, system, maxTokens) {
  const targetModel = model || 'gemini-2.5-flash';
  const contents = [];
  if (system) {
    contents.push({ role: 'user', parts: [{ text: `${system}\n\n${prompt}` }] });
  } else {
    contents.push({ role: 'user', parts: [{ text: prompt }] });
  }
  const body = {
    contents,
    generationConfig: { maxOutputTokens: maxTokens || DEFAULT_MAX_TOKENS }
  };
  const res = await fetchWithTimeout(
    `${GEMINI_BASE}/models/${encodeURIComponent(targetModel)}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GEMINI_KEY}` },
      body: JSON.stringify(body)
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini error ${res.status}: ${errText}`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const usage = data.usageMetadata || {};
  return `[model: ${data.modelVersion || targetModel}] [tokens: ${usage.totalTokenCount || '?'}]\n${text}`;
}

// GAP-015: Auto-detect complexity for model routing
function detectComplexity(prompt) {
  const p = prompt.toLowerCase();
  const len = prompt.length;

  const reasoningKeywords = [
    'why', 'analyze', 'analyse', 'architecture', 'design', 'explain', 'compare',
    'evaluate', 'algorithm', 'optimize', 'optimise', 'trade-off', 'tradeoff',
    'refactor', 'reasoning', 'proof', 'theorem', 'complexity', 'scalability',
    'security', 'vulnerability', 'performance', 'bottleneck', 'strategy',
    'migrate', 'migration', 'critique', 'review', 'assess', 'plan'
  ];
  const qualityKeywords = [
    'implement', 'create', 'write', 'build', 'generate', 'develop', 'code',
    'function', 'class', 'module', 'component', 'feature', 'test', 'fix',
    'debug', 'solve', 'resolve', 'complete', 'update', 'extend'
  ];

  const reasoningScore = reasoningKeywords.filter(k => p.includes(k)).length;
  const qualityScore = qualityKeywords.filter(k => p.includes(k)).length;

  if (reasoningScore >= 2 || len > 2000) return 'reasoning';
  if (qualityScore >= 1 || len > 500) return 'quality';
  return 'fast';
}

async function handleTool(name, args) {
  if (name === 'ask_openai') return await callOpenAI(args.prompt, args.model, args.system, args.max_tokens);
  if (name === 'ask_anthropic') return await callAnthropic(args.prompt, args.model, args.system, args.max_tokens);
  if (name === 'ask_gemini') return await callGemini(args.prompt, args.model, args.system, args.max_tokens);

  if (name === 'ask_best') {
    const style = args.style || detectComplexity(args.prompt);
    if (style === 'reasoning') return await callOpenAI(args.prompt, 'o4-mini', args.system, args.max_tokens);
    if (style === 'quality') return await callOpenAI(args.prompt, 'gpt-4.1', args.system, args.max_tokens);
    return await callOpenAI(args.prompt, 'gpt-4.1-mini', args.system, args.max_tokens);
  }

  if (name === 'ask_parallel') {
    const models = args.models || [];
    if (models.length === 0) throw new Error('No models specified. Use format: ["openai:gpt-4.1", "anthropic:claude-haiku-4-5", "gemini:gemini-2.5-flash"]');

    const promises = models.map(async (spec) => {
      const [provider, model] = spec.split(':');
      try {
        let response;
        if (provider === 'openai') response = await callOpenAI(args.prompt, model, args.system, null);
        else if (provider === 'anthropic') response = await callAnthropic(args.prompt, model, args.system, null);
        else if (provider === 'gemini') response = await callGemini(args.prompt, model, args.system, null);
        else response = `ERROR: Unknown provider "${provider}"`;
        return `\n=== ${spec} ===\n${response}`;
      } catch (e) {
        return `\n=== ${spec} ===\nERROR: ${e.message}`;
      }
    });

    const results = await Promise.all(promises);
    return results.join('\n');
  }

  throw new Error(`Unknown tool: ${name}`);
}

createMcpServer({ name: 'multiagent-mcp', version: '3.0.0', tools: TOOLS, handleTool });
log('multiagent-mcp started');
