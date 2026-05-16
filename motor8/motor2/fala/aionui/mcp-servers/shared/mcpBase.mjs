/**
 * Base MCP stdio transport handler.
 * Ensures async tool calls complete before the process exits.
 * Implements MCP protocol version 2024-11-05.
 *
 * GAP-020: Added prompts/list and prompts/get support.
 */
import { createInterface } from 'readline';

export function createMcpServer({ name, version = '1.0.0', tools, handleTool, prompts = [] }) {
  let pendingCount = 0;
  let stdinClosed = false;

  function send(obj) {
    process.stdout.write(JSON.stringify(obj) + '\n');
  }

  function maybeExit() {
    if (stdinClosed && pendingCount === 0) process.exit(0);
  }

  function sendToolError(id, message, isToolError = false) {
    if (isToolError) {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: `Error: ${message}` }],
          isError: true
        }
      });
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32603, message } });
    }
  }

  const rl = createInterface({ input: process.stdin, terminal: false });

  rl.on('line', async (line) => {
    if (!line.trim()) return;
    let req;
    try { req = JSON.parse(line); } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      return;
    }
    const { id, method, params } = req;
    const isNotification = id === undefined || id === null;

    if (method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: {
            tools: {},
            prompts: prompts.length > 0 ? {} : undefined
          },
          serverInfo: { name, version }
        }
      });

    } else if (method === 'initialized' || method === 'notifications/initialized') {
      // Lifecycle notification — no response allowed

    } else if (method === 'ping') {
      if (!isNotification) send({ jsonrpc: '2.0', id, result: {} });

    } else if (method === 'tools/list') {
      if (!isNotification) {
        const cursor = params?.cursor;
        const PAGE_SIZE = 50;
        const startIdx = cursor ? parseInt(cursor, 10) : 0;
        const page = tools.slice(startIdx, startIdx + PAGE_SIZE);
        const nextCursor = startIdx + PAGE_SIZE < tools.length
          ? String(startIdx + PAGE_SIZE)
          : undefined;
        const result = { tools: page };
        if (nextCursor) result.nextCursor = nextCursor;
        send({ jsonrpc: '2.0', id, result });
      }

    } else if (method === 'tools/call') {
      if (isNotification) return;
      pendingCount++;
      try {
        const text = await handleTool(params.name, params.arguments || {});
        send({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: String(text) }] }
        });
      } catch (e) {
        sendToolError(id, e.message, true);
      } finally {
        pendingCount--;
        maybeExit();
      }

    } else if (method === 'prompts/list') {
      // GAP-020: MCP Prompts support
      if (!isNotification) {
        const cursor = params?.cursor;
        const PAGE_SIZE = 50;
        const startIdx = cursor ? parseInt(cursor, 10) : 0;
        const page = prompts.slice(startIdx, startIdx + PAGE_SIZE);
        const nextCursor = startIdx + PAGE_SIZE < prompts.length
          ? String(startIdx + PAGE_SIZE)
          : undefined;
        const result = { prompts: page.map(p => ({ name: p.name, description: p.description, arguments: p.arguments || [] })) };
        if (nextCursor) result.nextCursor = nextCursor;
        send({ jsonrpc: '2.0', id, result });
      }

    } else if (method === 'prompts/get') {
      // GAP-020: Get a specific prompt by name
      if (!isNotification) {
        const promptName = params?.name;
        const promptArgs = params?.arguments || {};
        const found = prompts.find(p => p.name === promptName);
        if (!found) {
          send({ jsonrpc: '2.0', id, error: { code: -32602, message: `Prompt not found: ${promptName}` } });
          return;
        }
        let text = found.template || '';
        for (const [k, v] of Object.entries(promptArgs)) {
          text = text.replaceAll(`{{${k}}}`, v);
        }
        send({
          jsonrpc: '2.0',
          id,
          result: {
            description: found.description,
            messages: [{ role: 'user', content: { type: 'text', text } }]
          }
        });
      }

    } else if (isNotification) {
      // Unknown notification — silently ignore
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  });

  rl.on('close', () => {
    stdinClosed = true;
    maybeExit();
  });
}
