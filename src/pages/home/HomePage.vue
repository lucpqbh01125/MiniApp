<script setup>
import { useI18n } from '@/composables'
import HomeEventsSection from './sections/HomeEventsSection.vue'
import HomeFeaturedProductsSection from './sections/HomeFeaturedProductsSection.vue'
import HomeHeroSection from './sections/HomeHeroSection.vue'
import HomeMemberCardSection from './sections/HomeMemberCardSection.vue'
import HomeNewsSection from './sections/HomeNewsSection.vue'
import HomePromoSection from './sections/HomePromoSection.vue'
import HomeQuickLinksSection from './sections/HomeQuickLinksSection.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <HomeHeroSection />
    <HomeMemberCardSection />
    <HomeQuickLinksSection />
    <HomePromoSection />
    <HomeFeaturedProductsSection />
    <HomeNewsSection />
    <HomeEventsSection />
    <p class="demo-flag">{{ t('common.demoFlag') }}</p>
  </div>
</template>
