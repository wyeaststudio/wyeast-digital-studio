// @vitest-environment node
import { execFile, spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdtempSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { CONTACT_RATE_LIMIT_SCRIPT } = await import('./contact-server');
const execute = promisify(execFile);
const redisAvailable = spawnSync('redis-server', ['--version']).status === 0 && spawnSync('redis-cli', ['--version']).status === 0;

describe.runIf(redisAvailable)('real disposable Redis quotas [CONTACT-R11, R16] (requires redis-server and redis-cli on PATH)', () => {
  let server: ChildProcess;
  let directory: string;
  let socket: string;

  async function command(...args: string[]): Promise<string> {
    const { stdout } = await execute('redis-cli', ['--raw', '-s', socket, ...args], { timeout: 5000 });
    return stdout.trim();
  }

  async function limit(client: string, global: string): Promise<number[]> {
    return (await command('EVAL', CONTACT_RATE_LIMIT_SCRIPT, '2', client, global)).split('\n').map(Number);
  }

  beforeAll(async () => {
    directory = mkdtempSync(join(tmpdir(), 'wyeast-contact-redis-'));
    socket = join(directory, 'redis.sock');
    server = spawn('redis-server', [
      '--port', '0', '--unixsocket', socket, '--unixsocketperm', '700',
      '--save', '', '--appendonly', 'no', '--dir', directory,
    ], { stdio: 'ignore' });
    let startupError: Error | undefined;
    server.on('error', (error) => { startupError = error; });
    await vi.waitFor(async () => {
      if (startupError) throw startupError;
      if (server.exitCode !== null) throw new Error('Disposable Redis exited before becoming ready');
      expect(existsSync(socket)).toBe(true);
      expect(await command('PING')).toBe('PONG');
    }, { timeout: 5000 });
  });

  beforeEach(async () => {
    const seconds = Number((await command('TIME')).split('\n')[0]);
    const remaining = 900 - seconds % 900;
    if (remaining <= 2) await new Promise((resolve) => setTimeout(resolve, (remaining + 1) * 1000));
  });

  afterAll(async () => {
    if (server?.exitCode === null) {
      await new Promise<void>((resolve, reject) => {
        server.once('exit', () => resolve());
        server.once('error', reject);
        server.kill('SIGTERM');
      });
    }
    if (directory) rmdirSync(directory);
  });

  it('allows exactly five concurrent client attempts and keeps both counters atomic', async () => {
    const prefix = randomUUID();
    const results = await Promise.all(Array.from({ length: 12 }, () => limit(`${prefix}:client`, `${prefix}:global`)));
    expect(results.map(([count]) => count).sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    expect(results.filter(([count, , globalCount]) => count <= 5 && globalCount <= 50)).toHaveLength(5);
    for (const [count, , globalCount] of results) expect(count).toBe(globalCount);
  });

  it('allows exactly 50 concurrent global attempts across separate clients', async () => {
    const prefix = randomUUID();
    const results = await Promise.all(Array.from({ length: 60 }, (_, index) => limit(`${prefix}:client:${index}`, `${prefix}:global`)));
    expect(results.every(([count]) => count === 1)).toBe(true);
    expect(results.filter(([count, , globalCount]) => count <= 5 && globalCount <= 50)).toHaveLength(50);
    expect(results.map(([, , count]) => count).sort((a, b) => a - b)).toEqual(Array.from({ length: 60 }, (_, index) => index + 1));
  });

  it('uses Redis time, aligned windows and exact expiry boundaries', async () => {
    const prefix = randomUUID();
    const client = `${prefix}:client`;
    const global = `${prefix}:global`;
    const [, reset, , globalReset, now] = await limit(client, global);
    expect(reset).toBe(Math.floor(now / 900) * 900 + 900);
    expect(globalReset).toBe(Math.floor(now / 3600) * 3600 + 3600);
    expect(Number(await command('EXPIRETIME', client))).toBe(reset);
    expect(Number(await command('EXPIRETIME', global))).toBe(globalReset);
    await command('HSET', client, 'window', String(reset - 1800), 'count', '100');
    await command('HSET', global, 'window', String(globalReset - 7200), 'count', '100');
    const [count, , globalCount] = await limit(client, global);
    expect(count).toBe(1);
    expect(globalCount).toBe(1);
  });

  it('restarts an expired client counter without resetting the shared global counter', async () => {
    const prefix = randomUUID();
    const client = `${prefix}:client`;
    const global = `${prefix}:global`;
    await limit(client, global);
    await command('PEXPIRE', client, '1');
    await vi.waitFor(async () => expect(await command('EXISTS', client)).toBe('0'));
    const [count, , globalCount] = await limit(client, global);
    expect(count).toBe(1);
    expect(globalCount).toBe(2);
  });
});
