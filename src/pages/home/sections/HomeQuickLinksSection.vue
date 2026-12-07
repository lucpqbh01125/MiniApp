<script setup>
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { HOME_QUICK_LINKS } from '@/constants'

const { t } = useI18n()

const TONES = ['lg-emerald', 'lg-amber', 'lg-sky', 'lg-gold', 'lg-rose', 'lg-teal']
</script>

<template>
  <nav class="section quick" :aria-label="t('quick.label')">
    <RouterLink
      v-for="(item, idx) in HOME_QUICK_LINKS"
      :key="item.to"
      :to="item.to"
      class="q-tile stagger-in"
      :style="{ '--i': idx }"
    >
      <span class="lg-ico lg-lg" :class="TONES[idx % TONES.length]">
        <BaseIcon :name="item.icon" :size="21" />
      </span>
      <span>{{ t(item.labelKey) }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.quick { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--grid-gap); }
.q-tile {
  display: grid;
  justify-items: center;
  gap: 0.5714rem;
  min-inline-size: 0;
  padding: 0.9286rem 0.4286rem 0.7857rem;
  background: var(--card);
  border: 0.0714rem solid var(--line);
  border-radius: 1.5714rem;
  box-shadow: var(--shadow-sm), var(--neu-inset);
  text-decoration: none;
  color: var(--ink);
  font-size: 0.8686rem;
  font-weight: 680;
  text-align: center;
  transition: transform .18s var(--spring-bounce), border-color .18s, box-shadow .18s;
}
.q-tile:hover {
  transform: translateY(-0.1429rem);
  box-shadow: var(--shadow-md);
}
.q-tile:active { transform: scale(.95); }
.q-tile:hover .lg-ico { transform: scale(1.07); }

@media (max-width: 22.499rem) {
  .q-tile {
    padding: 0.7857rem 0.2857rem 0.6429rem;
    font-size: 0.8114rem;
  }
}
</style>
