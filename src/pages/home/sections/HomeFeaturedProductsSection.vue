<script setup>
import { BaseSectionHeader } from '@/components/base'
import { ProductCard } from '@/components/domain'
import { useI18n } from '@/composables'
import { ROUTE_PATHS } from '@/constants'
import { productService } from '@/services'

const { t } = useI18n()
const featuredProducts = productService.getFeatured(4)
</script>

<template>
  <section class="section">
    <BaseSectionHeader
      :title="t('home.featuredProducts')"
      :subtitle="t('home.featuredProductsSub')"
      :to="ROUTE_PATHS.PRODUCTS"
    />
    <div class="cards-scroll">
      <ProductCard v-for="item in featuredProducts" :key="item.id" :product="item" compact />
    </div>
  </section>
</template>
