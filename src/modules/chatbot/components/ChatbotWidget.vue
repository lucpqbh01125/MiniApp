<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BaseIcon } from '@/components/base'
import { useEscapeKey, useFloatingDrag, useI18n, useToast } from '@/composables'
import { IMAGE_ASSETS, STORE_INFO, UI_TIMING } from '@/constants'
import { resolvePublicImage } from '@/utils'
import { loadChatbotService } from '../services/chatbot.loader'
import { addMessageReaction, chatbotState, clearMessageReaction } from '../store/chatbot.store'
import ChatComposer from './ChatComposer.vue'
import ChatMessageBubble from './ChatMessageBubble.vue'

const router = useRouter()
const { isVi, t } = useI18n()
const { notify } = useToast()

const listEl = ref(null)
const draft = ref('')
const pickerMsgId = ref(null)
const poppingKey = ref('')
let popTimer = null
let isUnmounted = false

function openChat() {
  chatbotState.open = true
  chatbotState.unreadCount = 0
}

function closeChat() {
  chatbotState.open = false
  pickerMsgId.value = null
}

const {
  elRef: fabEl,
  dragging: fabDragging,
  style: fabStyle,
  onPointerDown: onFabDown,
  onPointerMove: onFabMove,
  onPointerUp: onFabUp,
  onPointerCancel: onFabCancel,
} = useFloatingDrag({
  threshold: UI_TIMING.chatbotFabTapThresholdPx,
  onTap: openChat,
})

useEscapeKey(() => chatbotState.open, closeChat)

function onPickReaction(messageId, emoji) {
  addMessageReaction(messageId, emoji)
  poppingKey.value = `${messageId}-${emoji}`
  clearTimeout(popTimer)
  popTimer = setTimeout(() => {
    popTimer = null
    if (poppingKey.value === `${messageId}-${emoji}`) poppingKey.value = ''
  }, UI_TIMING.reactionPopDurationMs)
}

function onRemoveReaction(messageId, emoji) {
  clearMessageReaction(messageId, emoji)
}

function onTogglePicker(messageId) {
  pickerMsgId.value = pickerMsgId.value === messageId ? null : messageId
}

async function scrollBottom() {
  await nextTick()
  if (listEl.value) {
    listEl.value.scrollTo({ top: listEl.value.scrollHeight, behavior: 'smooth' })
  }
}

watch(
  () => chatbotState.open,
  (isOpen) => {
    if (isOpen) {
      chatbotState.unreadCount = 0
      loadChatbotService().catch(() => {})
      scrollBottom()
    }
  },
)

watch(
  () => {
    const lastMessage = chatbotState.messages[chatbotState.messages.length - 1]
    const lastLength =
      typeof lastMessage?.text === 'string'
        ? lastMessage.text.length
        : (lastMessage?.text?.vi?.length || lastMessage?.text?.en?.length || 0)
    return [chatbotState.messages.length, chatbotState.typing, lastLength]
  },
  () => {
    if (chatbotState.open) scrollBottom()
  },
)

onMounted(() => {
  if (chatbotState.open) {
    loadChatbotService().catch(() => {})
    scrollBottom()
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  clearTimeout(popTimer)
  popTimer = null
})

async function submitText(text) {
  const rawText = typeof text === 'string' ? text : draft.value
  const trimmedText = String(rawText ?? '').trim()
  if (!trimmedText || chatbotState.typing) return
  draft.value = ''
  pickerMsgId.value = null
  try {
    const chatbotService = await loadChatbotService()
    if (isUnmounted) return
    await chatbotService.send(trimmedText)
  } catch {
    if (!isUnmounted && !draft.value) {
      draft.value = trimmedText
    }
    notify(t('common.errorLabel'), 'error')
  }
}

function onActionClick(destinationPath) {
  closeChat()
  if (destinationPath) router.push(destinationPath)
}

async function onReset() {
  try {
    const chatbotService = await loadChatbotService()
    if (isUnmounted) return
    chatbotService.reset()
    pickerMsgId.value = null
    notify(t('chatbot.resetToast'))
  } catch {
    notify(t('common.errorLabel'), 'error')
  }
}
</script>

<template>
  <button
    v-show="!chatbotState.open"
    ref="fabEl"
    type="button"
    class="chat-fab"
    :class="{ dragging: fabDragging }"
    :style="fabStyle"
    :aria-label="t('chatbot.fabAria')"
    :aria-expanded="chatbotState.open"
    @pointerdown="onFabDown"
    @pointermove="onFabMove"
    @pointerup="onFabUp"
    @pointercancel="onFabCancel"
    @keydown.enter.prevent="openChat"
    @keydown.space.prevent="openChat"
  >
    <span class="fab-ring" aria-hidden="true"></span>
    <img
      :src="resolvePublicImage(IMAGE_ASSETS.LOGO_HAI)"
      :alt="STORE_INFO.name"
      class="fab-logo"
      width="34"
      height="34"
      draggable="false"
    />
    <span v-if="chatbotState.unreadCount > 0" class="fab-unread">
      {{ chatbotState.unreadCount }}
    </span>
  </button>

  <Transition name="ios-sheet">
    <div
      v-if="chatbotState.open"
      class="shell-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="t('chatbot.title')"
      @click.self="closeChat"
    >
      <section class="shell-sheet-panel chat-panel" @click="pickerMsgId = null">
        <span class="shell-sheet-handle" aria-hidden="true"></span>

        <header class="chat-head">
          <div class="chat-id">
            <span class="chat-brand-av">
              <img
                :src="resolvePublicImage(IMAGE_ASSETS.LOGO_HAI)"
                :alt="STORE_INFO.name"
                class="chat-brand-logo"
                width="28"
                height="28"
                loading="lazy"
                decoding="async"
              />
            </span>
            <div class="grow">
              <h2>{{ t('chatbot.title') }}</h2>
              <p class="chat-status">
                <i class="live-dot" :class="{ warn: Boolean(chatbotState.lastApiError) }"></i>
                {{ t('chatbot.statusOnline') }}
              </p>
            </div>
          </div>

          <div class="chat-head-acts">
            <button
              type="button"
              class="icon-btn"
              :aria-label="t('chatbot.resetAria')"
              @click.stop="onReset"
            >
              <BaseIcon name="refresh" :size="16" />
            </button>
            <button
              type="button"
              class="icon-btn"
              :aria-label="t('common.close')"
              @click.stop="closeChat"
            >
              <BaseIcon name="close" :size="18" />
            </button>
          </div>
        </header>

        <div v-if="chatbotState.lastApiError" class="api-err-bar">
          <BaseIcon name="alert" :size="13" />
          <span>
            {{ isVi ? 'AI tạm chuyển chế độ trả lời nhanh nội bộ.' : 'AI switched to local quick-reply mode.' }}
          </span>
        </div>

        <div ref="listEl" class="chat-stream" role="log" aria-live="polite" @scroll="pickerMsgId = null">
          <ChatMessageBubble
            v-for="message in chatbotState.messages"
            :key="message.id"
            :message="message"
            :picker-open="pickerMsgId === message.id"
            :popping-key="poppingKey"
            @action="onActionClick"
            @toggle-picker="onTogglePicker"
            @pick-reaction="onPickReaction"
            @remove-reaction="onRemoveReaction"
          />

          <div v-if="chatbotState.typing" class="typing-row">
            <div class="typing-bubble" :aria-label="t('chatbot.typing')">
              <span class="t-dot"></span>
              <span class="t-dot"></span>
              <span class="t-dot"></span>
            </div>
          </div>
        </div>

        <ChatComposer
          v-model="draft"
          :disabled="chatbotState.typing"
          @submit="submitText"
          @focus-input="pickerMsgId = null"
        />
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.chat-fab {
  position: fixed;
  inset-inline-end: max(var(--page-px), var(--safe-right));
  inset-block-end: calc(var(--bottom-h) + var(--safe-bottom) + 1rem);
  z-index: 46;
  inline-size: 3.5714rem;
  block-size: 3.5714rem;
  min-inline-size: 3.5714rem;
  min-block-size: 3.5714rem;
  padding: 0.4286rem;
  border-radius: 50%;
  border: 0.1429rem solid var(--c-emerald-a24-5);
  background: radial-gradient(125% 125% at 28% 18%, var(--c-white) 0%, var(--c-white) 74%, var(--c-emerald-5) 100%);
  color: var(--green-700);
  display: grid;
  place-items: center;
  cursor: grab;
  user-select: none;
  touch-action: none;
  box-shadow:
    inset 0 0.0714rem 0 var(--c-white),
    0 0.7143rem 1.7143rem var(--c-emerald-a24-5),
    0 0.2143rem 0.6429rem var(--c-black-a12);
  transition: transform .2s var(--spring-bounce), box-shadow .2s ease;
}
.chat-fab.dragging { cursor: grabbing; transform: scale(1.08); transition: none; }
.chat-fab:hover:not(.dragging) { transform: translateY(-0.1429rem) scale(1.05); }
.chat-fab:active:not(.dragging) { transform: scale(.92); }

@media (max-width: 23.4375rem), (max-width: 32.499rem) and (max-height: 46.5rem) {
  .chat-fab {
    inline-size: 3.1429rem;
    block-size: 3.1429rem;
    min-inline-size: 3.1429rem;
    min-block-size: 3.1429rem;
    padding: 0.3571rem;
    inset-inline-end: max(0.5714rem, var(--safe-right));
    inset-block-end: calc(var(--bottom-h) + var(--safe-bottom) + 0.4286rem);
  }
}

@media (min-width: 32.5rem) and (min-height: 35rem) {
  .chat-fab {
    position: absolute;
    inset-inline-end: 1.5714rem;
    inset-block-end: calc(var(--bottom-h) + 1.1429rem);
  }
}

.fab-logo {
  position: relative;
  z-index: 2;
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
  display: block;
  pointer-events: none;
  user-select: none;
}
.chat-brand-av {
  display: grid;
  place-items: center;
  flex: none;
  inline-size: 2.5714rem;
  block-size: 2.5714rem;
  padding: 0.2143rem;
  border-radius: 0.7857rem;
  background: var(--c-white);
  border: 0.0714rem solid var(--c-emerald-a16-12);
  box-shadow: 0 0.1429rem 0.5714rem var(--c-emerald-a14-13);
  overflow: hidden;
}
.chat-brand-logo {
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
  display: block;
}
.fab-unread {
  position: absolute;
  inset-block-start: -0.3571rem;
  inset-inline-end: -0.4286rem;
  min-inline-size: 1.4286rem;
  block-size: 1.4286rem;
  padding: 0 0.3571rem;
  border-radius: 71.3571rem;
  background: var(--c-rose-1);
  color: var(--c-white);
  font-size: 0.7314rem;
  font-weight: 850;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0.1429rem solid var(--c-white);
  box-shadow: 0 0.2143rem 0.5714rem var(--c-rose-a45-1);
  z-index: 4;
}
.fab-ring {
  position: absolute;
  inset: -0.2857rem;
  border-radius: 50%;
  border: 0.1071rem solid var(--c-emerald-a40-3);
  pointer-events: none;
}

@media (prefers-reduced-motion: no-preference) {
  .fab-ring { animation: fab-pulse 3s ease-out infinite; }
  @keyframes fab-pulse {
    0% { transform: scale(.96); opacity: .75; }
    70% { transform: scale(1.22); opacity: 0; }
    100% { transform: scale(1.22); opacity: 0; }
  }
}

.chat-panel {
  block-size: var(--sheet-h-chat);
  min-block-size: var(--sheet-h-chat);
  max-block-size: var(--sheet-h-chat);
}
.chat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  padding: 0.4286rem 0.8571rem 0.7143rem 1.1429rem;
  border-block-end: 0.0714rem solid var(--line);
  flex: none;
}
.chat-id {
  display: flex;
  align-items: center;
  gap: 0.7143rem;
  min-inline-size: 0;
}
.chat-id .grow { min-inline-size: 0; }
.chat-id h2 { font-size: var(--fs-title); font-weight: 780; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chat-status {
  margin: 0.1429rem 0 0;
  font-size: var(--fs-xs);
  font-weight: 650;
  color: var(--green-600);
  display: flex;
  align-items: center;
  gap: 0.3571rem;
}
.live-dot {
  inline-size: 0.4286rem;
  block-size: 0.4286rem;
  border-radius: 50%;
  background: var(--c-emerald-3);
  flex: none;
  display: inline-block;
  box-shadow: 0 0 0 0.2143rem var(--c-emerald-a20-4);
}
.live-dot.warn {
  background: var(--c-amber-1);
  box-shadow: 0 0 0 0.2143rem var(--c-amber-a22-1);
}
.chat-head-acts {
  display: flex;
  align-items: center;
  gap: 0.1429rem;
  flex: none;
}
.api-err-bar {
  display: flex;
  align-items: center;
  gap: 0.4286rem;
  padding: 0.4286rem 1rem;
  background: var(--c-gold-1);
  color: var(--c-amber-2);
  font-size: 0.8229rem;
  font-weight: 650;
  border-block-end: 0.0714rem solid var(--c-amber-a24-2);
  flex: none;
}

.chat-stream {
  flex: 1;
  min-block-size: 0;
  overflow-y: auto;
  padding: 1rem 0.8571rem 1.2857rem;
  display: flex;
  flex-direction: column;
  gap: 1.1429rem;
  background: var(--bg);
  scrollbar-width: none;
}
.chat-stream::-webkit-scrollbar { display: none; }

.typing-row {
  display: flex;
  align-self: flex-start;
}
.typing-bubble {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.8571rem 1.0714rem;
  border-radius: 1.4286rem 1.4286rem 1.4286rem 0.4286rem;
  background: var(--card);
  border: 0.0714rem solid var(--line);
  box-shadow: var(--shadow-sm);
}
.t-dot {
  inline-size: 0.5rem;
  block-size: 0.5rem;
  border-radius: 50%;
  background: var(--ink-3);
  animation: dot-bounce 1.2s ease-in-out infinite;
}
.t-dot:nth-child(2) { animation-delay: .18s; }
.t-dot:nth-child(3) { animation-delay: .36s; }
@keyframes dot-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: .4; }
  30% { transform: translateY(-0.2857rem); opacity: 1; }
}
</style>
