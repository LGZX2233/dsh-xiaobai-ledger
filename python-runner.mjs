import { execFile } from 'node:child_process'

/** Centralized shell-free Python helper invocation (preserves `.child` handle). */
export function execute(file, args, options) {
  let child
  const promise = new Promise((resolve, reject) => {
    child = execFile(file, args, options, (error, stdout, stderr) => {
      if (error) {
        error.stdout = stdout
        error.stderr = stderr
        reject(error)
      } else {
        resolve({ stdout, stderr })
      }
    })
  })
  promise.child = child
  return promise
}
