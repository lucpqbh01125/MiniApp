export function safeStorageGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function safeStorageRemove(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // Bỏ qua khi bộ nhớ trình duyệt bị hạn chế.
  }
}
