#!/usr/bin/env node
/**
 * One-command setup for the portside-tools 7-tool suite (@saksia/*).
 *
 * Usage:
 *   node install.mjs --client antigravity|claude|cursor [--workspace <dir>] [--npx] [--dry-run]
 *
 * - Default mode wires local built clones under --workspace (default: cwd).
 * - Pass --npx to configure `npx -y @saksia/<tool>` instead of local clones.
 * - For Antigravity, also installs all available `skills/<tool>/SKILL.md` files into ~/.gemini/config/skills/.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TOOLS = ['anchor', 'pgcheck', 'proof', 'shipgate', 'envguard', 'relay', 'stamp'];

function parseArgs(argv) {
  const opts = {
    client: 'antigravity',
    workspace: process.cwd(),
    useNpx: false,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--client' && argv[i + 1]) opts.client = argv[++i];
    else if (arg === '--workspace' && argv[i + 1]) opts.workspace = path.resolve(argv[++i]);
    else if (arg === '--npx') opts.useNpx = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--help' || arg === '-h') {
      process.stdout.write(
        'Usage: node install.mjs [--client antigravity|claude|cursor] [--workspace <dir>] [--npx] [--dry-run]\n',
      );
      process.exit(0);
    }
  }
  return opts;
}

function resolveMcpConfigPath(client) {
  const home = os.homedir();
  switch (client) {
    case 'antigravity':
      return path.join(home, '.gemini', 'config', 'mcp_config.json');
    case 'claude':
      return path.join(home, '.claude.json');
    case 'cursor':
      return path.join(home, '.cursor', 'mcp.json');
    default:
      throw new Error(`Unsupported client "${client}". Use antigravity, claude, or cursor.`);
  }
}

function buildEntry(tool, opts) {
  if (opts.useNpx) {
    return {
      command: process.platform === 'win32' ? 'npx.cmd' : 'npx',
      args: ['-y', `@saksia/${tool}`],
    };
  }
  const distPath = path.join(opts.workspace, tool, 'dist', 'index.js').replace(/\\/g, '/');
  return {
    command: 'node',
    args: [distPath],
  };
}

const opts = parseArgs(process.argv.slice(2));
const configPath = resolveMcpConfigPath(opts.client);

let existing = {};
if (existsSync(configPath)) {
  try {
    existing = JSON.parse(readFileSync(configPath, 'utf8'));
  } catch {
    existing = {};
  }
}

const mcpServers = { ...(existing.mcpServers ?? {}) };
const configured = [];

for (const tool of TOOLS) {
  const distEntry = path.join(opts.workspace, tool, 'dist', 'index.js');
  if (!opts.useNpx && !existsSync(distEntry)) {
    continue;
  }
  mcpServers[tool] = buildEntry(tool, opts);
  configured.push(tool);
}

const nextConfig = { ...existing, mcpServers };

if (opts.dryRun) {
  process.stdout.write(`[DRY RUN] Would update ${configPath} with ${configured.length} MCP server(s): ${configured.join(', ')}\n`);
} else {
  mkdirSync(path.dirname(configPath), { recursive: true });
  writeFileSync(configPath, `${JSON.stringify(nextConfig, null, 2)}\n`, 'utf8');
  process.stdout.write(`Updated ${configPath} with ${configured.length} MCP server(s): ${configured.join(', ')}\n`);
}

if (opts.client === 'antigravity' && !opts.useNpx) {
  const skillsRoot = path.join(os.homedir(), '.gemini', 'config', 'skills');
  const installedSkills = [];
  for (const tool of configured) {
    const srcSkill = path.join(opts.workspace, tool, 'skills', tool, 'SKILL.md');
    if (!existsSync(srcSkill)) continue;
    const dstSkill = path.join(skillsRoot, tool, 'SKILL.md');
    if (!opts.dryRun) {
      mkdirSync(path.dirname(dstSkill), { recursive: true });
      copyFileSync(srcSkill, dstSkill);
    }
    installedSkills.push(tool);
  }
  process.stdout.write(
    `${opts.dryRun ? '[DRY RUN] Would install' : 'Installed'} ${installedSkills.length} skill(s): ${installedSkills.join(', ')}\n`,
  );
}
