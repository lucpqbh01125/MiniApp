<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { BaseButton, BaseIcon } from '@/components/base'
import { useEscapeKey, useI18n, useMobileShell, useToast } from '@/composables'
import { LOYALTY_RULES, UI_TIMING } from '@/constants'
import { memberService } from '@/services'
import { activeUserId, allDemoUsers } from '@/stores'

const props = defineProps({ open: Boolean })
const emit = defineEmits(['close'])

const { isVi, t } = useI18n()
const { notify } = useToast()

const manualCode = ref('')
const videoEl = ref(null)
const camActive = ref(false)
const camError = ref('')
const { mountedShell } = useMobileShell()
let stream = null
let scanTimer = null
let cameraSessionId = 0
let isStartingCamera = false
let isDetectingFrame = false
let hasScannedFrame = false

useEscapeKey(() => props.open, () => emit('close'))

const otherUsers = computed(() => allDemoUsers.filter((demoUser) => demoUser.id !== activeUserId.value))

function stopCamera() {
  cameraSessionId += 1
  isStartingCamera = false
  isDetectingFrame = false
  hasScannedFrame = false
  if (scanTimer) {
    clearInterval(scanTimer)
    scanTimer = null
  }
  if (stream) {
    for (const track of stream.getTracks()) track.stop()
    stream = null
  }
  if (videoEl.value) {
    videoEl.value.srcObject = null
  }
  camActive.value = false
}

async function startCamera() {
  if (isStartingCamera || camActive.value) return
  camError.value = ''
  if (!navigator.mediaDevices?.getUserMedia) {
    camError.value = isVi.value
      ? 'Trình duyệt không hỗ trợ Camera. Bạn hãy nhập mã thủ công bên dưới.'
      : 'Camera unavailable. Please enter the referral code below.'
    return
  }
  const sessionId = ++cameraSessionId
  isStartingCamera = true
  try {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false,
    })
    if (sessionId !== cameraSessionId || !props.open) {
      for (const track of mediaStream.getTracks()) track.stop()
      return
    }
    stream = mediaStream
    camActive.value = true
    if (videoEl.value) {
      videoEl.value.srcObject = stream
      await videoEl.value.play().catch(() => {})
    }
    if (sessionId !== cameraSessionId || !props.open) {
      stopCamera()
      return
    }
    if ('BarcodeDetector' in window) {
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
      scanTimer = setInterval(async () => {
        if (
          sessionId !== cameraSessionId ||
          !videoEl.value ||
          !camActive.value ||
          isDetectingFrame ||
          hasScannedFrame
        ) {
          return
        }
        isDetectingFrame = true
        try {
          const codes = await detector.detect(videoEl.value)
          if (sessionId !== cameraSessionId || hasScannedFrame) return
          if (codes.length && codes[0].rawValue) {
            hasScannedFrame = true
            stopCamera()
            submitCode(codes[0].rawValue)
          }
        } catch {
          // ignore single frame error
        } finally {
          isDetectingFrame = false
        }
      }, UI_TIMING.qrScanPollIntervalMs)
    }
  } catch {
    if (sessionId !== cameraSessionId) return
    camError.value = isVi.value
      ? 'Chưa có quyền truy cập Camera. Bạn hãy nhập mã thủ công hoặc chọn mã mẫu bên dưới.'
      : 'Camera permission denied. Enter the code manually below.'
  } finally {
    if (sessionId === cameraSessionId) {
      isStartingCamera = false
    }
  }
}

function submitCode(codeValue) {
  const rawCode = typeof codeValue === 'string' ? codeValue : manualCode.value
  const claimResult = memberService.claimReferralCode(rawCode)
  if (claimResult.ok) {
    notify(
      isVi.value
        ? `Quét thành công mã của ${claimResult.data.targetUser.name} (+${claimResult.data.points} điểm)!`
        : `Verified ${claimResult.data.targetUser.name}'s code (+${claimResult.data.points} pts)!`,
    )
    manualCode.value = ''
    stopCamera()
    emit('close')
  } else {
    notify(claimResult.error?.message || (isVi.value ? 'Mã giới thiệu không hợp lệ.' : 'Invalid referral code.'), 'error')
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) stopCamera()
  },
)

onBeforeUnmount(stopCamera)
</script>

<template>
  <Teleport v-if="mountedShell" to=".mobile-shell">
    <Transition name="ios-sheet">
      <div v-if="open" class="shell-sheet-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
      <section class="shell-sheet-panel scan-panel">
        <span class="shell-sheet-handle" aria-hidden="true"></span>
        <header class="s-head">
          <h2>{{ isVi ? 'Quét mã QR giới thiệu' : 'Scan Referral QR' }}</h2>
          <button type="button" class="icon-btn" :aria-label="t('common.close')" @click="emit('close')">
            <BaseIcon name="close" :size="18" />
          </button>
        </header>

        <div class="s-body">
          <div class="cam-box">
            <video v-show="camActive" ref="videoEl" class="cam-video" playsinline muted></video>
            <div v-if="!camActive" class="cam-idle">
              <span class="lg-ico lg-lg lg-teal"><BaseIcon name="camera" :size="22" /></span>
              <p class="small muted">
                {{
                  isVi
                    ? `Quét trực tiếp mã QR của nhà vườn khác để nhận +${LOYALTY_RULES.referralInviterPoints} điểm`
                    : `Scan another grower QR code to earn +${LOYALTY_RULES.referralInviterPoints} pts`
                }}
              </p>
              <BaseButton size="sm" variant="secondary" icon="camera" :icon-size="15" @click="startCamera">
                {{ isVi ? 'Bật Camera quét QR' : 'Open QR Camera' }}
              </BaseButton>
            </div>
            <button v-else type="button" class="stop-cam" @click="stopCamera">
              {{ isVi ? 'Tắt Camera' : 'Stop Camera' }}
            </button>
          </div>
          <p v-if="camError" class="err-msg">{{ camError }}</p>

          <form class="man-form" @submit.prevent="submitCode()">
            <label for="qr-code-in" class="lbl">{{ isVi ? 'Hoặc nhập mã giới thiệu thủ công' : 'Or enter code manually' }}</label>
            <div class="row">
              <input
                id="qr-code-in"
                v-model="manualCode"
                class="input"
                :placeholder="isVi ? 'VD: VNM-TA419' : 'e.g. VNM-TA419'"
                autocomplete="off"
              />
              <BaseButton type="submit" size="sm">{{ isVi ? 'Xác nhận' : 'Verify' }}</BaseButton>
            </div>
          </form>

          <div class="quick-codes">
            <p class="lbl">{{ isVi ? 'Thử nhanh mã QR của 4 thành viên demo khác:' : 'Quick test with other demo members:' }}</p>
            <div class="qc-list">
              <button
                v-for="demoUser in otherUsers"
                :key="demoUser.id"
                type="button"
                class="qc-pill"
                @click="submitCode(demoUser.user.referralCode)"
              >
                <strong>{{ demoUser.user.referralCode }}</strong>
                <small>{{ demoUser.user.name }}</small>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.scan-panel { max-block-size: var(--sheet-h-form); }
.s-head { display: flex; align-items: center; justify-content: space-between; padding: 0.4286rem 1rem 0.5714rem 1.2857rem; border-block-end: 0.0714rem solid var(--line); }
.s-head h2 { font-size: 1.2rem; font-weight: 800; }
.s-body { flex: 1; overflow-y: auto; padding: 1rem 1.2857rem 1.4286rem; display: grid; gap: 1rem; }

.cam-box {
  position: relative;
  border-radius: 1.4286rem;
  overflow: hidden;
  background: var(--bg);
  border: 0.1071rem dashed var(--line-strong);
  min-block-size: 12.1429rem;
  display: grid;
  place-items: center;
}
.cam-video { inline-size: 100%; block-size: clamp(10.5rem, 24dvh, 15rem); object-fit: cover; }
.cam-idle { padding: 1.2857rem; display: grid; justify-items: center; gap: 0.5714rem; text-align: center; }
.cam-idle p { margin: 0; max-inline-size: 17.1429rem; }
.stop-cam {
  position: absolute;
  inset-block-end: 0.7143rem;
  min-inline-size: auto;
  min-block-size: 2.2857rem;
  padding: 0.4286rem 1rem;
  border-radius: 71.3571rem;
  border: 0;
  background: var(--c-black-a68);
  color: var(--c-white);
  font-size: 0.8686rem;
  font-weight: 700;
}
.err-msg { margin: -0.4286rem 0 0; font-size: 0.8686rem; color: var(--sand-700); }

.lbl { display: block; font-size: 0.8914rem; font-weight: 740; color: var(--ink-2); margin-block-end: 0.4286rem; }
.man-form .row { gap: 0.5714rem; }
.man-form .input { flex: 1; }

.qc-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5714rem; }
.qc-pill {
  min-inline-size: 0;
  padding: 0.6429rem 0.7143rem;
  border-radius: 1rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--card);
  text-align: start;
  display: grid;
  gap: 0.1429rem;
  transition: border-color .15s, background .15s;
}
.qc-pill:hover { border-color: var(--green-600); background: var(--green-50); }
.qc-pill strong { font-family: ui-monospace, Consolas, monospace; font-size: 0.8686rem; color: var(--green-700); }
.qc-pill small { font-size: 0.8rem; color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
