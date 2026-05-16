import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createMcpServer } from '../shared/mcpBase.mjs';
import { log } from '../shared/logger.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MCP_BASE = join(__dirname, '..');

const REGISTRY = [
  {
    server: 'executor-mcp',
    script: join(MCP_BASE, 'executor/index.mjs'),
    description: 'Shell execution, file read/write, directory listing, Python REPL, SQL queries',
    tools: [
      { name: 'run_shell', description: 'Execute a shell command (async, non-blocking)' },
      { name: 'read_file', description: 'Read file contents (max 5MB, truncated at 50k chars)' },
      { name: 'write_file', description: 'Write content to file' },
      { name: 'list_directory', description: 'List directory entries' },
      { name: 'python_repl', description: 'Execute Python code and return output' },
      { name: 'sql_query', description: 'Execute SQL against SQLite database' }
    ],
    keywords: ['shell', 'command', 'exec', 'run', 'file', 'read', 'write', 'list', 'directory', 'code', 'python', 'sql', 'script', 'repl']
  },
  {
    server: 'git-mcp',
    script: join(MCP_BASE, 'git/index.mjs'),
    description: 'Structured Git operations: status, diff, commit, push, PR creation, branch management',
    tools: [
      { name: 'git_status', description: 'Get structured git status (staged/unstaged/untracked)' },
      { name: 'git_diff', description: 'Show semantic diff for staged or unstaged changes' },
      { name: 'git_log', description: 'Show commit history formatted for LLM' },
      { name: 'git_commit', description: 'Stage and commit changes with message' },
      { name: 'git_push', description: 'Push commits (detects upstream conflicts)' },
      { name: 'git_pr', description: 'Create GitHub Pull Request via gh CLI' },
      { name: 'git_branch', description: 'List or create branches' },
      { name: 'git_stash', description: 'Stash or restore uncommitted changes' }
    ],
    keywords: ['git', 'commit', 'push', 'pull', 'branch', 'diff', 'merge', 'pr', 'pull request', 'repo', 'version control', 'staged', 'status']
  },
  {
    server: 'workflow-mcp',
    script: join(MCP_BASE, 'workflow/index.mjs'),
    description: 'Create, run, list, and delete multi-step workflows',
    tools: [
      { name: 'create_workflow', description: 'Define a new workflow' },
      { name: 'list_workflows', description: 'List all saved workflows' },
      { name: 'run_workflow', description: 'Execute a workflow by name' },
      { name: 'delete_workflow', description: 'Remove a workflow' }
    ],
    keywords: ['workflow', 'pipeline', 'automate', 'step', 'sequence', 'batch', 'job']
  },
  {
    server: 'multiagent-mcp',
    script: join(MCP_BASE, 'multiagent/index.mjs'),
    description: 'Query OpenAI, Anthropic, and Gemini models. Auto-routes by complexity (ask_best). Parallel queries (ask_parallel).',
    tools: [
      { name: 'ask_openai', description: 'Ask an OpenAI model (gpt-4.1, o4-mini, etc.)' },
      { name: 'ask_anthropic', description: 'Ask an Anthropic Claude model' },
      { name: 'ask_gemini', description: 'Ask a Gemini model (native API)' },
      { name: 'ask_best', description: 'Auto-select best model by complexity' },
      { name: 'ask_parallel', description: 'Query multiple models simultaneously' }
    ],
    keywords: ['ai', 'llm', 'model', 'chat', 'openai', 'anthropic', 'gemini', 'gpt', 'claude', 'analyze', 'generate', 'ask', 'query', 'parallel']
  },
  {
    server: 'registry-mcp',
    script: join(MCP_BASE, 'registry/index.mjs'),
    description: 'Discover all MCP server capabilities and get suggestions',
    tools: [
      { name: 'list_all_capabilities', description: 'List all servers and their tools' },
      { name: 'suggest_for_task', description: 'Suggest the best server for a task' },
      { name: 'get_server_status', description: 'Check if MCP server scripts exist' }
    ],
    keywords: ['registry', 'list', 'discover', 'capabilities', 'suggest', 'status', 'help']
  }
];

const TOOLS = [
  {
    name: 'list_all_capabilities',
    description: 'List all available MCP servers and their tools.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'suggest_for_task',
    description: 'Suggest the most relevant MCP server for a given task description.',
    inputSchema: {
      type: 'object',
      properties: { task: { type: 'string', description: 'Task description' } },
      required: ['task']
    }
  },
  {
    name: 'get_server_status',
    description: 'Check whether each MCP server script exists on disk.',
    inputSchema: { type: 'object', properties: {} }
  }
];

async function handleTool(name, args) {
  if (name === 'list_all_capabilities') {
    const toolCount = REGISTRY.reduce((a, s) => a + s.tools.length, 0);
    const lines = [`${REGISTRY.length} MCP servers, ${toolCount} tools total:\n`];
    for (const s of REGISTRY) {
      lines.push(`▶ ${s.server} — ${s.description}`);
      for (const t of s.tools) lines.push(`   • ${t.name}: ${t.description}`);
      lines.push('');
    }
    return lines.join('\n');
  }
  if (name === 'suggest_for_task') {
    const taskLower = (args.task || '').toLowerCase();
    let best = null, bestScore = -1;
    for (const s of REGISTRY) {
      const score = s.keywords.filter(k => taskLower.includes(k)).length;
      if (score > bestScore) { bestScore = score; best = s; }
    }
    if (!best || bestScore === 0) return `No specific match. Try 'executor-mcp' for general tasks.`;
    return `Suggested: ${best.server} (relevance ${bestScore}/${best.keywords.length})\n${best.description}\nTools: ${best.tools.map(t => t.name).join(', ')}`;
  }
  if (name === 'get_server_status') {
    return REGISTRY.map(s => `${existsSync(s.script) ? '✓' : '✗'} ${s.server}: ${s.script}`).join('\n');
  }
  throw new Error(`Unknown tool: ${name}`);
}

createMcpServer({ name: 'registry-mcp', version: '2.0.0', tools: TOOLS, handleTool });
log('registry-mcp started');
