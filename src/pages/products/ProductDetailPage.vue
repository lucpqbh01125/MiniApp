<script setup>
import { computed } from 'vue'
import { BaseButton, BaseDialog, BaseEmptyState } from '@/components/base'
import { useContactDialog, useI18n, useNavigation } from '@/composables'
import { ROUTE_PATHS, STORE_INFO } from '@/constants'
import { productService, reviewService } from '@/services'
import { memberState } from '@/stores'
import { calcReviewStats } from '@/utils'
import ProductOverviewSection from './sections/ProductOverviewSection.vue'
import ProductRelatedSection from './sections/ProductRelatedSection.vue'
import ProductReviewsSection from './sections/ProductReviewsSection.vue'
import ProductSpecsSection from './sections/ProductSpecsSection.vue'

const { route } = useNavigation()
const { t } = useI18n()
const contact = useContactDialog()

const product = computed(() => productService.getById(route.params.id))
const reviews = computed(() => reviewService.listByProduct(route.params.id))
const stats = computed(() => calcReviewStats(memberState.reviews, route.params.id))
const similar = computed(() => productService.getRelated(product.value, 4))
const isNewProduct = computed(() => Boolean(product.value?.badges.includes('Sản phẩm mới')))

const inquiryText = computed(() =>
  product.value
    ? t('products.contactQuote', {
        name: product.value.name,
        crop: memberState.farm.crop.toLowerCase(),
        area: memberState.farm.area,
      })
    : '',
)

function onOpenZalo() {
  contact.openZaloChat({
    message: inquiryText.value,
    productName: product.value?.name || '',
    toastMessage: t('products.zaloOpenedToast'),
  })
}
</script>

<template>
  <div class="page">
    <template v-if="product">
      <ProductOverviewSection :product="product" :stats="stats" @contact="contact.show()" />
      <ProductSpecsSection :product="product" :specs="product.specs" :guide="product.aiGuide" />
      <ProductReviewsSection :product="product" :reviews="reviews" :stats="stats" :is-new-product="isNewProduct" />
      <ProductRelatedSection :products="similar" />

      <BaseDialog :open="contact.open.value" :title="t('products.contactTitle')" @close="contact.hide()">
        <p>{{ t('products.contactIntro') }} <strong>{{ STORE_INFO.zaloOA }}</strong>:</p>
        <blockquote class="quote">
          {{ inquiryText }}
        </blockquote>
        <template #actions>
          <BaseButton variant="secondary" icon="phone" @click="contact.callHotline()">{{ t('common.call') }}</BaseButton>
          <BaseButton icon="chat" @click="onOpenZalo">{{ t('products.openZalo') }}</BaseButton>
        </template>
      </BaseDialog>
    </template>

    <BaseEmptyState v-else icon="grid" :message="t('products.notFound')">
      <BaseButton :to="ROUTE_PATHS.PRODUCTS">{{ t('products.backCatalog') }}</BaseButton>
    </BaseEmptyState>
  </div>
</template>

<style scoped>
.quote { margin: 0.7143rem 0 0; padding: 0.8571rem 1rem; background: var(--green-50); border-radius: 0.8571rem; border-inline-start: 0.2857rem solid var(--green-600); font-size: 1.0286rem; }
</style>
