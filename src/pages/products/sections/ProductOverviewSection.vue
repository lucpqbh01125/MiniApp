<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { BaseBadge, BaseButton, BaseIcon, BaseNotice, BaseStarRating } from '@/components/base'
import { ProductArt } from '@/components/domain'
import { useI18n } from '@/composables'
import { PRODUCT_CATEGORY_KEYS } from '@/constants'
import { loadChatbotService, memberService } from '@/services'
import { resolvePublicImage } from '@/utils'
import ProductImageZoom from './ProductImageZoom.vue'

const props = defineProps({
  product: { type: Object, required: true },
  stats: { type: Object, required: true },
})
const emit = defineEmits(['contact'])

const { isVi, t } = useI18n()
const zoomOpen = ref(false)
const activeIdx = ref(0)
let askingAi = false
let isUnmounted = false

onBeforeUnmount(() => {
  isUnmounted = true
})

watch(
  () => props.product.id,
  () => {
    activeIdx.value = 0
  },
)

const isFav = computed(() => memberService.isFavorite(props.product.id))
const categoryLabel = computed(() =>
  PRODUCT_CATEGORY_KEYS[props.product.category]
    ? t(PRODUCT_CATEGORY_KEYS[props.product.category])
    : props.product.category,
)

const GALLERY_LABELS = [
  { vi: 'Góc chính', en: 'Main' },
  { vi: 'Góc nghiêng', en: 'Side angle' },
  { vi: 'Cận bao bì', en: 'Close-up' },
  { vi: 'Chất liệu', en: 'Inside' },
  { vi: 'Thực tế vườn', en: 'In field' },
]

const galleryItems = computed(() => {
  const raw = Array.isArray(props.product.gallery) && props.product.gallery.length
    ? props.product.gallery
    : [props.product.image]
  return raw.map((src, idx) => {
    const lbl = GALLERY_LABELS[idx] || { vi: `Ảnh ${idx + 1}`, en: `Photo ${idx + 1}` }
    return {
      src,
      label: isVi.value ? lbl.vi : lbl.en,
      isField: idx === raw.length - 1 && raw.length >= 5,
    }
  })
})

const currentPhoto = computed(() => galleryItems.value[activeIdx.value] || galleryItems.value[0])

function selectPhoto(idx) {
  activeIdx.value = idx
}

function stepPhoto(delta) {
  const total = galleryItems.value.length
  if (total <= 1) return
  activeIdx.value = (activeIdx.value + delta + total) % total
}

async function onAskAi() {
  if (askingAi) return
  askingAi = true
  try {
    const chatbotService = await loadChatbotService()
    if (isUnmounted) return
    chatbotService.askAboutProduct(props.product)
  } catch {
    // Bỏ qua nếu không thể tải module chatbot
  } finally {
    askingAi = false
  }
}
</script>

<template>
  <section class="pd">
    <!-- Primary Interactive Product Gallery -->
    <div class="pd-gallery">
      <div
        class="pd-art-wrap"
        role="button"
        tabindex="0"
        :aria-label="isVi ? 'Phóng to ảnh sản phẩm' : 'Zoom product image'"
        @click="zoomOpen = true"
        @keydown.enter="zoomOpen = true"
      >
        <ProductArt
          :key="currentPhoto.src"
          :image="currentPhoto.src"
          :tint="product.tint"
          :label="`${product.name} - ${currentPhoto.label}`"
          eager
          ratio="1 / 1"
          :contain="!currentPhoto.isField"
          class="pd-art-main"
        />

        <!-- Top-right subtle zoom icon -->
        <span class="zoom-ico-pill" aria-hidden="true">
          <BaseIcon name="zoomIn" :size="16" />
        </span>

        <!-- Bottom-left photo counter & caption chip -->
        <span v-if="galleryItems.length > 1" class="photo-tag-pill">
          <b>{{ activeIdx + 1 }}/{{ galleryItems.length }}</b>
          <span>{{ currentPhoto.label }}</span>
        </span>

        <!-- Subtle prev / next overlays when multiple photos exist -->
        <template v-if="galleryItems.length > 1">
          <button
            type="button"
            class="gal-arrow gal-prev"
            :aria-label="isVi ? 'Ảnh trước' : 'Previous photo'"
            @click.stop="stepPhoto(-1)"
          >
            <BaseIcon name="back" :size="15" />
          </button>
          <button
            type="button"
            class="gal-arrow gal-next"
            :aria-label="isVi ? 'Ảnh tiếp theo' : 'Next photo'"
            @click.stop="stepPhoto(1)"
          >
            <BaseIcon name="chevron" :size="15" />
          </button>
        </template>
      </div>

      <!-- 5-Photo Thumbnail Strip directly under main photo -->
      <div
        v-if="galleryItems.length > 1"
        class="thumb-strip"
        role="tablist"
        :aria-label="isVi ? 'Thư viện 5 ảnh sản phẩm' : 'Product photo gallery'"
      >
        <button
          v-for="(item, idx) in galleryItems"
          :key="item.src"
          type="button"
          role="tab"
          class="thumb-btn"
          :class="{ active: idx === activeIdx }"
          :aria-selected="idx === activeIdx"
          :aria-label="`${item.label} (${idx + 1}/${galleryItems.length})`"
          @click="selectPhoto(idx)"
        >
          <img
            :src="resolvePublicImage(item.src)"
            :alt="item.label"
            class="thumb-img"
            loading="lazy"
            decoding="async"
          />
          <span class="thumb-lbl">{{ item.label }}</span>
        </button>
      </div>
    </div>

    <div class="pd-info">
      <p class="eyebrow">{{ categoryLabel }} · {{ product.brand }}</p>
      <h1 class="page-title">{{ product.name }}</h1>

      <div class="row wrap rating-row">
        <BaseStarRating v-if="stats.count" :value="stats.avg" :count="stats.count" />
        <span v-else class="muted small">{{ t('common.noReviews') }}</span>
        <a href="#danh-gia" class="link-btn">{{ t('products.seeReviews') }}</a>
      </div>

      <div v-if="product.badges.length" class="row wrap">
        <BaseBadge v-for="badge in product.badges" :key="badge" tone="gold">{{ badge }}</BaseBadge>
      </div>

      <p>{{ product.description }}</p>

      <div v-if="product.crops.length" class="row wrap">
        <span class="small muted">{{ t('products.suitableFor') }}</span>
        <BaseBadge v-for="cropName in product.crops" :key="cropName" tone="gray">{{ cropName }}</BaseBadge>
      </div>

      <!-- Primary Actions: Ask Store + Ask AI + Save -->
      <div class="cta-stack">
        <div class="cta-pair">
          <BaseButton icon="chat" size="sm" class="cta-btn" @click="emit('contact')">
            {{ isVi ? 'Hỏi cửa hàng' : 'Ask store' }}
          </BaseButton>
          <button type="button" class="ai-ask-btn" @click="onAskAi">
            <BaseIcon name="bot" :size="15" />
            <span>{{ isVi ? 'Hỏi AI tư vấn' : 'Ask AI' }}</span>
          </button>
        </div>

        <BaseButton variant="ghost" size="sm" block icon="heart" :aria-pressed="isFav" @click="memberService.toggleFavorite(product.id)">
          {{ isFav ? t('products.saved') : t('products.saveBtn') }}
        </BaseButton>
      </div>

      <BaseNotice v-if="product.category === 'Thuốc BVTV'" tone="warn" icon="alert">
        {{ t('products.pesticideWarn') }}
      </BaseNotice>
    </div>

    <ProductImageZoom
      :open="zoomOpen"
      :image="currentPhoto.src"
      :images="galleryItems"
      :active-index="activeIdx"
      :label="product.name"
      @update:active-index="activeIdx = $event"
      @close="zoomOpen = false"
    />
  </section>
</template>

<style scoped>
.pd { display: grid; gap: 1rem; }
.pd-gallery { display: grid; gap: 0.6429rem; }

.pd-art-wrap {
  position: relative;
  border-radius: 1.5714rem;
  cursor: zoom-in;
  overflow: hidden;
  box-shadow: 0 0.8571rem 2rem -0.7143rem var(--c-forest-a26-29);
}
.pd-art-main {
  animation: photo-pop .24s var(--spring) both;
}
@keyframes photo-pop {
  from { opacity: .68; transform: scale(.985); }
  to   { opacity: 1; transform: scale(1); }
}

.zoom-ico-pill {
  position: absolute;
  inset-inline-end: 0.7143rem;
  inset-block-start: 0.7143rem;
  inline-size: 2.4286rem;
  block-size: 2.4286rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--c-forest-a62-30);
  backdrop-filter: blur(0.7143rem);
  -webkit-backdrop-filter: blur(0.7143rem);
  border: 0.0714rem solid var(--c-white-a26);
  color: var(--c-white);
  box-shadow: 0 0.2857rem 0.8571rem var(--c-black-a24);
  pointer-events: none;
}

.photo-tag-pill {
  position: absolute;
  inset-inline-start: 0.7143rem;
  inset-block-end: 0.7143rem;
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-forest-a70-31);
  backdrop-filter: blur(0.7143rem);
  -webkit-backdrop-filter: blur(0.7143rem);
  border: 0.0714rem solid var(--c-white-a20);
  color: var(--c-emerald-5);
  font-size: 0.7771rem;
  font-weight: 680;
  pointer-events: none;
}
.photo-tag-pill b {
  color: var(--c-gold-4);
  font-weight: 840;
  font-variant-numeric: tabular-nums;
}

.gal-arrow {
  position: absolute;
  inset-block-start: 50%;
  transform: translateY(-50%);
  inline-size: 2.1429rem;
  block-size: 2.1429rem;
  min-inline-size: 2.1429rem;
  min-block-size: 2.1429rem;
  padding: 0;
  border-radius: 50%;
  border: 0.0714rem solid var(--c-white-a22);
  background: var(--c-forest-a52-32);
  backdrop-filter: blur(0.5714rem);
  -webkit-backdrop-filter: blur(0.5714rem);
  color: var(--c-white);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform .15s ease, background .15s ease;
}
.gal-prev { inset-inline-start: 0.5714rem; }
.gal-next { inset-inline-end: 0.5714rem; }
.gal-arrow:active {
  transform: translateY(-50%) scale(.88);
  background: var(--c-emerald-a70-29);
}

/* 5-Thumbnail Strip (iOS 26 style) */
.thumb-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.5rem;
}
.thumb-btn {
  position: relative;
  display: grid;
  min-inline-size: 0;
  min-block-size: 0;
  padding: 0;
  border-radius: 0.9286rem;
  border: 0.1429rem solid transparent;
  background: var(--c-forest-2);
  overflow: hidden;
  aspect-ratio: 1 / 1;
  cursor: pointer;
  opacity: .74;
  transition: opacity .18s ease, border-color .18s ease, transform .18s var(--spring-bounce), box-shadow .18s ease;
}
.thumb-btn:active { transform: scale(.93); }
.thumb-btn.active {
  opacity: 1;
  border-color: var(--c-emerald-1);
  box-shadow: 0 0.4286rem 1rem -0.2857rem var(--c-emerald-a45-25);
  transform: translateY(-0.0714rem);
}
.thumb-img {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  display: block;
}
.thumb-lbl {
  position: absolute;
  inset-inline: 0;
  inset-block-end: 0;
  padding: 0.1429rem 0.1429rem 0.2143rem;
  background: linear-gradient(180deg, transparent, var(--c-forest-a88-33));
  color: var(--c-emerald-5);
  font-size: 0.5943rem;
  font-weight: 760;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pd-info { display: grid; gap: 0.6429rem; }
.pd-info > p { margin: 0; color: var(--ink-2); font-size: 1.0514rem; }
.rating-row { margin-block: 0.2857rem; }

.cta-stack { display: grid; gap: 0.5714rem; margin-block-start: 0.2857rem; }
.cta-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5714rem;
}
.cta-btn { min-inline-size: 0; }
.ai-ask-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4286rem;
  min-inline-size: 0;
  min-block-size: 2.8571rem;
  padding: 0.5714rem 0.7143rem;
  border-radius: 1rem;
  border: 0.0714rem solid var(--c-gold-a38-11);
  background: linear-gradient(135deg, var(--c-forest-4) 0%, var(--c-emerald-19) 100%);
  color: var(--c-gold-8);
  font-size: 0.96rem;
  font-weight: 780;
  box-shadow: 0 0.4286rem 1.1429rem -0.2857rem var(--c-forest-a42-34);
  cursor: pointer;
  transition: transform .16s var(--spring-bounce), box-shadow .18s;
}
.ai-ask-btn:active { transform: scale(.95); }

@media (max-width: 22.499rem) {
  .ai-ask-btn {
    font-size: 0.8571rem;
    padding-inline: 0.5rem;
  }
}
</style>
