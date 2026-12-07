<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { BaseIcon } from '@/components/base'
import { useI18n } from '@/composables'
import { BOTTOM_TABS } from '@/constants'

const route = useRoute()
const { t } = useI18n()
const activeTab = computed(() => route.meta.tab)
const activeIndex = computed(() =>
  BOTTOM_TABS.findIndex((tab) => tab.key === activeTab.value),
)
</script>

<template>
  <nav class="bottom-nav" :aria-label="t('nav.bottomAria')">
    <div class="dock-pill">
      <div class="tab-row">
        <span
          v-if="activeIndex >= 0"
          class="dock-lens"
          :style="{ '--tab-idx': activeIndex }"
          aria-hidden="true"
        ></span>

        <RouterLink
          v-for="tab in BOTTOM_TABS"
          :key="tab.to"
          :to="tab.to"
          class="dock-tab"
          :class="{ on: activeTab === tab.key }"
          :aria-current="activeTab === tab.key ? 'page' : undefined"
        >
          <span class="tab-ico"><BaseIcon :name="tab.icon" :size="19" /></span>
          <span class="tab-lbl">{{ t(tab.labelKey) }}</span>
        </RouterLink>
      </div>
    </div>
    <span class="home-indicator" aria-hidden="true"></span>
  </nav>
</template>

<style scoped>
/* ---------- iOS 26 Floating Liquid Glass Dock ---------- */
.bottom-nav {
  position: fixed;
  inset-inline: 0;
  inset-block-end: 0;
  z-index: 40;
  pointer-events: none;
  padding:
    0.4286rem
    max(0.8571rem, var(--safe-right))
    max(0.7143rem, var(--safe-bottom))
    max(0.8571rem, var(--safe-left));
  background: linear-gradient(180deg, transparent 0%, var(--c-emerald-a82-46) 44%, var(--bg) 86%);
}
@media (min-width: 32.5rem) and (min-height: 35rem) {
  .bottom-nav {
    position: sticky;
    inset-block-end: 0;
    margin-block-start: calc(-1 * var(--bottom-h));
    padding: 0.4286rem 0.8571rem 0.5rem;
  }
}

.dock-pill {
  pointer-events: auto;
  padding: 0.3214rem;
  border-radius: 71.3571rem;
  background: linear-gradient(180deg, var(--c-white-a90) 0%, var(--c-white-a78) 100%);
  backdrop-filter: saturate(220%) blur(2.1429rem);
  -webkit-backdrop-filter: saturate(220%) blur(2.1429rem);
  border: 0.0714rem solid var(--c-white-a94);
  box-shadow:
    inset 0 0.0714rem 0 var(--c-white),
    inset 0 -0.0714rem 0 var(--c-forest-a6-16),
    0 0.8571rem 2.2857rem var(--c-forest-a14-36),
    0 0.2143rem 0.6429rem var(--c-forest-a8-14);
}

.tab-row {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: center;
  isolation: isolate;
}

/* Sliding Liquid Glass Lens that physically glides between tabs */
.dock-lens {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  inline-size: 20%;
  border-radius: 71.3571rem;
  background: linear-gradient(160deg, var(--c-emerald-5) 0%, var(--c-emerald-4) 100%);
  border: 0.0714rem solid var(--c-emerald-a22-16);
  box-shadow:
    inset 0 0.0714rem 0 var(--c-white),
    0 0.2857rem 0.8571rem var(--c-emerald-a16-12);
  transform: translateX(calc(var(--tab-idx, 0) * 100%));
  transition: transform .36s var(--spring-bounce);
  z-index: 0;
  pointer-events: none;
}

.dock-tab {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.1429rem;
  min-inline-size: 0;
  min-block-size: 3.3571rem;
  padding: 0.2857rem 0.1429rem;
  border-radius: 71.3571rem;
  text-decoration: none;
  color: var(--ink-3);
  font-size: 0.7086rem;
  font-weight: 620;
  letter-spacing: -.012em;
  transition: color .2s var(--spring), transform .16s var(--spring-bounce);
}
.dock-tab:hover:not(.on) {
  color: var(--ink-2);
}
.dock-tab:active {
  transform: scale(.92);
}

.tab-ico {
  display: grid;
  place-items: center;
  inline-size: 1.5714rem;
  block-size: 1.5714rem;
  transition: transform .26s var(--spring-bounce), color .2s var(--spring);
}
.tab-lbl {
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-inline-size: 100%;
}

.dock-tab.on {
  color: var(--green-700);
  font-weight: 780;
}
.dock-tab.on .tab-ico {
  color: var(--green-600);
  transform: translateY(-0.0714rem) scale(1.08);
}

.home-indicator { display: none; }
@media (min-width: 32.5rem) and (min-height: 35rem) {
  .home-indicator {
    display: block;
    inline-size: 9.2857rem;
    block-size: 0.3214rem;
    border-radius: 71.3571rem;
    background: var(--ink);
    opacity: .2;
    margin: 0.5rem auto 0;
  }
}
@media (max-width: 23.375rem) {
  .dock-tab {
    font-size: 0.6857rem;
    min-block-size: 3.1429rem;
  }
}
@media (max-width: 22.499rem) {
  .bottom-nav {
    padding-inline: max(0.5714rem, var(--safe-left)) max(0.5714rem, var(--safe-right));
  }
  .dock-pill {
    padding: 0.25rem;
  }
  .dock-tab {
    font-size: 0.6514rem;
    padding-inline: 0.0714rem;
  }
}
@media (max-height: 46.5rem) and (max-width: 32.499rem), (max-height: 34.999rem) {
  .dock-tab {
    min-block-size: 3rem;
    padding-block: 0.2143rem;
  }
}
</style>
