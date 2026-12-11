// SPDX-License-Identifier: GPL-2.0-or-later
// Development-only stdin/stdout adapter; production runs gateway.js on Cloudflare.
import { handleGateway } from './cloudflare/gateway.js';
let input = '';
for await (const chunk of process.stdin) input += chunk;
const data = JSON.parse(input);
const response = await handleGateway(new Request(data.url, { method: 'GET', headers: data.headers }));
const bytes = new Uint8Array(await response.arrayBuffer());
process.stdout.write(JSON.stringify({ status: response.status, headers: Object.fromEntries(response.headers), body: Buffer.from(bytes).toString('base64') }) + '\n');
