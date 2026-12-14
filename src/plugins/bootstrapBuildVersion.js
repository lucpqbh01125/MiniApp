import { cleanCacheBustParam, resetStorageIfBuildChanged } from './buildVersionGuard'

// Fallback cho trình duyệt di động đời cũ (iOS Safari < 15.4 / Android WebView < 98)
if (typeof globalThis.structuredClone !== 'function') {
  globalThis.structuredClone = (value) => {
    if (value === null || typeof value !== 'object') return value
    return JSON.parse(JSON.stringify(value))
  }
}

// Chạy đồng bộ TRƯỚC khi các store khởi tạo để mỗi bản build mới luôn nạp lại dữ liệu từ đầu
resetStorageIfBuildChanged()
cleanCacheBustParam()
