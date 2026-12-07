#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const probeScript = fileURLToPath(new URL('../probe_runtime.py', import.meta.url))
const args = process.argv.slice(2)
const wheelFlagIdx = args.indexOf('--wheel')
const wheelPath = wheelFlagIdx >= 0 && args[wheelFlagIdx + 1] ? resolve(args[wheelFlagIdx + 1]) : null

const dshHome = resolve(process.env.DSH_HOME || join(homedir(), '.dsh'))
const runtimeDir = join(dshHome, 'xiaobai-data', 'runtime')
const runtimePython = process.platform === 'win32'
  ? join(runtimeDir, 'Scripts', 'python.exe')
  : join(runtimeDir, 'bin', 'python')

function probeBasePython(cmd) {
  try {
    const out = execFileSync(cmd, ['-B', probeScript, '--base'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true,
    }).trim()
    return out || null
  } catch {
    return null
  }
}

function findBasePython() {
  const found = probeBasePython('python3') || probeBasePython('python')
  if (found) return found
  throw new Error('Python 3.12+ is required. Install Python 3.12+ and re-run dsh-xiaobai-setup.')
}

if (!existsSync(runtimePython)) {
  mkdirSync(runtimeDir, { recursive: true })
  const basePy = findBasePython()
  execFileSync(basePy, ['-B', '-m', 'venv', runtimeDir], { stdio: 'inherit', windowsHide: true })
}

const targetSpec = wheelPath ? `${wheelPath}[mcp]` : 'project-kernel[mcp]'
execFileSync(runtimePython, ['-B', '-m', 'pip', 'install', '--no-compile', targetSpec], {
  stdio: 'inherit',
  env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
  windowsHide: true,
})
console.log(`dsh-xiaobai-ledger backend ready: ${runtimePython}`)
