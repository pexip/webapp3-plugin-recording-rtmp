import type {
  RPCCallPayload,
  Participant,
  InfinityParticipant
} from '@pexip/plugin-api'
import { ParticipantActivities, registerPlugin } from '@pexip/plugin-api'
import { logger } from './logger'

const {
  VITE_PLUGIN_NAME: pluginName,
  VITE_PLUGIN_VERSION: pluginVersion,
  VITE_GIT_HASH: gitHash,
  VITE_BUILD_DATE: buildDate
} = import.meta.env

const [majorVersion] = pluginVersion.split('.')
const version = Number(majorVersion)

logger.info(
  `Webapp3 plugin ${pluginName} v${pluginVersion} (${gitHash}, ${buildDate})`
)

const plugin = await registerPlugin({
  id: pluginName,
  version
})

const uiState: RPCCallPayload<'ui:button:add'> = {
  position: 'toolbar',
  icon: 'IconPlayRound',
  tooltip: 'Record',
  roles: ['chair']
}

interface Config {
  recordingUri: string
}

let config: Config = { recordingUri: '' }
fetch('./config.json')
  .then(async (res) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- We know that this is a Config
    config = (await res.json()) as Config
  })
  .catch(logger.error)

let recorder: Participant | null = null
let recorderUri: string | null = null
let me: InfinityParticipant | null = null

plugin.events.participantsActivities.add(async (activitiesData) => {
  const recorderLeave = activitiesData.find(
    ({ roomId, activity }) =>
      roomId === 'main' &&
      activity.type === ParticipantActivities.Leave &&
      activity.participant.uri === recorderUri
  )

  if (recorderLeave !== undefined) {
    await handleRecorderLeave(recorderLeave.activity.participant)
  }
})

plugin.events.me.add(({ participant }) => {
  me = participant
})

const btn = await plugin.ui.addButton(uiState)

const onBtnClick = async (): Promise<void> => {
  if (recorder === null) {
    let { recordingUri } = config

    recordingUri = recordingUri.replace(
      /\{\{\s*displayName\s*\}\}/gv,
      me?.displayName ?? ''
    )

    if (recordingUri === '') {
      const input = await plugin.ui.showForm({
        title: 'Start recording',
        description: 'The recording URI should be a valid RTMPS address.',
        form: {
          elements: {
            recordingUri: {
              name: 'Recording URI',
              type: 'text',
              placeholder: 'rtmps://...'
            }
          },
          submitBtnTitle: 'Start recording'
        }
      })
      const { recordingUri: uri } = input
      recordingUri = uri
    }

    if (typeof recordingUri !== 'undefined' && recordingUri !== '') {
      await startRecording(encodeURI(recordingUri))
    }
  } else {
    await stopRecording()
  }
}
btn.onClick.add(onBtnClick)

const handleRecorderLeave = async (
  participant: Participant | InfinityParticipant
): Promise<void> => {
  recorder = null
  recorderUri = null
  await changeButtonInactive()
  if (
    typeof participant.startTime === 'number' &&
    !isNaN(participant.startTime)
  ) {
    await plugin.ui.showToast({ message: 'Recording stopped' })
  } else {
    await plugin.ui.showToast({ message: 'Start recording failed' })
  }
}

const startRecording = async (recordingUri: string): Promise<void> => {
  if (
    !recordingUri.startsWith('rtmps://') &&
    !recordingUri.startsWith('rtmp://')
  ) {
    await plugin.ui.showToast({ message: 'Invalid recording URI' })
    return
  }

  recorderUri = recordingUri

  await changeButtonActive()

  try {
    recorder = await plugin.conference.dialOut({
      destination: recordingUri,
      streaming: 'yes',
      role: 'GUEST',
      protocol: 'auto'
    })
    await plugin.ui.showToast({ message: 'Recording started' })
  } catch (error) {
    logger.warn(error)
  }
}

const stopRecording = async (): Promise<void> => {
  const currentRecorder = recorder
  if (currentRecorder !== null) {
    const response = await currentRecorder.disconnect()
    if (response?.data.status === 'success' && recorder === currentRecorder) {
      recorder = null
    }
  }

  await changeButtonInactive()
}

const changeButtonActive = async (): Promise<void> => {
  uiState.icon = 'IconStopRound'
  uiState.tooltip = 'Stop recording'
  uiState.isActive = true
  await btn.update(uiState)
}

const changeButtonInactive = async (): Promise<void> => {
  uiState.icon = 'IconPlayRound'
  uiState.tooltip = 'Record'
  uiState.isActive = false
  await btn.update(uiState)
}
