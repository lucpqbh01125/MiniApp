<script setup>
import { BaseButton, BaseCard, BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { STORE_INFO } from '@/constants'
import { zaloService } from '@/services'

const emit = defineEmits(['contact'])
const { isVi, t, pickLocale } = useI18n()

function onCall() {
  zaloService.makePhoneCall(STORE_INFO.phone)
}
</script>

<template>
  <BaseCard as="section" padded class="section info stagger-in" style="--i: 2">
    <h2>{{ t('about.storeInfoTitle') }}</h2>
    <ul class="list">
      <li class="list-row">
        <span class="lg-ico lg-sm lg-rose"><BaseIcon name="pin" :size="18" /></span>
        <span class="grow"><strong>{{ t('about.addressLabel') }}</strong><small>{{ pickLocale(STORE_INFO.address) }}</small></span>
        <BaseButton :href="STORE_INFO.mapsUrl" target="_blank" rel="noopener noreferrer" variant="secondary" size="sm">
          {{ isVi ? 'Chỉ đường' : 'Map' }}
        </BaseButton>
      </li>
      <li class="list-row">
        <span class="lg-ico lg-sm lg-amber"><BaseIcon name="clock" :size="18" /></span>
        <span class="grow"><strong>{{ t('about.hoursLabel') }}</strong><small>{{ pickLocale(STORE_INFO.hours) }}</small></span>
      </li>
      <li class="list-row">
        <span class="lg-ico lg-sm lg-emerald"><BaseIcon name="phone" :size="18" /></span>
        <span class="grow"><strong>{{ t('about.phoneLabel') }}</strong><small>{{ STORE_INFO.phone }}</small></span>
        <BaseButton variant="secondary" size="sm" @click="onCall">{{ t('common.call') }}</BaseButton>
      </li>
      <li class="list-row">
        <span class="lg-ico lg-sm lg-sky"><BaseIcon name="chat" :size="18" /></span>
        <span class="grow"><strong>{{ t('about.zaloLabel') }}</strong><small>{{ STORE_INFO.zaloOA }}</small></span>
        <BaseButton variant="secondary" size="sm" @click="emit('contact')">{{ t('common.message') }}</BaseButton>
      </li>
    </ul>
  </BaseCard>
</template>

<style scoped>
.info { border-radius: 1.5714rem; }
.info h2 { font-size: 1.2rem; font-weight: 780; margin-block-end: 0.5714rem; }
.info .list { list-style: none; margin: 0; padding: 0; }
</style>
