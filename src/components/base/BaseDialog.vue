<script setup>
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { useI18n } from '@/composables'
import BaseIcon from './BaseIcon.vue'

const props = defineProps({
  open: Boolean,
  title: { type: String, required: true },
})
const emit = defineEmits(['close'])

const { t } = useI18n()
const dialogEl = ref(null)
const titleId = useId()

function sync(isOpen) {
  const d = dialogEl.value
  if (!d) return
  if (isOpen && !d.open) d.showModal()
  if (!isOpen && d.open) d.close()
}

function onBackdropClick(event) {
  const d = dialogEl.value
  if (!d || event.target !== d) return
  const rect = d.getBoundingClientRect()
  const inside =
    rect.top <= event.clientY &&
    event.clientY <= rect.top + rect.height &&
    rect.left <= event.clientX &&
    event.clientX <= rect.left + rect.width
  if (!inside) d.close()
}

watch(() => props.open, sync)

onMounted(() => {
  sync(props.open)
  const d = dialogEl.value
  if (d && !('closedBy' in HTMLDialogElement.prototype)) {
    d.addEventListener('click', onBackdropClick)
  }
})

onBeforeUnmount(() => {
  const d = dialogEl.value
  if (!d) return
  d.removeEventListener('click', onBackdropClick)
  if (d.open) d.close()
})
</script>

<template>
  <dialog ref="dialogEl" class="sheet" closedby="any" :aria-labelledby="titleId" @close="emit('close')">
    <div class="sheet-head">
      <h2 :id="titleId">{{ title }}</h2>
      <button class="icon-btn" type="button" :aria-label="t('common.close')" @click="dialogEl?.close()">
        <BaseIcon name="close" />
      </button>
    </div>
    <div class="sheet-body">
      <slot />
    </div>
    <div v-if="$slots.actions" class="sheet-actions">
      <slot name="actions" />
    </div>
  </dialog>
</template>
