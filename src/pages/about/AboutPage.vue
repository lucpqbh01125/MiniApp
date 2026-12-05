<script setup>
import { BaseButton, BaseDialog } from '@/components/base'
import { useContactDialog, useI18n } from '@/composables'
import { STORE_INFO } from '@/constants'
import AboutCommitmentsSection from './sections/AboutCommitmentsSection.vue'
import AboutHeroSection from './sections/AboutHeroSection.vue'
import AboutJourneyTeamSection from './sections/AboutJourneyTeamSection.vue'
import AboutStatsSection from './sections/AboutStatsSection.vue'
import AboutStoreInfoSection from './sections/AboutStoreInfoSection.vue'

const { isVi, t } = useI18n()
const contact = useContactDialog()

function onOpenZalo() {
  const msg = isVi.value
    ? `Chào ${STORE_INFO.zaloOA}, mình cần tư vấn sản phẩm và chăm sóc mùa vụ.`
    : `Hello ${STORE_INFO.zaloOA}, I need seasonal product advice.`
  contact.openZaloChat({
    message: msg,
    toastMessage: t('products.zaloOpenedToast'),
  })
}
</script>

<template>
  <div class="page">
    <AboutHeroSection @contact="contact.show()" />
    <AboutStatsSection />
    <AboutCommitmentsSection />
    <AboutJourneyTeamSection />
    <AboutStoreInfoSection @contact="contact.show()" />

    <BaseDialog :open="contact.open.value" :title="t('about.contactDialogTitle')" @close="contact.hide()">
      <p>{{ t('about.contactDialogDesc', { oa: STORE_INFO.zaloOA }) }}</p>
      <template #actions>
        <BaseButton variant="secondary" icon="phone" @click="contact.callHotline()">
          {{ t('common.callNow') }}
        </BaseButton>
        <BaseButton icon="chat" @click="onOpenZalo">
          {{ t('products.openZalo') }}
        </BaseButton>
      </template>
    </BaseDialog>
  </div>
</template>
