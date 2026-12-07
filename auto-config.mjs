import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageRoot = fileURLToPath(new URL('./', import.meta.url))
const probeScript = fileURLToPath(new URL('./probe_runtime.py', import.meta.url))
const pythonPath = process.platform === 'win32' ? ['Scripts', 'python.exe'] : ['bin', 'python']
let verifiedPython
let warnedMissingBackend = false

/** Resolve host-owned defaults for standalone dsh-xiaobai-ledger with L5-safe degradation. */
export function applyLocalBundleDefaults(input) {
  if (input?.autoConfigure !== true) return input
  const { autoConfigure, ...config } = input
  if (config.enabled !== true) return config

  const repoRoot = config.repoRoot ?? packageRoot
  const hasVendorCatalog = existsSync(join(repoRoot, 'vendor', 'hannes-workbench', 'client', 'catalog.json'))
  const hasMonorepoCatalog = existsSync(join(repoRoot, 'project-package', 'extensions', 'hannes-workbench', 'client', 'catalog.json'))
  if (!hasVendorCatalog && !hasMonorepoCatalog) {
    if (!warnedMissingBackend) {
      warnedMissingBackend = true
      console.warn('[dsh-xiaobai-ledger] Workbench client assets not found; plugin disabled cleanly.')
    }
    return { ...config, enabled: false }
  }

  const dshHome = resolve(process.env.DSH_HOME || join(homedir(), '.dsh'))
  const projectDataRoot = config.projectDataRoot ?? join(dshHome, 'xiaobai-data')
  const pythonExecutable = config.pythonExecutable ?? compatiblePython(repoRoot, dshHome)
  if (!pythonExecutable) {
    if (!warnedMissingBackend) {
      warnedMissingBackend = true
      console.warn('[dsh-xiaobai-ledger] Python 3.12+ with project-kernel[mcp] not configured yet. Run "npx dsh-xiaobai-setup" or set XIAOBAI_DSH_PYTHON.')
    }
    return { ...config, enabled: false }
  }
  return { ...config, repoRoot, projectDataRoot, pythonExecutable }
}

function probeInterpreter(candidate, repoRoot) {
  if (!candidate) return null
  if (candidate.includes('/') || candidate.includes('\\')) {
    if (!isAbsolute(candidate) || !existsSync(candidate)) return null
  }
  const result = spawnSync(candidate, ['-B', probeScript], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 10_000,
    windowsHide: true,
  })
  if (result.status !== 0) return null
  const resolved = String(result.stdout || '').trim().split(/\r?\n/).pop()
  if (resolved && isAbsolute(resolved) && existsSync(resolved)) {
    verifiedPython = resolved
    return resolved
  }
  return null
}

function compatiblePython(repoRoot, dshHome) {
  if (verifiedPython && existsSync(verifiedPython)) return verifiedPython
  const override = process.env.XIAOBAI_DSH_PYTHON
  if (override !== undefined) {
    return probeInterpreter(override, repoRoot)
  }
  return (
    probeInterpreter(join(dshHome, 'xiaobai-data', 'runtime', ...pythonPath), repoRoot) ||
    probeInterpreter(join(repoRoot, '.venv', ...pythonPath), repoRoot) ||
    probeInterpreter('python3', repoRoot) ||
    probeInterpreter('python', repoRoot)
  )
}
