<script setup>
import { computed } from 'vue'
import BaseIcon from './BaseIcon.vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'secondary', 'ghost', 'danger'].includes(v),
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['md', 'sm'].includes(v),
  },
  type: { type: String, default: 'button' },
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  icon: { type: String, default: '' },
  iconSize: { type: Number, default: 18 },
  block: Boolean,
  disabled: Boolean,
  loading: Boolean,
})

const classes = computed(() => [
  'btn',
  props.variant !== 'primary' && `btn-${props.variant}`,
  props.size === 'sm' && 'btn-sm',
  props.block && 'btn-block',
])
</script>

<template>
  <RouterLink v-if="to" :to="to" :class="classes">
    <BaseIcon v-if="icon" :name="icon" :size="iconSize" />
    <slot />
  </RouterLink>
  <a v-else-if="href" :href="href" :class="classes">
    <BaseIcon v-if="icon" :name="icon" :size="iconSize" />
    <slot />
  </a>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <BaseIcon v-if="icon && !loading" :name="icon" :size="iconSize" />
    <slot />
  </button>
</template>
