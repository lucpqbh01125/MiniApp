<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BaseIcon, BaseNotice } from '@/components/base'
import { useI18n, useNavigation } from '@/composables'
import {
  ALL_FILTER,
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_KEYS,
  ROUTE_PATHS,
  UI_TIMING,
} from '@/constants'
import { productService } from '@/services'
import { resolvePublicImage } from '@/utils'
import ProductsFilterSection from './sections/ProductsFilterSection.vue'
import ProductsGridSection from './sections/ProductsGridSection.vue'

const router = useRouter()
const { route, replaceQuery } = useNavigation()
const { isVi, t } = useI18n()

const category = ref(PRODUCT_CATEGORIES.includes(route.query.cat) ? route.query.cat : ALL_FILTER)
const crop = ref('')
const query = ref(route.query.q || '')
const sort = ref(PRODUCT_SORT_KEYS.POPULAR)

watch(
  () => [route.query.cat, route.query.q],
  ([nextCat, nextQ]) => {
    const resolvedCat = PRODUCT_CATEGORIES.includes(nextCat) ? nextCat : ALL_FILTER
    if (category.value !== resolvedCat) category.value = resolvedCat
    const resolvedQ = typeof nextQ === 'string' ? nextQ : ''
    if (nextQ !== undefined && query.value !== resolvedQ) query.value = resolvedQ
  },
)

watch(category, (val) => {
  const targetCat = val === ALL_FILTER ? undefined : val
  if (route.query.cat !== targetCat) {
    replaceQuery({ cat: targetCat })
  }
})

const products = computed(() =>
  productService.filter({
    category: category.value,
    crop: crop.value,
    query: query.value,
    sort: sort.value,
  }),
)

// 3D Auto-Rotating Showcase covering ALL 16 products (zero-gap crossfade, pauses when tab hidden)
const SHOWCASE_INTERVAL_MS = UI_TIMING.showcaseCarouselIntervalMs
const SHOWCASE_ORDER = [
  'huu-co-a',
  'npk-16',
  'canxi-bo-sua',
  'kali-trang',
  'amino-kich-re',
  'vi-luong-chelate',
  'sinh-hoc-x',
  'trichoderma',
  'lua-dx',
  'phong-nam',
  'tru-ray',
  'dau-khoang-sinh-hoc',
  'hat-giong-dua-leo',
  'rau-an-la',
  'binh-xit',
  'keo-cat-canh',
]

const showcaseList = computed(() => {
  const all = productService.getAll()
  const byId = new Map(all.map((p) => [p.id, p]))
  const ordered = SHOWCASE_ORDER.map((id) => byId.get(id)).filter(Boolean)
  const rest = all.filter((p) => !SHOWCASE_ORDER.includes(p.id))
  return [...ordered, ...rest]
})

const activeIdx = ref(0)
const progressKey = ref(0)
const activeProduct = computed(() => showcaseList.value[activeIdx.value] || showcaseList.value[0])

function getShowcaseImage(product) {
  return product ? resolvePublicImage(product.image) : ''
}

const preloadedShowcaseSrcs = new Set()

function preloadNeighborSlides(idx = activeIdx.value) {
  if (typeof window === 'undefined') return
  const list = showcaseList.value
  const total = list.length
  if (total <= 1) return
  const targets = [list[(idx + 1) % total], list[(idx - 1 + total) % total]]
  for (const item of targets) {
    const src = getShowcaseImage(item)
    if (!src || preloadedShowcaseSrcs.has(src)) continue
    preloadedShowcaseSrcs.add(src)
    const img = new window.Image()
    img.decoding = 'async'
    img.src = src
  }
}

watch(activeIdx, (idx) => {
  preloadNeighborSlides(idx)
})

let rotateTimer = null

function startCarousel() {
  stopCarousel()
  rotateTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return
    if (!showcaseList.value.length) return
    activeIdx.value = (activeIdx.value + 1) % showcaseList.value.length
    progressKey.value += 1
  }, SHOWCASE_INTERVAL_MS)
}

function stopCarousel() {
  if (rotateTimer) {
    clearInterval(rotateTimer)
    rotateTimer = null
  }
}

function stepSlide(delta) {
  const total = showcaseList.value.length
  if (!total) return
  activeIdx.value = (activeIdx.value + delta + total) % total
  progressKey.value += 1
  startCarousel()
}

function openActiveProduct() {
  if (bannerSwiped) {
    bannerSwiped = false
    return
  }
  if (activeProduct.value) {
    router.push(`${ROUTE_PATHS.PRODUCTS}/${activeProduct.value.id}`)
  }
}

// Vuốt / kéo chuột trái-phải trực tiếp trên banner 3D để chuyển 16 sản phẩm như mobile
let bannerDragStart = null
let bannerSwiped = false
let swipeResetTimer = null

function onBannerPointerDown(pointerEvent) {
  if (pointerEvent.button && pointerEvent.button !== 0) return
  if (pointerEvent.target instanceof Element && pointerEvent.target.closest('.st-pager')) return
  bannerDragStart = { x: pointerEvent.clientX, y: pointerEvent.clientY }
  bannerSwiped = false
}

function onBannerPointerUp(pointerEvent) {
  if (!bannerDragStart) return
  const deltaX = pointerEvent.clientX - bannerDragStart.x
  const deltaY = Math.abs(pointerEvent.clientY - bannerDragStart.y)
  bannerDragStart = null
  if (Math.abs(deltaX) >= UI_TIMING.bannerSwipeMinDistancePx && Math.abs(deltaX) > deltaY * 1.1) {
    bannerSwiped = true
    stepSlide(deltaX < 0 ? 1 : -1)
    clearTimeout(swipeResetTimer)
    swipeResetTimer = setTimeout(() => {
      swipeResetTimer = null
      bannerSwiped = false
    }, UI_TIMING.bannerSwipeResetMs)
  }
}

function onBannerPointerCancel() {
  bannerDragStart = null
}

onMounted(() => {
  preloadNeighborSlides(activeIdx.value)
  startCarousel()
})
onBeforeUnmount(() => {
  stopCarousel()
  clearTimeout(swipeResetTimer)
  swipeResetTimer = null
})
</script>

<template>
  <div class="page">
    <!-- Unified Emerald-Gold Fixed-Height 3D Studio Banner (Click anywhere to inspect detail, full text, all 16 products) -->
    <section
      v-if="activeProduct"
      class="stage-banner stagger-in"
      style="--i: 0"
      role="link"
      tabindex="0"
      :aria-label="`${activeProduct.name} - ${isVi ? 'Xem chi tiết' : 'View details'}`"
      @pointerdown="onBannerPointerDown"
      @pointerup="onBannerPointerUp"
      @pointercancel="onBannerPointerCancel"
      @click="openActiveProduct"
      @keydown.enter="openActiveProduct"
    >
      <span class="st-beam st-beam-a" aria-hidden="true"></span>
      <span class="st-beam st-beam-b" aria-hidden="true"></span>
      <span class="st-grid" aria-hidden="true"></span>

      <div class="st-main">
        <!-- Left: Full Product Name & Full Description (Zero ellipsis, fixed slot height) -->
        <div class="st-copy">
          <span class="st-kicker">
            <BaseIcon name="sparkle" :size="11" />
            <span>{{ activeProduct.badges[0] || activeProduct.category }}</span>
          </span>

          <h1 class="st-title">{{ isVi ? 'Kho Vật Tư Chuẩn Vụ' : 'Seasonal Supply Studio' }}</h1>

          <div class="st-meta-slot">
            <div :key="activeProduct.id" class="st-prod-meta">
              <strong>{{ activeProduct.name }}</strong>
              <p>{{ activeProduct.short }}</p>
            </div>
          </div>
        </div>

        <!-- Right: Zero-Gap 3D Pedestal (Pure CSS entrance, 100% reliable on all 16 slides) -->
        <div class="st-3d-wrap">
          <div class="pedestal-stage">
            <span class="stage-halo" aria-hidden="true"></span>
            <span class="orbit-ring" aria-hidden="true"></span>

            <div class="prod-3d-slot">
              <div :key="activeProduct.id" class="prod-3d-layer">
                <div class="prod-3d-bob">
                  <img
                    :src="getShowcaseImage(activeProduct)"
                    :alt="activeProduct.name"
                    class="prod-3d-img"
                    width="136"
                    height="136"
                    fetchpriority="high"
                  />
                </div>
              </div>
            </div>

            <span class="podium-glow" aria-hidden="true"></span>
          </div>

          <div class="st-pager" aria-label="Chuyển sản phẩm nổi bật" @click.stop>
            <button
              type="button"
              class="st-nav-btn"
              :aria-label="isVi ? 'Sản phẩm trước' : 'Previous product'"
              @click.stop="stepSlide(-1)"
            >
              <BaseIcon name="back" :size="11" />
            </button>

            <span class="st-count">{{ activeIdx + 1 }}/{{ showcaseList.length }}</span>

            <span class="st-bar" aria-hidden="true">
              <span :key="progressKey" class="st-bar-fill"></span>
            </span>

            <button
              type="button"
              class="st-nav-btn"
              :aria-label="isVi ? 'Sản phẩm tiếp theo' : 'Next product'"
              @click.stop="stepSlide(1)"
            >
              <BaseIcon name="chevron" :size="11" />
            </button>
          </div>
        </div>
      </div>

      <p class="st-foot-note">
        <BaseIcon name="shield" :size="12" class="st-foot-ico" />
        <span class="st-foot-txt">{{ isVi ? 'Chính hãng Nông Dược HAI · Tư vấn chuẩn vụ' : 'Authentic Nông Dược HAI · Seasonal agronomy' }}</span>
        <BaseIcon name="chevron" :size="13" class="st-foot-arrow" />
      </p>
    </section>

    <ProductsFilterSection
      v-model:query="query"
      v-model:category="category"
      v-model:crop="crop"
      v-model:sort="sort"
    />
    <ProductsGridSection :products="products" />
    <BaseNotice tone="info" class="section">{{ t('products.pesticideInfo') }}</BaseNotice>
  </div>
</template>

<style scoped>
/* Harmonized directly with Home & Points Emerald-Gold Brand Palette */
.stage-banner {
  position: relative;
  overflow: hidden;
  border-radius: 1.8571rem;
  padding: 1.0714rem 1rem 0.7857rem;
  color: var(--c-white);
  background: var(--banner-brand-bg);
  border: var(--banner-brand-border);
  box-shadow: var(--banner-brand-shadow);
  display: grid;
  gap: 0.7143rem;
  isolation: isolate;
  cursor: pointer;
  transition: transform .18s var(--spring-bounce);
}
.stage-banner:active { transform: scale(.988); }

.st-beam {
  position: absolute;
  border-radius: 50%;
  filter: blur(2.4286rem);
  pointer-events: none;
  z-index: -1;
}
.st-beam-a { inline-size: 11.4286rem; block-size: 11.4286rem; inset-inline-end: -1.4286rem; inset-block-start: -3rem; background: var(--c-gold-a26-13); }
.st-beam-b { inline-size: 9.6429rem; block-size: 9.6429rem; inset-inline-start: -2.1429rem; inset-block-end: -3rem; background: var(--c-emerald-a34-20); }
.st-grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: .1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, var(--c-white-a24) 0.0714rem, transparent 0.0714rem),
    linear-gradient(to bottom, var(--c-white-a24) 0.0714rem, transparent 0.0714rem);
  background-size: 1.5714rem 1.5714rem;
  mask-image: radial-gradient(circle at 80% 45%, var(--c-black) 0%, transparent 72%);
}

/* Balanced height with overflow guard -> 0px layout shift & zero collision on mobile */
.st-main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 9.7143rem;
  align-items: center;
  gap: 0.7143rem;
  min-block-size: 11.4286rem;
}

.st-copy {
  display: grid;
  align-content: center;
  gap: 0.3571rem;
  min-inline-size: 0;
}
.st-kicker {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  block-size: 1.5714rem;
  max-inline-size: 100%;
  padding: 0 0.6429rem;
  border-radius: 71.3571rem;
  background: linear-gradient(135deg, var(--c-gold-a24-14), var(--c-amber-a24-2));
  border: 0.0714rem solid var(--c-gold-a45-18);
  color: var(--c-gold-4);
  font-size: 0.7429rem;
  font-weight: 800;
  letter-spacing: .02em;
  white-space: nowrap;
}

.st-title {
  margin: 0;
  font-size: 1.28rem;
  font-weight: 860;
  line-height: 1.14;
  letter-spacing: -.025em;
  color: var(--c-white);
  white-space: nowrap;
}

/* Fits 2-line product name + up to 4-line short copy cleanly on narrow mobile viewports */
.st-meta-slot {
  position: relative;
  block-size: 7.5rem;
  min-inline-size: 0;
  overflow: hidden;
}
.st-prod-meta {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 0.25rem;
  animation: st-copy-in .28s var(--spring) both;
}
.st-prod-meta strong {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 0.96rem;
  font-weight: 800;
  color: var(--c-emerald-12);
  line-height: 1.25rem;
}
.st-prod-meta p {
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 0.80rem;
  color: var(--c-white-a88);
  line-height: 1.18rem;
}

@keyframes st-copy-in {
  from { opacity: 0; transform: translateY(0.3571rem); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ---------- Right 3D Volumetric Floating Pedestal (Zero-Gap Crossfade) ---------- */
.st-3d-wrap {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 0.4286rem;
}
.pedestal-stage {
  position: relative;
  inline-size: 9.5714rem;
  block-size: 9rem;
  display: grid;
  place-items: center;
  perspective: 54.2857rem;
}
.stage-halo {
  position: absolute;
  inset: 0.5714rem;
  border-radius: 50%;
  background: radial-gradient(circle, var(--c-emerald-a26-26) 0%, var(--c-gold-a12-19) 56%, transparent 74%);
  filter: blur(0.7143rem);
  pointer-events: none;
}
.orbit-ring {
  position: absolute;
  inline-size: 8.4286rem;
  block-size: 8.4286rem;
  border-radius: 50%;
  border: 0.1071rem dashed var(--c-emerald-a36-27);
  transform: rotateX(70deg);
  inset-block-end: -1.7143rem;
  pointer-events: none;
}
.podium-glow {
  position: absolute;
  inline-size: 6.5714rem;
  block-size: 1.0714rem;
  inset-block-end: 0.1429rem;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, var(--c-emerald-a62-28) 0%, var(--c-gold-a26-13) 56%, transparent 78%);
  filter: blur(0.2857rem);
  pointer-events: none;
}

/* Outer slot holds overlapping incoming/outgoing layers so pedestal is NEVER empty */
.prod-3d-slot {
  position: relative;
  z-index: 2;
  inline-size: 9.2857rem;
  block-size: 8.8571rem;
}
.prod-3d-layer {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  animation: st-prod-in .38s var(--spring) both;
}
.prod-3d-bob {
  inline-size: 100%;
  block-size: 100%;
  display: grid;
  place-items: center;
  transform-style: preserve-3d;
  animation: float-3d-sway 7.4s ease-in-out infinite;
  will-change: transform;
}
.prod-3d-img {
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
  border-radius: 1.2857rem;
  -webkit-mask-image: radial-gradient(ellipse 48% 49% at 50% 50%, var(--c-black) 72%, transparent 99%);
  mask-image: radial-gradient(ellipse 48% 49% at 50% 50%, var(--c-black) 72%, transparent 99%);
  filter: drop-shadow(0 1rem 1.1429rem var(--c-black-a48)) contrast(1.03) saturate(1.05);
}

@keyframes float-3d-sway {
  0%   { transform: translateY(0) rotateY(-12deg) rotateX(4deg) scale(1); }
  25%  { transform: translateY(-0.3571rem) rotateY(0deg) rotateX(1deg) scale(1.035); }
  50%  { transform: translateY(-0.1429rem) rotateY(12deg) rotateX(-2deg) scale(1.02); }
  75%  { transform: translateY(-0.4286rem) rotateY(0deg) rotateX(2deg) scale(1.035); }
  100% { transform: translateY(0) rotateY(-12deg) rotateX(4deg) scale(1); }
}

@keyframes st-prod-in {
  from { opacity: 0; transform: scale(.88) translateY(0.4286rem); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

/* Compact Interactive 1/16 Pager + 6.5s Live Progress Bar */
.st-pager {
  display: flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.1429rem 0.3571rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a10);
  border: 0.0714rem solid var(--c-white-a16);
}
.st-nav-btn {
  inline-size: 1.2857rem;
  block-size: 1.2857rem;
  min-inline-size: 1.2857rem;
  min-block-size: 1.2857rem;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--c-white-a14);
  color: var(--c-emerald-5);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background .15s ease, transform .15s ease;
}
.st-nav-btn:active {
  transform: scale(.86);
  background: var(--c-gold-a38-20);
}
.st-count {
  font-size: 0.7086rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--c-gold-4);
  min-inline-size: 2rem;
  text-align: center;
}
.st-bar {
  position: relative;
  inline-size: 2rem;
  block-size: 0.2143rem;
  border-radius: 71.3571rem;
  background: var(--c-white-a22);
  overflow: hidden;
}
.st-bar-fill {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, var(--c-emerald-18), var(--c-gold-4));
  border-radius: inherit;
  transform-origin: left center;
  animation: st-progress 6.5s linear forwards;
}

@keyframes st-progress {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}

@media (prefers-reduced-motion: reduce) {
  .prod-3d-bob,
  .st-bar-fill { animation: none; }
}

/* Single-line Trust Footer + Subtle Detail Chevron */
.st-foot-note {
  margin: 0;
  padding-block-start: 0.5714rem;
  border-block-start: 0.0714rem solid var(--c-white-a14);
  display: flex;
  align-items: center;
  gap: 0.4286rem;
  font-size: 0.7771rem;
  font-weight: 620;
  color: var(--c-white-a82);
  white-space: nowrap;
}
.st-foot-ico {
  flex-shrink: 0;
  color: var(--c-gold-4);
}
.st-foot-txt {
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.st-foot-arrow {
  flex-shrink: 0;
  color: var(--c-gold-4);
  opacity: .85;
}
</style>
