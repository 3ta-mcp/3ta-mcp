#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export const VERSION = PKG.version;
export const DEFAULT_ENDPOINT = 'https://api.3ta.info/mcp';
export const OAUTH_DISCOVERY_URL = 'https://api.3ta.info/.well-known/oauth-protected-resource/mcp';
export const MCP_DISCOVERY_URL = 'https://3ta.info/.well-known/mcp.json';
export const LLMS_TXT_URL = 'https://3ta.info/llms.txt';
export const AGENTIC_IDS_URL = 'https://3ta.info/agentic-ids.json';
export const REGISTRY_ID = 'info.3ta/hotels@1.0.0';
export const WEBSITE_GUIDE_URL = 'https://3ta.info/ai/';

export const CATALOG = Object.freeze({
  hotels: 2399,
  cities: 951,
  countries: 128,
  privilegeGroups: 10,
  michelinHotelRestaurants: 245,
});

export const OAUTH_SCOPES = Object.freeze([
  'search',
  'guests:read',
  'bookings:draft',
  'bookings:read',
  'bookings:cancel_free',
  'rewards:read',
]);

export const TOOL_GROUPS = Object.freeze([
  'Hotel Discovery & Live GDS Rates',
  'Bookings & Trips',
  'Member & 3 COIN',
  'Private Aviation',
]);

export const TOOLS = Object.freeze([
  // Hotel Discovery & Live GDS Rates (2)
  {
    name: 'search_hotels',
    group: 'Hotel Discovery & Live GDS Rates',
    access: 'read-only',
    scope: 'search',
    description: 'Live "from" prices by city/country slug, hotel IDs, or SVAMI Agentic IDs (AI-XXXXXX).',
  },
  {
    name: 'get_offers',
    group: 'Hotel Discovery & Live GDS Rates',
    access: 'read-only',
    scope: 'search',
    description: 'Live rooms, 3TA Privileges rates, cancellation rules, and 3 COIN estimates for one hotel (30-min expiry).',
  },
  // Bookings & Trips (6)
  {
    name: 'create_booking_draft',
    group: 'Bookings & Trips',
    access: 'write',
    scope: 'bookings:draft',
    description: 'Create a booking draft returning an approvalUrl for human confirmation and card entry on 3ta.info.',
  },
  {
    name: 'get_booking_status',
    group: 'Bookings & Trips',
    access: 'read-only',
    scope: 'bookings:read',
    description: 'Check status of a confirmed booking (orderNumber) or a draft awaiting approval (draftId).',
  },
  {
    name: 'list_trips',
    group: 'Bookings & Trips',
    access: 'read-only',
    scope: 'bookings:read',
    description: 'List upcoming, past, cancelled, or all trips for the signed-in account.',
  },
  {
    name: 'request_change',
    group: 'Bookings & Trips',
    access: 'write',
    scope: 'bookings:draft',
    description: 'Request date, room, or special-request changes on an existing booking.',
  },
  {
    name: 'quote_cancellation',
    group: 'Bookings & Trips',
    access: 'read-only',
    scope: 'bookings:read',
    description: 'Quote current cancellation fee and free-cancellation deadline (freeUntil).',
  },
  {
    name: 'cancel_booking',
    group: 'Bookings & Trips',
    access: 'destructive',
    scope: 'bookings:cancel_free',
    description: 'Cancel a booking only when free to cancel (requires explicit bookings:cancel_free permission).',
  },
  // Member & 3 COIN (2)
  {
    name: 'list_saved_guests',
    group: 'Member & 3 COIN',
    access: 'read-only',
    scope: 'guests:read',
    description: 'List saved guest profiles (names, loyalty programme, and masked last 4 digits only).',
  },
  {
    name: 'get_3coin',
    group: 'Member & 3 COIN',
    access: 'read-only',
    scope: 'rewards:read',
    description: 'Check 3 COIN tier, available/pending balance, and recent ledger events.',
  },
  // Private Aviation (5)
  {
    name: 'search_jet_cities',
    group: 'Private Aviation',
    access: 'read-only',
    scope: 'search',
    description: 'Look up private aviation cities and FBO airports (name, IATA, or ICAO) for 64-bit IDs.',
  },
  {
    name: 'search_private_jets',
    group: 'Private Aviation',
    access: 'read-only',
    scope: 'search',
    description: 'Search live indicative private jet charter aircraft and USD pricing (one-way, round-trip, multi-leg).',
  },
  {
    name: 'list_fixed_price_jets',
    group: 'Private Aviation',
    access: 'read-only',
    scope: 'search',
    description: 'List curated North America and Europe fixed-price private charter routes.',
  },
  {
    name: 'list_empty_leg_jets',
    group: 'Private Aviation',
    access: 'read-only',
    scope: 'search',
    description: 'List global repositioning empty-leg private jet flights with indicative USD pricing.',
  },
  {
    name: 'submit_jet_inquiry',
    group: 'Private Aviation',
    access: 'write',
    scope: 'oauth',
    description: 'Submit a private aviation proposal inquiry after explicit user confirmation (no online booking/charge).',
  },
]);

export const CONFIG_TARGETS = Object.freeze(['claude', 'cursor', 'vscode', 'windsurf', 'json']);

export function validateEndpoint(raw) {
  if (typeof raw !== 'string') {
    throw new Error('Invalid --endpoint value: expected a non-empty https:// URL.');
  }
  const value = raw.trim();
  if (!value || /[\s\u0000-\u001f\u007f]/.test(value)) {
    throw new Error(`Invalid --endpoint URL "${raw}": only clean https:// URLs are allowed.`);
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`Invalid --endpoint URL "${raw}": only https:// URLs are allowed.`);
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(`Refusing non-HTTPS endpoint "${value}": only https:// URLs are allowed.`);
  }
  if (parsed.username || parsed.password) {
    throw new Error('Invalid --endpoint URL: embedded credentials are not allowed.');
  }
  if (!parsed.hostname) {
    throw new Error(`Invalid --endpoint URL "${raw}": hostname is required.`);
  }
  return parsed.toString();
}

export function buildBridgeCommand(endpoint = DEFAULT_ENDPOINT, extraArgs = [], platform = process.platform) {
  const validated = validateEndpoint(endpoint);
  return {
    command: platform === 'win32' ? 'npx.cmd' : 'npx',
    args: ['-y', 'mcp-remote', validated, ...extraArgs],
    endpoint: validated,
  };
}

export function buildConfig(target = 'json', endpoint = DEFAULT_ENDPOINT) {
  const normalized = String(target || 'json').toLowerCase();
  const validated = validateEndpoint(endpoint);

  if (!CONFIG_TARGETS.includes(normalized)) {
    throw new Error(
      `Unknown --config target "${target}". Expected one of: ${CONFIG_TARGETS.join(', ')}.`,
    );
  }

  switch (normalized) {
    case 'claude': {
      const bridgeArgs =
        validated === DEFAULT_ENDPOINT
          ? ['-y', '3ta-mcp']
          : ['-y', '3ta-mcp', '--endpoint', validated];
      return {
        nativeRemote: {
          recommended: true,
          setup: 'Claude.ai / Claude Desktop / Mobile -> Settings -> Connectors -> Add custom connector',
          url: validated,
          claudeCode: `claude mcp add --transport http 3ta ${validated}`,
        },
        desktopBridge: {
          file: 'claude_desktop_config.json',
          mcpServers: {
            '3ta': {
              command: 'npx',
              args: bridgeArgs,
            },
          },
        },
      };
    }
    case 'cursor':
      return {
        mcpServers: {
          '3ta': {
            type: 'http',
            url: validated,
          },
        },
      };
    case 'vscode':
      return {
        servers: {
          '3ta': {
            type: 'http',
            url: validated,
          },
        },
      };
    case 'windsurf':
      return {
        mcpServers: {
          '3ta': {
            serverUrl: validated,
          },
        },
      };
    case 'json':
    default:
      return {
        mcpServers: {
          '3ta': {
            type: 'http',
            url: validated,
          },
        },
      };
  }
}

export function buildInfoPayload(endpoint = DEFAULT_ENDPOINT) {
  const validated = validateEndpoint(endpoint);
  return {
    name: PKG.name,
    version: VERSION,
    title: '3TA Luxury Hotel MCP Server',
    endpoint: validated,
    transport: 'streamable-http',
    protocol: 'JSON-RPC 2.0',
    oauthDiscoveryUrl: OAUTH_DISCOVERY_URL,
    oauthScopes: [...OAUTH_SCOPES],
    registryId: REGISTRY_ID,
    websiteGuideUrl: WEBSITE_GUIDE_URL,
    discovery: {
      mcpJson: MCP_DISCOVERY_URL,
      llmsTxt: LLMS_TXT_URL,
      agenticIds: AGENTIC_IDS_URL,
    },
    catalog: { ...CATALOG },
    toolCount: TOOLS.length,
    tools: TOOLS.map((t) => ({ ...t })),
  };
}

export function buildToolsPayload(endpoint = DEFAULT_ENDPOINT) {
  const validated = validateEndpoint(endpoint);
  const groups = TOOL_GROUPS.map((group) => ({
    name: group,
    tools: TOOLS.filter((t) => t.group === group).map((t) => ({ ...t })),
  }));
  return {
    endpoint: validated,
    oauthDiscoveryUrl: OAUTH_DISCOVERY_URL,
    registryId: REGISTRY_ID,
    websiteGuideUrl: WEBSITE_GUIDE_URL,
    toolCount: TOOLS.length,
    groups,
    tools: TOOLS.map((t) => ({ ...t })),
  };
}

function formatToolsText(tools) {
  const lines = [];
  for (const group of TOOL_GROUPS) {
    const items = tools.filter((t) => t.group === group);
    lines.push(`${group} (${items.length}):`);
    for (const t of items) {
      lines.push(`  - ${t.name.padEnd(23)} [${t.access}, scope: ${t.scope}] ${t.description}`);
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}

export function formatInfoText(endpoint = DEFAULT_ENDPOINT) {
  const info = buildInfoPayload(endpoint);
  return [
    `3TA Luxury Hotel MCP Server (3ta-mcp v${info.version})`,
    `${CATALOG.hotels.toLocaleString('en-US')} curated luxury hotels · ${CATALOG.cities} cities · ${CATALOG.countries} countries · ${CATALOG.privilegeGroups}-group VIP privileges · ${CATALOG.michelinHotelRestaurants} MICHELIN hotel restaurants · Private Aviation`,
    '',
    `Remote Endpoint : ${info.endpoint}`,
    `Transport       : Streamable HTTP (JSON-RPC 2.0)`,
    `OAuth Discovery : ${info.oauthDiscoveryUrl}`,
    `OAuth Scopes    : ${info.oauthScopes.join(', ')}`,
    `MCP Registry ID : ${info.registryId}`,
    `Website Guide   : ${info.websiteGuideUrl}`,
    `MCP Discovery   : ${info.discovery.mcpJson}`,
    `AI Guide        : ${info.discovery.llmsTxt}`,
    `Agentic IDs     : ${info.discovery.agenticIds}`,
    '',
    `Tools (${info.toolCount}):`,
    formatToolsText(info.tools),
    '',
    'Zero Card Data in AI: travellers always confirm final terms and enter payment cards on https://3ta.info.',
  ].join('\n');
}

export function formatToolsTextOutput(endpoint = DEFAULT_ENDPOINT) {
  const payload = buildToolsPayload(endpoint);
  return [
    `3TA Luxury Hotel MCP Server — ${payload.toolCount} Tools`,
    `Endpoint        : ${payload.endpoint}`,
    `OAuth Discovery : ${payload.oauthDiscoveryUrl}`,
    `MCP Registry ID : ${payload.registryId}`,
    `Website Guide   : ${payload.websiteGuideUrl}`,
    '',
    formatToolsText(payload.tools),
  ].join('\n');
}

export function formatHelpText() {
  return [
    `3ta-mcp v${VERSION} — Official CLI & stdio bridge for the 3TA Luxury Hotel MCP Server`,
    '',
    'Usage:',
    '  npx -y 3ta-mcp [connect] [--endpoint <https-url>] [-- <mcp-remote-args...>]',
    '  npx -y 3ta-mcp --config [claude|cursor|vscode|windsurf|json] [--endpoint <https-url>]',
    '  npx -y 3ta-mcp --info [--json]',
    '  npx -y 3ta-mcp --tools [--json]',
    '  npx -y 3ta-mcp --version',
    '  npx -y 3ta-mcp --help',
    '',
    'Commands & Options:',
    '  (default) / connect     Bridge a stdio MCP client to https://api.3ta.info/mcp via mcp-remote',
    '  --endpoint <https-url>  Override remote MCP endpoint (https:// only; default: https://api.3ta.info/mcp)',
    '  --config [target]       Print client config JSON (claude, cursor, vscode, windsurf, json)',
    '  --info                  Show server endpoint, OAuth 2.0 discovery, Registry ID, guide, and all 15 tools',
    '  --tools                 List all 15 MCP tools grouped by capability',
    '  --json                  Emit machine-readable JSON (for --info, --tools, or --dry-run)',
    '  --dry-run               Print the mcp-remote bridge command without launching it',
    '  -v, --version           Print CLI version',
    '  -h, --help              Show this help message',
    '',
    'Resources:',
    `  Endpoint        ${DEFAULT_ENDPOINT}`,
    `  OAuth Discovery ${OAUTH_DISCOVERY_URL}`,
    `  MCP Registry    ${REGISTRY_ID}`,
    `  Setup Guide     ${WEBSITE_GUIDE_URL}`,
  ].join('\n');
}

export function parseArgs(argv) {
  let mode = 'connect';
  let configTarget = 'json';
  let endpoint = DEFAULT_ENDPOINT;
  let json = false;
  let dryRun = false;
  const extraArgs = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === '--') {
      extraArgs.push(...argv.slice(i + 1));
      break;
    }

    if (arg === '-h' || arg === '--help' || (i === 0 && arg === 'help')) {
      mode = 'help';
      continue;
    }

    if (arg === '-v' || arg === '--version' || (i === 0 && arg === 'version')) {
      mode = 'version';
      continue;
    }

    if (arg === '--info' || (i === 0 && arg === 'info')) {
      mode = 'info';
      continue;
    }

    if (arg === '--tools' || (i === 0 && arg === 'tools')) {
      mode = 'tools';
      continue;
    }

    if (i === 0 && arg === 'connect') {
      mode = 'connect';
      continue;
    }

    if (arg === '--json') {
      json = true;
      continue;
    }

    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }

    if (arg === '--endpoint') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error('Missing value for --endpoint. Expected an https:// URL.');
      }
      endpoint = validateEndpoint(next);
      i += 1;
      continue;
    }

    if (arg.startsWith('--endpoint=')) {
      endpoint = validateEndpoint(arg.slice('--endpoint='.length));
      continue;
    }

    if (arg === '--config' || (i === 0 && arg === 'config')) {
      mode = 'config';
      const next = argv[i + 1];
      if (next && !next.startsWith('-')) {
        configTarget = next;
        i += 1;
      } else {
        configTarget = 'json';
      }
      continue;
    }

    if (arg.startsWith('--config=')) {
      mode = 'config';
      configTarget = arg.slice('--config='.length) || 'json';
      continue;
    }

    // Pass any additional arguments through to mcp-remote in connect mode.
    extraArgs.push(arg);
  }

  return { mode, configTarget, endpoint, json, dryRun, extraArgs };
}

export function resolveWindowsNpxCli(env = process.env, execPath = process.execPath) {
  const candidates = [];
  const seen = new Set();
  const addCandidate = (filePath) => {
    if (!filePath) return;
    const resolved = path.resolve(filePath);
    if (!seen.has(resolved)) {
      seen.add(resolved);
      candidates.push(resolved);
    }
  };

  if (typeof env?.npm_execpath === 'string' && env.npm_execpath.trim()) {
    addCandidate(path.resolve(path.dirname(env.npm_execpath.trim()), 'npx-cli.js'));
  }

  if (typeof execPath === 'string' && execPath.trim()) {
    addCandidate(path.join(path.dirname(execPath.trim()), 'node_modules', 'npm', 'bin', 'npx-cli.js'));
  }

  const pathEnv = env?.PATH || env?.Path || '';
  if (typeof pathEnv === 'string' && pathEnv) {
    for (const rawEntry of pathEnv.split(path.delimiter)) {
      const dir = rawEntry.trim().replace(/^"(.*)"$/, '$1');
      if (!dir) continue;
      addCandidate(path.join(dir, 'node_modules', 'npm', 'bin', 'npx-cli.js'));
    }
  }

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

function launchBridge(endpoint, extraArgs) {
  const spec = buildBridgeCommand(endpoint, extraArgs, process.platform);
  let child;

  if (process.platform === 'win32') {
    const npxCli = resolveWindowsNpxCli();
    if (!npxCli) {
      process.stderr.write(
        `3ta-mcp: could not locate npx-cli.js on Windows.\n` +
          `Please run directly: npx -y mcp-remote ${spec.endpoint}\n` +
          `Or connect your MCP client natively using the Streamable HTTP endpoint: ${spec.endpoint}\n`,
      );
      process.exit(1);
      return;
    }
    child = spawn(process.execPath, [npxCli, ...spec.args], { stdio: 'inherit', shell: false });
  } else {
    child = spawn(spec.command, spec.args, { stdio: 'inherit', shell: false });
  }

  const forwardSignal = (signal) => {
    if (!child.killed) {
      try {
        child.kill(signal);
      } catch {
        // Child may already have exited.
      }
    }
  };

  const onSigInt = () => forwardSignal('SIGINT');
  const onSigTerm = () => forwardSignal('SIGTERM');
  process.on('SIGINT', onSigInt);
  process.on('SIGTERM', onSigTerm);

  const cleanup = () => {
    process.off('SIGINT', onSigInt);
    process.off('SIGTERM', onSigTerm);
  };

  child.on('error', (err) => {
    cleanup();
    process.stderr.write(`3ta-mcp: failed to launch ${spec.command}: ${err.message}\n`);
    process.exit(1);
  });

  child.on('exit', (code, signal) => {
    cleanup();
    if (signal) {
      const signalExitCode = signal === 'SIGINT' ? 130 : signal === 'SIGTERM' ? 143 : 1;
      process.exit(signalExitCode);
    }
    process.exit(code ?? 0);
  });
}

export function runCli(argv = process.argv.slice(2)) {
  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (err) {
    process.stderr.write(`3ta-mcp: ${err.message}\n`);
    process.exit(1);
  }

  try {
    switch (parsed.mode) {
      case 'help':
        process.stdout.write(`${formatHelpText()}\n`);
        return;

      case 'version':
        process.stdout.write(`${VERSION}\n`);
        return;

      case 'config': {
        const config = buildConfig(parsed.configTarget, parsed.endpoint);
        process.stdout.write(`${JSON.stringify(config, null, 2)}\n`);
        return;
      }

      case 'info': {
        if (parsed.json) {
          process.stdout.write(`${JSON.stringify(buildInfoPayload(parsed.endpoint), null, 2)}\n`);
        } else {
          process.stdout.write(`${formatInfoText(parsed.endpoint)}\n`);
        }
        return;
      }

      case 'tools': {
        if (parsed.json) {
          process.stdout.write(`${JSON.stringify(buildToolsPayload(parsed.endpoint), null, 2)}\n`);
        } else {
          process.stdout.write(`${formatToolsTextOutput(parsed.endpoint)}\n`);
        }
        return;
      }

      case 'connect':
      default: {
        if (parsed.dryRun) {
          const spec = buildBridgeCommand(parsed.endpoint, parsed.extraArgs, process.platform);
          if (parsed.json) {
            process.stdout.write(`${JSON.stringify({ mode: 'bridge', ...spec }, null, 2)}\n`);
          } else {
            process.stdout.write(`${spec.command} ${spec.args.join(' ')}\n`);
          }
          return;
        }
        launchBridge(parsed.endpoint, parsed.extraArgs);
      }
    }
  } catch (err) {
    process.stderr.write(`3ta-mcp: ${err.message}\n`);
    process.exit(1);
  }
}

function isDirectExecution() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]);
  } catch {
    return path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);
  }
}

if (isDirectExecution()) {
  runCli();
}
