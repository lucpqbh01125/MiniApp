<script setup>
import { computed, ref } from 'vue'
import { BaseCard, BaseChipGroup, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { LEDGER_FILTER_KEYS, LEDGER_FILTERS, LEDGER_TYPES, POINT_BUCKETS } from '@/constants'
import { loyaltyService } from '@/services'

const { isVi, t } = useI18n()
const { fmtDate, fmtNumber } = useFormat()

const filter = ref(LEDGER_FILTER_KEYS.ALL)
const expandedId = ref(null)

const filterItems = computed(() =>
  LEDGER_FILTERS.map((item) => ({ value: item.value, label: t(item.labelKey) })),
)
const entries = computed(() => loyaltyService.filterLedger(filter.value))

// Summary bar metrics across visible entries
const flow = computed(() => {
  let plus = 0
  let pend = 0
  let minus = 0
  for (const e of entries.value) {
    if (e.bucket === POINT_BUCKETS.PENDING) pend += Math.abs(e.points)
    else if (e.points < 0) minus += Math.abs(e.points)
    else plus += e.points
  }
  const total = plus + pend + minus || 1
  return {
    plus,
    pend,
    minus,
    plusPct: Math.round((plus / total) * 100),
    pendPct: Math.round((pend / total) * 100),
    minusPct: Math.round((minus / total) * 100),
  }
})

// Group entries by YYYY-MM like Apple Wallet / Revolut
const grouped = computed(() => {
  const map = new Map()
  for (const entry of entries.value) {
    const parts = typeof entry?.date === 'string' ? entry.date.split('-') : []
    const yearStr = parts[0]
    const monthStr = parts[1]
    const yearNum = Number(yearStr)
    const monthNum = Number(monthStr)
    const validMonth =
      Number.isInteger(yearNum) && yearNum >= 1970 && yearNum <= 9999 && Number.isInteger(monthNum) && monthNum >= 1 && monthNum <= 12
    const key = validMonth ? `${yearStr}-${monthStr}` : 'unknown'
    if (!map.has(key)) {
      const label = validMonth
        ? isVi.value
          ? `Tháng ${monthNum}, ${yearNum}`
          : new Date(yearNum, monthNum - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })
        : '—'
      map.set(key, { key, label, net: 0, items: [] })
    }
    const group = map.get(key)
    group.items.push(entry)
    group.net += Number(entry.points) || 0
  }
  return Array.from(map.values())
})

function toggleExpand(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function detailTags(detail) {
  return String(detail || '')
    .split('·')
    .map((segment) => segment.trim())
    .filter(Boolean)
}

function entryIcon(entry) {
  if (entry.bucket === POINT_BUCKETS.PENDING) return 'clock'
  if (entry.type === LEDGER_TYPES.REDEEM) return 'gift'
  if (entry.type === LEDGER_TYPES.ADJUST) return 'alert'
  return 'coin'
}

function iconTone(entry) {
  if (entry.bucket === POINT_BUCKETS.PENDING) return 'lg-amber'
  if (entry.type === LEDGER_TYPES.REDEEM) return 'lg-violet'
  if (entry.type === LEDGER_TYPES.ADJUST) return 'lg-rose'
  return 'lg-emerald'
}

function pillTone(entry) {
  if (entry.bucket === POINT_BUCKETS.PENDING) return 'pill-pend'
  return entry.points < 0 ? 'pill-minus' : 'pill-plus'
}
</script>

<template>
  <BaseCard as="section" padded class="panel stagger-in" style="--i: 2">
    <!-- Flow Summary Bar -->
    <div class="flow-box">
      <div class="flow-nums">
        <span class="fn fn-plus">
          <i class="dot"></i>
          +{{ fmtNumber(flow.plus) }}
        </span>
        <span v-if="flow.pend" class="fn fn-pend">
          <i class="dot"></i>
          +{{ fmtNumber(flow.pend) }} {{ t('common.pendingTag') }}
        </span>
        <span v-if="flow.minus" class="fn fn-minus">
          <i class="dot"></i>
          -{{ fmtNumber(flow.minus) }}
        </span>
      </div>
      <div class="flow-bar" aria-hidden="true">
        <span v-if="flow.plusPct" class="fb-plus" :style="{ width: `${flow.plusPct}%` }"></span>
        <span v-if="flow.pendPct" class="fb-pend" :style="{ width: `${flow.pendPct}%` }"></span>
        <span v-if="flow.minusPct" class="fb-minus" :style="{ width: `${flow.minusPct}%` }"></span>
      </div>
    </div>

    <BaseChipGroup v-model="filter" :items="filterItems" :label="t('points.filterAria')" />

    <div v-if="grouped.length" class="groups">
      <div v-for="(group, gIdx) in grouped" :key="group.key" class="m-group">
        <header class="m-head">
          <span class="m-title">{{ group.label }}</span>
          <span class="m-net" :class="group.net >= 0 ? 'net-pos' : 'net-neg'">
            {{ group.net > 0 ? '+' : '' }}{{ fmtNumber(group.net) }} {{ t('common.pointsUnit') }}
          </span>
        </header>

        <TransitionGroup name="list-stagger" tag="ul" class="list">
          <li
            v-for="(entry, idx) in group.items"
            :key="entry.id"
            class="tx-item stagger-in"
            :class="{ open: expandedId === entry.id }"
            :style="{ '--i': Math.min(gIdx * 2 + idx, 8) }"
          >
            <button
              type="button"
              class="tx-btn"
              :aria-expanded="expandedId === entry.id"
              @click="toggleExpand(entry.id)"
            >
              <span class="lg-ico lg-sm" :class="iconTone(entry)">
                <BaseIcon :name="entryIcon(entry)" :size="18" />
              </span>

              <span class="grow">
                <strong>{{ entry.title }}</strong>
                <small>{{ fmtDate(entry.date) }} · {{ detailTags(entry.detail)[0] || entry.detail }}</small>
              </span>

              <span class="tx-right">
                <span class="amt-pill" :class="pillTone(entry)">
                  {{ entry.points > 0 ? '+' : '' }}{{ fmtNumber(entry.points) }}
                  <small v-if="entry.bucket === POINT_BUCKETS.PENDING" class="pend-tag">{{ t('common.pendingTag') }}</small>
                </span>
                <BaseIcon name="chevron" :size="14" class="chev" />
              </span>
            </button>

            <Transition name="tx-expand">
              <div v-if="expandedId === entry.id" class="tx-detail">
                <div class="tx-tags">
                  <span v-for="(tag, tIdx) in detailTags(entry.detail)" :key="tIdx" class="tx-tag">
                    {{ tag }}
                  </span>
                </div>
                <div class="tx-meta">
                  <span>#{{ String(entry.id || '').toUpperCase() }}</span>
                  <span>{{ fmtDate(entry.date) }}</span>
                </div>
              </div>
            </Transition>
          </li>
        </TransitionGroup>
      </div>
    </div>

    <p v-else class="empty">{{ t('points.emptyHistory') }}</p>
  </BaseCard>
</template>

<style scoped>
.panel {
  margin-block-start: 0.2857rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.9286rem;
  border-radius: 1.5714rem;
  min-inline-size: 0;
  max-inline-size: 100%;
}
.panel > * { min-inline-size: 0; }

.flow-box {
  padding: 0.8571rem 0.9286rem;
  border-radius: 1.2143rem;
  background: linear-gradient(160deg, var(--c-emerald-8) 0%, var(--c-emerald-9) 100%);
  border: 0.0714rem solid var(--c-forest-a8-14);
  display: grid;
  gap: 0.5714rem;
}
.flow-nums {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7143rem 1rem;
  align-items: center;
  font-size: 0.8914rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}
.fn { display: inline-flex; align-items: center; gap: 0.3571rem; }
.dot { inline-size: 0.5rem; block-size: 0.5rem; border-radius: 50%; display: inline-block; }
.fn-plus { color: var(--green-700); }
.fn-plus .dot { background: var(--c-emerald-14); }
.fn-pend { color: var(--sand-700); }
.fn-pend .dot { background: var(--c-amber-11); }
.fn-minus { color: var(--red); }
.fn-minus .dot { background: var(--c-rose-7); }

.flow-bar {
  display: flex;
  gap: 0.2143rem;
  block-size: 0.5rem;
  border-radius: 71.3571rem;
  overflow: hidden;
  background: var(--line);
}
.flow-bar > span {
  border-radius: 71.3571rem;
  transition: width .55s var(--spring);
}
.fb-plus { background: linear-gradient(90deg, var(--c-emerald-15), var(--c-emerald-16)); }
.fb-pend { background: linear-gradient(90deg, var(--c-amber-12), var(--c-amber-13)); }
.fb-minus { background: linear-gradient(90deg, var(--c-rose-8), var(--c-rose-9)); }

.groups { display: grid; gap: 1.1429rem; }
.m-group { display: grid; gap: 0.4286rem; }
.m-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-inline: 0.1429rem;
}
.m-title {
  font-size: 0.8229rem;
  font-weight: 800;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--ink-3);
}
.m-net {
  font-size: 0.8229rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  padding: 0.1429rem 0.5714rem;
  border-radius: 71.3571rem;
}
.net-pos { background: var(--green-50); color: var(--green-700); }
.net-neg { background: var(--red-50); color: var(--red); }

.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.5714rem;
}
.tx-item {
  border-radius: 1.1429rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
  overflow: hidden;
  transition: border-color .18s, box-shadow .18s, transform .16s var(--spring);
}
.tx-item.open {
  border-color: var(--green-600);
  box-shadow: var(--shadow-sm);
}

.tx-btn {
  inline-size: 100%;
  display: flex;
  align-items: center;
  gap: 0.7857rem;
  padding: 0.7857rem 0.8571rem;
  background: transparent;
  border: 0;
  text-align: start;
  color: inherit;
  min-block-size: 4.4286rem;
}
.tx-btn:active { opacity: .75; }
.tx-btn .grow { flex: 1; min-inline-size: 0; }
.tx-btn strong {
  display: block;
  font-size: 1.0057rem;
  font-weight: 700;
  letter-spacing: -.012em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tx-btn small {
  display: block;
  margin-block-start: 0.1429rem;
  color: var(--ink-3);
  font-size: 0.8457rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tx-right {
  display: inline-flex;
  align-items: center;
  gap: 0.4286rem;
  flex: none;
}
.amt-pill {
  padding: 0.3571rem 0.6429rem;
  border-radius: 0.7143rem;
  font-size: 0.96rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  text-align: end;
  white-space: nowrap;
  line-height: 1.12;
}
.pill-plus { background: var(--green-100); color: var(--green-700); }
.pill-minus { background: var(--red-50); color: var(--red); }
.pill-pend { background: var(--sand); color: var(--sand-700); }
.pend-tag { display: block; font-size: 0.6857rem; font-weight: 750; opacity: .9; }

.chev {
  color: var(--ink-3);
  transition: transform .22s var(--spring);
}
.tx-item.open .chev {
  transform: rotate(90deg);
  color: var(--green-600);
}

.tx-detail {
  padding: 0 0.8571rem 0.8571rem 4.5rem;
  display: grid;
  gap: 0.5714rem;
}
.tx-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4286rem;
}
.tx-tag {
  font-size: 0.8114rem;
  font-weight: 650;
  color: var(--ink-2);
  background: var(--card);
  border: 0.0714rem solid var(--line);
  padding: 0.2143rem 0.5714rem;
  border-radius: 0.5714rem;
}
.tx-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.7771rem;
  font-weight: 650;
  color: var(--ink-3);
  font-family: ui-monospace, Consolas, monospace;
}

@media (prefers-reduced-motion: no-preference) {
  .tx-expand-enter-active,
  .tx-expand-leave-active {
    transition: opacity .2s var(--spring), transform .22s var(--spring);
  }
  .tx-expand-enter-from,
  .tx-expand-leave-to {
    opacity: 0;
    transform: translateY(-0.4286rem);
  }
}
</style>
