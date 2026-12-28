export const logPrefix: string = import.meta.env.VITE_PLUGIN_NAME

const prefix = `[${logPrefix}]`

// Binding the console methods, instead of wrapping them, makes the browser
// display the location of the caller and not the location of this file.
export const logger = {
  debug: console.debug.bind(console, prefix),
  info: console.info.bind(console, prefix),
  warn: console.warn.bind(console, prefix),
  error: console.error.bind(console, prefix)
}
