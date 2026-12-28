import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_ENDPOINT,
  OAUTH_DISCOVERY_URL,
  REGISTRY_ID,
  WEBSITE_GUIDE_URL,
  buildBridgeCommand,
  resolveWindowsNpxCli,
  validateEndpoint,
} from '../bin/3ta-mcp.mjs';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');
const BIN_PATH = path.join(REPO_ROOT, 'bin', '3ta-mcp.mjs');
const PKG = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
const BACKEND_MCP_PATH = path.resolve(REPO_ROOT, '..', '3TA', 'backend', 'api', 'mcp.ts');

function runCli(args) {
  try {
    const stdout = execFileSync(process.execPath, [BIN_PATH, ...args], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 0, stdout, stderr: '' };
  } catch (err) {
    return {
      status: err.status ?? 1,
      stdout: String(err.stdout ?? ''),
      stderr: String(err.stderr ?? ''),
    };
  }
}

function extractBackendToolNames(mcpTsSource) {
  const start = mcpTsSource.indexOf('function contractTools(');
  const end = mcpTsSource.indexOf('const rpcError =', start);
  assert.ok(start !== -1 && end !== -1, 'Could not locate contractTools() in backend/api/mcp.ts');
  const body = mcpTsSource.slice(start, end);
  return [...body.matchAll(/\bname:\s*'([a-z0-9_]+)'\s*,\s*title:/g)].map((m) => m[1]);
}

function extractReadmeToolNames(readmeSource) {
  const start = readmeSource.indexOf('## Tools (15)');
  const end = readmeSource.indexOf('## Multilingual Overview', start);
  assert.ok(start !== -1 && end !== -1, 'Could not locate Tools (15) section before Multilingual Overview in README.md');
  const section = readmeSource.slice(start, end);
  return [...section.matchAll(/^\|\s*`([a-z0-9_]+)`\s*\|/gm)].map((m) => m[1]);
}

test('bin/3ta-mcp.mjs has POSIX shebang, LF line endings, and zero package dependencies', () => {
  const binRaw = readFileSync(BIN_PATH, 'utf8');
  assert.ok(binRaw.startsWith('#!/usr/bin/env node\n'), 'bin script must start with #!/usr/bin/env node\\n');
  assert.ok(!binRaw.includes('\r'), 'bin script must use LF line endings for macOS/Linux compatibility');
  assert.equal(PKG.dependencies, undefined, 'package.json must have zero runtime dependencies');
  assert.equal(PKG.devDependencies, undefined, 'package.json must have zero devDependencies');
  assert.equal(PKG.name, '3ta-mcp');
  assert.equal(PKG.license, 'MIT');
  assert.equal(PKG.type, 'module');
  assert.deepEqual(PKG.publishConfig, { access: 'public' });
});

test('--help and -h print clear CLI usage and exit 0', () => {
  for (const flag of ['--help', '-h']) {
    const res = runCli([flag]);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /npx -y 3ta-mcp/);
    assert.match(res.stdout, /https:\/\/api\.3ta\.info\/mcp/);
    assert.match(res.stdout, /--config/);
    assert.match(res.stdout, /--info/);
    assert.match(res.stdout, /--tools/);
    assert.match(res.stdout, /https:\/\/3ta\.info\/ai\//);
  }
});

test('--version and -v print package.json version and exit 0', () => {
  for (const flag of ['--version', '-v']) {
    const res = runCli([flag]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout.trim(), PKG.version);
  }
});

test('--info outputs endpoint, OAuth discovery, Registry ID, website guide, and 15 tools (text & JSON)', () => {
  const textRes = runCli(['--info']);
  assert.equal(textRes.status, 0);
  assert.match(textRes.stdout, /https:\/\/api\.3ta\.info\/mcp/);
  assert.match(textRes.stdout, /https:\/\/api\.3ta\.info\/\.well-known\/oauth-protected-resource\/mcp/);
  assert.match(textRes.stdout, /info\.3ta\/hotels@1\.0\.0/);
  assert.match(textRes.stdout, /https:\/\/3ta\.info\/ai\//);
  assert.match(textRes.stdout, /2,399/);
  assert.match(textRes.stdout, /951/);
  assert.match(textRes.stdout, /Tools \(15\)/);

  const jsonRes = runCli(['--info', '--json']);
  assert.equal(jsonRes.status, 0);
  const info = JSON.parse(jsonRes.stdout);
  assert.equal(info.name, '3ta-mcp');
  assert.equal(info.version, PKG.version);
  assert.equal(info.endpoint, DEFAULT_ENDPOINT);
  assert.equal(info.oauthDiscoveryUrl, OAUTH_DISCOVERY_URL);
  assert.equal(info.registryId, REGISTRY_ID);
  assert.equal(info.websiteGuideUrl, WEBSITE_GUIDE_URL);
  assert.equal(info.catalog.hotels, 2399);
  assert.equal(info.catalog.cities, 951);
  assert.equal(info.toolCount, 15);
  assert.equal(info.tools.length, 15);
});

test('--tools and --tools --json output all 15 tools in 4 capability groups', () => {
  const textRes = runCli(['--tools']);
  assert.equal(textRes.status, 0);
  assert.match(textRes.stdout, /Hotel Discovery & Live GDS Rates \(2\)/);
  assert.match(textRes.stdout, /Bookings & Trips \(6\)/);
  assert.match(textRes.stdout, /Member & 3 COIN \(2\)/);
  assert.match(textRes.stdout, /Private Aviation \(5\)/);

  const jsonRes = runCli(['--tools', '--json']);
  assert.equal(jsonRes.status, 0);
  const data = JSON.parse(jsonRes.stdout);
  assert.equal(data.endpoint, DEFAULT_ENDPOINT);
  assert.equal(data.oauthDiscoveryUrl, OAUTH_DISCOVERY_URL);
  assert.equal(data.registryId, REGISTRY_ID);
  assert.equal(data.websiteGuideUrl, WEBSITE_GUIDE_URL);
  assert.equal(data.toolCount, 15);
  assert.equal(data.groups.length, 4);
  assert.equal(data.tools.length, 15);
});

test('--config outputs valid paste-ready JSON for claude, cursor, vscode, windsurf, json, and default', () => {
  const claudeRes = runCli(['--config', 'claude']);
  assert.equal(claudeRes.status, 0);
  const claude = JSON.parse(claudeRes.stdout);
  assert.equal(claude.nativeRemote.url, DEFAULT_ENDPOINT);
  assert.match(claude.nativeRemote.claudeCode, /claude mcp add --transport http 3ta https:\/\/api\.3ta\.info\/mcp/);
  assert.equal(claude.desktopBridge.mcpServers['3ta'].command, 'npx');
  assert.deepEqual(claude.desktopBridge.mcpServers['3ta'].args, ['-y', '3ta-mcp']);

  const claudeCustomRes = runCli(['--config', 'claude', '--endpoint', 'https://api-cert.3ta.info/mcp']);
  assert.equal(claudeCustomRes.status, 0);
  const claudeCustom = JSON.parse(claudeCustomRes.stdout);
  assert.equal(claudeCustom.nativeRemote.url, 'https://api-cert.3ta.info/mcp');
  assert.deepEqual(claudeCustom.desktopBridge.mcpServers['3ta'].args, [
    '-y',
    '3ta-mcp',
    '--endpoint',
    'https://api-cert.3ta.info/mcp',
  ]);

  const cursorRes = runCli(['--config', 'cursor']);
  assert.equal(cursorRes.status, 0);
  const cursor = JSON.parse(cursorRes.stdout);
  assert.equal(cursor.mcpServers['3ta'].url, DEFAULT_ENDPOINT);

  const vscodeRes = runCli(['--config', 'vscode']);
  assert.equal(vscodeRes.status, 0);
  const vscode = JSON.parse(vscodeRes.stdout);
  assert.equal(vscode.servers['3ta'].type, 'http');
  assert.equal(vscode.servers['3ta'].url, DEFAULT_ENDPOINT);

  const windsurfRes = runCli(['--config', 'windsurf']);
  assert.equal(windsurfRes.status, 0);
  const windsurf = JSON.parse(windsurfRes.stdout);
  assert.equal(windsurf.mcpServers['3ta'].serverUrl, DEFAULT_ENDPOINT);

  for (const args of [['--config', 'json'], ['--config']]) {
    const res = runCli(args);
    assert.equal(res.status, 0);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.mcpServers['3ta'].url, DEFAULT_ENDPOINT);
  }

  const badRes = runCli(['--config', 'unknown-client']);
  assert.notEqual(badRes.status, 0);
  assert.match(badRes.stderr, /Unknown --config target/);
});

test('--endpoint rejects non-HTTPS, credentialed, malformed, and missing URLs', () => {
  const badUrls = [
    'http://evil.example',
    'http://api.3ta.info/mcp',
    'http://localhost:8787/mcp',
    'file:///etc/passwd',
    'javascript:alert(1)',
    'https://user:pass@api.3ta.info/mcp',
    'not-a-url',
  ];

  for (const bad of badUrls) {
    assert.throws(() => validateEndpoint(bad));
    const res = runCli(['--endpoint', bad, '--dry-run']);
    assert.notEqual(res.status, 0, `Expected non-zero exit for --endpoint ${bad}`);
    assert.match(res.stderr, /3ta-mcp:/);
  }

  const missingRes = runCli(['--endpoint']);
  assert.notEqual(missingRes.status, 0);
  assert.match(missingRes.stderr, /Missing value for --endpoint/);
});

test('--dry-run and buildBridgeCommand produce exact cross-platform mcp-remote arguments', () => {
  const winSpec = buildBridgeCommand(DEFAULT_ENDPOINT, ['--transport', 'http-only'], 'win32');
  assert.equal(winSpec.command, 'npx.cmd');
  assert.deepEqual(winSpec.args, ['-y', 'mcp-remote', DEFAULT_ENDPOINT, '--transport', 'http-only']);

  const posixSpec = buildBridgeCommand('https://api-cert.3ta.info/mcp', ['--debug'], 'darwin');
  assert.equal(posixSpec.command, 'npx');
  assert.deepEqual(posixSpec.args, ['-y', 'mcp-remote', 'https://api-cert.3ta.info/mcp', '--debug']);

  const dryJsonRes = runCli([
    'connect',
    '--endpoint',
    'https://api.3ta.info/mcp',
    '--dry-run',
    '--json',
    '--',
    '--transport',
    'http-only',
  ]);
  assert.equal(dryJsonRes.status, 0);
  const dry = JSON.parse(dryJsonRes.stdout);
  assert.equal(dry.mode, 'bridge');
  assert.equal(dry.command, process.platform === 'win32' ? 'npx.cmd' : 'npx');
  assert.deepEqual(dry.args, ['-y', 'mcp-remote', DEFAULT_ENDPOINT, '--transport', 'http-only']);

  const dryTextRes = runCli(['--dry-run']);
  assert.equal(dryTextRes.status, 0);
  assert.equal(
    dryTextRes.stdout.trim(),
    `${process.platform === 'win32' ? 'npx.cmd' : 'npx'} -y mcp-remote ${DEFAULT_ENDPOINT}`,
  );
});

test('bin/3ta-mcp.mjs never invokes a shell (no shell: true, exec, or execSync)', () => {
  const binRaw = readFileSync(BIN_PATH, 'utf8');
  assert.doesNotMatch(binRaw, /shell:\s*true/, 'bin/3ta-mcp.mjs must never pass shell: true');
  assert.doesNotMatch(binRaw, /\bshell\s*:\s*true\b/, 'bin/3ta-mcp.mjs must never enable shell execution');
  assert.doesNotMatch(binRaw, /\bexec\s*\(/, 'bin/3ta-mcp.mjs must never call exec()');
  assert.doesNotMatch(binRaw, /\bexecSync\s*\(/, 'bin/3ta-mcp.mjs must never call execSync()');
  assert.match(binRaw, /shell:\s*false/, 'spawn() calls should explicitly disable shell execution');
});

test('resolveWindowsNpxCli returns null when missing and resolves npx-cli.js in priority order', () => {
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), '3ta-mcp-npx-'));
  try {
    const missingExec = path.join(tmpRoot, 'missing', 'node.exe');
    assert.equal(resolveWindowsNpxCli({}, missingExec), null);
    assert.equal(
      resolveWindowsNpxCli(
        {
          npm_execpath: path.join(tmpRoot, 'no-npm', 'npm-cli.js'),
          PATH: path.join(tmpRoot, 'empty-path'),
        },
        missingExec,
      ),
      null,
    );

    const envBinDir = path.join(tmpRoot, 'from-env');
    const envNpxCli = path.join(envBinDir, 'npx-cli.js');
    mkdirSync(envBinDir, { recursive: true });
    writeFileSync(envNpxCli, '// stub\n', 'utf8');

    const execDir = path.join(tmpRoot, 'from-exec');
    const execNpxCli = path.join(execDir, 'node_modules', 'npm', 'bin', 'npx-cli.js');
    mkdirSync(path.dirname(execNpxCli), { recursive: true });
    writeFileSync(execNpxCli, '// stub\n', 'utf8');

    const pathDir = path.join(tmpRoot, 'from-path');
    const pathNpxCli = path.join(pathDir, 'node_modules', 'npm', 'bin', 'npx-cli.js');
    mkdirSync(path.dirname(pathNpxCli), { recursive: true });
    writeFileSync(pathNpxCli, '// stub\n', 'utf8');

    // 1. env.npm_execpath takes precedence over execPath and PATH.
    assert.equal(
      resolveWindowsNpxCli(
        {
          npm_execpath: path.join(envBinDir, 'npm-cli.js'),
          PATH: pathDir,
        },
        path.join(execDir, 'node.exe'),
      ),
      envNpxCli,
    );

    // 2. execPath sibling node_modules/npm/bin/npx-cli.js takes precedence over PATH.
    assert.equal(
      resolveWindowsNpxCli(
        { PATH: pathDir },
        path.join(execDir, 'node.exe'),
      ),
      execNpxCli,
    );

    // 3. Falls back to scanning PATH / Path directories (including quoted entries).
    assert.equal(
      resolveWindowsNpxCli(
        { PATH: [path.join(tmpRoot, 'nonexistent'), `"${pathDir}"`].join(path.delimiter) },
        missingExec,
      ),
      pathNpxCli,
    );
    assert.equal(
      resolveWindowsNpxCli(
        { Path: pathDir },
        missingExec,
      ),
      pathNpxCli,
    );

    // 4. Resolves the real npx-cli.js in the current Windows environment.
    if (process.platform === 'win32') {
      const detected = resolveWindowsNpxCli();
      assert.ok(detected, 'Expected resolveWindowsNpxCli() to find npx-cli.js on Windows');
      assert.equal(path.basename(detected), 'npx-cli.js');
      assert.ok(existsSync(detected), `Expected resolved npx-cli.js to exist at ${detected}`);
    }
  } finally {
    rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('15 tool names in CLI and README.md match D:\\3ta\\3TA\\backend\\api\\mcp.ts 100%', () => {
  assert.ok(
    existsSync(BACKEND_MCP_PATH),
    `Expected backend source of truth at ${BACKEND_MCP_PATH}`,
  );

  const backendTools = extractBackendToolNames(readFileSync(BACKEND_MCP_PATH, 'utf8'));
  assert.equal(backendTools.length, 15, `Expected 15 backend tools, found ${backendTools.length}`);

  const cliRes = runCli(['--tools', '--json']);
  assert.equal(cliRes.status, 0);
  const cliTools = JSON.parse(cliRes.stdout).tools.map((t) => t.name);
  assert.equal(cliTools.length, 15);
  assert.deepEqual([...cliTools].sort(), [...backendTools].sort());

  const readme = readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
  const readmeTools = extractReadmeToolNames(readme);
  assert.equal(readmeTools.length, 15);
  assert.deepEqual([...readmeTools].sort(), [...backendTools].sort());
});

test('README.md, manifests, and packaged files satisfy content, schema, and safety guardrails', () => {
  const readme = readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
  assert.match(readme, /3TA Luxury Hotel MCP Server/);
  assert.match(readme, /npx -y 3ta-mcp/);
  assert.match(readme, /2,399/);
  assert.match(readme, /951/);
  assert.ok(
    readme.includes('v=6b329e6310df6399f9af08660c14a039b4ad4a231c567c1c63ccb96f'),
    'README.md must preserve the M8ven Verified Publisher badge token',
  );
  assert.ok(
    readme.indexOf('## Quick Specs') < readme.indexOf('## Tools (15)') &&
      readme.indexOf('## Tools (15)') < readme.indexOf('## Multilingual Overview'),
    'Quick Specs and Tools (15) must appear before Multilingual Overview',
  );

  const serverJson = JSON.parse(readFileSync(path.join(REPO_ROOT, 'server.json'), 'utf8'));
  assert.equal(serverJson.name, 'info.3ta/hotels');
  assert.ok(serverJson.description.length <= 100, 'server.json description must stay <= 100 chars per MCP Registry schema');
  assert.match(serverJson.description, /2,399/);
  assert.equal(serverJson.remotes[0].url, DEFAULT_ENDPOINT);

  const grokPlugin = JSON.parse(readFileSync(path.join(REPO_ROOT, '.grok-plugin', 'plugin.json'), 'utf8'));
  assert.equal(grokPlugin.name, '3ta');
  assert.match(grokPlugin.description, /2,399/);

  const mcpJson = JSON.parse(readFileSync(path.join(REPO_ROOT, '.mcp.json'), 'utf8'));
  assert.equal(mcpJson.mcpServers['3ta'].url, DEFAULT_ENDPOINT);

  const filesToCheck = [
    'package.json',
    'bin/3ta-mcp.mjs',
    'README.md',
    'LICENSE',
    'SKILL.md',
    'skills/3ta-luxury-hotels/SKILL.md',
    'server.json',
    '.grok-plugin/plugin.json',
    'gemini-extension.json',
    '.antigravity-plugin/plugin.json',
    'mcp_config.json',
  ];

  for (const rel of filesToCheck) {
    const content = readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.ok(!content.includes('2,393'), `${rel} still contains outdated count 2,393`);
    assert.ok(!content.includes('949'), `${rel} still contains outdated city count 949`);
    assert.ok(!/AIU-[A-Z0-9]+/.test(content), `${rel} must never expose internal AIU- room codes`);
    assert.ok(!/3ta_(at|rt|pt)_[A-Za-z0-9]+/.test(content), `${rel} must never contain bearer/refresh tokens`);
    assert.ok(!/\bweather\b/i.test(content), `${rel} must not include weather features`);
  }
});

test('Gemini CLI extension and Antigravity plugin manifests are valid, aligned, and coexist with Grok/.mcp.json', () => {
  // 1. Google Gemini CLI Extension manifest (gemini-extension.json)
  const geminiExt = JSON.parse(readFileSync(path.join(REPO_ROOT, 'gemini-extension.json'), 'utf8'));
  assert.equal(geminiExt.name, '3ta');
  assert.match(geminiExt.name, /^[a-z0-9-]+$/);
  assert.equal(geminiExt.version, PKG.version);
  assert.match(geminiExt.description, /2,399/);
  assert.match(geminiExt.description, /\b15\b/);
  assert.match(geminiExt.description, /Zero Card Data in AI/);
  assert.equal(geminiExt.contextFileName, 'SKILL.md');
  assert.ok(existsSync(path.join(REPO_ROOT, geminiExt.contextFileName)), 'gemini-extension.json contextFileName must exist');
  assert.equal(geminiExt.mcpServers['3ta'].httpUrl, DEFAULT_ENDPOINT);
  assert.equal(geminiExt.mcpServers['3ta'].oauth?.enabled, true);
  assert.equal(geminiExt.mcpServers['3ta'].trust, undefined, 'Gemini CLI extensions must not declare trust');

  // 2. Google Antigravity Plugin manifest (.antigravity-plugin/plugin.json)
  const agyPlugin = JSON.parse(
    readFileSync(path.join(REPO_ROOT, '.antigravity-plugin', 'plugin.json'), 'utf8'),
  );
  const allowedAgyKeys = new Set([
    '$schema',
    'name',
    'displayName',
    'description',
    'version',
    'disabled',
    'logo',
    'suggestedPrompts',
    'skills',
    'author',
    'homepage',
    'repository',
    'license',
    'keywords',
    'extensions',
  ]);
  for (const key of Object.keys(agyPlugin)) {
    assert.ok(allowedAgyKeys.has(key), `Unexpected key "${key}" in .antigravity-plugin/plugin.json`);
  }
  assert.equal(agyPlugin.$schema, 'https://antigravity.google/schemas/v1/plugin.json');
  assert.equal(agyPlugin.name, '3ta');
  assert.match(agyPlugin.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.equal(agyPlugin.displayName, '3TA');
  assert.equal(agyPlugin.version, PKG.version);
  assert.match(agyPlugin.description, /2,399/);
  assert.match(agyPlugin.description, /\b15\b/);
  assert.match(agyPlugin.description, /Zero Card Data in AI/);
  assert.equal(agyPlugin.logo, 'assets/logo.png');
  const logoBytes = readFileSync(path.join(REPO_ROOT, agyPlugin.logo));
  assert.deepEqual(
    logoBytes.subarray(0, 8),
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    'Antigravity plugin logo must be a valid PNG file',
  );
  assert.ok(
    Array.isArray(agyPlugin.suggestedPrompts) &&
      agyPlugin.suggestedPrompts.length >= 1 &&
      agyPlugin.suggestedPrompts.length <= 3 &&
      agyPlugin.suggestedPrompts.every((p) => typeof p === 'string' && p.trim().length > 0),
    'suggestedPrompts must have 1 to 3 non-empty strings',
  );
  assert.deepEqual(agyPlugin.author, {
    name: '3TA Tourism Management Limited',
    url: 'https://3ta.info',
  });
  assert.equal(agyPlugin.homepage, 'https://3ta.info/ai/');
  assert.equal(agyPlugin.repository, 'https://github.com/3ta-mcp/3ta-mcp');
  assert.equal(agyPlugin.license, 'MIT');
  assert.ok(Array.isArray(agyPlugin.keywords) && agyPlugin.keywords.length > 0);

  // 3. Antigravity MCP config (mcp_config.json)
  const agyMcp = JSON.parse(readFileSync(path.join(REPO_ROOT, 'mcp_config.json'), 'utf8'));
  assert.equal(agyMcp.mcpServers['3ta'].url, DEFAULT_ENDPOINT);

  // 4. Skill frontmatter name matches parent folder for Antigravity validation
  const skillRaw = readFileSync(path.join(REPO_ROOT, 'skills', '3ta-luxury-hotels', 'SKILL.md'), 'utf8');
  const frontmatter = skillRaw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? '';
  assert.equal(frontmatter.match(/^name:\s*([^\r\n]+)$/m)?.[1].trim(), '3ta-luxury-hotels');
  const skillDesc = frontmatter.match(/^description:\s*([^\r\n]+)$/m)?.[1].trim() ?? '';
  assert.ok(skillDesc.length > 0 && skillDesc.length <= 1024, 'Skill description must be 1..1024 chars');

  // 5. Existing Grok plugin and .mcp.json remain intact and aligned
  const grokPlugin = JSON.parse(readFileSync(path.join(REPO_ROOT, '.grok-plugin', 'plugin.json'), 'utf8'));
  assert.equal(grokPlugin.name, '3ta');
  assert.equal(grokPlugin.version, PKG.version);
  assert.equal(grokPlugin.repository, 'https://github.com/3ta-mcp/3ta-mcp');
  assert.equal(grokPlugin.license, 'MIT');
  assert.equal(grokPlugin.logo, 'assets/logo.png');

  const mcpJson = JSON.parse(readFileSync(path.join(REPO_ROOT, '.mcp.json'), 'utf8'));
  assert.equal(mcpJson.mcpServers['3ta'].type, 'http');
  assert.equal(mcpJson.mcpServers['3ta'].url, DEFAULT_ENDPOINT);
});
