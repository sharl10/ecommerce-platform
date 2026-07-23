const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')

const entryCandidates = [
  'index.js',
  'server.js',
  'app.js',
  'src/index.js',
  'src/server.js',
  'src/app.js',
]

const entryFile = entryCandidates.find((candidate) =>
  fs.existsSync(path.join(__dirname, candidate)),
)

if (!entryFile) {
  console.error(
    'No backend entry file was found. Add one of these files before starting the backend container:',
  )

  for (const candidate of entryCandidates) {
    console.error(`- ${candidate}`)
  }

  process.exit(1)
}

const child = spawn(process.execPath, [entryFile], {
  cwd: __dirname,
  env: process.env,
  stdio: 'inherit',
})

child.on('exit', (code) => {
  process.exit(code ?? 0)
})
