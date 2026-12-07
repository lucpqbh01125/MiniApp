<script setup>
import { computed } from 'vue'
import { BaseIcon } from '@/components/base'
import { NotificationBell } from '@/components/domain'
import { useI18n, useNavigation } from '@/composables'
import { IMAGE_ASSETS, LOCALES, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { currentTier } from '@/stores'
import { resolvePublicImage } from '@/utils'

const props = defineProps({
  drawerOpen: Boolean,
  notifOpen: Boolean,
  scrolled: Boolean,
})
const emit = defineEmits(['open-drawer', 'open-notifications'])

const { route, goBack } = useNavigation()
const { isVi, locale, t, toggleLocale } = useI18n()

const showScrolledTitle = computed(
  () => props.scrolled && Boolean(route.meta.titleKey) && route.path !== ROUTE_PATHS.HOME,
)

const headerPrimary = computed(() =>
  showScrolledTitle.value ? t(route.meta.titleKey) : STORE_INFO.name,
)

const headerSubtitle = computed(() => {
  if (showScrolledTitle.value) return STORE_INFO.name
  const tierName = t(currentTier.value.nameKey)
  return isVi.value ? `Hội viên ${tierName}` : `${tierName} Member`
})
</script>

<template>
  <header class="topbar" :class="{ scrolled }">
    <div class="topbar-inner">
      <!-- Sub-page iOS 26 Circular Liquid Glass Back Button -->
      <template v-if="route.meta.back">
        <button
          class="glass-orb back-orb"
          type="button"
          :aria-label="t('common.back')"
          @click="goBack()"
        >
          <BaseIcon name="back" :size="18" />
        </button>
        <span class="topbar-title">{{ t(route.meta.titleKey) }}</span>
      </template>

      <!-- Root page iOS 26 Brand Lockup -->
      <RouterLink v-else :to="ROUTE_PATHS.HOME" class="brand">
        <span class="brand-mark">
          <img
            :src="resolvePublicImage(IMAGE_ASSETS.LOGO_HAI)"
            :alt="STORE_INFO.name"
            class="brand-logo"
            width="32"
            height="32"
          />
        </span>
        <span class="brand-copy">
          <span class="brand-name">{{ headerPrimary }}</span>
          <span class="brand-sub">
            <i class="brand-dot" aria-hidden="true"></i>
            <span>{{ headerSubtitle }}</span>
          </span>
        </span>
      </RouterLink>

      <!-- Apple iOS 26 Unified Liquid Glass Control Island -->
      <div class="glass-island">
        <button
          class="island-lang"
          type="button"
          :aria-label="t('common.switchLangLabel')"
          @click="toggleLocale"
        >
          {{ locale === LOCALES.VI ? 'VI' : 'EN' }}
        </button>

        <span class="island-sep" aria-hidden="true"></span>

        <NotificationBell embedded :active="notifOpen" @click="emit('open-notifications')" />

        <span class="island-sep" aria-hidden="true"></span>

        <button
          class="island-menu"
          :class="{ open: drawerOpen }"
          type="button"
          :aria-label="t('common.openMenu')"
          :aria-expanded="drawerOpen"
          @click="emit('open-drawer')"
        >
          <svg width="17" height="14" viewBox="0 0 17 14" fill="none" aria-hidden="true">
            <path d="M1.5 3.5H15.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
            <path d="M5.5 10.5H15.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  inset-block-start: 0;
  z-index: 40;
  background: linear-gradient(180deg, var(--c-emerald-a82-46) 0%, transparent 100%);
  backdrop-filter: saturate(165%) blur(1rem);
  -webkit-backdrop-filter: saturate(165%) blur(1rem);
  color: var(--ink);
  padding-block-start: env(safe-area-inset-top, 0rem);
  transition: background .28s var(--spring), box-shadow .28s var(--spring), backdrop-filter .28s var(--spring);
}
.topbar.scrolled {
  background: var(--c-white-a82);
  backdrop-filter: saturate(210%) blur(2rem);
  -webkit-backdrop-filter: saturate(210%) blur(2rem);
  box-shadow:
    inset 0 -0.0714rem 0 var(--c-forest-a6-16),
    0 0.5714rem 1.7143rem var(--c-forest-a6-16);
}
@media (min-width: 32.5rem) and (min-height: 35rem) {
  .topbar { inset-block-start: 3.1429rem; }
}
.topbar-inner {
  block-size: var(--header-h);
  display: flex;
  align-items: center;
  gap: 0.5714rem;
  padding-inline: max(var(--page-px), var(--safe-left)) max(var(--page-px), var(--safe-right));
}

/* ---------- Brand Lockup ---------- */
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5714rem;
  color: var(--ink);
  text-decoration: none;
  flex: 1 1 auto;
  min-inline-size: 0;
  transition: transform .16s var(--spring-bounce);
}
.brand:active { transform: scale(.97); }
.brand-mark {
  display: grid;
  place-items: center;
  flex: none;
  inline-size: 2.6429rem;
  block-size: 2.6429rem;
  padding: 0.2143rem;
  border-radius: 0.8571rem;
  background: linear-gradient(160deg, var(--c-white) 0%, var(--c-emerald-5) 100%);
  border: 0.0714rem solid var(--c-white-a92);
  box-shadow:
    inset 0 0.0714rem 0 var(--c-white),
    0 0.2857rem 0.8571rem var(--c-emerald-a16-12),
    0 0.0714rem 0.2857rem var(--c-forest-a8-14);
  overflow: hidden;
}
.brand-logo {
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
  display: block;
}
.brand-copy {
  display: grid;
  gap: 0.0714rem;
  min-inline-size: 0;
}
.brand-name {
  font-weight: 820;
  font-size: 1.0743rem;
  letter-spacing: -.024em;
  line-height: 1.15;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.brand-sub {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  font-size: 0.7543rem;
  font-weight: 660;
  line-height: 1.15;
  color: var(--green-700);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.brand-dot {
  inline-size: 0.4286rem;
  block-size: 0.4286rem;
  border-radius: 50%;
  background: var(--c-emerald-3);
  box-shadow: 0 0 0 0.1429rem var(--c-emerald-a22-34);
  flex: none;
}

/* ---------- Sub-page Circular Liquid Glass Back Button ---------- */
.glass-orb {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex: none;
  inline-size: 2.5714rem;
  block-size: 2.5714rem;
  min-inline-size: 2.5714rem;
  min-block-size: 2.5714rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--c-white-a92);
  background: linear-gradient(180deg, var(--c-white-a92) 0%, var(--c-white-a78) 100%);
  backdrop-filter: saturate(200%) blur(1.4286rem);
  -webkit-backdrop-filter: saturate(200%) blur(1.4286rem);
  color: var(--ink);
  box-shadow:
    inset 0 0.0714rem 0 var(--c-white),
    0 0.2857rem 0.9286rem var(--c-forest-a8-14),
    0 0.0714rem 0.2143rem var(--c-forest-a5-39);
  transition: transform .16s var(--spring-bounce), background .18s;
}
.glass-orb:active { transform: scale(.88); }

.topbar-title {
  font-weight: 800;
  font-size: 1.0743rem;
  letter-spacing: -.022em;
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- Apple iOS 26 Unified Liquid Glass Control Island ---------- */
.glass-island {
  margin-inline-start: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.1429rem;
  padding: 0.2143rem;
  border-radius: 71.3571rem;
  background: linear-gradient(180deg, var(--c-white-a92) 0%, var(--c-white-a78) 100%);
  backdrop-filter: saturate(200%) blur(1.7143rem);
  -webkit-backdrop-filter: saturate(200%) blur(1.7143rem);
  border: 0.0714rem solid var(--c-white-a94);
  box-shadow:
    inset 0 0.0714rem 0 var(--c-white),
    0 0.3571rem 1.1429rem var(--c-forest-a10-15),
    0 0.0714rem 0.2857rem var(--c-forest-a5-39);
  flex: none;
}

.island-lang {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 2.3571rem;
  block-size: 2.2857rem;
  min-block-size: 2.2857rem;
  padding-inline: 0.5714rem;
  border: 0;
  border-radius: 71.3571rem;
  background: var(--c-forest-a5-39);
  color: var(--ink);
  font-size: 0.7771rem;
  font-weight: 800;
  letter-spacing: .04em;
  line-height: 1;
  transition: transform .15s var(--spring-bounce), background .18s, color .18s;
}
.island-lang:hover { background: var(--green-50); color: var(--green-700); }
.island-lang:active { transform: scale(.88); }

.island-sep {
  inline-size: 0.0714rem;
  block-size: 1.0714rem;
  border-radius: 71.3571rem;
  background: var(--c-forest-a10-15);
  flex: none;
}

.island-menu {
  position: relative;
  display: inline-grid;
  place-items: center;
  inline-size: 2.2857rem;
  block-size: 2.2857rem;
  min-inline-size: 2.2857rem;
  min-block-size: 2.2857rem;
  padding: 0;
  border: 0;
  border-radius: 71.3571rem;
  background: transparent;
  color: var(--ink);
  transition: transform .16s var(--spring-bounce), background .18s, color .18s;
}
.island-menu:hover { background: var(--c-forest-a5-39); }
.island-menu.open { background: var(--green-100); color: var(--green-700); }
.island-menu:active { transform: scale(.88); }
</style>
