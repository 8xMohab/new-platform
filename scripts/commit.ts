import { spawnSync } from 'node:child_process'

const message = process.argv.slice(2).join(' ').trim()

if (!message) {
  console.error('A commit message is required.')
  console.error('Usage: pnpm commit -- "Implement product management"')
  process.exit(1)
}

function run(command: string, args: string[]): void {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  if (result.error) {
    console.error(result.error.message)
    process.exit(1)
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

for (const script of ['lint', 'typecheck', 'build']) {
  run('pnpm', [script])
}

run('git', ['commit', '-m', message])
