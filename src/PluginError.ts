import { logPrefix } from './logger'

export class PluginError extends Error {}

// The prefix is in the name because the message can be displayed to the user.
// It is set in the prototype to be included in the stack, which is what the
// browser console displays.
PluginError.prototype.name = `${logPrefix} Error`
