<script setup>
import { BaseSectionHeader } from '@/components/base'
import { ProductCard } from '@/components/domain'
import { useI18n } from '@/composables'

defineProps({
  products: { type: Array, required: true },
})

const { t } = useI18n()
</script>

<template>
  <section v-if="products.length" class="section">
    <BaseSectionHeader :title="t('products.similarTitle')" />
    <div class="cards-scroll">
      <ProductCard v-for="item in products" :key="item.id" :product="item" compact />
    </div>
  </section>
</template>
