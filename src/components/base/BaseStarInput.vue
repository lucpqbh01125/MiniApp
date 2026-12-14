<script setup>
import { useId } from 'vue'
import { useI18n } from '@/composables'
import { STAR_LABEL_KEYS } from '@/constants'

const model = defineModel({ type: Number, default: 0 })

defineProps({
  legend: { type: String, default: '' },
  required: Boolean,
})

const { t } = useI18n()
const groupName = useId()
</script>

<template>
  <fieldset class="star-input">
    <legend>{{ legend || t('reviews.ratingLegend') }}</legend>
    <div class="row-stars">
      <label v-for="star in 5" :key="star" :class="{ on: star <= model }">
        <input
          class="visually-hidden"
          type="radio"
          :name="groupName"
          :value="star"
          :required="required"
          :checked="model === star"
          @change="model = star"
        />
        <span aria-hidden="true">★</span>
        <span class="visually-hidden">{{ t('stars.starOption', { n: star, label: t(STAR_LABEL_KEYS[star - 1]) }) }}</span>
      </label>
      <span class="star-text" aria-hidden="true">
        {{ model ? t(STAR_LABEL_KEYS[model - 1]) : t('stars.unselected') }}
      </span>
    </div>
  </fieldset>
</template>

<style scoped>
.star-input legend { font-weight: 700; font-size: 1.0057rem; margin-block-end: 0.4286rem; }
.row-stars { display: flex; align-items: center; flex-wrap: wrap; gap: 0.1429rem; }
label { position: relative; display: inline-grid; place-items: center; inline-size: 2.8571rem; block-size: 2.8571rem; font-size: 2.1714rem; color: var(--c-neutral-1); cursor: pointer; border-radius: 0.7143rem; }
label.on { color: var(--gold); }
label:has(input:focus-visible) { outline: 0.2143rem solid var(--gold); outline-offset: 0.0714rem; }
.star-text { margin-inline-start: 0.5714rem; font-weight: 650; color: var(--ink-2); }
</style>
