import { spawnSync } from 'child_process';
import { createMcpServer } from '../shared/mcpBase.mjs';
import { log } from '../shared/logger.mjs';

const DEFAULT_CWD = process.env.AION_WORKSPACE || process.cwd();
const DEFAULT_TIMEOUT = 30000;

const TOOLS = [
  {
    name: 'git_status',
    description: 'Get structured git status: staged, unstaged, untracked files and current branch.',
    inputSchema: {
      type: 'object',
      properties: {
        cwd: { type: 'string', description: 'Working directory (defaults to workspace root)' }
      }
    }
  },
  {
    name: 'git_diff',
    description: 'Show git diff for staged or unstaged changes. Returns unified diff with context.',
    inputSchema: {
      type: 'object',
      properties: {
        staged: { type: 'boolean', description: 'If true, show staged diff (--cached). Defaults to unstaged.' },
        file: { type: 'string', description: 'Limit diff to a specific file path (optional)' },
        context_lines: { type: 'number', description: 'Lines of context around each change (default 3)' },
        cwd: { type: 'string', description: 'Working directory' }
      }
    }
  },
  {
    name: 'git_log',
    description: 'Show recent git commit history formatted for LLM consumption.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Number of commits to show (default 20, max 100)' },
        file: { type: 'string', description: 'Filter log to commits touching this file (optional)' },
        oneline: { type: 'boolean', description: 'One line per commit format (default false)' },
        cwd: { type: 'string', description: 'Working directory' }
      }
    }
  },
  {
    name: 'git_commit',
    description: 'Stage all changes and create a git commit with the given message.',
    inputSchema: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'Commit message' },
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'Specific files to stage (omit to stage all changes)'
        },
        allow_empty: { type: 'boolean', description: 'Allow empty commit (default false)' },
        cwd: { type: 'string', description: 'Working directory' }
      },
      required: ['message']
    }
  },
  {
    name: 'git_push',
    description: 'Push commits to the remote repository. Detects upstream conflicts.',
    inputSchema: {
      type: 'object',
      properties: {
        remote: { type: 'string', description: 'Remote name (default: origin)' },
        branch: { type: 'string', description: 'Branch to push (default: current branch)' },
        force: { type: 'boolean', description: 'Force push (default false — use with caution)' },
        cwd: { type: 'string', description: 'Working directory' }
      }
    }
  },
  {
    name: 'git_pr',
    description: 'Create a GitHub Pull Request using gh CLI. Requires gh to be installed and authenticated.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'PR title' },
        body: { type: 'string', description: 'PR description body' },
        base: { type: 'string', description: 'Base branch (default: main)' },
        draft: { type: 'boolean', description: 'Create as draft PR (default false)' },
        cwd: { type: 'string', description: 'Working directory' }
      },
      required: ['title']
    }
  },
  {
    name: 'git_branch',
    description: 'List all branches or create/switch to a new branch.',
    inputSchema: {
      type: 'object',
      properties: {
        create: { type: 'string', description: 'Branch name to create and switch to (optional)' },
        list_remote: { type: 'boolean', description: 'Include remote branches in list' },
        cwd: { type: 'string', description: 'Working directory' }
      }
    }
  },
  {
    name: 'git_stash',
    description: 'Stash or pop uncommitted changes.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', description: '"push" (save changes) or "pop" (restore). Default: push' },
        message: { type: 'string', description: 'Optional stash message (for push action)' },
        cwd: { type: 'string', description: 'Working directory' }
      }
    }
  }
];

function run(args, opts = {}) {
  const cwd = opts.cwd || DEFAULT_CWD;
  const timeout = opts.timeout || DEFAULT_TIMEOUT;
  const result = spawnSync('git', args, {
    encoding: 'utf8',
    cwd,
    timeout,
    maxBuffer: 5 * 1024 * 1024
  });
  return {
    stdout: (result.stdout || '').trim(),
    stderr: (result.stderr || '').trim(),
    code: result.status ?? -1,
    timedOut: result.error?.code === 'ETIMEDOUT'
  };
}

function runCmd(cmd, args, opts = {}) {
  const cwd = opts.cwd || DEFAULT_CWD;
  const timeout = opts.timeout || DEFAULT_TIMEOUT;
  const result = spawnSync(cmd, args, {
    encoding: 'utf8',
    cwd,
    timeout,
    maxBuffer: 5 * 1024 * 1024
  });
  return {
    stdout: (result.stdout || '').trim(),
    stderr: (result.stderr || '').trim(),
    code: result.status ?? -1
  };
}

function assertGitOk(result, context) {
  if (result.timedOut) throw new Error(`${context}: timed out`);
  if (result.code !== 0) throw new Error(`${context} failed (exit ${result.code}): ${result.stderr || result.stdout}`);
  return result.stdout;
}

async function handleTool(name, args) {
  const cwd = args.cwd || DEFAULT_CWD;

  if (name === 'git_status') {
    const branchRes = run(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd });
    const branch = branchRes.code === 0 ? branchRes.stdout : 'unknown';

    const porcelain = run(['status', '--porcelain=v1', '-uall'], { cwd });
    if (porcelain.code !== 0) throw new Error(`git status failed: ${porcelain.stderr}`);

    const staged = [];
    const unstaged = [];
    const untracked = [];
    const conflicted = [];

    for (const line of porcelain.stdout.split('\n').filter(Boolean)) {
      const x = line[0];
      const y = line[1];
      const path = line.slice(3).trim();
      if (x === '?' && y === '?') {
        untracked.push(path);
      } else if (x === 'U' || y === 'U' || (x === 'A' && y === 'A') || (x === 'D' && y === 'D')) {
        conflicted.push(path);
      } else {
        if (x !== ' ' && x !== '?') staged.push({ status: x, path });
        if (y !== ' ' && y !== '?') unstaged.push({ status: y, path });
      }
    }

    const ahead = run(['rev-list', '--count', '@{u}..HEAD'], { cwd });
    const behind = run(['rev-list', '--count', 'HEAD..@{u}'], { cwd });

    const lines = [
      `Branch: ${branch}`,
      ahead.code === 0 ? `Ahead: ${ahead.stdout} | Behind: ${behind.code === 0 ? behind.stdout : '?'}` : 'Remote tracking: none',
      '',
      `Staged (${staged.length}):`,
      ...staged.map(f => `  ${f.status} ${f.path}`),
      staged.length === 0 ? '  (none)' : '',
      `Unstaged (${unstaged.length}):`,
      ...unstaged.map(f => `  ${f.status} ${f.path}`),
      unstaged.length === 0 ? '  (none)' : '',
      `Untracked (${untracked.length}):`,
      ...untracked.slice(0, 20).map(f => `  ${f}`),
      untracked.length > 20 ? `  ... and ${untracked.length - 20} more` : '',
      conflicted.length > 0 ? `\nConflicts (${conflicted.length}):` : '',
      ...conflicted.map(f => `  !! ${f}`)
    ].filter(l => l !== undefined);

    return lines.join('\n').trim();
  }

  if (name === 'git_diff') {
    const contextLines = args.context_lines ?? 3;
    const diffArgs = ['diff', `-U${contextLines}`];
    if (args.staged) diffArgs.push('--cached');
    if (args.file) diffArgs.push('--', args.file);
    const result = run(diffArgs, { cwd });
    if (result.code !== 0 && result.stderr) throw new Error(`git diff failed: ${result.stderr}`);
    const output = result.stdout || '(no changes)';
    if (output.length > 50000) {
      return output.slice(0, 50000) + `\n\n[DIFF TRUNCATED — ${output.length} chars total. Use 'file' parameter to limit to a specific file.]`;
    }
    return output;
  }

  if (name === 'git_log') {
    const limit = Math.min(args.limit || 20, 100);
    const logArgs = args.oneline
      ? ['log', `--max-count=${limit}`, '--oneline', '--decorate']
      : ['log', `--max-count=${limit}`, '--format=%H|%an|%ae|%ar|%s', '--decorate'];
    if (args.file) logArgs.push('--', args.file);
    const result = run(logArgs, { cwd });
    assertGitOk(result, 'git log');
    if (args.oneline) return result.stdout || '(no commits)';
    const entries = result.stdout.split('\n').filter(Boolean).map(line => {
      const parts = line.split('|');
      const [hash, author, email, date, ...subjectParts] = parts;
      return `${(hash||'').slice(0, 8)} | ${date||''} | ${author||''} — ${subjectParts.join('|')}`;
    });
    return entries.join('\n') || '(no commits)';
  }

  if (name === 'git_commit') {
    if (args.files && args.files.length > 0) {
      const addResult = run(['add', '--', ...args.files], { cwd });
      assertGitOk(addResult, 'git add (specific files)');
    } else {
      const addResult = run(['add', '-A'], { cwd });
      assertGitOk(addResult, 'git add -A');
    }
    const commitArgs = ['commit', '-m', args.message];
    if (args.allow_empty) commitArgs.push('--allow-empty');
    const result = run(commitArgs, { cwd });
    assertGitOk(result, 'git commit');
    return result.stdout;
  }

  if (name === 'git_push') {
    const remote = args.remote || 'origin';
    const branchRes = run(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd });
    const branch = args.branch || (branchRes.code === 0 ? branchRes.stdout : 'HEAD');
    const pushArgs = ['push', remote, branch];
    if (args.force) pushArgs.push('--force-with-lease');
    const result = run(pushArgs, { cwd, timeout: 60000 });
    if (result.code !== 0) {
      const err = result.stderr || result.stdout;
      if (err.includes('rejected') || err.includes('non-fast-forward')) {
        throw new Error(`Push rejected — upstream has changes not in your branch. Pull and rebase first.\n${err}`);
      }
      throw new Error(`git push failed (exit ${result.code}): ${err}`);
    }
    return result.stdout || result.stderr || 'Pushed successfully';
  }

  if (name === 'git_pr') {
    const ghCheck = runCmd('gh', ['--version'], { cwd });
    if (ghCheck.code !== 0) throw new Error('gh CLI not found. Install from https://cli.github.com/');
    const prArgs = ['pr', 'create', '--title', args.title];
    if (args.body) prArgs.push('--body', args.body);
    if (args.base) prArgs.push('--base', args.base);
    if (args.draft) prArgs.push('--draft');
    const result = runCmd('gh', prArgs, { cwd, timeout: 60000 });
    if (result.code !== 0) throw new Error(`gh pr create failed: ${result.stderr || result.stdout}`);
    return result.stdout || 'PR created successfully';
  }

  if (name === 'git_branch') {
    if (args.create) {
      const result = run(['checkout', '-b', args.create], { cwd });
      assertGitOk(result, `git checkout -b ${args.create}`);
      return `Created and switched to branch: ${args.create}`;
    }
    const branchArgs = ['branch', '-v'];
    if (args.list_remote) branchArgs.push('-a');
    const result = run(branchArgs, { cwd });
    assertGitOk(result, 'git branch');
    return result.stdout || '(no branches)';
  }

  if (name === 'git_stash') {
    const action = args.action || 'push';
    if (action === 'push') {
      const stashArgs = ['stash', 'push'];
      if (args.message) stashArgs.push('-m', args.message);
      const result = run(stashArgs, { cwd });
      assertGitOk(result, 'git stash push');
      return result.stdout || 'Changes stashed';
    }
    if (action === 'pop') {
      const result = run(['stash', 'pop'], { cwd });
      assertGitOk(result, 'git stash pop');
      return result.stdout || 'Stash applied';
    }
    throw new Error(`Unknown stash action: ${action}. Use "push" or "pop".`);
  }

  throw new Error(`Unknown tool: ${name}`);
}

createMcpServer({ name: 'git-mcp', version: '1.0.0', tools: TOOLS, handleTool });
log('git-mcp started');
