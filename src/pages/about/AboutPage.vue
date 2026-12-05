<script setup>
import { BaseButton, BaseDialog } from '@/components/base'
import { useContactDialog, useI18n } from '@/composables'
import { STORE_INFO } from '@/constants'
import AboutCommitmentsSection from './sections/AboutCommitmentsSection.vue'
import AboutHeroSection from './sections/AboutHeroSection.vue'
import AboutJourneyTeamSection from './sections/AboutJourneyTeamSection.vue'
import AboutStatsSection from './sections/AboutStatsSection.vue'
import AboutStoreInfoSection from './sections/AboutStoreInfoSection.vue'

const { t } = useI18n()
const contact = useContactDialog()
const telHref = `tel:${STORE_INFO.phone.replace(/\s+/g, '')}`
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
        <BaseButton variant="ghost" @click="contact.hide()">{{ t('common.later') }}</BaseButton>
        <BaseButton :href="telHref">{{ t('common.callNow') }}</BaseButton>
      </template>
    </BaseDialog>
  </div>
</template>
