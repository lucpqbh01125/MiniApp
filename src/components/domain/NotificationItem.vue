<script setup>
import { BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'

defineProps({
  item: { type: Object, required: true },
})
const emit = defineEmits(['select', 'dismiss'])

const { pickLocale, t } = useI18n()
const { fmtDate } = useFormat()
</script>

<template>
  <article class="n-card" :class="{ unread: item.unread }">
    <button type="button" class="n-main" @click="emit('select', item)">
      <span class="lg-ico lg-sm" :class="item.tone || 'lg-emerald'">
        <BaseIcon :name="item.icon || 'bell'" :size="18" />
      </span>

      <span class="n-copy">
        <span class="n-top">
          <strong>{{ pickLocale(item.title) }}</strong>
          <span v-if="item.unread" class="n-dot" aria-hidden="true"></span>
        </span>
        <span class="n-body">{{ pickLocale(item.body) }}</span>
        <span class="n-foot">
          <span class="n-time">{{ fmtDate(item.createdAt) }}</span>
          <span v-if="item.badge" class="n-badge">{{ pickLocale(item.badge) }}</span>
        </span>
      </span>
    </button>

    <button
      type="button"
      class="n-close"
      :aria-label="t('notifications.dismissAria')"
      @click.stop="emit('dismiss', item.id)"
    >
      <BaseIcon name="close" :size="13" />
    </button>
  </article>
</template>

<style scoped>
.n-card {
  position: relative;
  display: flex;
  align-items: stretch;
  border-radius: 1.2857rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
  transition: transform .16s var(--spring-bounce), border-color .18s, background .18s;
}
.n-card.unread {
  background: var(--card);
  border-color: var(--c-emerald-a22-8);
  box-shadow: var(--shadow-sm);
}
.n-card:active { transform: scale(.985); }

.n-main {
  flex: 1;
  min-inline-size: 0;
  display: flex;
  align-items: flex-start;
  gap: 0.7857rem;
  padding: 0.8571rem 2.4286rem 0.8571rem 0.8571rem;
  background: transparent;
  border: 0;
  text-align: start;
  color: inherit;
}

.n-copy {
  flex: 1;
  min-inline-size: 0;
  display: grid;
  gap: 0.2143rem;
}
.n-top {
  display: flex;
  align-items: center;
  gap: 0.4286rem;
}
.n-top strong {
  font-size: 0.9829rem;
  font-weight: 740;
  line-height: 1.28;
  color: var(--ink);
}
.n-dot {
  inline-size: 0.5rem;
  block-size: 0.5rem;
  border-radius: 50%;
  flex: none;
  background: var(--green-600);
  box-shadow: 0 0 0 0.2143rem var(--green-100);
}
.n-body {
  font-size: 0.8686rem;
  color: var(--ink-2);
  line-height: 1.42;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.n-foot {
  margin-block-start: 0.2143rem;
  display: flex;
  align-items: center;
  gap: 0.5714rem;
}
.n-time {
  font-size: 0.7771rem;
  font-weight: 600;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}
.n-badge {
  font-size: 0.7543rem;
  font-weight: 750;
  padding: 0.1429rem 0.5rem;
  border-radius: 71.3571rem;
  background: var(--green-100);
  color: var(--green-700);
}

.n-close {
  position: absolute;
  inset-block-start: 0.5714rem;
  inset-inline-end: 0.5714rem;
  inline-size: 1.7143rem;
  block-size: 1.7143rem;
  min-inline-size: 1.7143rem;
  min-block-size: 1.7143rem;
  border-radius: 71.3571rem;
  border: 0;
  background: transparent;
  color: var(--ink-3);
  display: grid;
  place-items: center;
  transition: background .15s, color .15s;
}
.n-close:hover { background: var(--input-fill); color: var(--ink); }
</style>
