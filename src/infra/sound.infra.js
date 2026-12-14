import { ref, watch } from 'vue'
import { AUDIO_CONTEXT_STATES, CHIME_KINDS, STORAGE_KEYS } from '@/constants'
import { safeStorageGet, safeStorageSet } from '@/utils/storage.util'

const CHIME_COOLDOWN_MS = 1_800
const savedSound = safeStorageGet(STORAGE_KEYS.soundEnabled)
export const soundEnabled = ref(savedSound === null ? true : Boolean(savedSound))

watch(soundEnabled, (enabled) => safeStorageSet(STORAGE_KEYS.soundEnabled, enabled))

let audioContext = null
let unlocked = false
let lastPlayedAt = 0

function ensureAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!audioContext) audioContext = new AudioCtx()
  if (audioContext.state === AUDIO_CONTEXT_STATES.SUSPENDED) {
    audioContext.resume().catch(() => {})
  }
  return audioContext
}

function unlockOnFirstGesture() {
  if (unlocked) return
  unlocked = true
  ensureAudioContext()
  window.removeEventListener('pointerdown', unlockOnFirstGesture)
  window.removeEventListener('keydown', unlockOnFirstGesture)
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true })
  window.addEventListener('keydown', unlockOnFirstGesture, { passive: true })
}

/**
 * Tầng hạ tầng âm thanh Web Audio API (0KB asset) kèm chống spam cooldown >= 1.8s.
 */
export function playChime(kind = CHIME_KINDS.NOTIFICATION) {
  if (!soundEnabled.value || !unlocked) return false
  const now = Date.now()
  if (now - lastPlayedAt < CHIME_COOLDOWN_MS) return false
  lastPlayedAt = now

  const context = ensureAudioContext()
  if (!context || context.state !== AUDIO_CONTEXT_STATES.RUNNING) return false

  try {
    const startTime = context.currentTime
    const notes = kind === CHIME_KINDS.CHAT ? [740, 987.77] : [880, 1174.66]

    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const gainNode = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, startTime + index * 0.085)

      gainNode.gain.setValueAtTime(0.0001, startTime + index * 0.085)
      gainNode.gain.exponentialRampToValueAtTime(0.085, startTime + index * 0.085 + 0.015)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + index * 0.085 + 0.22)

      oscillator.connect(gainNode)
      gainNode.connect(context.destination)
      oscillator.start(startTime + index * 0.085)
      oscillator.stop(startTime + index * 0.085 + 0.24)
    })
    return true
  } catch {
    return false
  }
}

export function toggleSound() {
  soundEnabled.value = !soundEnabled.value
  if (soundEnabled.value) {
    unlocked = true
    lastPlayedAt = 0
    playChime(CHIME_KINDS.NOTIFICATION)
  }
  return soundEnabled.value
}
