<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useEscapeKey } from '@/composables/useEscapeKey'
import BaseIcon from './BaseIcon.vue'

const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  options: { type: Array, required: true },
  placeholder: { type: String, default: '' },
  ariaLabel: { type: String, default: '' },
  align: { type: String, default: 'start' },
})

const open = ref(false)
const rootEl = ref(null)

const safeOptions = computed(() => (Array.isArray(props.options) ? props.options : []))

const currentLabel = computed(() => {
  const found = safeOptions.value.find((option) => option.value === model.value)
  return found ? found.label : props.placeholder
})

function toggle() {
  open.value = !open.value
}

function selectOption(selectedValue) {
  model.value = selectedValue
  open.value = false
}

function onDocClick(pointerEvent) {
  if (open.value && rootEl.value && !rootEl.value.contains(pointerEvent.target)) {
    open.value = false
  }
}

useEscapeKey(() => open.value, () => {
  open.value = false
})

onMounted(() => {
  document.addEventListener('pointerdown', onDocClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocClick)
})
</script>

<template>
  <div ref="rootEl" class="b-select" :class="{ open }">
    <button
      type="button"
      class="sel-trigger"
      :aria-label="ariaLabel || currentLabel"
      aria-haspopup="listbox"
      :aria-expanded="open"
      @click="toggle"
    >
      <span
        class="sel-text"
        :class="{ placeholder: (model === '' || model === null || model === undefined) && placeholder && currentLabel === placeholder }"
      >
        {{ currentLabel }}
      </span>
      <BaseIcon name="chevron" :size="14" class="sel-chev" />
    </button>

    <Transition name="sel-pop">
      <ul
        v-if="open"
        role="listbox"
        class="sel-menu"
        :class="{ 'align-end': align === 'end' }"
        :aria-label="ariaLabel"
      >
        <li v-for="option in safeOptions" :key="String(option.value)" role="none">
          <button
            type="button"
            role="option"
            class="sel-opt"
            :aria-selected="option.value === model"
            :class="{ active: option.value === model }"
            @click="selectOption(option.value)"
          >
            <span class="opt-lbl">{{ option.label }}</span>
            <BaseIcon v-if="option.value === model" name="check" :size="15" class="opt-chk" />
          </button>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.b-select {
  position: relative;
  inline-size: 100%;
  min-inline-size: 0;
}
.sel-trigger {
  inline-size: 100%;
  min-block-size: 3rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  padding: 0.6429rem 0.8571rem;
  border-radius: 1rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--card);
  color: var(--ink);
  font-size: 0.96rem;
  font-weight: 620;
  text-align: start;
  box-shadow: var(--shadow-sm);
  transition: border-color .18s, box-shadow .18s, transform .14s var(--spring);
}
.sel-trigger:active { transform: scale(.985); }
.b-select.open .sel-trigger {
  border-color: var(--green-600);
  box-shadow: 0 0 0 0.2143rem var(--c-emerald-a14-1);
}
.sel-text {
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sel-text.placeholder { color: var(--ink-3); font-weight: 500; }
.sel-chev {
  flex: none;
  color: var(--ink-3);
  transform: rotate(90deg);
  transition: transform .2s var(--spring), color .18s;
}
.b-select.open .sel-chev {
  transform: rotate(-90deg);
  color: var(--green-600);
}

.sel-menu {
  position: absolute;
  inset-block-start: calc(100% + 0.4286rem);
  inset-inline-start: 0;
  z-index: 60;
  min-inline-size: 100%;
  max-inline-size: min(20rem, calc(100vw - 2 * var(--page-px)));
  max-block-size: min(18rem, 48dvh);
  overflow-y: auto;
  list-style: none;
  margin: 0;
  padding: 0.4286rem;
  border-radius: 1.2857rem;
  background: var(--c-white-a96);
  backdrop-filter: saturate(180%) blur(1.4286rem);
  -webkit-backdrop-filter: saturate(180%) blur(1.4286rem);
  border: 0.0714rem solid var(--line-strong);
  box-shadow: 0 1rem 2.5714rem var(--c-forest-a16-1), 0 0.1429rem 0.5714rem var(--c-forest-a6-2);
  display: grid;
  gap: 0.1429rem;
  scrollbar-width: none;
}
.sel-menu.align-end {
  inset-inline-start: auto;
  inset-inline-end: 0;
}
.sel-menu::-webkit-scrollbar { display: none; }

.sel-opt {
  inline-size: 100%;
  min-block-size: 2.7143rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
  padding: 0.5714rem 0.7857rem;
  border: 0;
  border-radius: 0.8571rem;
  background: transparent;
  color: var(--ink);
  font-size: 0.96rem;
  font-weight: 580;
  text-align: start;
  transition: background .14s, color .14s;
}
.sel-opt:hover { background: var(--input-fill); }
.sel-opt.active {
  background: var(--green-50);
  color: var(--green-700);
  font-weight: 720;
}
.opt-lbl {
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.opt-chk { flex: none; color: var(--green-600); }

@media (prefers-reduced-motion: no-preference) {
  .sel-pop-enter-active,
  .sel-pop-leave-active {
    transition: opacity .16s var(--spring), transform .18s var(--spring);
    transform-origin: top center;
  }
  .sel-pop-enter-from,
  .sel-pop-leave-to {
    opacity: 0;
    transform: translateY(-0.4286rem) scale(.97);
  }
}
</style>
