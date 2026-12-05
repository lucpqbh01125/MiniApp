<script setup>
import BaseIcon from './BaseIcon.vue'

const model = defineModel({ type: String, default: '' })

defineProps({
  label: { type: String, required: true },
  placeholder: { type: String, default: 'Tìm kiếm…' },
})
</script>

<template>
  <label class="searchbox">
    <span class="visually-hidden">{{ label }}</span>
    <BaseIcon name="search" :size="18" />
    <input
      v-model="model"
      class="input"
      type="search"
      :placeholder="placeholder"
      enterkeyhint="search"
    />
  </label>
</template>
