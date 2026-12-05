<script setup>
import { ref, watchEffect } from 'vue'
import QRCode from 'qrcode'

const props = defineProps({
  value: { type: String, required: true },
  size: { type: Number, default: 176 },
})

const dataUrl = ref('')

watchEffect(async () => {
  const text = String(props.value || '').trim()
  if (!text) {
    dataUrl.value = ''
    return
  }
  try {
    dataUrl.value = await QRCode.toDataURL(text, {
      width: Math.max(240, props.size * 2),
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#143d27',
        light: '#ffffff',
      },
    })
  } catch {
    dataUrl.value = ''
  }
})
</script>

<template>
  <div class="qr-wrap" :style="{ inlineSize: `${size}px`, blockSize: `${size}px` }">
    <img
      v-if="dataUrl"
      :src="dataUrl"
      :width="size"
      :height="size"
      :alt="`Mã QR cho ${value}`"
      class="qr"
    />
  </div>
</template>

<style scoped>
.qr-wrap {
  display: grid;
  place-items: center;
  background: #fff;
  border-radius: 1rem;
  padding: 0.25rem;
  box-shadow: 0 0.4286rem 1.2857rem rgba(10, 38, 24, 0.16);
}
.qr {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  border-radius: 0.7857rem;
  image-rendering: pixelated;
}
</style>
