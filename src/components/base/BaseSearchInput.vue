<script setup>
import { computed } from 'vue'
import { useI18n } from '@/composables'
import BaseIcon from './BaseIcon.vue'

const model = defineModel({ type: String, default: '' })

const props = defineProps({
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
})

const { isVi } = useI18n()
const resolvedPlaceholder = computed(() => props.placeholder || (isVi.value ? 'Tìm kiếm…' : 'Search…'))
</script>

<template>
  <label class="searchbox">
    <span class="visually-hidden">{{ label }}</span>
    <BaseIcon name="search" :size="18" />
    <input
      v-model="model"
      class="input"
      type="search"
      :placeholder="resolvedPlaceholder"
      enterkeyhint="search"
    />
  </label>
</template>
