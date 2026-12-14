<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { loadChatbotService } from '@/modules/chatbot'

const props = defineProps({
  product: { type: Object, default: null },
  specs: { type: Array, required: true },
  guide: { type: Object, default: null },
})

const { isVi, t } = useI18n()

// Highlight top 2 key specs as iOS Bento tiles, rest in sleek iOS Inset Grouped rows
const safeSpecs = computed(() => (Array.isArray(props.specs) ? props.specs : []))
const bentoSpecs = computed(() => safeSpecs.value.slice(0, 2))
const detailSpecs = computed(() => safeSpecs.value.slice(2))

// Interactive iOS Segmented Control for Agronomy Guide
const activeTab = ref('usage')
const guideTabs = computed(() => [
  { id: 'usage', label: isVi.value ? 'Cách dùng' : 'Usage', icon: 'sprout' },
  { id: 'safety', label: isVi.value ? 'Phối trộn' : 'Mixing', icon: 'shield' },
  { id: 'faq', label: isVi.value ? 'Hỏi đáp' : 'FAQ', icon: 'chat' },
])

function specIcon(key) {
  const normalizedKey = String(key || '').toLowerCase()
  if (normalizedKey.includes('quy cách') || normalizedKey.includes('dung tích')) return 'bag'
  if (normalizedKey.includes('thành phần') || normalizedKey.includes('mật độ') || normalizedKey.includes('chất liệu')) return 'sparkle'
  if (normalizedKey.includes('thời điểm') || normalizedKey.includes('thu hoạch') || normalizedKey.includes('thời gian')) return 'clock'
  if (normalizedKey.includes('an toàn') || normalizedKey.includes('bảo quản')) return 'shield'
  return 'clipboard'
}

let isUnmounted = false

onBeforeUnmount(() => {
  isUnmounted = true
})

async function askAiMore() {
  const targetProduct = props.product
  if (!targetProduct) return
  const svc = await loadChatbotService()
  if (isUnmounted) return
  svc.askAboutProduct(targetProduct)
}
</script>

<template>
  <!-- Card 1: iOS 26 Bento Specs & Inset Grouped Sheet -->
  <section class="ios-card section">
    <header class="ios-head">
      <div class="ios-head-l">
        <span class="ios-ico ico-emerald"><BaseIcon name="clipboard" :size="15" /></span>
        <h2>{{ isVi ? 'Thông số sản phẩm' : 'Specifications' }}</h2>
      </div>
      <span class="ios-chip">
        <BaseIcon name="shield" :size="11" />
        {{ isVi ? 'Chính hãng' : 'Verified' }}
      </span>
    </header>

    <!-- 2-Column Bento Highlights -->
    <div v-if="bentoSpecs.length" class="bento-grid">
      <div v-for="[key, val] in bentoSpecs" :key="key" class="bento-tile">
        <span class="bt-k">
          <BaseIcon :name="specIcon(key)" :size="12" />
          {{ key }}
        </span>
        <strong class="bt-v">{{ val }}</strong>
      </div>
    </div>

    <!-- iOS Inset Grouped Rows -->
    <dl class="ios-list">
      <div v-for="[key, val] in detailSpecs" :key="key" class="ios-row">
        <dt>{{ key }}</dt>
        <dd>{{ val }}</dd>
      </div>
      <div class="ios-row ios-row-price">
        <dt>{{ t('products.priceLabel') }}</dt>
        <dd>
          <span class="price-pill">{{ isVi ? 'Liên hệ cửa hàng báo giá' : 'Contact store for quote' }}</span>
        </dd>
      </div>
    </dl>
  </section>

  <!-- Card 2: iOS 26 Interactive Agronomy Guide (1-line header + Segmented Control) -->
  <section v-if="guide" class="ios-card section">
    <header class="ios-head">
      <div class="ios-head-l">
        <span class="ios-ico ico-gold"><BaseIcon name="sprout" :size="15" /></span>
        <h2>{{ isVi ? 'Cẩm nang kỹ thuật' : 'Agronomy Guide' }}</h2>
      </div>
      <span class="ios-chip chip-gold">{{ isVi ? 'Chuẩn vụ' : 'Pro tips' }}</span>
    </header>

    <!-- iOS Segmented Pill Control -->
    <div class="ios-seg" role="tablist" :aria-label="isVi ? 'Cẩm nang kỹ thuật' : 'Agronomy Guide'">
      <button
        v-for="tab in guideTabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="seg-btn"
        :class="{ active: activeTab === tab.id }"
        :aria-selected="activeTab === tab.id"
        @click="activeTab = tab.id"
      >
        <BaseIcon :name="tab.icon" :size="13" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- Tab 1: Usage Timeline -->
    <div v-if="activeTab === 'usage'" class="timeline">
      <div v-if="guide.benefits" class="tl-step">
        <span class="tl-dot d-emerald">01</span>
        <div class="tl-body">
          <strong>{{ isVi ? 'Công dụng nổi bật' : 'Key benefits' }}</strong>
          <p>{{ guide.benefits }}</p>
        </div>
      </div>

      <div v-if="guide.stage" class="tl-step">
        <span class="tl-dot d-teal">02</span>
        <div class="tl-body">
          <strong>{{ isVi ? 'Giai đoạn khuyên dùng' : 'Recommended stage' }}</strong>
          <p>{{ guide.stage }}</p>
        </div>
      </div>

      <div v-if="guide.dosage || guide.usage" class="tl-step">
        <span class="tl-dot d-gold">03</span>
        <div class="tl-body">
          <strong>{{ isVi ? 'Liều lượng & cách dùng' : 'Dosage & usage' }}</strong>
          <p>{{ [guide.dosage, guide.usage].filter(Boolean).join(' ') }}</p>
        </div>
      </div>
    </div>

    <!-- Tab 2: Mixing & Safety Callouts -->
    <div v-else-if="activeTab === 'safety'" class="callout-stack">
      <div v-if="guide.compatibility" class="co-card co-ok">
        <span class="co-ico"><BaseIcon name="check" :size="14" /></span>
        <div class="co-body">
          <strong>{{ isVi ? 'Tương thích phối trộn' : 'Compatibility' }}</strong>
          <p>{{ guide.compatibility }}</p>
        </div>
      </div>

      <div v-if="guide.safety" class="co-card co-warn">
        <span class="co-ico"><BaseIcon name="shield" :size="14" /></span>
        <div class="co-body">
          <strong>{{ isVi ? 'An toàn & bảo quản' : 'Safety & storage' }}</strong>
          <p>{{ guide.safety }}</p>
        </div>
      </div>

      <div v-if="guide.ingredients" class="co-card co-info">
        <span class="co-ico"><BaseIcon name="sparkle" :size="14" /></span>
        <div class="co-body">
          <strong>{{ isVi ? 'Hoạt chất & thành phần' : 'Active ingredients' }}</strong>
          <p>{{ guide.ingredients }}</p>
        </div>
      </div>
    </div>

    <!-- Tab 3: Grower Quick FAQ + AI Follow-up -->
    <div v-else class="faq-panel">
      <div v-if="guide.faq" class="faq-bubble">
        <span class="faq-tag">
          <BaseIcon name="sparkle" :size="11" />
          {{ isVi ? 'Nhà vườn hay hỏi' : 'Top question' }}
        </span>
        <p>{{ guide.faq }}</p>
      </div>

      <div v-if="guide.reward" class="faq-reward">
        <BaseIcon name="coin" :size="14" />
        <span>{{ guide.reward }}</span>
      </div>

      <button v-if="product" type="button" class="faq-ai-link" @click="askAiMore">
        <span class="faq-ai-l">
          <BaseIcon name="bot" :size="15" />
          <span>{{ isVi ? 'Hỏi thêm trợ lý AI về liều theo diện tích vườn' : 'Ask AI for custom farm dosage' }}</span>
        </span>
        <BaseIcon name="chevron" :size="14" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.ios-card {
  background: var(--card);
  border-radius: 1.7143rem;
  padding: 1.0714rem;
  border: 0.0714rem solid var(--c-forest-a8-14);
  box-shadow:
    0 0.1429rem 0.4286rem var(--c-forest-a4-17),
    0 0.8571rem 2rem -0.5714rem var(--c-forest-a7-35),
    inset 0 0.0714rem 0 var(--c-white-a92);
  display: grid;
  gap: 0.8571rem;
}

/* Single-line crisp iOS header */
.ios-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
}
.ios-head-l {
  display: flex;
  align-items: center;
  gap: 0.6429rem;
  min-inline-size: 0;
}
.ios-head h2 {
  margin: 0;
  font-size: 1.1429rem;
  font-weight: 800;
  letter-spacing: -.02em;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ios-ico {
  inline-size: 2.1429rem;
  block-size: 2.1429rem;
  border-radius: 0.7143rem;
  display: grid;
  place-items: center;
  flex: none;
}
.ico-emerald {
  background: linear-gradient(145deg, var(--c-emerald-5), var(--c-emerald-4));
  color: var(--c-forest-1);
  box-shadow: inset 0 0.0714rem 0 var(--c-white-a80);
}
.ico-gold {
  background: linear-gradient(145deg, var(--c-gold-8), var(--c-gold-6));
  color: var(--c-amber-7);
  box-shadow: inset 0 0.0714rem 0 var(--c-white-a80);
}
.ios-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0.2857rem 0.6429rem;
  border-radius: 71.3571rem;
  background: var(--green-50);
  border: 0.0714rem solid var(--c-emerald-a18-7);
  color: var(--c-forest-1);
  font-size: 0.7543rem;
  font-weight: 760;
  white-space: nowrap;
}
.chip-gold {
  background: var(--c-gold-1);
  border-color: var(--c-amber-a24-2);
  color: var(--c-amber-2);
}

/* 2-Column iOS Bento Spec Tiles */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5714rem;
}
.bento-tile {
  padding: 0.7857rem 0.8571rem;
  border-radius: 1.1429rem;
  background: linear-gradient(160deg, var(--c-emerald-21) 0%, var(--c-emerald-22) 100%);
  border: 0.0714rem solid var(--c-forest-a7-35);
  display: grid;
  gap: 0.2857rem;
  align-content: start;
}
.bt-k {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  font-size: 0.7771rem;
  font-weight: 700;
  color: var(--ink-3);
  text-transform: uppercase;
  letter-spacing: .03em;
}
.bt-v {
  font-size: 0.9486rem;
  font-weight: 760;
  color: var(--ink);
  line-height: 1.32;
}

/* iOS Inset Grouped List */
.ios-list {
  margin: 0;
  border-radius: 1.1429rem;
  background: var(--c-emerald-23);
  border: 0.0714rem solid var(--c-forest-a7-35);
  overflow: hidden;
}
.ios-row {
  display: grid;
  grid-template-columns: minmax(5.2rem, 6.2857rem) minmax(0, 1fr);
  align-items: baseline;
  gap: 0.7143rem;
  padding: 0.7143rem 0.8571rem;
  font-size: 0.9143rem;
  position: relative;
}
.ios-row + .ios-row::before {
  content: "";
  position: absolute;
  inset-block-start: 0;
  inset-inline: 0.9286rem 0;
  block-size: 0.0714rem;
  background: var(--c-forest-a7-35);
}
.ios-row dt {
  color: var(--ink-3);
  font-weight: 600;
  line-height: 1.38;
}
.ios-row dd {
  margin: 0;
  color: var(--ink);
  font-weight: 650;
  line-height: 1.42;
}
.ios-row-price {
  align-items: center;
  background: linear-gradient(90deg, var(--c-emerald-a4-30), var(--c-emerald-a8-31));
}
.price-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.2143rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-emerald-5);
  border: 0.0714rem solid var(--c-emerald-a24-32);
  color: var(--c-forest-1);
  font-size: 0.8343rem;
  font-weight: 760;
  white-space: nowrap;
}

/* iOS 26 Segmented Control */
.ios-seg {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.2857rem;
  padding: 0.2857rem;
  border-radius: 1rem;
  background: var(--c-emerald-24);
  border: 0.0714rem solid var(--c-forest-a6-16);
}
.seg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3571rem;
  min-inline-size: 0;
  min-block-size: 2.4286rem;
  padding: 0.3571rem 0.3571rem;
  border-radius: 0.7857rem;
  border: 0;
  background: transparent;
  color: var(--ink-2);
  font-size: 0.8457rem;
  font-weight: 720;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: background .2s ease, color .2s ease, box-shadow .2s ease, transform .14s ease;
}
.seg-btn:active { transform: scale(.96); }
.seg-btn.active {
  background: var(--c-white);
  color: var(--c-forest-1);
  font-weight: 800;
  box-shadow: 0 0.1429rem 0.5714rem var(--c-forest-a10-15), 0 0.0714rem 0.1429rem var(--c-black-a5);
}

/* Tab 1: Vertical Step Timeline */
.timeline {
  display: grid;
  gap: 0.7143rem;
}
.tl-step {
  position: relative;
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr);
  gap: 0.7143rem;
  align-items: start;
}
.tl-step:not(:last-child)::after {
  content: "";
  position: absolute;
  inset-inline-start: 0.9643rem;
  inset-block-start: 2.1429rem;
  inset-block-end: -0.5714rem;
  inline-size: 0.1071rem;
  background: linear-gradient(180deg, var(--c-emerald-a28-19), var(--c-emerald-a6-33));
}
.tl-dot {
  inline-size: 2rem;
  block-size: 2rem;
  border-radius: 0.7143rem;
  display: grid;
  place-items: center;
  font-size: 0.7771rem;
  font-weight: 850;
  font-variant-numeric: tabular-nums;
  flex: none;
}
.d-emerald { background: var(--c-emerald-5); color: var(--c-forest-1); border: 0.0714rem solid var(--c-emerald-a22-34); }
.d-teal    { background: var(--c-teal-3); color: var(--c-teal-2); border: 0.0714rem solid var(--c-teal-a22-4); }
.d-gold    { background: var(--c-gold-1); color: var(--c-amber-2); border: 0.0714rem solid var(--c-amber-a25-9); }
.tl-body {
  padding: 0.6429rem 0.8571rem;
  border-radius: 1.0714rem;
  background: var(--c-emerald-23);
  border: 0.0714rem solid var(--c-forest-a6-16);
  display: grid;
  gap: 0.2143rem;
}
.tl-body strong {
  font-size: 0.8914rem;
  font-weight: 780;
  color: var(--ink);
}
.tl-body p {
  margin: 0;
  font-size: 0.9029rem;
  color: var(--ink-2);
  line-height: 1.48;
}

/* Tab 2: Refined Apple Callouts */
.callout-stack {
  display: grid;
  gap: 0.6429rem;
}
.co-card {
  display: grid;
  grid-template-columns: 2.1429rem minmax(0, 1fr);
  gap: 0.7143rem;
  align-items: start;
  padding: 0.7857rem 0.8571rem;
  border-radius: 1.1429rem;
  border: 0.0714rem solid var(--c-forest-a8-14);
  background: var(--c-emerald-23);
}
.co-ico {
  inline-size: 2.1429rem;
  block-size: 2.1429rem;
  border-radius: 0.7143rem;
  display: grid;
  place-items: center;
  flex: none;
}
.co-ok { background: var(--c-emerald-25); border-color: var(--c-emerald-a18-7); }
.co-ok .co-ico { background: var(--c-emerald-4); color: var(--c-forest-1); }
.co-warn { background: var(--c-gold-9); border-color: var(--c-amber-a22-1); }
.co-warn .co-ico { background: var(--c-gold-2); color: var(--c-amber-2); }
.co-info { background: var(--c-emerald-26); border-color: var(--c-forest-a10-15); }
.co-info .co-ico { background: var(--c-emerald-27); color: var(--c-forest-5); }
.co-body { display: grid; gap: 0.2143rem; }
.co-body strong { font-size: 0.8914rem; font-weight: 780; color: var(--ink); }
.co-body p { margin: 0; font-size: 0.9029rem; color: var(--ink-2); line-height: 1.48; }

/* Tab 3: FAQ Bubble + AI Shortcut */
.faq-panel {
  display: grid;
  gap: 0.6429rem;
}
.faq-bubble {
  padding: 0.8571rem 0.9286rem;
  border-radius: 1.1429rem;
  background: linear-gradient(155deg, var(--c-emerald-28) 0%, var(--c-emerald-29) 100%);
  border: 0.0714rem solid var(--c-emerald-a16-35);
  display: grid;
  gap: 0.3571rem;
}
.faq-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  font-size: 0.7771rem;
  font-weight: 800;
  color: var(--c-forest-1);
  text-transform: uppercase;
  letter-spacing: .04em;
}
.faq-bubble p {
  margin: 0;
  font-size: 0.9257rem;
  color: var(--ink);
  line-height: 1.5;
  font-weight: 520;
}
.faq-reward {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6429rem 0.8571rem;
  border-radius: 0.9286rem;
  background: var(--c-gold-1);
  border: 0.0714rem solid var(--c-amber-a22-1);
  color: var(--c-amber-7);
  font-size: 0.8686rem;
  font-weight: 700;
  line-height: 1.38;
}
.faq-ai-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  padding: 0.7143rem 0.8571rem;
  border-radius: 1rem;
  border: 0.0714rem solid var(--c-forest-a14-36);
  background: linear-gradient(135deg, var(--c-forest-4) 0%, var(--c-emerald-19) 100%);
  color: var(--c-emerald-5);
  font-size: 0.88rem;
  font-weight: 740;
  text-align: left;
  cursor: pointer;
  transition: transform .15s var(--spring-bounce);
}
.faq-ai-link:active { transform: scale(.97); }
.faq-ai-l {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-inline-size: 0;
}
</style>
