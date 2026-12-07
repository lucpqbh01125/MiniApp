<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BaseIcon } from '@/components/base'
import { useI18n, useToast } from '@/composables'
import { CHAT_QUICK_PROMPTS, CHAT_ROLES, IMAGE_ASSETS, STORE_INFO } from '@/constants'
import { chatbotService } from '@/services'
import {
  addMessageReaction,
  CHAT_REACTION_EMOJIS,
  chatbotState,
  clearMessageReaction,
} from '@/stores'
import { resolvePublicImage } from '@/utils'

const router = useRouter()
const { isVi, pickLocale, t } = useI18n()
const { notify } = useToast()

const listEl = ref(null)
const draft = ref('')
const pickerMsgId = ref(null)
const poppingKey = ref('')
let popTimer = null

// Draggable Chatbot FAB across the full viewport / .mobile-shell
const fabEl = ref(null)
const fabPos = ref({ x: null, y: null })
const fabDragging = ref(false)
let dragStart = null
let dragMoved = false

const fabStyle = computed(() => {
  if (fabPos.value.x === null || fabPos.value.y === null) return {}
  return {
    insetInlineStart: `${(fabPos.value.x / 14).toFixed(4)}rem`,
    insetBlockStart: `${(fabPos.value.y / 14).toFixed(4)}rem`,
    insetInlineEnd: 'auto',
    insetBlockEnd: 'auto',
  }
})

function getBounds() {
  const isDesktopShell = window.innerWidth >= 520
  const shell = isDesktopShell ? document.querySelector('.mobile-shell') : null
  if (shell) {
    const r = shell.getBoundingClientRect()
    return {
      left: r.left + 14,
      top: r.top + 96,
      width: r.width - 28,
      height: r.height - 178,
      originX: r.left,
      originY: r.top,
    }
  }
  return {
    left: 10,
    top: 66,
    width: window.innerWidth - 20,
    height: window.innerHeight - 150,
    originX: 0,
    originY: 0,
  }
}

function onFabDown(e) {
  if (e.button && e.button !== 0) return
  const el = fabEl.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const bounds = getBounds()
  fabDragging.value = true
  dragMoved = false
  dragStart = {
    px: e.clientX,
    py: e.clientY,
    startX: rect.left - bounds.originX,
    startY: rect.top - bounds.originY,
    w: rect.width,
    h: rect.height,
  }
  el.setPointerCapture?.(e.pointerId)
}

function onFabMove(e) {
  if (!fabDragging.value || !dragStart) return
  const dx = e.clientX - dragStart.px
  const dy = e.clientY - dragStart.py
  if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragMoved = true
  if (!dragMoved) return

  const bounds = getBounds()
  const minX = bounds.left - bounds.originX
  const maxX = minX + bounds.width - dragStart.w
  const minY = bounds.top - bounds.originY
  const maxY = minY + bounds.height - dragStart.h

  fabPos.value = {
    x: Math.max(minX, Math.min(maxX, dragStart.startX + dx)),
    y: Math.max(minY, Math.min(maxY, dragStart.startY + dy)),
  }
}

function onFabUp(e) {
  if (!fabDragging.value) return
  fabDragging.value = false
  fabEl.value?.releasePointerCapture?.(e.pointerId)
  if (!dragMoved) openChat()
}

function openChat() {
  chatbotState.open = true
  chatbotState.unreadCount = 0
}

function closeChat() {
  chatbotState.open = false
  pickerMsgId.value = null
}

function formatClock(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function reactionEntries(msg) {
  if (!msg?.reactions || typeof msg.reactions !== 'object') return []
  return Object.entries(msg.reactions)
    .filter(([, meta]) => meta && meta.count > 0)
    .map(([emoji, meta]) => ({ emoji, count: meta.count, mine: Boolean(meta.mine) }))
}

// Zalo-style continuous reaction: tapping keeps the floating bar open so users can react repeatedly!
function onPickReaction(msgId, emoji) {
  addMessageReaction(msgId, emoji)
  poppingKey.value = `${msgId}-${emoji}`
  clearTimeout(popTimer)
  popTimer = setTimeout(() => {
    popTimer = null
    if (poppingKey.value === `${msgId}-${emoji}`) poppingKey.value = ''
  }, 240)
}

function onRemoveReaction(msgId, emoji) {
  clearMessageReaction(msgId, emoji)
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
      scrollBottom()
    }
  },
)

watch(
  () => {
    const last = chatbotState.messages[chatbotState.messages.length - 1]
    const lastLen =
      typeof last?.text === 'string'
        ? last.text.length
        : (last?.text?.vi?.length || last?.text?.en?.length || 0)
    return [chatbotState.messages.length, chatbotState.typing, lastLen]
  },
  () => {
    if (chatbotState.open) scrollBottom()
  },
)

function onKeydown(e) {
  if (chatbotState.open && e.key === 'Escape') closeChat()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  if (chatbotState.open) scrollBottom()
})

onBeforeUnmount(() => {
  clearTimeout(popTimer)
  popTimer = null
  window.removeEventListener('keydown', onKeydown)
})

async function submitText(text) {
  const val = String(text ?? draft.value).trim()
  if (!val || chatbotState.typing) return
  draft.value = ''
  pickerMsgId.value = null
  await chatbotService.send(val)
}

function onActionClick(to) {
  closeChat()
  if (to) router.push(to)
}

function onReset() {
  chatbotService.reset()
  pickerMsgId.value = null
  notify(t('chatbot.resetToast'))
}
</script>

<template>
  <!-- Draggable Floating Liquid Glass Assistant Trigger -->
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
    @pointercancel="onFabUp"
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

  <!-- In-Shell iOS Liquid Glass Chat Sheet -->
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
          <div
            v-for="msg in chatbotState.messages"
            :key="msg.id"
            class="msg-row"
            :class="msg.role === CHAT_ROLES.USER ? 'is-user' : 'is-bot'"
          >
            <div class="msg-col">
              <div class="bubble" :class="{ 'has-dock': msg.role === CHAT_ROLES.BOT }">
                <p class="msg-text">{{ pickLocale(msg.text) }}</p>

                <div v-if="msg.actions?.length" class="act-chips">
                  <button
                    v-for="act in msg.actions"
                    :key="act.labelKey + act.to"
                    type="button"
                    class="act-chip"
                    @click.stop="onActionClick(act.to)"
                  >
                    <BaseIcon :name="act.icon" :size="13" />
                    <span>{{ t(act.labelKey) }}</span>
                    <BaseIcon name="chevron" :size="12" />
                  </button>
                </div>

                <!-- Timestamp & Zalo-style double tick ✓✓ -->
                <div class="msg-meta">
                  <span class="msg-time">{{ formatClock(msg.createdAt) }}</span>
                  <span v-if="msg.role === CHAT_ROLES.USER" class="msg-tick" :class="{ received: msg.status !== 'sent' }">
                    <BaseIcon :name="msg.status === 'sent' ? 'check' : 'checkDouble'" :size="12" />
                    <span>{{ msg.status === 'sent' ? 'Đã gửi' : 'Đã nhận' }}</span>
                  </span>
                </div>

                <!-- Zalo-style Compact Overlapping Reaction Dock (zero extra height!) -->
                <div v-if="msg.role === CHAT_ROLES.BOT" class="zalo-react-dock" @click.stop>
                  <!-- Active Reaction Pills tucked neatly onto the bubble bottom edge -->
                  <div v-if="reactionEntries(msg).length" class="z-pills">
                    <button
                      v-for="item in reactionEntries(msg)"
                      :key="item.emoji"
                      type="button"
                      class="z-pill"
                      :class="{ pop: poppingKey === `${msg.id}-${item.emoji}` }"
                      title="Chạm để bỏ biểu cảm này"
                      @click="onRemoveReaction(msg.id, item.emoji)"
                    >
                      <span class="z-em">{{ item.emoji }}</span>
                      <span class="z-cnt">{{ item.count }}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    class="z-heart-btn"
                    :class="{ open: pickerMsgId === msg.id }"
                    aria-label="Thả cảm xúc"
                    @click="pickerMsgId = pickerMsgId === msg.id ? null : msg.id"
                  >
                    <BaseIcon name="heart" :size="11" />
                  </button>

                  <!-- Floating Zalo Emoji Tray (stays open for continuous multi-taps!) -->
                  <Transition name="zalo-pop">
                    <div v-if="pickerMsgId === msg.id" class="z-tray" @click.stop>
                      <button
                        v-for="em in CHAT_REACTION_EMOJIS"
                        :key="em"
                        type="button"
                        class="z-tray-btn"
                        :class="{ pop: poppingKey === `${msg.id}-${em}` }"
                        @click="onPickReaction(msg.id, em)"
                      >
                        {{ em }}
                      </button>
                    </div>
                  </Transition>
                </div>
              </div>
            </div>
          </div>

          <div v-if="chatbotState.typing" class="msg-row is-bot">
            <div class="bubble typing-bubble" :aria-label="t('chatbot.typing')">
              <span class="t-dot"></span>
              <span class="t-dot"></span>
              <span class="t-dot"></span>
            </div>
          </div>
        </div>

        <!-- Quick Prompt Chips -->
        <div class="qp-bar" role="group" :aria-label="t('chatbot.title')">
          <button
            v-for="qp in CHAT_QUICK_PROMPTS"
            :key="qp.id"
            type="button"
            class="qp-chip"
            :disabled="chatbotState.typing"
            @click.stop="submitText(t(qp.labelKey))"
          >
            <BaseIcon name="sparkle" :size="11" />
            {{ t(qp.labelKey) }}
          </button>
        </div>

        <!-- iMessage / Zalo Glass Input Composer -->
        <form class="chat-composer" @submit.prevent="submitText()" @click.stop>
          <input
            v-model="draft"
            type="text"
            class="chat-input"
            :placeholder="t('chatbot.placeholder')"
            :disabled="chatbotState.typing"
            autocomplete="off"
            @focus="pickerMsgId = null"
          />
          <button
            type="submit"
            class="send-btn"
            :disabled="!draft.trim() || chatbotState.typing"
            :aria-label="t('chatbot.sendAria')"
          >
            <BaseIcon name="send" :size="16" />
          </button>
        </form>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
/* ---------- Draggable Floating Liquid Glass FAB ---------- */
.chat-fab {
  position: fixed;
  inset-inline-end: 1rem;
  inset-block-end: calc(var(--bottom-h) + env(safe-area-inset-bottom, 0) + 1rem);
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

@media (min-width: 32.5rem) {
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

/* ---------- Chat Sheet Panel ---------- */
.chat-panel {
  block-size: 78%;
  min-block-size: 78%;
  max-block-size: 78%;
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

.msg-row {
  display: flex;
  max-inline-size: 90%;
}
.msg-row.is-user { align-self: flex-end; }
.msg-row.is-bot { align-self: flex-start; }

.msg-col {
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
}
.is-user .msg-col { align-items: flex-end; }
.is-bot .msg-col { align-items: flex-start; }

.bubble {
  position: relative;
  padding: 0.7143rem 0.9286rem 0.5714rem;
  font-size: var(--fs-body);
  line-height: 1.48;
  display: grid;
  gap: 0.5714rem;
}
.bubble.has-dock {
  padding-block-end: 1rem;
}
.msg-text {
  margin: 0;
  white-space: pre-line;
  word-break: break-word;
}

.is-user .bubble {
  border-radius: 1.4286rem 1.4286rem 0.4286rem 1.4286rem;
  background: linear-gradient(145deg, var(--c-emerald-2), var(--c-teal-1));
  color: var(--c-white);
  box-shadow: 0 0.2857rem 0.8571rem var(--c-emerald-a24-5);
}
.is-bot .bubble {
  border-radius: 1.4286rem 1.4286rem 1.4286rem 0.4286rem;
  background: var(--card);
  color: var(--ink);
  border: 0.0714rem solid var(--line);
  box-shadow: var(--shadow-sm);
}

/* Timestamp & Zalo ticks */
.msg-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.4286rem;
  font-size: 0.7771rem;
  font-variant-numeric: tabular-nums;
  opacity: .78;
  margin-block-start: -0.1429rem;
}
.is-bot .msg-meta {
  justify-content: flex-start;
  color: var(--ink-3);
}
.msg-tick {
  display: inline-flex;
  align-items: center;
  gap: 0.1429rem;
  font-weight: 680;
}
.msg-tick.received { color: var(--c-emerald-4); }

/* ---------- Authentic Zalo Compact Overlapping Reaction Dock ---------- */
.zalo-react-dock {
  position: absolute;
  inset-inline-end: 0.7143rem;
  inset-block-end: -0.7857rem;
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  z-index: 5;
}
.z-pills {
  display: inline-flex;
  align-items: center;
  gap: 0.2143rem;
}
.z-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2143rem;
  min-block-size: 1.5714rem;
  min-inline-size: auto;
  padding: 0.0714rem 0.5rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--c-white);
  color: var(--ink);
  font-size: 0.8rem;
  font-weight: 760;
  box-shadow: 0 0.1429rem 0.4286rem var(--c-sky-a10-1);
  cursor: pointer;
  transition: transform .15s var(--spring-bounce);
}
.z-pill.pop { transform: scale(1.18); }
.z-em { font-size: 0.8914rem; line-height: 1; }
.z-cnt { font-variant-numeric: tabular-nums; }

.z-heart-btn {
  inline-size: 1.5714rem;
  block-size: 1.5714rem;
  min-inline-size: 1.5714rem;
  min-block-size: 1.5714rem;
  border-radius: 50%;
  border: 0.0714rem solid var(--line-strong);
  background: var(--c-white);
  color: var(--ink-3);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 0.1429rem 0.4286rem var(--c-sky-a10-1);
  transition: transform .15s var(--spring-bounce), color .15s, border-color .15s;
}
.z-heart-btn.open,
.z-heart-btn:hover {
  color: var(--c-rose-2);
  border-color: var(--c-rose-a35-2);
}
.z-heart-btn:active { transform: scale(.86); }

/* Floating Compact Emoji Tray anchored right above the heart button */
.z-tray {
  position: absolute;
  inset-inline-end: 0;
  inset-block-end: 2rem;
  display: inline-flex;
  align-items: center;
  gap: 0.1429rem;
  padding: 0.2857rem 0.4286rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a96);
  backdrop-filter: blur(1rem);
  -webkit-backdrop-filter: blur(1rem);
  border: 0.0714rem solid var(--line-strong);
  box-shadow: 0 0.7143rem 1.7143rem var(--c-sky-a18-2);
  z-index: 12;
}
.z-tray-btn {
  inline-size: 2.2857rem;
  block-size: 2.2857rem;
  min-inline-size: 2.2857rem;
  min-block-size: 2.2857rem;
  border-radius: 50%;
  border: 0;
  background: transparent;
  font-size: 1.2rem;
  line-height: 1;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform .14s var(--spring-bounce), background .14s;
}
.z-tray-btn:hover { transform: scale(1.24) translateY(-0.1429rem); background: var(--input-fill); }
.z-tray-btn:active,
.z-tray-btn.pop { transform: scale(1.32) translateY(-0.2143rem); }

.zalo-pop-enter-active,
.zalo-pop-leave-active {
  transition: opacity .16s ease, transform .18s var(--spring-bounce);
}
.zalo-pop-enter-from,
.zalo-pop-leave-to {
  opacity: 0;
  transform: translateY(0.4286rem) scale(.92);
}

.act-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4286rem;
}
.act-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  min-block-size: 2.1429rem;
  min-inline-size: auto;
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--c-emerald-a24-5);
  background: var(--green-50);
  color: var(--green-700);
  font-size: var(--fs-xs);
  font-weight: 720;
  transition: transform .15s var(--spring-bounce), background .15s;
}
.act-chip:active { transform: scale(.94); }

/* Typing indicator */
.typing-bubble {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.8571rem 1.0714rem;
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

/* Quick Prompts */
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

/* Composer */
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
