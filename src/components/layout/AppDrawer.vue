<script setup>
import { BaseIcon, BaseTabs } from '@/components/base'
import { useEscapeKey, useI18n } from '@/composables'
import { DRAWER_GROUPS } from '@/constants'

const props = defineProps({
  open: Boolean,
})
const emit = defineEmits(['close'])

const { localeModel, localeOptions, t } = useI18n()

const ICON_TONES = {
  store: 'lg-slate',
  grid: 'lg-emerald',
  book: 'lg-teal',
  calendar: 'lg-sky',
  star: 'lg-gold',
  coin: 'lg-emerald',
  gift: 'lg-amber',
  sprout: 'lg-teal',
  camera: 'lg-rose',
  users: 'lg-indigo',
  user: 'lg-sky',
}

useEscapeKey(() => props.open, () => emit('close'))
</script>

<template>
  <Transition name="ios-sheet">
    <div
      v-if="open"
      class="shell-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="t('common.menu')"
      @click.self="emit('close')"
    >
      <section class="shell-sheet-panel d-panel">
        <span class="shell-sheet-handle" aria-hidden="true"></span>

        <header class="d-head">
          <h2>{{ t('common.menu') }}</h2>
          <button type="button" class="icon-btn" :aria-label="t('common.close')" @click="emit('close')">
            <BaseIcon name="close" :size="18" />
          </button>
        </header>

        <div class="d-scroll">
          <div class="lang-box">
            <span class="eyebrow">{{ t('common.language') }}</span>
            <BaseTabs v-model="localeModel" :items="localeOptions" :label="t('common.language')" />
          </div>

          <div v-for="group in DRAWER_GROUPS" :key="group.titleKey" class="drawer-group">
            <p class="eyebrow">{{ t(group.titleKey) }}</p>
            <nav :aria-label="t(group.titleKey)" class="list">
              <RouterLink
                v-for="link in group.links"
                :key="link.to"
                :to="link.to"
                class="list-row"
                @click="emit('close')"
              >
                <span class="lg-ico lg-sm" :class="ICON_TONES[link.icon] || 'lg-emerald'">
                  <BaseIcon :name="link.icon" :size="18" />
                </span>
                <span class="grow"><strong>{{ t(link.labelKey) }}</strong></span>
                <BaseIcon name="chevron" :size="15" class="chev" />
              </RouterLink>
            </nav>
          </div>
        </div>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.d-panel {
  block-size: var(--sheet-h-drawer);
  min-block-size: var(--sheet-h-drawer);
  max-block-size: var(--sheet-h-drawer);
}
.d-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
  padding: 0.4286rem 1rem 0.5714rem 1.2857rem;
  border-block-end: 0.0714rem solid var(--line);
  flex: none;
}
.d-head h2 { font-size: 1.2343rem; font-weight: 800; }

.d-scroll {
  flex: 1;
  min-block-size: 0;
  overflow-y: auto;
  padding: 0.8571rem 1.2857rem 1.4286rem;
  scrollbar-width: none;
}
.d-scroll::-webkit-scrollbar { display: none; }

.lang-box {
  display: grid;
  gap: 0.4286rem;
  margin-block-end: 1.1429rem;
}
.drawer-group + .drawer-group { margin-block-start: 1.1429rem; }
.chev { color: var(--ink-3); flex: none; }
</style>
