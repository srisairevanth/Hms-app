// scripts/run-seed.mjs
// Wrapper to run seed with explicit env variable loading
// Run: node scripts/run-seed.mjs

import { readFileSync } from 'fs'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load .env.local manually
const envPath = resolve(__dirname, '../.env.local')
const envFile = readFileSync(envPath, 'utf8')

for (const line of envFile.split('\n')) {
  const trimmed = line.trim()
  if (trimmed && !trimmed.startsWith('#')) {
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex > 0) {
      const key = trimmed.substring(0, eqIndex).trim()
      const value = trimmed.substring(eqIndex + 1).trim()
      process.env[key] = value
    }
  }
}

// Now run the seed
await import('./seed.js')
