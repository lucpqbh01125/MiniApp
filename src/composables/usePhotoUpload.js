import { computed, onBeforeUnmount, ref } from 'vue'
import { LOYALTY_RULES, PHOTO_REJECT_REASONS } from '@/constants'

const DEFAULT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

/**
 * Composable quản lý chọn & cộng dồn nhiều ảnh preview (tối đa maxPhotos),
 * kiểm tra định dạng ảnh/dung lượng, hỗ trợ xóa từng ảnh và tự động giải phóng ObjectURL tránh rò rỉ bộ nhớ.
 */
export function usePhotoUpload(maxPhotos = LOYALTY_RULES.maxUploadPhotos, options = {}) {
  const maxFileSizeBytes = options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES
  const onReject = options.onReject
  const photos = ref([])
  const isFull = computed(() => photos.value.length >= maxPhotos)
  const remainingCount = computed(() => Math.max(0, maxPhotos - photos.value.length))

  function clearPhotos() {
    photos.value.forEach((item) => URL.revokeObjectURL(item.url))
    photos.value = []
  }

  function removePhoto(index) {
    if (index < 0 || index >= photos.value.length) return
    const [removed] = photos.value.splice(index, 1)
    if (removed?.url) URL.revokeObjectURL(removed.url)
  }

  function handleFileChange(event) {
    const input = event.target
    const picked = [...(input?.files || [])]
    if (!picked.length) return

    const validFiles = []
    for (const file of picked) {
      if (!file?.type || !file.type.startsWith('image/')) {
        onReject?.(PHOTO_REJECT_REASONS.INVALID_TYPE, file)
        continue
      }
      if (file.size > maxFileSizeBytes) {
        onReject?.(PHOTO_REJECT_REASONS.FILE_TOO_LARGE, file)
        continue
      }
      validFiles.push(file)
    }

    const slotsLeft = Math.max(0, maxPhotos - photos.value.length)
    if (slotsLeft > 0 && validFiles.length) {
      const toAdd = validFiles.slice(0, slotsLeft).map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url: URL.createObjectURL(file),
      }))
      photos.value = [...photos.value, ...toAdd]
    }

    // Reset input value so users can keep picking more photos (even same filename) without losing previous ones
    if (input) input.value = ''
  }

  onBeforeUnmount(clearPhotos)

  return {
    photos,
    maxPhotos,
    isFull,
    remainingCount,
    handleFileChange,
    removePhoto,
    clearPhotos,
  }
}
