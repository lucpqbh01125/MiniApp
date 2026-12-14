<script setup>
import { computed } from 'vue'
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { CHAT_MESSAGE_STATUS, CHAT_ROLES } from '@/constants'
import { CHAT_REACTION_EMOJIS } from '@/stores'

const props = defineProps({
  message: { type: Object, required: true },
  pickerOpen: { type: Boolean, default: false },
  poppingKey: { type: String, default: '' },
})

const emit = defineEmits(['action', 'toggle-picker', 'pick-reaction', 'remove-reaction'])

const { isVi, pickLocale, t } = useI18n()

const isUser = computed(() => props.message.role === CHAT_ROLES.USER)
const isBot = computed(() => props.message.role === CHAT_ROLES.BOT)

const clockLabel = computed(() => {
  if (!props.message.createdAt) return ''
  const parsedDate = new Date(props.message.createdAt)
  if (Number.isNaN(parsedDate.getTime())) return ''
  const hours = String(parsedDate.getHours()).padStart(2, '0')
  const minutes = String(parsedDate.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
})

const reactionEntries = computed(() => {
  const reactions = props.message?.reactions
  if (!reactions || typeof reactions !== 'object') return []
  return Object.entries(reactions)
    .filter(([, meta]) => meta && meta.count > 0)
    .map(([emoji, meta]) => ({ emoji, count: meta.count, mine: Boolean(meta.mine) }))
})
</script>

<template>
  <div class="msg-row" :class="isUser ? 'is-user' : 'is-bot'">
    <div class="msg-col">
      <div class="bubble" :class="{ 'has-dock': isBot }">
        <p class="msg-text">{{ pickLocale(message.text) }}</p>

        <div v-if="message.actions?.length" class="act-chips">
          <button
            v-for="act in message.actions"
            :key="act.labelKey + act.to"
            type="button"
            class="act-chip"
            @click.stop="emit('action', act.to)"
          >
            <BaseIcon :name="act.icon" :size="13" />
            <span>{{ t(act.labelKey) }}</span>
            <BaseIcon name="chevron" :size="12" />
          </button>
        </div>

        <div class="msg-meta">
          <span class="msg-time">{{ clockLabel }}</span>
          <span v-if="isUser" class="msg-tick" :class="{ received: message.status !== CHAT_MESSAGE_STATUS.SENT }">
            <BaseIcon :name="message.status === CHAT_MESSAGE_STATUS.SENT ? 'check' : 'checkDouble'" :size="12" />
            <span>
              {{
                message.status === CHAT_MESSAGE_STATUS.SENT
                  ? isVi
                    ? 'Đã gửi'
                    : 'Sent'
                  : isVi
                    ? 'Đã nhận'
                    : 'Delivered'
              }}
            </span>
          </span>
        </div>

        <div v-if="isBot" class="zalo-react-dock" @click.stop>
          <div v-if="reactionEntries.length" class="z-pills">
            <button
              v-for="item in reactionEntries"
              :key="item.emoji"
              type="button"
              class="z-pill"
              :class="{ pop: poppingKey === `${message.id}-${item.emoji}` }"
              :title="isVi ? 'Chạm để bỏ biểu cảm này' : 'Tap to remove reaction'"
              @click="emit('remove-reaction', message.id, item.emoji)"
            >
              <span class="z-em">{{ item.emoji }}</span>
              <span class="z-cnt">{{ item.count }}</span>
            </button>
          </div>

          <button
            type="button"
            class="z-heart-btn"
            :class="{ open: pickerOpen }"
            :aria-label="isVi ? 'Thả cảm xúc' : 'Add reaction'"
            @click="emit('toggle-picker', message.id)"
          >
            <BaseIcon name="heart" :size="11" />
          </button>

          <Transition name="zalo-pop">
            <div v-if="pickerOpen" class="z-tray" @click.stop>
              <button
                v-for="emoji in CHAT_REACTION_EMOJIS"
                :key="emoji"
                type="button"
                class="z-tray-btn"
                :class="{ pop: poppingKey === `${message.id}-${emoji}` }"
                @click="emit('pick-reaction', message.id, emoji)"
              >
                {{ emoji }}
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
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
.bubble.has-dock { padding-block-end: 1rem; }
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
</style>
