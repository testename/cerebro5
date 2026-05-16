import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdirSync, existsSync } from 'fs';
import { spawn } from 'child_process';
import { homedir } from 'os';
import { join } from 'path';
import { createMcpServer } from '../shared/mcpBase.mjs';
import { log } from '../shared/logger.mjs';

const WORKFLOWS_DIR = join(homedir(), '.aionui-server', 'mcp-workflows');
const DEFAULT_STEP_TIMEOUT = 30000;
const MAX_STEP_TIMEOUT = 300000;

function ensureDir() {
  if (!existsSync(WORKFLOWS_DIR)) mkdirSync(WORKFLOWS_DIR, { recursive: true });
}

const TOOLS = [
  {
    name: 'create_workflow',
    description: 'Create and save a named workflow with sequential steps.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Workflow name (used as filename)' },
        description: { type: 'string', description: 'What the workflow does' },
        steps: {
          type: 'array',
          description: 'Ordered list of steps',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              command: { type: 'string' },
              timeout_ms: { type: 'number', description: 'Per-step timeout in ms (default 30000, max 300000)' },
              continue_on_error: { type: 'boolean' }
            },
            required: ['id', 'command']
          }
        }
      },
      required: ['name', 'steps']
    }
  },
  {
    name: 'list_workflows',
    description: 'List all saved workflows.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'run_workflow',
    description: 'Run a saved workflow by name.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Workflow name to run' } },
      required: ['name']
    }
  },
  {
    name: 'delete_workflow',
    description: 'Delete a saved workflow by name.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Workflow name to delete' } },
      required: ['name']
    }
  }
];

function safeName(n) {
  return n.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function workflowPath(name) {
  return join(WORKFLOWS_DIR, safeName(name) + '.json');
}

function runStepAsync(command, timeoutMs) {
  return new Promise((resolve) => {
    const timeout = Math.min(timeoutMs || DEFAULT_STEP_TIMEOUT, MAX_STEP_TIMEOUT);
    const chunks = { stdout: [], stderr: [] };
    let settled = false;
    let timer;

    const child = spawn('bash', ['-c', command], { encoding: 'utf8' });

    child.stdout.on('data', d => chunks.stdout.push(d));
    child.stderr.on('data', d => chunks.stderr.push(d));

    function finish(code, timedOut = false) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const out = chunks.stdout.join('').trim();
      const errOut = chunks.stderr.join('').trim();
      resolve({
        code: timedOut ? -1 : (code ?? -1),
        stdout: out,
        stderr: errOut,
        timedOut
      });
    }

    child.on('close', (code) => finish(code));
    child.on('error', () => finish(-1));

    timer = setTimeout(() => {
      child.kill('SIGTERM');
      setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, 2000);
      finish(-1, true);
    }, timeout);
  });
}

async function handleTool(name, args) {
  ensureDir();

  if (name === 'create_workflow') {
    const ids = args.steps.map(s => s.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupes.length) throw new Error(`Duplicate step IDs: ${dupes.join(', ')}`);
    for (const step of args.steps) {
      if (!step.command) throw new Error(`Step '${step.id}' has no command`);
    }
    const targetPath = workflowPath(args.name);
    if (existsSync(targetPath)) {
      const existing = JSON.parse(readFileSync(targetPath, 'utf8'));
      if (existing.name !== args.name) {
        throw new Error(`Workflow name '${args.name}' conflicts with existing workflow '${existing.name}'. Choose a different name.`);
      }
    }
    const wf = {
      name: args.name,
      description: args.description || '',
      steps: args.steps,
      createdAt: Date.now()
    };
    writeFileSync(targetPath, JSON.stringify(wf, null, 2), 'utf8');
    return `Workflow '${args.name}' saved with ${args.steps.length} step(s) at ${targetPath}`;
  }

  if (name === 'list_workflows') {
    const files = readdirSync(WORKFLOWS_DIR).filter(f => f.endsWith('.json'));
    if (!files.length) return 'No workflows saved yet.';
    return files.map(f => {
      try {
        const wf = JSON.parse(readFileSync(join(WORKFLOWS_DIR, f), 'utf8'));
        return `• ${wf.name} (${wf.steps.length} steps) — ${wf.description || 'no description'}`;
      } catch { return `• ${f} (unreadable)`; }
    }).join('\n');
  }

  if (name === 'run_workflow') {
    const file = workflowPath(args.name);
    if (!existsSync(file)) throw new Error(`Workflow '${args.name}' not found`);
    const wf = JSON.parse(readFileSync(file, 'utf8'));
    const results = [];
    for (const step of wf.steps) {
      const stepTimeout = Math.min(step.timeout_ms || DEFAULT_STEP_TIMEOUT, MAX_STEP_TIMEOUT);
      const r = await runStepAsync(step.command, stepTimeout);
      const statusLabel = r.timedOut ? `TIMEOUT after ${stepTimeout}ms` : `exit=${r.code}`;
      results.push(`[${step.id}] ${statusLabel}\n${r.stdout}${r.stderr ? '\nstderr: ' + r.stderr : ''}`);
      if (r.code !== 0 && !step.continue_on_error) {
        results.push(`Stopped at step '${step.id}'`);
        break;
      }
    }
    return results.join('\n---\n');
  }

  if (name === 'delete_workflow') {
    const file = workflowPath(args.name);
    if (!existsSync(file)) throw new Error(`Workflow '${args.name}' not found`);
    unlinkSync(file);
    return `Workflow '${args.name}' deleted.`;
  }

  throw new Error(`Unknown tool: ${name}`);
}

createMcpServer({ name: 'workflow-mcp', version: '2.0.0', tools: TOOLS, handleTool });
log('workflow-mcp started');
