<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { BaseButton, BaseIcon, BaseSelect } from '@/components/base'
import { useAsyncAction, useFieldA11y, useI18n, usePhotoUpload, useToast } from '@/composables'
import { AFFECTED_AREAS, CROP_SYMPTOMS, CROPS, LOYALTY_RULES, PHOTO_REJECT_REASONS } from '@/constants'
import { memberService } from '@/services'
import { memberState } from '@/stores'

const { isVi, t } = useI18n()
const { notify } = useToast()
const formEl = ref(null)
let isUnmounted = false
useFieldA11y(formEl)

onBeforeUnmount(() => {
  isUnmounted = true
})

const { photos, maxPhotos, isFull, handleFileChange, removePhoto, clearPhotos } = usePhotoUpload(
  LOYALTY_RULES.maxUploadPhotos,
  {
    onReject(reason) {
      if (reason === PHOTO_REJECT_REASONS.FILE_TOO_LARGE) {
        notify(isVi.value ? 'Ảnh vượt quá 5 MB, vui lòng chọn ảnh nhỏ hơn.' : 'Image exceeds 5 MB limit.', 'error')
      } else {
        notify(isVi.value ? 'Vui lòng chỉ chọn tệp hình ảnh hợp lệ.' : 'Please choose a valid image file.', 'error')
      }
    },
  },
)

const form = reactive({
  crop: memberState.farm.crop,
  stage: memberState.farm.stage,
  symptoms: [],
  affected: '',
  desc: '',
})

const descCount = computed(() => form.desc.trim().length)
const areaOptions = computed(() => AFFECTED_AREAS.map((area) => ({ value: area, label: area })))

const { loading: sending, execute: submit } = useAsyncAction(async () => {
  if (!form.affected) {
    notify(t('cropReport.areaError'), 'error')
    return
  }
  if (!form.symptoms.length) {
    notify(t('cropReport.symptomRequiredToast'), 'error')
    return
  }
  if (descCount.value < LOYALTY_RULES.cropDescMinChars) {
    notify(t('cropReport.descError', { min: LOYALTY_RULES.cropDescMinChars }), 'error')
    return
  }

  try {
    const res = await memberService.submitCropReport({
      crop: form.crop,
      symptoms: [...form.symptoms],
      affected: form.affected,
      desc: form.desc.trim(),
      photos: photos.value.length,
    })

    if (res?.ok) {
      notify(
        res.data?.rewarded
          ? t('cropReport.toastRewarded', { points: LOYALTY_RULES.cropReportPoints })
          : t('cropReport.toastCapReached', { cap: LOYALTY_RULES.cropReportMonthlyCap }),
      )
      if (isUnmounted) return
      clearPhotos()
      Object.assign(form, { symptoms: [], affected: '', desc: '' })
      formEl.value?.reset()
    } else {
      notify(res?.error?.message || t('common.errorLabel'), 'error')
    }
  } catch {
    notify(t('common.errorLabel'), 'error')
  }
})
</script>

<template>
  <form ref="formEl" class="section card card-pad cr-form stagger-in" style="--i: 1" @submit.prevent="submit">
    <!-- Interactive Crop Pills -->
    <fieldset class="field">
      <legend>{{ t('cropReport.cropField') }}</legend>
      <div class="pill-wrap">
        <button
          v-for="item in CROPS"
          :key="item"
          type="button"
          class="sel-pill"
          :class="{ active: form.crop === item }"
          @click="form.crop = item"
        >
          <BaseIcon name="sprout" :size="14" />
          {{ item }}
        </button>
      </div>
    </fieldset>

    <!-- Affected Area -->
    <div class="field">
      <label>{{ t('cropReport.areaField') }}</label>
      <BaseSelect
        v-model="form.affected"
        :options="areaOptions"
        :placeholder="t('cropReport.areaPlaceholder')"
        :aria-label="t('cropReport.areaField')"
      />
    </div>

    <!-- Interactive Symptom Pills -->
    <fieldset class="field">
      <legend>{{ t('cropReport.symptomsLegend') }}</legend>
      <div class="check-grid">
        <label
          v-for="symptom in CROP_SYMPTOMS"
          :key="symptom"
          class="sym-pill"
          :class="{ active: form.symptoms.includes(symptom) }"
        >
          <input v-model="form.symptoms" type="checkbox" :value="symptom" class="visually-hidden" />
          <BaseIcon v-if="form.symptoms.includes(symptom)" name="check" :size="13" />
          <span>{{ symptom }}</span>
        </label>
      </div>
    </fieldset>

    <!-- Description with live counter -->
    <div class="field">
      <div class="row-between">
        <label for="cr-desc">{{ t('cropReport.descField') }}</label>
        <span class="cnt" :class="{ ok: descCount >= LOYALTY_RULES.cropDescMinChars }">
          {{ descCount }}/{{ LOYALTY_RULES.cropDescMinChars }}
        </span>
      </div>
      <span id="cr-desc-hint" class="hint">{{ t('cropReport.descHint') }}</span>
      <textarea
        id="cr-desc"
        v-model="form.desc"
        class="input"
        required
        :minlength="LOYALTY_RULES.cropDescMinChars"
        aria-describedby="cr-desc-hint"
        data-error="cr-desc-err"
      ></textarea>
      <p id="cr-desc-err" class="error-msg">
        <span role="img" :aria-label="t('common.errorLabel')">⚠</span> {{ t('cropReport.descError', { min: LOYALTY_RULES.cropDescMinChars }) }}
      </p>
    </div>

    <!-- iOS Camera Upload Zone -->
    <div class="field">
      <div class="row-between">
        <span class="lbl">{{ t('cropReport.photosLabel') }}</span>
        <span class="cnt" :class="{ ok: photos.length > 0 }">{{ photos.length }}/{{ maxPhotos }}</span>
      </div>
      <label class="upload" :class="{ disabled: isFull }">
        <input
          type="file"
          accept="image/*"
          multiple
          :disabled="isFull"
          class="visually-hidden"
          @change="handleFileChange"
        />
        <span class="lg-ico lg-emerald"><BaseIcon name="camera" :size="20" /></span>
        <span class="up-txt">
          <strong>
            {{
              isFull
                ? isVi
                  ? `Đã chọn đủ ${maxPhotos}/${maxPhotos} ảnh`
                  : `Selected ${maxPhotos}/${maxPhotos} photos`
                : t('cropReport.uploadBtn', { max: maxPhotos })
            }}
          </strong>
          <small class="muted">
            {{
              isFull
                ? isVi
                  ? 'Bấm dấu × trên ảnh nếu muốn đổi ảnh khác'
                  : 'Tap × on a photo to replace it'
                : isVi
                  ? `JPG, PNG · chọn thêm nhiều lần (tối đa ${maxPhotos})`
                  : `JPG, PNG · add multiple times (max ${maxPhotos})`
            }}
          </small>
        </span>
      </label>
      <div v-if="photos.length" class="thumbs">
        <div v-for="(photo, idx) in photos" :key="photo.id || photo.url" class="thumb-item">
          <img :src="photo.url" :alt="photo.name" width="76" height="76" />
          <button
            type="button"
            class="thumb-del"
            :aria-label="isVi ? `Xóa ảnh ${idx + 1}` : `Remove photo ${idx + 1}`"
            @click="removePhoto(idx)"
          >
            <BaseIcon name="close" :size="12" />
          </button>
        </div>
      </div>
    </div>

    <p class="small muted reward-note">
      <BaseIcon name="sparkle" :size="14" />
      {{ t('cropReport.rewardNote', { points: LOYALTY_RULES.cropReportPoints, cap: LOYALTY_RULES.cropReportMonthlyCap }) }}
    </p>

    <BaseButton type="submit" block :loading="sending">
      {{ sending ? t('cropReport.submittingBtn') : t('cropReport.submitBtn') }}
    </BaseButton>
  </form>
</template>

<style scoped>
.cr-form { border-radius: 1.5714rem; display: grid; gap: 1.1429rem; }
.field { margin: 0; }
.lbl { font-weight: 700; font-size: 0.9829rem; }

.pill-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-block-start: 0.2857rem;
}
.sel-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  min-block-size: 2.5714rem;
  min-inline-size: auto;
  padding: 0.4286rem 0.8571rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--input-fill);
  color: var(--ink-2);
  font-size: 0.8914rem;
  font-weight: 680;
  transition: transform .15s var(--spring-bounce), background .18s, color .18s, border-color .18s;
}
.sel-pill:active { transform: scale(.94); }
.sel-pill.active {
  background: var(--green-800);
  border-color: var(--green-800);
  color: var(--c-white);
  box-shadow: 0 0.2857rem 0.7143rem var(--c-forest-a20-18);
}

.check-grid { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-start: 0.2857rem; }
.sym-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  min-block-size: 2.5714rem;
  min-inline-size: auto;
  padding: 0.4286rem 0.8571rem;
  border-radius: 0.8571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--card);
  color: var(--ink-2);
  font-size: 0.8914rem;
  font-weight: 650;
  cursor: pointer;
  transition: transform .15s var(--spring-bounce), background .18s, color .18s, border-color .18s;
}
.sym-pill:active { transform: scale(.95); }
.sym-pill.active {
  background: var(--green-100);
  border-color: var(--green-600);
  color: var(--green-700);
}

.cnt {
  font-size: 0.8229rem;
  font-weight: 750;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}
.cnt.ok { color: var(--green-600); }

.upload {
  position: relative;
  overflow: hidden;
  inline-size: 100%;
  max-inline-size: 100%;
  display: flex;
  align-items: center;
  gap: 0.8571rem;
  border: 0.1071rem dashed var(--line-strong);
  border-radius: 1.2857rem;
  padding: 1rem;
  cursor: pointer;
  background: var(--input-fill);
  transition: border-color .18s, background .18s;
}
.upload:hover { border-color: var(--green-600); background: var(--green-50); }
.upload:has(input:focus-visible) { outline: 0.1786rem solid var(--green-600); }

.upload.disabled { opacity: .62; cursor: not-allowed; }
.up-txt { flex: 1; min-inline-size: 0; display: grid; gap: 0.1429rem; }
.up-txt strong { font-size: 0.96rem; font-weight: 720; color: var(--ink); }
.up-txt small { font-size: 0.8229rem; }

.thumbs { display: flex; gap: 0.7143rem; flex-wrap: wrap; margin-block-start: 0.2857rem; }
.thumb-item { position: relative; inline-size: 5.4286rem; block-size: 5.4286rem; }
.thumb-item img { inline-size: 100%; block-size: 100%; object-fit: cover; border-radius: 0.9286rem; border: 0.0714rem solid var(--line); display: block; }
.thumb-del {
  position: absolute;
  inset-block-start: -0.4286rem;
  inset-inline-end: -0.4286rem;
  inline-size: 1.5714rem;
  block-size: 1.5714rem;
  min-inline-size: 1.5714rem;
  min-block-size: 1.5714rem;
  padding: 0;
  border-radius: 50%;
  border: 0.1429rem solid var(--c-white);
  background: var(--c-sky-7);
  color: var(--c-white);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 0.1429rem 0.4286rem var(--c-black-a28);
}

.reward-note {
  margin: 0;
  display: flex;
  align-items: flex-start;
  gap: 0.4286rem;
  font-size: 0.8686rem;
  color: var(--green-700);
  background: var(--green-50);
  padding: 0.7143rem 0.8571rem;
  border-radius: 0.9286rem;
}
</style>
