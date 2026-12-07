<script setup>
import { computed, reactive, ref } from 'vue'
import { BaseBadge, BaseButton, BaseNotice, BaseSelect } from '@/components/base'
import { useAsyncAction, useFieldA11y, useI18n, useToast } from '@/composables'
import { APP_LIMITS, CROPS, FARM_NEEDS, FARM_STAGES, LOYALTY_RULES, PROVINCES } from '@/constants'
import { memberService } from '@/services'
import { memberState } from '@/stores'
import { calcSurveyPoints, isFullSurvey } from '@/utils'

const { t } = useI18n()
const { notify } = useToast()
const formEl = ref(null)
useFieldA11y(formEl)

const form = reactive({
  ...memberState.farm,
  needs: [...(memberState.farm.needs || [])],
  agreePhoto: Boolean(memberState.farm.agreePhoto),
})

const full = computed(() => isFullSurvey(form))
const expectedPoints = computed(() => calcSurveyPoints(form))
const cropOptions = computed(() => CROPS.map((item) => ({ value: item, label: item })))
const provinceOptions = computed(() => PROVINCES.map((item) => ({ value: item, label: item })))
const stageOptions = computed(() => FARM_STAGES.map((item) => ({ value: item, label: item })))

const { loading: saving, execute: submit } = useAsyncAction(async () => {
  try {
    const res = await memberService.saveFarmSurvey({
      crop: form.crop,
      area: form.area,
      province: form.province,
      stage: form.stage,
      nextPurchase: form.nextPurchase,
      needs: [...form.needs],
      agreePhoto: form.agreePhoto,
    })
    if (res?.ok) {
      const awarded = res.data?.points || 0
      notify(
        awarded > 0
          ? t('farm.savedToast', { points: awarded })
          : t('common.saved'),
      )
    } else {
      notify(res?.error?.message || t('common.errorLabel'), 'error')
    }
  } catch {
    notify(t('common.errorLabel'), 'error')
  }
})
</script>

<template>
  <form ref="formEl" class="section card card-pad" @submit.prevent="submit">
    <h2 class="h2">{{ t('farm.surveyTitle') }}</h2>

    <BaseNotice icon="gift" class="survey-note">
      {{
        t('farm.surveyNote', {
          basic: LOYALTY_RULES.surveyBasicPoints,
          full: LOYALTY_RULES.surveyFullPoints,
          minNeeds: LOYALTY_RULES.surveyMinNeedsForFull,
        })
      }}
    </BaseNotice>

    <div class="field">
      <label>{{ t('farm.cropField') }}</label>
      <BaseSelect v-model="form.crop" :options="cropOptions" :aria-label="t('farm.cropField')" />
    </div>

    <div class="field">
      <label for="fm-area">{{ t('farm.areaField') }}</label>
      <input
        id="fm-area"
        v-model.number="form.area"
        class="input"
        type="number"
        inputmode="decimal"
        :min="APP_LIMITS.farmAreaMinHa"
        :max="APP_LIMITS.farmAreaMaxHa"
        step="0.1"
        required
        data-error="fm-area-err"
      />
      <p id="fm-area-err" class="error-msg">
        <span role="img" :aria-label="t('common.errorLabel')">⚠</span> {{ t('farm.areaError') }}
      </p>
    </div>

    <div class="field">
      <label>{{ t('farm.provinceField') }}</label>
      <BaseSelect v-model="form.province" :options="provinceOptions" :aria-label="t('farm.provinceField')" />
    </div>

    <div class="field">
      <label>{{ t('farm.stageField') }}</label>
      <BaseSelect v-model="form.stage" :options="stageOptions" :aria-label="t('farm.stageField')" />
    </div>

    <fieldset class="field">
      <legend>{{ t('farm.needsLegend') }}</legend>
      <div class="check-grid">
        <label
          v-for="item in FARM_NEEDS"
          :key="item"
          class="need-pill"
          :class="{ active: form.needs.includes(item) }"
        >
          <input v-model="form.needs" type="checkbox" :value="item" class="visually-hidden" />
          <span class="np-dot" aria-hidden="true">✓</span>
          <span>{{ item }}</span>
        </label>
      </div>
    </fieldset>

    <div class="field">
      <label for="fm-next">{{ t('farm.nextPurchaseField') }}</label>
      <input id="fm-next" v-model="form.nextPurchase" class="input" type="month" />
    </div>

    <label class="check-pill agree">
      <input v-model="form.agreePhoto" type="checkbox" />
      <span>{{ t('farm.agreePhoto') }}</span>
    </label>

    <div class="row-between foot">
      <BaseBadge :tone="full ? 'gold' : 'gray'">
        {{ full ? t('farm.badgeFull', { points: expectedPoints }) : t('farm.badgeBasic', { points: expectedPoints }) }}
      </BaseBadge>
      <BaseButton type="submit" size="sm" :loading="saving">
        {{ saving ? t('farm.savingBtn') : t('farm.saveBtn') }}
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.h2 { font-size: 1.1429rem; }
.survey-note { margin-block: 0.7143rem 1rem; }
.agree { border-radius: 1rem; padding: 0.7143rem 0.8571rem; inline-size: 100%; }
.foot { margin-block-start: 1rem; flex-wrap: wrap; }
.need-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.4286rem;
  min-block-size: 2.5714rem;
  min-inline-size: auto;
  padding: 0.4286rem 0.9286rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--card);
  color: var(--ink-2);
  font-size: 0.9143rem;
  font-weight: 640;
  cursor: pointer;
  transition: transform .15s var(--spring-bounce), background .18s, color .18s, border-color .18s, box-shadow .18s;
}
.need-pill:active { transform: scale(.95); }
.np-dot {
  inline-size: 1.1429rem;
  block-size: 1.1429rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 0.7314rem;
  font-weight: 900;
  background: var(--input-fill);
  color: transparent;
  transition: background .18s, color .18s;
}
.need-pill.active {
  background: linear-gradient(135deg, var(--c-emerald-5) 0%, var(--c-emerald-4) 100%);
  border-color: var(--c-emerald-1);
  color: var(--c-forest-1);
  font-weight: 740;
  box-shadow: 0 0.2857rem 0.8571rem -0.2143rem var(--c-emerald-a28-19);
}
.need-pill.active .np-dot {
  background: linear-gradient(135deg, var(--c-emerald-2), var(--c-teal-1));
  color: var(--c-white);
}
</style>
