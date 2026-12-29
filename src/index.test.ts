import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registerPlugin } from '@pexip/plugin-api'

const mocks = vi.hoisted(() => {
  const showToast = vi.fn()
  const updateButton = vi.fn()
  const addButtonClickHandler = vi.fn()
  const plugin = {
    events: {
      participantsActivities: { add: vi.fn() },
      me: { add: vi.fn() }
    },
    ui: {
      showToast,
      showForm: vi.fn(),
      addButton: vi.fn().mockResolvedValue({
        update: updateButton,
        onClick: { add: addButtonClickHandler }
      })
    },
    conference: { dialOut: vi.fn() }
  }

  return {
    plugin,
    registerPlugin: vi.fn().mockResolvedValue(plugin)
  }
})

vi.mock('@pexip/plugin-api', () => ({
  ParticipantActivities: { Leave: 'leave' },
  registerPlugin: mocks.registerPlugin
}))

describe('plugin', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    vi.resetModules()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        json: vi.fn().mockResolvedValue({ recordingUri: '' })
      })
    )
    await import('./index')
  })

  it('registers the plugin with a string id', () => {
    expect(registerPlugin).toHaveBeenCalledOnce()
    const [options] = vi.mocked(registerPlugin).mock.lastCall ?? []
    expect(options?.id).toBeTypeOf('string')
  })
})
