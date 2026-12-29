interface ImportMetaEnv {
  readonly VITE_PLUGIN_NAME: string
  readonly VITE_PLUGIN_VERSION: string
  readonly VITE_GIT_HASH: string
  readonly VITE_BUILD_DATE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
