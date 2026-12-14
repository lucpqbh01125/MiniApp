<script setup>
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { CHAT_QUICK_PROMPTS } from '@/constants'

const props = defineProps({
  modelValue: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'submit', 'focus-input'])
const { t } = useI18n()

function onSubmit() {
  emit('submit', props.modelValue)
}
</script>

<template>
  <div class="qp-bar" role="group" :aria-label="t('chatbot.title')">
    <button
      v-for="quickPrompt in CHAT_QUICK_PROMPTS"
      :key="quickPrompt.id"
      type="button"
      class="qp-chip"
      :disabled="disabled"
      @click.stop="emit('submit', t(quickPrompt.labelKey))"
    >
      <BaseIcon name="sparkle" :size="11" />
      {{ t(quickPrompt.labelKey) }}
    </button>
  </div>

  <form class="chat-composer" @submit.prevent="onSubmit" @click.stop>
    <input
      :value="modelValue"
      type="text"
      class="chat-input"
      :placeholder="t('chatbot.placeholder')"
      :disabled="disabled"
      autocomplete="off"
      @input="emit('update:modelValue', $event.target.value)"
      @focus="emit('focus-input')"
    />
    <button
      type="submit"
      class="send-btn"
      :disabled="!modelValue.trim() || disabled"
      :aria-label="t('chatbot.sendAria')"
    >
      <BaseIcon name="send" :size="16" />
    </button>
  </form>
</template>

<style scoped>
.qp-bar {
  display: flex;
  gap: 0.4286rem;
  overflow-x: auto;
  padding: 0.5714rem 1rem 0.2857rem;
  background: var(--card-elevated);
  border-block-start: 0.0714rem solid var(--line);
  flex: none;
  scrollbar-width: none;
  cursor: grab;
  user-select: none;
}
.qp-bar::-webkit-scrollbar { display: none; }
.qp-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  min-block-size: 2.1429rem;
  min-inline-size: auto;
  padding: 0.3571rem 0.7857rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--input-fill);
  color: var(--ink-2);
  font-size: var(--fs-xs);
  font-weight: 680;
  white-space: nowrap;
  transition: transform .14s var(--spring-bounce), background .15s;
}
.qp-chip:active { transform: scale(.95); }
.qp-chip:hover { background: var(--green-50); color: var(--green-700); border-color: var(--green-600); }

.chat-composer {
  display: flex;
  align-items: center;
  gap: 0.5714rem;
  padding: 0.5714rem 0.8571rem 1rem;
  background: var(--card-elevated);
  flex: none;
}
.chat-input {
  flex: 1;
  min-inline-size: 0;
  min-block-size: 2.8571rem;
  padding: 0.5714rem 1rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--input-fill);
  color: var(--ink);
  font-size: 1.1429rem;
}
.chat-input:focus {
  outline: none;
  border-color: var(--green-600);
  background: var(--card);
}
.send-btn {
  inline-size: 2.8571rem;
  block-size: 2.8571rem;
  min-inline-size: 2.8571rem;
  min-block-size: 2.8571rem;
  border-radius: 50%;
  border: 0;
  background: linear-gradient(145deg, var(--c-emerald-1), var(--c-emerald-2));
  color: var(--c-white);
  display: grid;
  place-items: center;
  flex: none;
  box-shadow: 0 0.2857rem 0.8571rem var(--c-emerald-a26-6);
  transition: transform .16s var(--spring-bounce), opacity .16s;
}
.send-btn:active { transform: scale(.9); }
.send-btn:disabled { opacity: .4; cursor: not-allowed; box-shadow: none; }
</style>
