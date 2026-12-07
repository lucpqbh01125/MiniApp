<script setup>
import { computed } from 'vue'
import { BaseEmptyState } from '@/components/base'
import { ProductCard } from '@/components/domain'
import { useI18n } from '@/composables'

const props = defineProps({
  products: { type: Array, required: true },
})

const { t } = useI18n()
const safeProducts = computed(() => (Array.isArray(props.products) ? props.products : []))
</script>

<template>
  <section class="grid-section">
    <p class="muted small count-label" role="status">{{ t('products.count', { count: safeProducts.length }) }}</p>
    <div class="products-wrap">
      <div class="products">
        <ProductCard v-for="(item, idx) in safeProducts" :key="item.id" :product="item" :eager="idx < 4" />
      </div>
    </div>
    <BaseEmptyState v-if="!safeProducts.length" icon="search" :message="t('products.empty')" />
  </section>
</template>

<style scoped>
.grid-section { margin-block-start: 1rem; }
.count-label { margin: 0 0 0.7143rem; font-weight: 600; font-size: 0.8914rem; }
.products-wrap { container: products / inline-size; }
.products { display: grid; gap: var(--grid-gap); grid-template-columns: repeat(2, minmax(0, 1fr)); }
@container products (width < 19.5rem) { .products { grid-template-columns: 1fr; } }
@container products (width >= 34rem) { .products { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
</style>
