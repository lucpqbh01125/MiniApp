import { ref, watch } from 'vue'
import { STORAGE_KEYS } from '@/constants'
import { safeStorageGet, safeStorageSet } from './storage.util'

const savedSound = safeStorageGet(STORAGE_KEYS.soundEnabled)
export const soundEnabled = ref(savedSound === null ? true : Boolean(savedSound))

watch(soundEnabled, (val) => safeStorageSet(STORAGE_KEYS.soundEnabled, val))

let audioCtx = null
let unlocked = false
let lastPlayedAt = 0

function ensureAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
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
 * Lightweight 0KB Web Audio API iOS-like two-tone glass chime.
 * Enforces anti-spam cooldown (>= 1.8s) and browser autoplay rules.
 */
export function playChime(kind = 'notification') {
  if (!soundEnabled.value || !unlocked) return false
  const now = Date.now()
  if (now - lastPlayedAt < 1_800) return false
  lastPlayedAt = now

  const ctx = ensureAudioContext()
  if (!ctx || ctx.state !== 'running') return false

  try {
    const t0 = ctx.currentTime
    const notes = kind === 'chat' ? [740, 987.77] : [880, 1174.66]

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t0 + idx * 0.085)

      gain.gain.setValueAtTime(0.0001, t0 + idx * 0.085)
      gain.gain.exponentialRampToValueAtTime(0.085, t0 + idx * 0.085 + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + idx * 0.085 + 0.22)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t0 + idx * 0.085)
      osc.stop(t0 + idx * 0.085 + 0.24)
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
    playChime('notification')
  }
  return soundEnabled.value
}
