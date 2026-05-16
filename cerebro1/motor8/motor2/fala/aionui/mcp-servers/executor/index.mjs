import { spawn, spawnSync } from 'child_process';
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { createMcpServer } from '../shared/mcpBase.mjs';
import { log } from '../shared/logger.mjs';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_SHELL_BUFFER = 10 * 1024 * 1024;
const DEFAULT_SHELL_TIMEOUT = 10000;
const MAX_OUTPUT_CHARS = 50_000;

const TOOLS = [
  {
    name: 'run_shell',
    description: 'Run a shell command and return stdout + stderr. timeout_ms defaults to 10000 (max 120000). cwd defaults to current workspace directory. Outputs over 50k chars are truncated.',
    inputSchema: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Shell command to execute' },
        timeout_ms: { type: 'number', description: 'Timeout in milliseconds (default 10000, max 120000)' },
        cwd: { type: 'string', description: 'Working directory for the command (optional)' }
      },
      required: ['command']
    }
  },
  {
    name: 'read_file',
    description: 'Read a file from disk and return its content as text. Returns an error if file exceeds 5MB.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string', description: 'Absolute or relative file path' } },
      required: ['path']
    }
  },
  {
    name: 'write_file',
    description: 'Write text content to a file on disk (creates parent dirs if needed).',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Absolute or relative file path' },
        content: { type: 'string', description: 'Text content to write' }
      },
      required: ['path', 'content']
    }
  },
  {
    name: 'list_directory',
    description: 'List files and directories at a given path.',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string', description: 'Directory path to list' } },
      required: ['path']
    }
  },
  {
    name: 'python_repl',
    description: 'Execute Python code and return stdout + stderr. Requires python3 installed. Useful for data analysis, scripting, math, JSON parsing, and prototyping.',
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'Python code to execute' },
        timeout_ms: { type: 'number', description: 'Timeout in ms (default 30000, max 120000)' },
        cwd: { type: 'string', description: 'Working directory (optional)' }
      },
      required: ['code']
    }
  },
  {
    name: 'sql_query',
    description: 'Execute a SQL query against a SQLite database file (or in-memory if no path given). Returns results as formatted text.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'SQL statement to execute' },
        db_path: { type: 'string', description: 'Path to SQLite database file. Omit for in-memory database.' },
        timeout_ms: { type: 'number', description: 'Timeout in ms (default 10000)' }
      },
      required: ['query']
    }
  }
];

function runPythonDirect(code, timeoutMs, cwd) {
  return new Promise((resolve2) => {
    const timeout = Math.min(timeoutMs || 30000, 120000);
    const chunks = { stdout: [], stderr: [] };
    let settled = false;
    let timer;

    const spawnOpts = {};
    if (cwd) spawnOpts.cwd = cwd;

    const child = spawn('python3', ['-c', code], spawnOpts);
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');

    child.stdout.on('data', d => chunks.stdout.push(d));
    child.stderr.on('data', d => chunks.stderr.push(d));

    function finish(code2, timedOut = false) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve2({
        code: timedOut ? -1 : (code2 ?? -1),
        stdout: chunks.stdout.join('').trim(),
        stderr: chunks.stderr.join('').trim(),
        timedOut
      });
    }

    child.on('close', (code2) => finish(code2));
    child.on('error', (e) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve2({ code: -1, stdout: '', stderr: e.message, timedOut: false });
      }
    });

    timer = setTimeout(() => {
      child.kill('SIGTERM');
      setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, 2000);
      finish(-1, true);
    }, timeout);
  });
}

function truncateOutput(text, label = 'OUTPUT') {
  if (text.length <= MAX_OUTPUT_CHARS) return text;
  return text.slice(0, MAX_OUTPUT_CHARS) +
    `\n\n[${label} TRUNCATED — original size: ${text.length} chars / ${Math.round(text.length / 1024)}KB. Use offset/limit parameters or more specific queries to paginate.]`;
}

function runShellAsync(command, timeoutMs, cwd) {
  return new Promise((resolve2) => {
    const timeout = Math.min(timeoutMs || DEFAULT_SHELL_TIMEOUT, 120000);
    const spawnOpts = { shell: false };
    if (cwd) spawnOpts.cwd = cwd;

    const chunks = { stdout: [], stderr: [] };
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let settled = false;
    let timer;

    const child = spawn('bash', ['-c', command], spawnOpts);
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');

    child.stdout.on('data', d => {
      stdoutBytes += Buffer.byteLength(d, 'utf8');
      if (stdoutBytes <= MAX_SHELL_BUFFER) chunks.stdout.push(d);
    });
    child.stderr.on('data', d => {
      stderrBytes += Buffer.byteLength(d, 'utf8');
      if (stderrBytes <= MAX_SHELL_BUFFER) chunks.stderr.push(d);
    });

    function finish(code, timedOut = false) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve2({
        code: timedOut ? -1 : (code ?? -1),
        stdout: chunks.stdout.join('').trim(),
        stderr: chunks.stderr.join('').trim(),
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
  if (name === 'run_shell') {
    const timeout = Math.min(args.timeout_ms || DEFAULT_SHELL_TIMEOUT, 120000);
    let cwd;
    if (args.cwd) {
      try { cwd = resolve(args.cwd); } catch { throw new Error(`Invalid cwd: ${args.cwd}`); }
    }
    const r = await runShellAsync(args.command, timeout, cwd);
    if (r.timedOut) return `exit_code: -1\nERROR: Command timed out after ${timeout}ms`;
    const combined = `exit_code: ${r.code}\nstdout:\n${r.stdout}${r.stderr ? '\nstderr:\n' + r.stderr : ''}`;
    return truncateOutput(combined, 'SHELL OUTPUT');
  }

  if (name === 'read_file') {
    const absPath = resolve(args.path);
    let size;
    try { size = statSync(absPath).size; } catch { throw new Error(`File not found: ${args.path}`); }
    if (size > MAX_FILE_SIZE_BYTES) {
      throw new Error(`File too large (${(size / 1024 / 1024).toFixed(1)}MB). Max allowed is ${MAX_FILE_SIZE_BYTES / 1024 / 1024}MB.`);
    }
    const content = readFileSync(absPath, 'utf8');
    return truncateOutput(content, 'FILE CONTENT');
  }

  if (name === 'write_file') {
    const absPath = resolve(args.path);
    mkdirSync(dirname(absPath), { recursive: true });
    writeFileSync(absPath, args.content, 'utf8');
    return `Written ${args.content.length} bytes to ${absPath}`;
  }

  if (name === 'list_directory') {
    const absPath = resolve(args.path);
    let entries;
    try { entries = readdirSync(absPath); } catch { throw new Error(`Cannot list directory: ${args.path}`); }
    const lines = entries.map(e => {
      try {
        const s = statSync(join(absPath, e));
        return (s.isDirectory() ? 'd ' : 'f ') + e;
      } catch { return '? ' + e; }
    });
    return lines.join('\n') || '(empty)';
  }

  if (name === 'python_repl') {
    const timeout = Math.min(args.timeout_ms || 30000, 120000);
    let cwd;
    if (args.cwd) { try { cwd = resolve(args.cwd); } catch {} }
    const r = await runPythonDirect(args.code, timeout, cwd);
    if (r.timedOut) return `ERROR: Python execution timed out after ${timeout}ms`;
    const combined = r.stderr
      ? `stdout:\n${r.stdout}\nstderr:\n${r.stderr}`
      : r.stdout || '(no output)';
    return truncateOutput(combined, 'PYTHON OUTPUT');
  }

  if (name === 'sql_query') {
    const timeout = Math.min(args.timeout_ms || 10000, 60000);
    const dbPath = args.db_path ? resolve(args.db_path) : ':memory:';
    const pythonCode = [
      'import sqlite3, re, sys',
      `db_path = ${JSON.stringify(dbPath)}`,
      `full_query = ${JSON.stringify(args.query)}`,
      'try:',
      '    conn = sqlite3.connect(db_path)',
      '    conn.row_factory = sqlite3.Row',
      '    stmts = [s.strip() for s in re.split(r";\\s*", full_query) if s.strip()]',
      '    last_rows = None',
      '    last_desc = None',
      '    last_rowcount = 0',
      '    for stmt in stmts:',
      '        cur = conn.cursor()',
      '        cur.execute(stmt)',
      '        if cur.description:',
      '            last_rows = cur.fetchall()',
      '            last_desc = cur.description',
      '        else:',
      '            last_rows = None',
      '            last_rowcount = cur.rowcount',
      '            conn.commit()',
      '    if last_rows is not None:',
      '        cols = [d[0] for d in last_desc]',
      "        print('\\t'.join(cols))",
      "        print('\\t'.join(['-'*max(len(c),4) for c in cols]))",
      '        for row in last_rows:',
      "            print('\\t'.join(str(v) if v is not None else 'NULL' for v in row))",
      '        print(f"({len(last_rows)} rows)")',
      '    else:',
      '        print(f"OK: {last_rowcount} rows affected ({len(stmts)} statement(s))")',
      '    conn.close()',
      'except Exception as e:',
      '    print(f"ERROR: {e}", file=sys.stderr)',
      '    sys.exit(1)'
    ].join('\n');
    const r = await runPythonDirect(pythonCode, timeout, null);
    if (r.timedOut) return `ERROR: SQL query timed out after ${timeout}ms`;
    if (r.code !== 0) throw new Error(`SQL error: ${r.stderr || r.stdout}`);
    return truncateOutput(r.stdout || '(no output)', 'SQL OUTPUT');
  }

  throw new Error(`Unknown tool: ${name}`);
}

createMcpServer({ name: 'executor-mcp', version: '2.0.0', tools: TOOLS, handleTool });
log('executor-mcp started');
