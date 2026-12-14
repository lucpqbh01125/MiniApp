<script setup>
import { computed, useAttrs } from 'vue'
import BaseIcon from './BaseIcon.vue'

const SAFE_HREF_PATTERN = /^(https?:|tel:|mailto:|\/|#)/i

const attrs = useAttrs()

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (variant) => ['primary', 'secondary', 'ghost', 'danger'].includes(variant),
  },
  size: {
    type: String,
    default: 'md',
    validator: (size) => ['md', 'sm'].includes(size),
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

const safeHref = computed(() => {
  const raw = typeof props.href === 'string' ? props.href.trim() : ''
  return raw && SAFE_HREF_PATTERN.test(raw) ? raw : null
})

const safeRel = computed(() => {
  if (attrs.target === '_blank') {
    return typeof attrs.rel === 'string' && attrs.rel.trim() ? attrs.rel : 'noopener noreferrer'
  }
  return attrs.rel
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
  <a v-else-if="safeHref" :href="safeHref" :rel="safeRel" :class="classes">
    <BaseIcon v-if="icon" :name="icon" :size="iconSize" />
    <slot />
  </a>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <BaseIcon v-if="icon && !loading" :name="icon" :size="iconSize" />
    <slot />
  </button>
</template>
