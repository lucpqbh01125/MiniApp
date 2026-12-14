<script setup>
import { computed } from 'vue'
import { BaseIcon } from '@/components/base'
import { useI18n, useToast } from '@/composables'
import { PRODUCT_CATEGORY_KEYS, ROUTE_PATHS } from '@/constants'
import { memberService } from '@/services'
import { memberState } from '@/stores'
import { calcReviewStats } from '@/utils'
import ProductArt from './ProductArt.vue'

const props = defineProps({
  product: { type: Object, required: true },
  compact: Boolean,
  eager: Boolean,
})

const { isVi, t } = useI18n()
const { notify } = useToast()
const stats = computed(() => calcReviewStats(memberState.reviews, props.product.id))
const isFav = computed(() => memberService.isFavorite(props.product.id))

const categoryLabel = computed(() =>
  PRODUCT_CATEGORY_KEYS[props.product.category]
    ? t(PRODUCT_CATEGORY_KEYS[props.product.category])
    : props.product.category,
)

const primaryBadge = computed(() => (Array.isArray(props.product.badges) ? props.product.badges[0] || '' : ''))
const primaryCrop = computed(() =>
  Array.isArray(props.product.crops) && props.product.crops.length
    ? props.product.crops[0]
    : (Array.isArray(props.product.specs) ? props.product.specs[0]?.[1] : '') || categoryLabel.value,
)
const badgeTone = computed(() => {
  const badgeText = primaryBadge.value
  if (badgeText.includes('điểm') || badgeText.includes('×')) return 'gold'
  if (badgeText.includes('mới')) return 'blue'
  return 'green'
})

const formattedAvg = computed(() =>
  isVi.value ? stats.value.avg.toFixed(1).replace('.', ',') : stats.value.avg.toFixed(1),
)

function onToggleFav() {
  const saved = memberService.toggleFavorite(props.product.id)
  notify(saved ? `${t('products.saved')}: ${props.product.name}` : props.product.name)
}
</script>

<template>
  <article class="pcard">
    <RouterLink :to="`${ROUTE_PATHS.PRODUCTS}/${product.id}`" class="pcard-link">
      <div class="pstage">
        <ProductArt :image="product.image" :tint="product.tint" :label="product.name" :eager="eager" ratio="1 / 1" flush />

        <span v-if="primaryBadge" class="pfloat-badge" :class="badgeTone">{{ primaryBadge }}</span>

        <button
          type="button"
          class="pfav"
          :class="{ saved: isFav }"
          :aria-label="isFav ? t('products.saved') : t('products.saveBtn')"
          :aria-pressed="isFav"
          @click.prevent.stop="onToggleFav"
        >
          <BaseIcon name="heart" :size="14" />
        </button>
      </div>

      <div class="pbody">
        <div class="ptop">
          <span class="pcat">{{ categoryLabel }}</span>
          <span v-if="stats.count" class="prate" :aria-label="t('stars.withCount', { value: formattedAvg, count: stats.count })">
            <span class="pstar" aria-hidden="true">★</span>{{ formattedAvg }}
          </span>
        </div>

        <h3 class="ptitle">{{ product.name }}</h3>

        <div class="pfoot">
          <span class="pcrop">{{ primaryCrop }}</span>
          <span class="parrow" aria-hidden="true"><BaseIcon name="chevron" :size="13" /></span>
        </div>
      </div>
    </RouterLink>
  </article>
</template>

<style scoped>
.pcard {
  background: var(--card);
  border-radius: 1.4286rem;
  border: 0.0714rem solid var(--line);
  box-shadow: var(--shadow-sm), var(--neu-inset);
  overflow: hidden;
  transition: transform .2s var(--spring-bounce), box-shadow .22s var(--spring), background-color .25s;
}
.pcard:hover { box-shadow: var(--shadow); }
.pcard:active { transform: scale(.965); }
.pcard-link {
  display: flex;
  flex-direction: column;
  block-size: 100%;
  text-decoration: none;
  color: inherit;
}
.pstage {
  position: relative;
  border-block-end: 0.0714rem solid var(--line);
}
.pcard:hover :deep(.art img) { transform: scale(1.05); }
.pfloat-badge {
  position: absolute;
  inset-inline-start: 0.5714rem;
  inset-block-start: 0.5714rem;
  z-index: 2;
  padding: 0.2143rem 0.5714rem;
  border-radius: 71.3571rem;
  font-size: 0.72rem;
  font-weight: 750;
  letter-spacing: -.01em;
  backdrop-filter: blur(0.7143rem);
  -webkit-backdrop-filter: blur(0.7143rem);
  background: var(--c-forest-a86-6);
  border: 0.0714rem solid var(--c-emerald-a32-10);
  color: var(--c-emerald-5);
}
.pfloat-badge.gold {
  background: var(--c-gold-a95-1);
  border-color: var(--c-gold-a55-2);
  color: var(--c-amber-4);
  box-shadow: 0 0.1429rem 0.5714rem var(--c-black-a16);
}
.pfloat-badge.blue {
  background: linear-gradient(135deg, var(--c-emerald-1), var(--c-emerald-2));
  border-color: var(--c-emerald-a45-11);
  color: var(--c-white);
}
.pfav {
  position: absolute;
  inset-inline-end: 0.5714rem;
  inset-block-start: 0.5714rem;
  z-index: 2;
  inline-size: 2rem;
  block-size: 2rem;
  min-inline-size: 2rem;
  min-block-size: 2rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--c-white-a55);
  background: var(--c-white-a90);
  backdrop-filter: blur(0.7143rem);
  -webkit-backdrop-filter: blur(0.7143rem);
  color: var(--ink-2);
  display: grid;
  place-items: center;
  padding: 0;
  transition: transform .18s var(--spring-bounce), color .18s, background .18s;
}
.pfav::after { content: ""; position: absolute; inset: -0.5714rem; }
.pfav.saved {
  color: var(--red);
  background: var(--red-50);
  animation: heart-pop .32s var(--spring-bounce);
}
.pfav.saved :deep(svg) { fill: currentColor; }
.pfav:active { transform: scale(.82); }
@keyframes heart-pop {
  0% { transform: scale(1); }
  45% { transform: scale(1.26); }
  100% { transform: scale(1); }
}

.pbody {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0.7143rem 0.7857rem 0.7857rem;
  gap: 0.3571rem;
}
.ptop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4286rem;
}
.pcat {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--green-600);
  text-transform: uppercase;
  letter-spacing: .05em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.prate {
  display: inline-flex;
  align-items: center;
  gap: 0.1429rem;
  font-size: 0.8229rem;
  font-weight: 700;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.pstar { color: var(--gold); font-size: 0.8571rem; }

.ptitle {
  font-size: 0.9486rem;
  font-weight: 680;
  line-height: 1.32;
  letter-spacing: -.015em;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-block-size: 2.64em;
}
.pfoot {
  margin-block-start: auto;
  padding-block-start: 0.5rem;
  border-block-start: 0.0714rem solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4286rem;
}
.pcrop {
  font-size: 0.7771rem;
  font-weight: 600;
  color: var(--ink-2);
  background: var(--input-fill);
  padding: 0.1429rem 0.5714rem;
  border-radius: 71.3571rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.parrow {
  inline-size: 1.5714rem;
  block-size: 1.5714rem;
  border-radius: 71.3571rem;
  background: var(--green-100);
  color: var(--green-600);
  display: grid;
  place-items: center;
  flex: none;
}
</style>
