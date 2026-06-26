import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import { existsSync } from 'fs'
import { execSync } from 'child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const shimDir = path.resolve(__dirname, 'node_modules/.vite-shims')

// Ensure shims are created before build (synchronous at config-load time)
// Only needed for production build
function ensureShims() {
  if (!existsSync(path.join(shimDir, 'react.mjs'))) {
    console.log('[vite] Creating ESM shims for CJS packages...')
    execSync('node create-shims.cjs', { cwd: __dirname, stdio: 'inherit' })
  }
}

/**
 * CJS Shim Plugin — ONLY applied during production build (`vite build`).
 * During dev, Vite uses optimizeDeps (esbuild) which handles CJS correctly.
 */
function cjsShimPlugin(): Plugin {
  return {
    name: 'cjs-shim',
    enforce: 'pre',
    apply: 'build', // ← KEY: only runs during `vite build`, NOT `vite dev`
    buildStart() {
      ensureShims()
    },
    resolveId(id) {
      if (id === 'react') return path.join(shimDir, 'react.mjs')
      if (id === 'react/jsx-runtime') return path.join(shimDir, 'react-jsx-runtime.mjs')
      if (id === 'react-dom') return path.join(shimDir, 'react-dom.mjs')
      if (id === 'react-dom/client') return path.join(shimDir, 'react-dom.mjs')
      if (id === 'react-router-dom') return path.join(shimDir, 'react-router-dom.mjs')
      if (id === 'idb-keyval') return path.join(shimDir, 'idb-keyval.mjs')
      if (id === 'zustand') return path.join(shimDir, 'zustand.mjs')
      if (id === 'recharts') return path.join(shimDir, 'recharts.mjs')
      if (id === 'react-is') return path.join(shimDir, 'react-is.mjs')
      if (id === 'framer-motion') {
        const fmShim = path.join(shimDir, 'framer-motion.mjs')
        return existsSync(fmShim) ? fmShim : null
      }
      return null
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    cjsShimPlugin(),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // Dev server: Vite pre-bundles these CJS packages via esbuild (optimizeDeps)
  // This correctly handles named ESM exports during development
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      'react-router-dom',
      'idb-keyval',
      'zustand',
      'zustand/middleware',
      'recharts',
      'react-is',
      'i18next',
    ],
    force: false,
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  assetsInclude: ['**/*.js'],
})
