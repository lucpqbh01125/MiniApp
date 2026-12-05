<script setup>
import { BaseEmptyState } from '@/components/base'
import { ProductCard } from '@/components/domain'
import { useI18n } from '@/composables'

defineProps({
  products: { type: Array, required: true },
})

const { t } = useI18n()
</script>

<template>
  <section class="grid-section">
    <p class="muted small count-label" role="status">{{ t('products.count', { count: products.length }) }}</p>
    <div class="products-wrap">
      <div class="products">
        <ProductCard v-for="(item, idx) in products" :key="item.id" :product="item" :eager="idx < 4" />
      </div>
    </div>
    <BaseEmptyState v-if="!products.length" icon="search" :message="t('products.empty')" />
  </section>
</template>

<style scoped>
.grid-section { margin-block-start: 1rem; }
.count-label { margin: 0 0 0.7143rem; font-weight: 600; font-size: 0.8914rem; }
.products-wrap { container: products / inline-size; }
.products { display: grid; gap: 0.7143rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
@container products (width < 21.4286rem) { .products { grid-template-columns: 1fr; } }
</style>
