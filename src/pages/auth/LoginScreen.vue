<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { BaseButton, BaseIcon } from '@/components/base'
import { useFormat, useI18n, useToast } from '@/composables'
import { IMAGE_ASSETS, STORE_INFO } from '@/constants'
import { authService, zaloService } from '@/services'
import { allMembers, findAnyUserByCode, pendingRefCode } from '@/stores'
import {
  decodeQrFromImageFile,
  decodeQrFromVideo,
  getShortName,
  parseScannedQrPayload,
  resolvePublicImage,
} from '@/utils'

const { isVi } = useI18n()
const { notify } = useToast()
const { maskPhone } = useFormat()

const activeTab = ref('otp') // 'otp' | 'zalo' | 'qr'

// ---------- Referral Banner from Scanned Zalo QR URL ----------
const pendingRefOwner = computed(() =>
  pendingRefCode.value ? findAnyUserByCode(pendingRefCode.value) : null,
)

// ---------- TAB 1: PHONE + 6-DIGIT OTP ----------
const otpStep = ref('phone') // 'phone' | 'verify'
const phoneInput = ref('')
const newNameInput = ref('')
const matchedPhoneUser = ref(null)
const sentFormattedPhone = ref('')
const otpDigits = ref(['', '', '', '', '', ''])
const otpInputRefs = ref([])
const resendSec = ref(0)
const znsBanner = reactive({ visible: false, code: '', phone: '' })
const otpError = ref('')
let resendTimer = null
let znsHideTimer = null

function startResendCountdown(sec = 60) {
  clearInterval(resendTimer)
  resendSec.value = sec
  resendTimer = setInterval(() => {
    if (resendSec.value <= 1) {
      clearInterval(resendTimer)
      resendSec.value = 0
    } else {
      resendSec.value -= 1
    }
  }, 1000)
}

function showZnsOtpNotification(code, formattedPhone) {
  clearTimeout(znsHideTimer)
  znsBanner.code = code
  znsBanner.phone = formattedPhone
  znsBanner.visible = true
  znsHideTimer = setTimeout(() => {
    znsBanner.visible = false
  }, 18000)
}

function requestOtpCode(targetPhone) {
  otpError.value = ''
  const raw = targetPhone ?? phoneInput.value
  phoneInput.value = raw
  const res = authService.requestOtp(raw)
  if (!res.ok) {
    otpError.value = res.error.message
    notify(res.error.message, 'error')
    return
  }
  sentFormattedPhone.value = res.data.formattedPhone
  matchedPhoneUser.value = res.data.existingUser
  otpDigits.value = ['', '', '', '', '', '']
  otpStep.value = 'verify'
  startResendCountdown(60)
  showZnsOtpNotification(res.data.otp, res.data.formattedPhone)
  nextTick(() => {
    otpInputRefs.value[0]?.focus()
  })
}

function autoFillOtp() {
  if (!znsBanner.code) return
  otpDigits.value = znsBanner.code.split('').slice(0, 6)
  znsBanner.visible = false
  nextTick(() => {
    if (matchedPhoneUser.value) {
      verifyOtp()
    }
  })
}

function onOtpInput(idx, e) {
  const raw = String(e.target.value || '').replace(/\D+/g, '')
  if (!raw) {
    otpDigits.value[idx] = ''
    return
  }
  if (raw.length > 1) {
    const chars = raw.slice(0, 6).split('')
    chars.forEach((ch, offset) => {
      if (idx + offset < 6) otpDigits.value[idx + offset] = ch
    })
    const nextIdx = Math.min(5, idx + chars.length)
    nextTick(() => otpInputRefs.value[nextIdx]?.focus())
    return
  }
  otpDigits.value[idx] = raw[0]
  if (idx < 5) {
    nextTick(() => otpInputRefs.value[idx + 1]?.focus())
  }
}

function onOtpKeydown(idx, e) {
  if (e.key === 'Backspace' && !otpDigits.value[idx] && idx > 0) {
    otpDigits.value[idx - 1] = ''
    nextTick(() => otpInputRefs.value[idx - 1]?.focus())
  }
}

function onOtpPaste(e) {
  const pasted = String(e.clipboardData?.getData('text') || '').replace(/\D+/g, '').slice(0, 6)
  if (!pasted) return
  e.preventDefault()
  const arr = ['', '', '', '', '', '']
  pasted.split('').forEach((ch, i) => {
    arr[i] = ch
  })
  otpDigits.value = arr
  nextTick(() => otpInputRefs.value[Math.min(5, pasted.length)]?.focus())
}

function verifyOtp() {
  otpError.value = ''
  const code = otpDigits.value.join('')
  const res = authService.verifyOtpAndLogin({
    phone: phoneInput.value,
    code,
    name: newNameInput.value,
  })
  if (!res.ok) {
    otpError.value = res.error.message
    notify(res.error.message, 'error')
    return
  }
  znsBanner.visible = false
  const welcome = res.data.isNew
    ? `Chào mừng ${res.data.user.name} (+20 điểm hội viên mới)!`
    : `Đăng nhập thành công · Xin chào ${res.data.user.name}!`
  notify(welcome)
  if (res.data.refBonus?.targetUser) {
    setTimeout(() => {
      notify(`Đã tự động cộng +${res.data.refBonus.points}đ từ mã QR của ${res.data.refBonus.targetUser.name}!`)
    }, 1800)
  }
}

// ---------- TAB 2: ZALO OAUTH CONSENT LOGIN ----------
const zaloMode = ref('pick') // 'pick' | 'custom'
const selectedZaloUserId = ref(allMembers.value[0]?.id || 'u-minh')
const customZaloName = ref('')
const customZaloPhone = ref('')
const zaloConsentOpen = ref(false)
const zaloLoading = ref(false)

async function onContinueWithZalo() {
  if (zaloService.isZaloMiniApp()) {
    zaloLoading.value = true
    const res = await authService.loginWithZalo()
    zaloLoading.value = false
    if (res.ok) {
      notify(`Đã đăng nhập Zalo · Xin chào ${res.data.user.name}!`)
      return
    }
  }
  zaloConsentOpen.value = true
}

async function confirmZaloConsent() {
  zaloLoading.value = true
  const payload =
    zaloMode.value === 'pick'
      ? { userId: selectedZaloUserId.value }
      : { customName: customZaloName.value, customPhone: customZaloPhone.value }
  const res = await authService.loginWithZalo(payload)
  zaloLoading.value = false
  if (!res.ok) {
    notify(res.error.message, 'error')
    return
  }
  zaloConsentOpen.value = false
  notify(`Đăng nhập Zalo thành công · Xin chào ${res.data.user.name}!`)
  if (res.data.refBonus?.targetUser) {
    setTimeout(() => {
      notify(`Đã tự động cộng +${res.data.refBonus.points}đ từ mã QR của ${res.data.refBonus.targetUser.name}!`)
    }, 1800)
  }
}

// ---------- TAB 3: REAL CAMERA & IMAGE ZALO QR LOGIN ----------
const videoEl = ref(null)
const canvasEl = ref(null)
const camActive = ref(false)
const camError = ref('')
const scannedResult = ref(null) // { kind, code?, owner?, url?, zaloHandle?, raw }
const qrZaloName = ref('')
const qrZaloPhone = ref('')
let camStream = null
let scanRaf = null
let lastScanAt = 0

function stopCamera() {
  if (scanRaf) {
    cancelAnimationFrame(scanRaf)
    scanRaf = null
  }
  if (camStream) {
    for (const t of camStream.getTracks()) t.stop()
    camStream = null
  }
  camActive.value = false
}

function handleDecodedQrText(rawText) {
  const parsed = parseScannedQrPayload(rawText)
  if (parsed.kind === 'empty') return false

  stopCamera()
  if (parsed.kind === 'member-ref') {
    const owner = findAnyUserByCode(parsed.code)
    scannedResult.value = { ...parsed, owner }
    notify(
      owner
        ? `Đã quét mã QR của ${owner.user.name} (${parsed.code})!`
        : `Đã quét mã giới thiệu ${parsed.code}!`,
    )
    return true
  }
  if (parsed.kind === 'zalo-qr') {
    scannedResult.value = parsed
    notify('Đã quét thành công mã QR Zalo thật!')
    return true
  }
  scannedResult.value = parsed
  notify('Đã đọc được nội dung mã QR.', 'error')
  return true
}

function scanLoop(ts) {
  if (!camActive.value) return
  if (ts - lastScanAt >= 180) {
    lastScanAt = ts
    const found = decodeQrFromVideo(videoEl.value, canvasEl.value)
    if (found && handleDecodedQrText(found)) return
  }
  scanRaf = requestAnimationFrame(scanLoop)
}

async function startQrCamera() {
  camError.value = ''
  scannedResult.value = null

  if (zaloService.isZaloMiniApp()) {
    const zmpScan = await zaloService.scanQRCode()
    if (zmpScan.ok && zmpScan.data?.content) {
      handleDecodedQrText(zmpScan.data.content)
      return
    }
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    camError.value = 'Trình duyệt chưa hỗ trợ Camera trực tiếp. Hãy chọn ảnh mã QR từ thư viện máy!'
    return
  }

  try {
    camStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    })
    camActive.value = true
    await nextTick()
    if (videoEl.value) {
      videoEl.value.srcObject = camStream
      await videoEl.value.play().catch(() => {})
    }
    lastScanAt = 0
    scanRaf = requestAnimationFrame(scanLoop)
  } catch {
    camError.value = 'Chưa có quyền truy cập Camera. Bạn hãy cấp quyền camera hoặc chọn ảnh mã QR từ máy!'
  }
}

async function onQrImagePick(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  camError.value = ''
  try {
    const text = await decodeQrFromImageFile(file)
    if (!text) {
      camError.value = 'Không tìm thấy mã QR rõ nét trong ảnh. Hãy thử ảnh khác sáng rõ hơn.'
      notify(camError.value, 'error')
      return
    }
    handleDecodedQrText(text)
  } catch {
    camError.value = 'Không thể đọc tệp ảnh này.'
  }
}

async function loginScannedMemberAccount() {
  const owner = scannedResult.value?.owner
  if (!owner) return
  const res = await authService.loginWithZalo({ userId: owner.id })
  if (res.ok) {
    notify(`Đăng nhập thành công bằng mã QR · Xin chào ${res.data.user.name}!`)
  }
}

function useScannedCodeAsReferral() {
  if (!scannedResult.value?.code) return
  pendingRefCode.value = scannedResult.value.code
  activeTab.value = 'otp'
  notify(`Đã gắn mã giới thiệu ${scannedResult.value.code}. Hãy nhập SĐT của bạn để đăng nhập & nhận thưởng!`)
}

async function loginWithScannedRealZaloQr() {
  const qrUrl = scannedResult.value?.url || ''
  const res = await authService.loginWithZalo({
    customName: qrZaloName.value,
    customPhone: qrZaloPhone.value,
    zaloQrUrl: qrUrl,
  })
  if (!res.ok) {
    notify(res.error.message, 'error')
    return
  }
  notify(`Đã đăng nhập & liên kết mã QR Zalo cho ${res.data.user.name}!`)
}

watch(activeTab, (tab) => {
  if (tab !== 'qr') stopCamera()
})

onBeforeUnmount(() => {
  stopCamera()
  clearInterval(resendTimer)
  clearTimeout(znsHideTimer)
})
</script>

<template>
  <div class="auth-screen">
    <!-- Realistic iOS Zalo ZNS OTP Notification Banner -->
    <Transition name="zns-drop">
      <div v-if="znsBanner.visible" class="zns-banner" role="status" aria-live="polite">
        <div class="zns-badge">Z</div>
        <div class="zns-body">
          <strong>Zalo · {{ STORE_INFO.name }}</strong>
          <p>
            Mã OTP xác thực cho <b>{{ znsBanner.phone }}</b> là
            <span class="zns-otp">{{ znsBanner.code }}</span>
          </p>
        </div>
        <button type="button" class="zns-fill-btn" @click="autoFillOtp">
          {{ isVi ? 'Điền mã' : 'Auto-fill' }}
        </button>
      </div>
    </Transition>

    <div class="auth-scroll">
      <!-- Brand Hero -->
      <header class="auth-hero">
        <span class="hero-orb hero-orb-a" aria-hidden="true"></span>
        <span class="hero-orb hero-orb-b" aria-hidden="true"></span>
        <div class="brand-seal">
          <img :src="resolvePublicImage(IMAGE_ASSETS.LOGO_HAI)" :alt="STORE_INFO.name" width="52" height="52" />
        </div>
        <h1>{{ STORE_INFO.name }}</h1>
        <p>{{ isVi ? 'Đăng nhập bằng SĐT OTP, Zalo hoặc Quét mã QR' : 'Sign in with Phone OTP, Zalo, or QR Scan' }}</p>
      </header>

      <!-- Scanned Referral Banner (when opened from real Zalo QR camera!) -->
      <div v-if="pendingRefCode" class="ref-banner">
        <span class="ref-ico"><BaseIcon name="gift" :size="16" /></span>
        <div class="ref-copy">
          <strong>
            {{ pendingRefOwner ? `Mã giới thiệu từ ${pendingRefOwner.user.name}` : `Mã giới thiệu ${pendingRefCode}` }}
          </strong>
          <small>Đăng nhập ngay để tự động nhận điểm thưởng kết nối!</small>
        </div>
      </div>

      <!-- Method Switcher Tabs -->
      <div class="auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          class="a-tab"
          :class="{ active: activeTab === 'otp' }"
          @click="activeTab = 'otp'"
        >
          <BaseIcon name="phone" :size="14" />
          <span>SĐT · OTP</span>
        </button>
        <button
          type="button"
          role="tab"
          class="a-tab"
          :class="{ active: activeTab === 'zalo' }"
          @click="activeTab = 'zalo'"
        >
          <span class="z-mini">Z</span>
          <span>Zalo</span>
        </button>
        <button
          type="button"
          role="tab"
          class="a-tab"
          :class="{ active: activeTab === 'qr' }"
          @click="activeTab = 'qr'"
        >
          <BaseIcon name="qr" :size="14" />
          <span>Quét QR</span>
        </button>
      </div>

      <!-- TAB 1: PHONE + 6-DIGIT OTP -->
      <section v-if="activeTab === 'otp'" class="auth-card">
        <template v-if="otpStep === 'phone'">
          <form class="auth-form" @submit.prevent="requestOtpCode()">
            <label for="login-phone" class="f-lbl">Số điện thoại Zalo của bạn</label>
            <div class="phone-wrap">
              <span class="vn-prefix">🇻🇳 +84</span>
              <input
                id="login-phone"
                v-model="phoneInput"
                type="tel"
                inputmode="numeric"
                class="phone-input"
                placeholder="0901 234 286"
                autocomplete="tel"
              />
            </div>
            <p v-if="otpError" class="f-err">{{ otpError }}</p>

            <BaseButton type="submit" block icon="send">
              Gửi mã xác thực OTP
            </BaseButton>
          </form>

          <div class="quick-divider">
            <span>Hoặc chọn nhanh SĐT thành viên</span>
          </div>

          <div class="quick-members">
            <button
              v-for="m in allMembers.slice(0, 5)"
              :key="m.id"
              type="button"
              class="qm-chip"
              @click="requestOtpCode(m.user.phone)"
            >
              <img v-if="m.user.avatar" :src="m.user.avatar" :alt="m.user.name" class="qm-av" />
              <span v-else class="qm-av qm-init" :style="{ background: m.user.avatarTone }">{{ getShortName(m.user.name)[0] }}</span>
              <span class="qm-meta">
                <b>{{ m.user.name }}</b>
                <small>{{ m.user.phone }}</small>
              </span>
            </button>
          </div>
        </template>

        <template v-else>
          <div class="otp-head">
            <button type="button" class="back-link" @click="otpStep = 'phone'">
              <BaseIcon name="back" :size="14" />
              Đổi SĐT
            </button>
            <span class="otp-phone-pill">{{ sentFormattedPhone }}</span>
          </div>

          <div v-if="matchedPhoneUser" class="matched-user-box">
            <img v-if="matchedPhoneUser.avatar" :src="matchedPhoneUser.avatar" :alt="matchedPhoneUser.name" class="mu-av" />
            <span v-else class="mu-av mu-init" :style="{ background: matchedPhoneUser.avatarTone }">{{ getShortName(matchedPhoneUser.name)[0] }}</span>
            <div>
              <strong>{{ matchedPhoneUser.name }}</strong>
              <small>Đã tìm thấy tài khoản hội viên</small>
            </div>
          </div>

          <div v-else class="new-user-name">
            <label for="new-name" class="f-lbl">SĐT mới · Nhập tên hiển thị của bạn</label>
            <input
              id="new-name"
              v-model="newNameInput"
              type="text"
              class="input"
              placeholder="VD: Nguyễn Văn Nam"
              autocomplete="name"
            />
          </div>

          <form class="auth-form" @submit.prevent="verifyOtp">
            <label class="f-lbl">Nhập mã OTP 6 số vừa gửi qua Zalo</label>
            <div class="otp-grid" @paste="onOtpPaste">
              <input
                v-for="(_, i) in otpDigits"
                :key="i"
                :ref="(el) => { if (el) otpInputRefs[i] = el }"
                :value="otpDigits[i]"
                type="text"
                inputmode="numeric"
                maxlength="6"
                class="otp-box"
                :aria-label="`Số OTP thứ ${i + 1}`"
                @input="onOtpInput(i, $event)"
                @keydown="onOtpKeydown(i, $event)"
              />
            </div>
            <p v-if="otpError" class="f-err">{{ otpError }}</p>

            <BaseButton type="submit" block icon="check">
              Xác nhận & Đăng nhập
            </BaseButton>

            <div class="resend-row">
              <span v-if="resendSec > 0" class="muted small">Gửi lại mã sau {{ resendSec }}s</span>
              <button v-else type="button" class="resend-btn" @click="requestOtpCode(phoneInput)">
                Gửi lại mã OTP mới
              </button>
            </div>
          </form>
        </template>
      </section>

      <!-- TAB 2: ZALO LOGIN (OAUTH CONSENT) -->
      <section v-else-if="activeTab === 'zalo'" class="auth-card zalo-card">
        <template v-if="!zaloConsentOpen">
          <div class="zalo-splash">
            <div class="zalo-logo-circle">Zalo</div>
            <h2>Đăng nhập nhanh bằng Zalo</h2>
            <p class="muted small">
              Đồng bộ tự động tên hiển thị, ảnh đại diện, số điện thoại và nhận thông báo tích điểm qua Zalo OA.
            </p>
            <button type="button" class="zalo-primary-btn" :disabled="zaloLoading" @click="onContinueWithZalo">
              <span class="z-btn-ico">Z</span>
              <span>{{ zaloLoading ? 'Đang kết nối Zalo...' : 'Tiếp tục với Zalo' }}</span>
            </button>
          </div>
        </template>

        <template v-else>
          <div class="consent-head">
            <span class="zalo-tag">Zalo OAuth</span>
            <strong>Cấp quyền cho {{ STORE_INFO.name }}</strong>
            <p class="muted small">Ứng dụng yêu cầu truy cập: Tên, Ảnh đại diện và Số điện thoại Zalo của bạn.</p>
          </div>

          <div class="consent-toggle">
            <button type="button" class="ct-btn" :class="{ active: zaloMode === 'pick' }" @click="zaloMode = 'pick'">
              Tài khoản Zalo đã lưu
            </button>
            <button type="button" class="ct-btn" :class="{ active: zaloMode === 'custom' }" @click="zaloMode = 'custom'">
              Nhập tài khoản khác
            </button>
          </div>

          <div v-if="zaloMode === 'pick'" class="zalo-account-list">
            <button
              v-for="m in allMembers"
              :key="m.id"
              type="button"
              class="za-item"
              :class="{ selected: selectedZaloUserId === m.id }"
              @click="selectedZaloUserId = m.id"
            >
              <img v-if="m.user.avatar" :src="m.user.avatar" :alt="m.user.name" class="za-av" />
              <span v-else class="za-av za-init" :style="{ background: m.user.avatarTone }">{{ getShortName(m.user.name)[0] }}</span>
              <span class="za-info">
                <strong>{{ m.user.name }}</strong>
                <small>{{ m.user.age }} tuổi · {{ maskPhone(m.user.phone) }}</small>
              </span>
              <span class="za-check">
                <BaseIcon v-if="selectedZaloUserId === m.id" name="check" :size="14" />
              </span>
            </button>
          </div>

          <div v-else class="auth-form">
            <div>
              <label for="z-custom-name" class="f-lbl">Tên tài khoản Zalo</label>
              <input id="z-custom-name" v-model="customZaloName" class="input" placeholder="VD: Trần Minh Quân" />
            </div>
            <div>
              <label for="z-custom-phone" class="f-lbl">Số điện thoại Zalo</label>
              <input id="z-custom-phone" v-model="customZaloPhone" type="tel" inputmode="numeric" class="input" placeholder="09xx xxx xxx" />
            </div>
          </div>

          <div class="consent-acts">
            <BaseButton variant="ghost" @click="zaloConsentOpen = false">Từ chối</BaseButton>
            <button type="button" class="zalo-primary-btn compact" :disabled="zaloLoading" @click="confirmZaloConsent">
              Cho phép & Đăng nhập
            </button>
          </div>
        </template>
      </section>

      <!-- TAB 3: REAL QR SCANNER (SCAN MEMBER QR OR REAL ZALO QR!) -->
      <section v-else class="auth-card qr-card">
        <div class="qr-cam-box">
          <video v-show="camActive" ref="videoEl" class="qr-video" playsinline muted></video>
          <canvas ref="canvasEl" class="visually-hidden"></canvas>

          <div v-if="!camActive" class="qr-idle">
            <span class="lg-ico lg-lg lg-teal"><BaseIcon name="qr" :size="24" /></span>
            <strong>Quét mã QR Zalo / Hội viên thật</strong>
            <p class="muted small">
              Đưa camera vào mã QR Zalo của người khác hoặc mã QR thẻ hội viên Nông Dược HAI để đăng nhập / nhận thưởng.
            </p>
            <div class="qr-idle-acts">
              <BaseButton size="sm" icon="camera" @click="startQrCamera">Bật Camera quét</BaseButton>
              <label class="qr-upload-btn">
                <input type="file" accept="image/*" class="visually-hidden" @change="onQrImagePick" />
                <BaseIcon name="upload" :size="14" />
                <span>Chọn ảnh QR</span>
              </label>
            </div>
          </div>

          <template v-else>
            <span class="scan-frame" aria-hidden="true"></span>
            <button type="button" class="stop-cam-btn" @click="stopCamera">Tắt Camera</button>
          </template>
        </div>

        <p v-if="camError" class="f-err">{{ camError }}</p>

        <!-- Scanned Result Panel -->
        <div v-if="scannedResult" class="scan-result">
          <template v-if="scannedResult.kind === 'member-ref'">
            <div class="sr-head">
              <span class="sr-badge emerald">Mã QR Hội viên</span>
              <code>{{ scannedResult.code }}</code>
            </div>
            <div v-if="scannedResult.owner" class="matched-user-box">
              <img v-if="scannedResult.owner.user.avatar" :src="scannedResult.owner.user.avatar" :alt="scannedResult.owner.user.name" class="mu-av" />
              <div>
                <strong>{{ scannedResult.owner.user.name }}</strong>
                <small>{{ scannedResult.owner.user.age }} tuổi · {{ maskPhone(scannedResult.owner.user.phone) }}</small>
              </div>
            </div>
            <div class="sr-acts">
              <BaseButton v-if="scannedResult.owner" block size="sm" icon="check" @click="loginScannedMemberAccount">
                Đăng nhập tài khoản này
              </BaseButton>
              <BaseButton block size="sm" variant="secondary" icon="gift" @click="useScannedCodeAsReferral">
                Dùng làm mã giới thiệu & Đăng nhập SĐT
              </BaseButton>
            </div>
          </template>

          <template v-else-if="scannedResult.kind === 'zalo-qr'">
            <div class="sr-head">
              <span class="sr-badge zalo">Mã QR Zalo thật</span>
              <a :href="scannedResult.url" target="_blank" rel="noopener noreferrer" class="sr-link">Mở trên Zalo ↗</a>
            </div>
            <p class="small muted sr-url">{{ scannedResult.url }}</p>
            <div class="auth-form">
              <input v-model="qrZaloName" class="input" placeholder="Nhập tên Zalo của bạn..." />
              <input v-model="qrZaloPhone" type="tel" inputmode="numeric" class="input" placeholder="Nhập SĐT Zalo (10 số)..." />
              <button type="button" class="zalo-primary-btn compact" @click="loginWithScannedRealZaloQr">
                Đăng nhập & Liên kết QR Zalo này
              </button>
            </div>
          </template>

          <template v-else>
            <p class="small">Nội dung QR: <code>{{ scannedResult.raw }}</code></p>
            <BaseButton size="sm" variant="secondary" @click="startQrCamera">Quét lại</BaseButton>
          </template>
        </div>
      </section>

      <p class="auth-foot">
        <BaseIcon name="shield" :size="13" />
        <span>Hỗ trợ quét trực tiếp bằng app Zalo thật & Camera điện thoại</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-screen {
  position: relative;
  min-block-size: 100%;
  background: var(--bg);
  display: flex;
  flex-direction: column;
}

/* Realistic Floating Zalo ZNS OTP Banner */
.zns-banner {
  position: sticky;
  inset-block-start: 0.5rem;
  z-index: 40;
  margin: 0.5rem 0.8571rem -0.25rem;
  padding: 0.7143rem 0.8571rem;
  border-radius: 1.2857rem;
  background: rgba(15, 23, 42, 0.94);
  backdrop-filter: blur(1rem);
  color: #fff;
  display: flex;
  align-items: center;
  gap: 0.6429rem;
  box-shadow: 0 0.8571rem 2rem rgba(0, 0, 0, 0.28);
  border: 0.0714rem solid rgba(255, 255, 255, 0.16);
}
.zns-badge {
  inline-size: 2.2857rem;
  block-size: 2.2857rem;
  border-radius: 0.7143rem;
  background: #0068ff;
  color: #fff;
  font-weight: 900;
  font-size: 1.14rem;
  display: grid;
  place-items: center;
  flex: none;
}
.zns-body { flex: 1; min-inline-size: 0; }
.zns-body strong { display: block; font-size: 0.8rem; color: #93c5fd; }
.zns-body p { margin: 0.1429rem 0 0; font-size: 0.82rem; line-height: 1.3; color: #f8fafc; }
.zns-otp {
  display: inline-block;
  margin-inline-start: 0.25rem;
  padding: 0.0714rem 0.4286rem;
  border-radius: 0.4286rem;
  background: rgba(16, 185, 129, 0.26);
  color: #6ee7b7;
  font-family: ui-monospace, Consolas, monospace;
  font-weight: 850;
  letter-spacing: 0.08em;
}
.zns-fill-btn {
  padding: 0.4286rem 0.7143rem;
  border-radius: 999px;
  border: 0;
  background: #0068ff;
  color: #fff;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  flex: none;
}
.zns-drop-enter-active, .zns-drop-leave-active { transition: all 0.28s var(--spring); }
.zns-drop-enter-from, .zns-drop-leave-to { opacity: 0; transform: translateY(-1.2rem) scale(0.96); }

.auth-scroll {
  padding: 1.25rem 1.0714rem 2rem;
  display: grid;
  gap: 1rem;
}

.auth-hero {
  position: relative;
  overflow: hidden;
  border-radius: 1.8571rem;
  padding: 1.5rem 1.25rem 1.35rem;
  text-align: center;
  color: #fff;
  background: var(--banner-brand-bg);
  box-shadow: var(--banner-brand-shadow);
  isolation: isolate;
}
.hero-orb { position: absolute; border-radius: 50%; filter: blur(2.2rem); pointer-events: none; z-index: -1; }
.hero-orb-a { inline-size: 10rem; block-size: 10rem; inset-inline-end: -2rem; inset-block-start: -3rem; background: var(--c-gold-a26-13); }
.hero-orb-b { inline-size: 9rem; block-size: 9rem; inset-inline-start: -2rem; inset-block-end: -3rem; background: var(--c-emerald-a34-20); }
.brand-seal {
  inline-size: 4.1429rem;
  block-size: 4.1429rem;
  margin: 0 auto 0.7143rem;
  border-radius: 1.2857rem;
  background: #fff;
  display: grid;
  place-items: center;
  box-shadow: 0 0.5714rem 1.4286rem rgba(0, 0, 0, 0.22);
}
.brand-seal img { inline-size: 3.1rem; block-size: 3.1rem; object-fit: contain; }
.auth-hero h1 { margin: 0; font-size: 1.45rem; font-weight: 860; color: #fff; }
.auth-hero p { margin: 0.3571rem 0 0; font-size: 0.86rem; color: rgba(255, 255, 255, 0.86); }

.ref-banner {
  display: flex;
  align-items: center;
  gap: 0.6429rem;
  padding: 0.7143rem 0.9286rem;
  border-radius: 1.1429rem;
  background: linear-gradient(135deg, #fffbeb, #fef3c7);
  border: 0.0714rem solid #fcd34d;
  color: #92400e;
}
.ref-ico {
  inline-size: 2.1429rem;
  block-size: 2.1429rem;
  border-radius: 50%;
  background: #f59e0b;
  color: #fff;
  display: grid;
  place-items: center;
  flex: none;
}
.ref-copy { display: grid; gap: 0.0714rem; }
.ref-copy strong { font-size: 0.86rem; }
.ref-copy small { font-size: 0.78rem; color: #b45309; }

.auth-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.4286rem;
  padding: 0.3571rem;
  border-radius: 1.2857rem;
  background: var(--card);
  border: 0.0714rem solid var(--line);
}
.a-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3571rem;
  padding: 0.6429rem 0.5rem;
  border-radius: 0.9286rem;
  border: 0;
  background: transparent;
  color: var(--ink-2);
  font-size: 0.84rem;
  font-weight: 760;
  cursor: pointer;
  transition: all 0.16s ease;
}
.a-tab.active {
  background: var(--green-700);
  color: #fff;
  box-shadow: 0 0.2857rem 0.7143rem rgba(4, 120, 87, 0.26);
}
.z-mini {
  inline-size: 1.1429rem;
  block-size: 1.1429rem;
  border-radius: 0.2857rem;
  background: #0068ff;
  color: #fff;
  font-size: 0.72rem;
  font-weight: 900;
  display: grid;
  place-items: center;
}

.auth-card {
  padding: 1.1429rem;
  border-radius: 1.5714rem;
  background: var(--card);
  border: 0.0714rem solid var(--line);
  box-shadow: 0 0.4286rem 1.4286rem rgba(15, 23, 42, 0.05);
  display: grid;
  gap: 0.9286rem;
}

.auth-form { display: grid; gap: 0.7857rem; }
.f-lbl { display: block; font-size: 0.8457rem; font-weight: 760; color: var(--ink-2); margin-block-end: 0.2857rem; }
.f-err { margin: -0.25rem 0 0; font-size: 0.82rem; color: #dc2626; font-weight: 650; }

.phone-wrap {
  display: flex;
  align-items: center;
  border-radius: 1rem;
  border: 0.1071rem solid var(--line-strong);
  background: var(--bg);
  overflow: hidden;
}
.phone-wrap:focus-within { border-color: var(--green-600); background: #fff; }
.vn-prefix {
  padding: 0 0.7857rem;
  font-size: 0.89rem;
  font-weight: 760;
  color: var(--ink-2);
  border-inline-end: 0.0714rem solid var(--line);
  white-space: nowrap;
}
.phone-input {
  flex: 1;
  min-inline-size: 0;
  border: 0;
  background: transparent;
  padding: 0.7857rem;
  font-size: 1.05rem;
  font-weight: 740;
  color: var(--ink);
  outline: none;
}

.quick-divider {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.76rem;
  color: var(--ink-3);
  font-weight: 650;
}
.quick-divider::before, .quick-divider::after {
  content: '';
  flex: 1;
  block-size: 0.0714rem;
  background: var(--line);
}

.quick-members { display: grid; gap: 0.4286rem; }
.qm-chip {
  display: flex;
  align-items: center;
  gap: 0.6429rem;
  padding: 0.5rem 0.6429rem;
  border-radius: 0.9286rem;
  border: 0.0714rem solid var(--line);
  background: var(--bg);
  text-align: start;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.qm-chip:hover { border-color: var(--green-600); background: var(--green-50); }
.qm-av { inline-size: 2.2857rem; block-size: 2.2857rem; border-radius: 50%; object-fit: cover; flex: none; }
.qm-init { display: grid; place-items: center; color: #fff; font-weight: 800; }
.qm-meta { display: grid; gap: 0.0714rem; min-inline-size: 0; }
.qm-meta b { font-size: 0.88rem; color: var(--ink); }
.qm-meta small { font-size: 0.78rem; color: var(--ink-3); font-variant-numeric: tabular-nums; }

.otp-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--green-700);
  font-size: 0.84rem;
  font-weight: 760;
  cursor: pointer;
}
.otp-phone-pill {
  padding: 0.2143rem 0.6429rem;
  border-radius: 999px;
  background: var(--green-50);
  color: var(--green-700);
  font-size: 0.82rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.matched-user-box {
  display: flex;
  align-items: center;
  gap: 0.7143rem;
  padding: 0.6429rem 0.7857rem;
  border-radius: 1rem;
  background: var(--green-50);
  border: 0.0714rem solid var(--c-emerald-a28-14);
}
.mu-av { inline-size: 2.7143rem; block-size: 2.7143rem; border-radius: 50%; object-fit: cover; flex: none; }
.mu-init { display: grid; place-items: center; color: #fff; font-weight: 800; }
.matched-user-box strong { display: block; font-size: 0.94rem; color: var(--ink); }
.matched-user-box small { display: block; font-size: 0.78rem; color: var(--green-700); }

.otp-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.4286rem;
}
.otp-box {
  inline-size: 100%;
  block-size: 3.1429rem;
  border-radius: 0.8571rem;
  border: 0.1071rem solid var(--line-strong);
  background: var(--bg);
  text-align: center;
  font-size: 1.35rem;
  font-weight: 850;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  outline: none;
}
.otp-box:focus { border-color: var(--green-600); background: #fff; box-shadow: 0 0 0 0.2143rem rgba(16, 185, 129, 0.16); }

.resend-row { text-align: center; }
.resend-btn {
  border: 0;
  background: transparent;
  color: #0068ff;
  font-size: 0.84rem;
  font-weight: 780;
  cursor: pointer;
}

/* TAB 2: ZALO */
.zalo-splash { text-align: center; display: grid; justify-items: center; gap: 0.7143rem; padding: 0.5rem 0.25rem; }
.zalo-logo-circle {
  inline-size: 4.5rem;
  block-size: 4.5rem;
  border-radius: 1.4286rem;
  background: linear-gradient(135deg, #0068ff, #0091ff);
  color: #fff;
  font-size: 1.45rem;
  font-weight: 900;
  display: grid;
  place-items: center;
  box-shadow: 0 0.7143rem 1.7143rem rgba(0, 104, 255, 0.32);
}
.zalo-splash h2 { margin: 0; font-size: 1.18rem; font-weight: 840; }
.zalo-splash p { margin: 0; max-inline-size: 20rem; }

.zalo-primary-btn {
  inline-size: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5714rem;
  padding: 0.8571rem 1.1429rem;
  border-radius: 1.0714rem;
  border: 0;
  background: linear-gradient(135deg, #0068ff, #0052cc);
  color: #fff;
  font-size: 0.96rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 0.5714rem 1.4286rem rgba(0, 104, 255, 0.28);
}
.zalo-primary-btn.compact { padding: 0.7143rem 1rem; font-size: 0.89rem; }
.z-btn-ico {
  inline-size: 1.5rem;
  block-size: 1.5rem;
  border-radius: 0.4286rem;
  background: rgba(255, 255, 255, 0.22);
  display: grid;
  place-items: center;
  font-weight: 900;
}

.consent-head { display: grid; gap: 0.25rem; }
.zalo-tag {
  justify-self: start;
  padding: 0.1429rem 0.5714rem;
  border-radius: 999px;
  background: #eff6ff;
  color: #0068ff;
  font-size: 0.74rem;
  font-weight: 800;
}
.consent-head p { margin: 0; }
.consent-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 0.4286rem; }
.ct-btn {
  padding: 0.5rem;
  border-radius: 0.7857rem;
  border: 0.0714rem solid var(--line);
  background: var(--bg);
  color: var(--ink-2);
  font-size: 0.8rem;
  font-weight: 740;
  cursor: pointer;
}
.ct-btn.active { border-color: #0068ff; background: #eff6ff; color: #0068ff; }

.zalo-account-list { display: grid; gap: 0.4286rem; max-block-size: 16rem; overflow-y: auto; }
.za-item {
  display: flex;
  align-items: center;
  gap: 0.6429rem;
  padding: 0.5714rem 0.7143rem;
  border-radius: 1rem;
  border: 0.1071rem solid var(--line);
  background: var(--bg);
  text-align: start;
  cursor: pointer;
}
.za-item.selected { border-color: #0068ff; background: #eff6ff; }
.za-av { inline-size: 2.5714rem; block-size: 2.5714rem; border-radius: 50%; object-fit: cover; flex: none; }
.za-init { display: grid; place-items: center; color: #fff; font-weight: 800; }
.za-info { flex: 1; min-inline-size: 0; display: grid; gap: 0.0714rem; }
.za-info strong { font-size: 0.9rem; color: var(--ink); }
.za-info small { font-size: 0.78rem; color: var(--ink-3); }
.za-check {
  inline-size: 1.4286rem;
  block-size: 1.4286rem;
  border-radius: 50%;
  border: 0.1071rem solid var(--line-strong);
  display: grid;
  place-items: center;
  color: #fff;
}
.za-item.selected .za-check { background: #0068ff; border-color: #0068ff; }
.consent-acts { display: grid; grid-template-columns: auto 1fr; gap: 0.5714rem; align-items: center; }

/* TAB 3: QR SCANNER */
.qr-cam-box {
  position: relative;
  border-radius: 1.2857rem;
  overflow: hidden;
  background: var(--bg);
  border: 0.1071rem dashed var(--line-strong);
  min-block-size: 13.5rem;
  display: grid;
  place-items: center;
}
.qr-video { inline-size: 100%; block-size: 16rem; object-fit: cover; }
.qr-idle { padding: 1.1429rem; display: grid; justify-items: center; gap: 0.5rem; text-align: center; }
.qr-idle p { margin: 0; max-inline-size: 18rem; }
.qr-idle-acts { display: flex; align-items: center; gap: 0.5714rem; flex-wrap: wrap; justify-content: center; margin-block-start: 0.25rem; }
.qr-upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.5rem 0.8571rem;
  border-radius: 0.8571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--card);
  color: var(--ink);
  font-size: 0.84rem;
  font-weight: 740;
  cursor: pointer;
}
.scan-frame {
  position: absolute;
  inline-size: 11rem;
  block-size: 11rem;
  border-radius: 1rem;
  border: 0.1786rem solid #10b981;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.stop-cam-btn {
  position: absolute;
  inset-block-end: 0.7143rem;
  padding: 0.4286rem 1rem;
  border-radius: 999px;
  border: 0;
  background: rgba(15, 23, 42, 0.82);
  color: #fff;
  font-size: 0.84rem;
  font-weight: 740;
  cursor: pointer;
}

.scan-result {
  padding: 0.8571rem;
  border-radius: 1.1429rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
  display: grid;
  gap: 0.7143rem;
}
.sr-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.sr-badge { padding: 0.1429rem 0.5714rem; border-radius: 999px; font-size: 0.74rem; font-weight: 800; }
.sr-badge.emerald { background: var(--green-50); color: var(--green-700); }
.sr-badge.zalo { background: #eff6ff; color: #0068ff; }
.sr-link { font-size: 0.82rem; font-weight: 760; color: #0068ff; text-decoration: none; }
.sr-url { margin: 0; word-break: break-all; }
.sr-acts { display: grid; gap: 0.5rem; }

.auth-foot {
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.3571rem;
  font-size: 0.78rem;
  color: var(--ink-3);
  font-weight: 650;
}
</style>
