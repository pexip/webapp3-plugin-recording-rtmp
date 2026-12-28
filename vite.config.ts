import { execSync } from 'node:child_process'
import { defineConfig, loadEnv } from 'vite'
import mkcert from 'vite-plugin-mkcert'
import pkg from './package.json' with { type: 'json' }

const DEFAULT_DEV_SERVER_PORT = 5173
const MIN_PORT = 1
const MAX_PORT = 65535

const getGitHash = (): string => {
  try {
    return execSync('git rev-parse --short HEAD', {
      stdio: ['ignore', 'pipe', 'ignore']
    })
      .toString()
      .trim()
  } catch {
    return 'unknown'
  }
}

const buildInfo = {
  name: pkg.name,
  version: pkg.version,
  gitHash: getGitHash(),
  buildDate: new Date().toISOString()
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env: Partial<Record<string, string>> = loadEnv(mode, process.cwd(), '')
  const {
    VITE_DEV_SERVER_PORT: devServerPort,
    VITE_INFINITY_TARGET: infinityTarget
  } = env

  const port =
    devServerPort === undefined || devServerPort === ''
      ? DEFAULT_DEV_SERVER_PORT
      : Number(devServerPort)

  if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
    throw new Error(
      'VITE_DEV_SERVER_PORT must be an integer between 1 and 65535'
    )
  }

  const manifestContent = {
    images: {},
    translations: {},
    plugins: [
      {
        id: pkg.name,
        src: `https://localhost:${port}`,
        sandboxValues: ['allow-same-origin']
      }
    ]
  }
  const manifest = JSON.stringify(manifestContent)

  if (mode === 'development') {
    if (infinityTarget === undefined || infinityTarget === '') {
      console.error('\n❌ Configuration Error: Missing Pexip Infinity URL ❌\n')
      console.error(
        'To run the dev server, create a .env file in the project root with:\n'
      )
      console.error(
        'VITE_INFINITY_TARGET=https://your-pexip-infinity-server.com\n'
      )
      console.error(
        'See .env.example for reference or README.md for details.\n'
      )
      throw new Error('VITE_INFINITY_TARGET is not defined in .env file')
    }
  }

  return {
    base: './',
    build: {
      target: 'esnext'
    },

    define: {
      'import.meta.env.VITE_PLUGIN_NAME': JSON.stringify(buildInfo.name),
      'import.meta.env.VITE_PLUGIN_VERSION': JSON.stringify(buildInfo.version),
      'import.meta.env.VITE_GIT_HASH': JSON.stringify(buildInfo.gitHash),
      'import.meta.env.VITE_BUILD_DATE': JSON.stringify(buildInfo.buildDate)
    },

    plugins: [
      mkcert(),
      {
        name: 'version-file',
        apply: 'build',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: JSON.stringify(buildInfo, null, '\t')
          })
        }
      },
      // Inline manifest.json: serve in dev
      {
        name: 'inline-manifest',
        apply: 'serve', // only during dev
        configureServer(server) {
          server.middlewares.use(
            '/webapp3/branding/manifest.json',
            (req, res) => {
              res.setHeader('Content-Type', 'application/json')
              res.end(manifest)
            }
          )
        }
      }
    ],

    server: {
      open: '/webapp3/',
      allowedHosts: ['localhost'],
      port,
      strictPort: true,
      proxy: {
        '/api': {
          target: infinityTarget,
          changeOrigin: true,
          secure: false
        },
        '/webapp3': {
          target: infinityTarget,
          changeOrigin: true,
          secure: false
        }
      }
    }
  }
})
