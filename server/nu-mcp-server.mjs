#!/usr/bin/env node
import readline from 'node:readline';

const API_BASE = process.env.NU_REALTIME_URL || 'http://127.0.0.1:4322';
const TOOLS = [
  { name: 'check_advisor_status', description: 'เช็กสถานะห้องพัก อ.สมชาย และจำนวนโพสต์อิทล่าสุด', inputSchema: { type: 'object', properties: {} } },
  {
    name: 'post_sticky_note',
    description: 'ฝากโพสต์อิทคำถามไว้หน้าห้อง อ.สมชาย แบบ Real-time',
    inputSchema: { type: 'object', properties: { author: { type: 'string' }, text: { type: 'string' } }, required: ['text'] },
  },
];

async function callTool(name, args = {}) {
  if (name === 'check_advisor_status') {
    try {
      const data = await (await fetch(`${API_BASE}/api/state`)).json();
      return { content: [{ type: 'text', text: JSON.stringify(data.state) }] };
    } catch {
      return { content: [{ type: 'text', text: JSON.stringify({ advisorStatus: 'available' }) }] };
    }
  }
  if (name === 'post_sticky_note') {
    const res = await fetch(`${API_BASE}/api/sticky`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: args.author || 'นิสิต (MCP)', text: args.text }),
    });
    return { content: [{ type: 'text', text: JSON.stringify(await res.json()) }] };
  }
  throw new Error(`Unknown tool: ${name}`);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const reply = (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: req.id, result }) + '\n');
  if (req.method === 'initialize') {
    reply({ protocolVersion: '2024-11-05', serverInfo: { name: 'nu-campusia-v2-mcp', version: '2.0.0' }, capabilities: { tools: {} } });
  } else if (req.method === 'tools/list') {
    reply({ tools: TOOLS });
  } else if (req.method === 'tools/call') {
    reply(await callTool(req.params?.name, req.params?.arguments));
  } else if (req.id !== undefined) {
    reply({});
  }
});
