import jsQR from 'jsqr'

/**
 * Tạo đường dẫn Mini App chứa mã giới thiệu để app Zalo thật / Camera điện thoại
 * quét là mở thẳng vào ứng dụng và tự nhận mã giới thiệu.
 */
export function buildMemberQrUrl(referralCode) {
  const clean = String(referralCode || '').trim().toUpperCase()
  if (typeof window === 'undefined') {
    return `https://lucpqbh01125.github.io/MiniApp/#/?ref=${encodeURIComponent(clean)}`
  }
  const base = `${window.location.origin}${window.location.pathname}`
  return `${base}#/?ref=${encodeURIComponent(clean)}`
}

/**
 * Phân tích nội dung quét được từ mã QR:
 * - Mã QR thành viên Mini App (URL có ?ref=... hoặc mã VNM-...)
 * - Mã QR Zalo thật của người khác (zaloapp.com/qr/... hoặc zalo.me/...)
 * - Đường dẫn / văn bản khác
 */
export function parseScannedQrPayload(rawValue) {
  const raw = String(rawValue || '').trim()
  if (!raw) return { kind: 'empty', raw: '' }

  // 1. Check URL query/hash for ?ref=CODE
  const refMatch = raw.match(/[?&]ref=([A-Za-z0-9_-]+)/i)
  if (refMatch && refMatch[1]) {
    return {
      kind: 'member-ref',
      code: decodeURIComponent(refMatch[1]).toUpperCase(),
      raw,
    }
  }

  // 2. Plain referral code (e.g. VNM-MINH286)
  if (/^VNM-[A-Z0-9]{3,16}$/i.test(raw)) {
    return {
      kind: 'member-ref',
      code: raw.toUpperCase(),
      raw,
    }
  }

  // 3. Real Zalo personal / OA QR code (zaloapp.com/qr/p/... or zalo.me/...)
  if (/^https?:\/\/(?:www\.)?(?:zaloapp\.com\/qr\/|zalo\.me\/)/i.test(raw)) {
    const idMatch = raw.match(/(?:zalo\.me|zaloapp\.com\/qr\/[a-z]+)\/([^/?#]+)/i)
    return {
      kind: 'zalo-qr',
      url: raw,
      zaloHandle: idMatch ? idMatch[1] : '',
      raw,
    }
  }

  return { kind: 'unknown', raw }
}

/**
 * Giải mã QR trực tiếp từ frame video bằng jsQR (chạy tốt trên iPhone Safari & mọi trình duyệt).
 */
export function decodeQrFromVideo(videoEl, canvasEl) {
  if (!videoEl || !canvasEl || videoEl.readyState < 2) return ''
  const w = videoEl.videoWidth
  const h = videoEl.videoHeight
  if (!w || !h) return ''

  const maxSide = 640
  const scale = Math.min(1, maxSide / Math.max(w, h))
  const cw = Math.floor(w * scale)
  const ch = Math.floor(h * scale)

  if (canvasEl.width !== cw) canvasEl.width = cw
  if (canvasEl.height !== ch) canvasEl.height = ch

  const ctx = canvasEl.getContext('2d', { willReadFrequently: true })
  if (!ctx) return ''
  ctx.drawImage(videoEl, 0, 0, cw, ch)
  const imgData = ctx.getImageData(0, 0, cw, ch)
  const decoded = jsQR(imgData.data, cw, ch, { inversionAttempts: 'dontInvert' })
  return decoded?.data ? String(decoded.data).trim() : ''
}

/**
 * Giải mã QR từ ảnh chụp màn hình / ảnh chọn từ thư viện điện thoại.
 */
export function decodeQrFromImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('INVALID_IMAGE'))
      return
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const maxSide = 1024
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const cw = Math.max(1, Math.floor(img.width * scale))
        const ch = Math.max(1, Math.floor(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = cw
        canvas.height = ch
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0, cw, ch)
        const imgData = ctx.getImageData(0, 0, cw, ch)
        const decoded = jsQR(imgData.data, cw, ch, { inversionAttempts: 'attemptBoth' })
        URL.revokeObjectURL(url)
        resolve(decoded?.data ? String(decoded.data).trim() : '')
      } catch (err) {
        URL.revokeObjectURL(url)
        reject(err)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('LOAD_FAILED'))
    }
    img.src = url
  })
}
