<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BaseButton, BaseIcon } from '@/components/base'
import { useI18n, useToast } from '@/composables'
import { memberService, zaloService } from '@/services'
import { activeUserId, allDemoUsers } from '@/stores'
import { decodeQrFromImageFile, decodeQrFromVideo, parseScannedQrPayload } from '@/utils'

const props = defineProps({ open: Boolean })
const emit = defineEmits(['close'])

const { isVi, t } = useI18n()
const { notify } = useToast()

const manualCode = ref('')
const videoEl = ref(null)
const canvasEl = ref(null)
const camActive = ref(false)
const camError = ref('')
const scannedZaloUrl = ref('')
const mountedShell = ref(false)
let stream = null
let scanRaf = null
let lastScanAt = 0

onMounted(() => {
  mountedShell.value = Boolean(document.querySelector('.mobile-shell'))
})

const otherUsers = computed(() => allDemoUsers.filter((u) => u.id !== activeUserId.value))

function stopCamera() {
  if (scanRaf) {
    cancelAnimationFrame(scanRaf)
    scanRaf = null
  }
  if (stream) {
    for (const track of stream.getTracks()) track.stop()
    stream = null
  }
  camActive.value = false
}

function handleDecodedValue(rawValue) {
  const parsed = parseScannedQrPayload(rawValue)
  if (parsed.kind === 'empty') return false

  stopCamera()
  if (parsed.kind === 'zalo-qr') {
    scannedZaloUrl.value = parsed.url
    notify(isVi.value ? 'Đã quét thành công mã QR Zalo thật!' : 'Scanned real Zalo QR code!')
    return true
  }
  submitCode(parsed.kind === 'member-ref' ? parsed.code : parsed.raw)
  return true
}

function scanFrame(ts) {
  if (!camActive.value) return
  if (ts - lastScanAt >= 180) {
    lastScanAt = ts
    const found = decodeQrFromVideo(videoEl.value, canvasEl.value)
    if (found && handleDecodedValue(found)) return
  }
  scanRaf = requestAnimationFrame(scanFrame)
}

async function startCamera() {
  camError.value = ''
  scannedZaloUrl.value = ''
  if (zaloService.isZaloMiniApp()) {
    const zmpScan = await zaloService.scanQRCode()
    if (zmpScan.ok && zmpScan.data?.content) {
      handleDecodedValue(zmpScan.data.content)
      return
    }
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    camError.value = isVi.value
      ? 'Trình duyệt không hỗ trợ Camera. Bạn hãy chọn ảnh mã QR từ máy hoặc nhập mã bên dưới.'
      : 'Camera unavailable. Pick a QR image or enter the code below.'
    return
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    })
    camActive.value = true
    await nextTick()
    if (videoEl.value) {
      videoEl.value.srcObject = stream
      await videoEl.value.play().catch(() => {})
    }
    lastScanAt = 0
    scanRaf = requestAnimationFrame(scanFrame)
  } catch {
    camError.value = isVi.value
      ? 'Chưa có quyền truy cập Camera. Bạn hãy cấp quyền camera, chọn ảnh QR từ máy hoặc nhập mã bên dưới.'
      : 'Camera permission denied. Pick a QR image or enter code manually.'
  }
}

async function onQrImagePick(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  camError.value = ''
  try {
    const found = await decodeQrFromImageFile(file)
    if (!found) {
      camError.value = isVi.value ? 'Không tìm thấy mã QR rõ nét trong ảnh.' : 'No QR code detected in image.'
      notify(camError.value, 'error')
      return
    }
    handleDecodedValue(found)
  } catch {
    camError.value = isVi.value ? 'Không đọc được tệp ảnh này.' : 'Could not read image.'
  }
}

function submitCode(codeVal) {
  const res = memberService.claimReferralCode(codeVal ?? manualCode.value)
  if (res.ok) {
    notify(
      isVi.value
        ? `Quét thành công mã của ${res.data.targetUser.name} (+${res.data.points} điểm)!`
        : `Verified ${res.data.targetUser.name}'s code (+${res.data.points} pts)!`,
    )
    manualCode.value = ''
    scannedZaloUrl.value = ''
    stopCamera()
    emit('close')
  } else {
    notify(res.error.message, 'error')
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) {
      stopCamera()
      scannedZaloUrl.value = ''
    }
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
            <h2>{{ isVi ? 'Quét mã QR Zalo / Giới thiệu' : 'Scan Zalo / Referral QR' }}</h2>
            <button type="button" class="icon-btn" :aria-label="t('common.close')" @click="emit('close')">
              <BaseIcon name="close" :size="18" />
            </button>
          </header>

          <div class="s-body">
            <div class="cam-box">
              <video v-show="camActive" ref="videoEl" class="cam-video" playsinline muted></video>
              <canvas ref="canvasEl" class="visually-hidden"></canvas>
              <div v-if="!camActive" class="cam-idle">
                <span class="lg-ico lg-lg lg-teal"><BaseIcon name="camera" :size="22" /></span>
                <p class="small muted">{{ isVi ? 'Quét trực tiếp mã QR Zalo hoặc mã hội viên để kết nối & nhận +20 điểm' : 'Scan a Zalo or member QR code to connect & earn +20 pts' }}</p>
                <div class="cam-acts">
                  <BaseButton size="sm" variant="secondary" icon="camera" :icon-size="15" @click="startCamera">
                    {{ isVi ? 'Bật Camera quét' : 'Open Camera' }}
                  </BaseButton>
                  <label class="pick-img-btn">
                    <input type="file" accept="image/*" class="visually-hidden" @change="onQrImagePick" />
                    <BaseIcon name="upload" :size="14" />
                    <span>{{ isVi ? 'Chọn ảnh QR' : 'Pick QR Image' }}</span>
                  </label>
                </div>
              </div>
              <template v-else>
                <span class="scan-reticle" aria-hidden="true"></span>
                <button type="button" class="stop-cam" @click="stopCamera">
                  {{ isVi ? 'Tắt Camera' : 'Stop Camera' }}
                </button>
              </template>
            </div>
            <p v-if="camError" class="err-msg">{{ camError }}</p>

            <!-- Real Zalo QR detected card -->
            <div v-if="scannedZaloUrl" class="zalo-qr-hit">
              <div class="zqh-top">
                <span class="zqh-tag">Zalo QR</span>
                <strong>{{ isVi ? 'Đã nhận diện mã QR Zalo thật' : 'Real Zalo QR detected' }}</strong>
              </div>
              <p class="small muted zqh-url">{{ scannedZaloUrl }}</p>
              <BaseButton :href="scannedZaloUrl" target="_blank" rel="noopener noreferrer" size="sm" block icon="chat">
                {{ isVi ? 'Mở hồ sơ Zalo này ngay ↗' : 'Open this Zalo profile ↗' }}
              </BaseButton>
            </div>

            <form class="man-form" @submit.prevent="submitCode()">
              <label for="qr-code-in" class="lbl">{{ isVi ? 'Hoặc nhập mã giới thiệu thủ công' : 'Or enter code manually' }}</label>
              <div class="row">
                <input
                  id="qr-code-in"
                  v-model="manualCode"
                  class="input"
                  placeholder="VD: VNM-TA419"
                  autocomplete="off"
                />
                <BaseButton type="submit" size="sm">{{ isVi ? 'Xác nhận' : 'Verify' }}</BaseButton>
              </div>
            </form>

            <div class="quick-codes">
              <p class="lbl">{{ isVi ? 'Hoặc chọn nhanh mã của thành viên khác:' : 'Or pick another member code:' }}</p>
              <div class="qc-list">
                <button
                  v-for="u in otherUsers"
                  :key="u.id"
                  type="button"
                  class="qc-pill"
                  @click="submitCode(u.user.referralCode)"
                >
                  <strong>{{ u.user.referralCode }}</strong>
                  <small>{{ u.user.name }}</small>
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
.scan-panel { max-block-size: 86%; }
.s-head { display: flex; align-items: center; justify-content: space-between; padding: 0.4286rem 1rem 0.5714rem 1.2857rem; border-block-end: 0.0714rem solid var(--line); }
.s-head h2 { font-size: 1.2rem; font-weight: 800; }
.s-body { flex: 1; overflow-y: auto; padding: 1rem 1.2857rem 1.4286rem; display: grid; gap: 1rem; }

.cam-box {
  position: relative;
  border-radius: 1.4286rem;
  overflow: hidden;
  background: var(--bg);
  border: 0.1071rem dashed var(--line-strong);
  min-block-size: 12.5rem;
  display: grid;
  place-items: center;
}
.cam-video { inline-size: 100%; block-size: 15.5rem; object-fit: cover; }
.cam-idle { padding: 1.2857rem; display: grid; justify-items: center; gap: 0.5714rem; text-align: center; }
.cam-idle p { margin: 0; max-inline-size: 18rem; }
.cam-acts { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; justify-content: center; }
.pick-img-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.4643rem 0.7857rem;
  border-radius: 0.8571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--card);
  color: var(--ink);
  font-size: 0.82rem;
  font-weight: 740;
  cursor: pointer;
}
.scan-reticle {
  position: absolute;
  inline-size: 10.5rem;
  block-size: 10.5rem;
  border-radius: 0.9286rem;
  border: 0.1786rem solid #10b981;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.32);
  pointer-events: none;
}
.stop-cam {
  position: absolute;
  inset-block-end: 0.7143rem;
  padding: 0.4286rem 1rem;
  border-radius: 71.3571rem;
  border: 0;
  background: var(--c-black-a68);
  color: var(--c-white);
  font-size: 0.8686rem;
  font-weight: 700;
}
.err-msg { margin: -0.4286rem 0 0; font-size: 0.8686rem; color: var(--sand-700); }

.zalo-qr-hit {
  padding: 0.8571rem;
  border-radius: 1.1429rem;
  background: #eff6ff;
  border: 0.0714rem solid #bfdbfe;
  display: grid;
  gap: 0.5rem;
}
.zqh-top { display: flex; align-items: center; gap: 0.5rem; }
.zqh-tag { padding: 0.1429rem 0.5rem; border-radius: 999px; background: #0068ff; color: #fff; font-size: 0.72rem; font-weight: 800; }
.zqh-url { margin: 0; word-break: break-all; }

.lbl { display: block; font-size: 0.8914rem; font-weight: 740; color: var(--ink-2); margin-block-end: 0.4286rem; }
.man-form .row { gap: 0.5714rem; }
.man-form .input { flex: 1; }

.qc-list { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5714rem; }
.qc-pill {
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
.qc-pill small { font-size: 0.8rem; color: var(--ink-3); }
</style>
