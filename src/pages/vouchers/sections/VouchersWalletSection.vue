<script setup>
import { BaseBadge, BaseButton, BaseEmptyState, BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { VOUCHER_SOURCE, VOUCHER_STATUS } from '@/constants'

defineProps({
  vouchers: { type: Array, required: true },
})
const emit = defineEmits(['show-code'])

const { t } = useI18n()
const { fmtDate, fmtNumber } = useFormat()

const STATUS_META = {
  [VOUCHER_STATUS.AVAILABLE]: { key: 'vouchers.statusAvailable', tone: 'green' },
  [VOUCHER_STATUS.USED]: { key: 'vouchers.statusUsed', tone: 'gray' },
  [VOUCHER_STATUS.EXPIRED]: { key: 'vouchers.statusExpired', tone: 'red' },
}

function getStatusMeta(status) {
  return STATUS_META[status] || STATUS_META[VOUCHER_STATUS.AVAILABLE]
}
</script>

<template>
  <section class="panel stack">
    <article
      v-for="(voucher, idx) in vouchers"
      :key="voucher.id"
      class="pass card stagger-in"
      :class="{ dim: voucher.status !== VOUCHER_STATUS.AVAILABLE }"
      :style="{ '--i': idx }"
    >
      <div class="p-top">
        <div class="row-between wrap">
          <BaseBadge :tone="voucher.source === VOUCHER_SOURCE.GIFT ? 'gold' : 'green'">
            {{
              voucher.source === VOUCHER_SOURCE.GIFT
                ? t('vouchers.sourceGift')
                : t('vouchers.sourceRedeem', { points: fmtNumber(voucher.points) })
            }}
          </BaseBadge>
          <BaseBadge :tone="getStatusMeta(voucher.status).tone">
            {{ t(getStatusMeta(voucher.status).key) }}
          </BaseBadge>
        </div>

        <h2>{{ voucher.title }}</h2>
        <p class="muted small">{{ voucher.desc }}</p>
      </div>

      <div class="p-tear" aria-hidden="true">
        <span class="notch notch-l"></span>
        <span class="dash"></span>
        <span class="notch notch-r"></span>
      </div>

      <div class="p-foot">
        <div class="p-code-box">
          <span class="code-pill">{{ voucher.code }}</span>
          <small class="muted">{{ fmtDate(voucher.expires) }}</small>
        </div>

        <BaseButton
          v-if="voucher.status === VOUCHER_STATUS.AVAILABLE"
          size="sm"
          icon="qr"
          :icon-size="16"
          @click="emit('show-code', voucher)"
        >
          {{ t('vouchers.useAtCounter') }}
        </BaseButton>
        <span v-else class="used-mark">
          <BaseIcon name="check" :size="14" /> {{ t(getStatusMeta(voucher.status).key) }}
        </span>
      </div>
    </article>

    <BaseEmptyState v-if="!vouchers.length" icon="ticket" :message="t('vouchers.emptyWallet')" />
  </section>
</template>

<style scoped>
.panel { margin-block-start: 1rem; gap: 1rem; }
.pass {
  position: relative;
  border-radius: 1.5714rem;
  overflow: visible;
}
.pass.dim { opacity: .66; }

.p-top {
  padding: 1.0714rem 1.0714rem 0.7143rem;
  display: grid;
  gap: 0.4286rem;
}
.p-top h2 { font-size: 1.1429rem; font-weight: 780; }
.p-top p { margin: 0; font-size: 0.8914rem; }

.p-tear {
  position: relative;
  display: flex;
  align-items: center;
  block-size: 1.1429rem;
}
.dash { flex: 1; margin-inline: 1rem; border-block-start: 0.1071rem dashed var(--line-strong); }
.notch {
  position: absolute;
  inline-size: 1.1429rem;
  block-size: 1.1429rem;
  border-radius: 50%;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
}
.notch-l { inset-inline-start: -0.6429rem; }
.notch-r { inset-inline-end: -0.6429rem; }

.p-foot {
  padding: 0.5714rem 1.0714rem 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
}
.p-code-box { display: grid; gap: 0.2143rem; min-inline-size: 0; }
.code-pill {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 0.8686rem;
  font-weight: 800;
  letter-spacing: .04em;
  color: var(--green-700);
  background: var(--green-50);
  padding: 0.2143rem 0.5714rem;
  border-radius: 0.5714rem;
  justify-self: start;
}
.p-code-box small { font-size: 0.8rem; }
.used-mark {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  font-size: 0.8686rem;
  font-weight: 700;
  color: var(--ink-3);
}
</style>
