<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { ROUTE_PATHS, UI_TIMING } from '@/constants'
import { productService } from '@/services'
import { resolvePublicImage } from '@/utils'

const router = useRouter()
const { isVi } = useI18n()

const SHOWCASE_INTERVAL_MS = UI_TIMING.showcaseCarouselIntervalMs
const SHOWCASE_ORDER = [
  'hat-giong-dua-leo',
  'rau-an-la',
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
  'huu-co-a',
  'npk-16',
  'binh-xit',
  'keo-cat-canh',
]

const showcaseList = computed(() => {
  const rawProducts = productService.getAll()
  const allProducts = Array.isArray(rawProducts) ? rawProducts : []
  const byId = new Map(allProducts.map((product) => [product.id, product]))
  const ordered = SHOWCASE_ORDER.map((id) => byId.get(id)).filter(Boolean)
  const remaining = allProducts.filter((product) => !SHOWCASE_ORDER.includes(product.id))
  return [...ordered, ...remaining]
})

const activeIdx = ref(0)
const progressKey = ref(0)
const activeProduct = computed(() => showcaseList.value[activeIdx.value] || showcaseList.value[0])

function getShowcaseImage(product) {
  return product ? resolvePublicImage(product.image) : ''
}

const preloadedShowcaseSrcs = new Set()

function preloadNeighborSlides(currentIndex = activeIdx.value) {
  if (typeof window === 'undefined') return
  const list = showcaseList.value
  const total = list.length
  if (total <= 1) return
  const neighbors = [list[(currentIndex + 1) % total], list[(currentIndex - 1 + total) % total]]
  for (const item of neighbors) {
    const src = getShowcaseImage(item)
    if (!src || preloadedShowcaseSrcs.has(src)) continue
    preloadedShowcaseSrcs.add(src)
    const img = new window.Image()
    img.decoding = 'async'
    img.src = src
  }
}

watch(activeIdx, (nextIndex) => {
  preloadNeighborSlides(nextIndex)
})

let rotateTimer = null
let bannerDragStart = null
let bannerSwiped = false
let swipeResetTimer = null

function stopCarousel() {
  if (rotateTimer) {
    clearInterval(rotateTimer)
    rotateTimer = null
  }
}

function startCarousel() {
  stopCarousel()
  rotateTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return
    if (!showcaseList.value.length) return
    activeIdx.value = (activeIdx.value + 1) % showcaseList.value.length
    progressKey.value += 1
  }, SHOWCASE_INTERVAL_MS)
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

        <div class="st-pager" :aria-label="isVi ? 'Chuyển sản phẩm nổi bật' : 'Switch featured products'" @click.stop>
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
</template>

<style scoped>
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

.st-main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(7.25rem, 36%, 9.7143rem);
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
  overflow: hidden;
  text-overflow: ellipsis;
}

.st-title {
  margin: 0;
  font-size: clamp(1.06rem, 3.8vw, 1.28rem);
  font-weight: 860;
  line-height: 1.14;
  letter-spacing: -.025em;
  color: var(--c-white);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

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

.st-3d-wrap {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 0.4286rem;
  min-inline-size: 0;
}
.pedestal-stage {
  position: relative;
  inline-size: 100%;
  max-inline-size: 9.5714rem;
  aspect-ratio: 9.5714 / 9;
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
  inline-size: 88%;
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  border: 0.1071rem dashed var(--c-emerald-a36-27);
  transform: rotateX(70deg);
  inset-block-end: -18%;
  pointer-events: none;
}
.podium-glow {
  position: absolute;
  inline-size: 70%;
  block-size: 1.0714rem;
  inset-block-end: 0.1429rem;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, var(--c-emerald-a62-28) 0%, var(--c-gold-a26-13) 56%, transparent 78%);
  filter: blur(0.2857rem);
  pointer-events: none;
}

.prod-3d-slot {
  position: relative;
  z-index: 2;
  inline-size: 97%;
  block-size: 97%;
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

@media (max-width: 23.4375rem) {
  .st-pager {
    gap: 0.2143rem;
    padding: 0.1429rem 0.25rem;
    max-inline-size: 100%;
  }
  .st-count {
    min-inline-size: 1.6429rem;
    font-size: 0.6857rem;
  }
  .st-bar {
    inline-size: 1.3571rem;
  }
}

@media (max-width: 22.499rem) {
  .st-main {
    grid-template-columns: minmax(0, 1fr) clamp(6.6rem, 36%, 7.5rem);
    gap: 0.5rem;
  }
  .st-bar {
    inline-size: 1rem;
  }
}
</style>
