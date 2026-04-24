import { defineNitroConfig } from 'nitropack/config'

export default defineNitroConfig({
  srcDir: 'server',
  preset: 'bun',
  compatibilityDate: '2025-02-01',
})
