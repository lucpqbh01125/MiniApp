<script setup>
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { useI18n } from '@/composables'
import BaseIcon from './BaseIcon.vue'

const props = defineProps({
  open: Boolean,
  title: { type: String, required: true },
  persistent: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

const { t } = useI18n()
const dialogEl = ref(null)
const titleId = useId()

function sync(isOpen) {
  const dialog = dialogEl.value
  if (!dialog) return
  if (isOpen && !dialog.open) dialog.showModal()
  if (!isOpen && dialog.open) dialog.close()
}

function requestClose() {
  if (props.persistent) return
  dialogEl.value?.close()
}

function onCancel(event) {
  if (props.persistent) {
    event.preventDefault()
  }
}

function onBackdropClick(event) {
  if (props.persistent) return
  const dialog = dialogEl.value
  if (!dialog || event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  const inside =
    rect.top <= event.clientY &&
    event.clientY <= rect.top + rect.height &&
    rect.left <= event.clientX &&
    event.clientX <= rect.left + rect.width
  if (!inside) dialog.close()
}

watch(() => props.open, sync)

onMounted(() => {
  sync(props.open)
  const dialog = dialogEl.value
  if (dialog && !('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', onBackdropClick)
  }
})

onBeforeUnmount(() => {
  const dialog = dialogEl.value
  if (!dialog) return
  dialog.removeEventListener('click', onBackdropClick)
  if (dialog.open) dialog.close()
})
</script>

<template>
  <dialog
    ref="dialogEl"
    class="sheet"
    :closedby="persistent ? 'none' : 'any'"
    :aria-labelledby="titleId"
    @cancel="onCancel"
    @close="emit('close')"
  >
    <div class="sheet-head">
      <h2 :id="titleId">{{ title }}</h2>
      <button
        class="icon-btn"
        type="button"
        :disabled="persistent"
        :aria-label="t('common.close')"
        @click="requestClose"
      >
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
