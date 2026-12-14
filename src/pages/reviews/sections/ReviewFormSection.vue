<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { BaseButton, BaseIcon, BaseNotice, BaseSelect, BaseStarInput } from '@/components/base'
import { ProductArt } from '@/components/domain'
import {
  useAsyncAction,
  useI18n,
  useNavigation,
  usePhotoUpload,
  useToast,
} from '@/composables'
import { CROPS, LOYALTY_RULES, PHOTO_REJECT_REASONS, ROUTE_PATHS } from '@/constants'
import { productService, reviewService } from '@/services'
import { memberState } from '@/stores'

const { route, router } = useNavigation()
const { isVi, t } = useI18n()
const { notify } = useToast()
let isUnmounted = false

onBeforeUnmount(() => {
  isUnmounted = true
})

const { photos, maxPhotos, isFull, handleFileChange, removePhoto } = usePhotoUpload(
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
const products = productService.getAll()
const initialProductId = products.some((productItem) => productItem.id === route.query.sp)
  ? route.query.sp
  : products[0]?.id || ''

const productOptions = computed(() =>
  products.map((item) => ({ value: item.id, label: item.name })),
)

const form = reactive({
  productId: initialProductId,
  rating: 5,
  crop: memberState.farm.crop || CROPS[0],
  usedDays: LOYALTY_RULES.reviewDefaultUsedDays,
  text: '',
  agree: true,
})

const product = computed(() => productService.getById(form.productId))
const isNewProduct = computed(() => productService.isNewProduct(product.value))
const reviewRewardPts = computed(() =>
  isNewProduct.value ? LOYALTY_RULES.newProductReviewPoints : LOYALTY_RULES.standardReviewPoints,
)
const alreadyRewardedProduct = computed(() =>
  Array.isArray(memberState.rewardedReviewProductIds) &&
  memberState.rewardedReviewProductIds.includes(form.productId),
)
const minDays = computed(() =>
  isNewProduct.value ? LOYALTY_RULES.newProductMinUsedDays : LOYALTY_RULES.standardReviewMinUsedDays,
)
const ratingError = ref(false)
const textCount = computed(() => form.text.trim().length)

watch(minDays, (min) => {
  if (Number(form.usedDays) < min) form.usedDays = min
})

const { loading: sending, execute: submit } = useAsyncAction(async () => {
  if (!form.productId) {
    notify(t('reviews.productError'), 'error')
    return
  }
  if (!form.rating) {
    ratingError.value = true
    notify(t('reviews.ratingError'), 'error')
    return
  }
  const usedDaysNum = Number(form.usedDays)
  if (
    !Number.isInteger(usedDaysNum) ||
    usedDaysNum < minDays.value ||
    usedDaysNum > LOYALTY_RULES.reviewMaxUsedDays
  ) {
    notify(t('reviews.daysError', { min: minDays.value }), 'error')
    return
  }
  if (textCount.value < LOYALTY_RULES.reviewMinChars) {
    notify(t('reviews.textError', { min: LOYALTY_RULES.reviewMinChars }), 'error')
    return
  }
  if (!form.agree) {
    notify(t('reviews.agreeLabel'), 'error')
    return
  }

  try {
    const res = await reviewService.submitReview({
      productId: form.productId,
      productName: product.value?.name || '',
      rating: form.rating,
      text: form.text.trim(),
      crop: form.crop,
      usedDays: form.usedDays,
      isNewProduct: isNewProduct.value,
    })

    if (res?.ok) {
      const awardedPoints = res.data?.awardedPoints || 0
      notify(
        awardedPoints > 0
          ? isVi.value
            ? `Cảm ơn bạn! Đã cộng ngay +${awardedPoints} điểm đánh giá sản phẩm.`
            : `Thank you! Earned +${awardedPoints} product review points.`
          : t('reviews.submittedNormal'),
      )
      if (!isUnmounted) router.push(ROUTE_PATHS.REVIEWS)
    } else {
      notify(res?.error?.message || t('common.errorLabel'), 'error')
    }
  } catch {
    notify(t('common.errorLabel'), 'error')
  }
})
</script>

<template>
  <form class="section card card-pad rv-form" novalidate @submit.prevent="submit">
    <div class="field">
      <label>{{ t('reviews.productField') }}</label>
      <BaseSelect
        v-model="form.productId"
        :options="productOptions"
        :placeholder="t('reviews.productPlaceholder')"
        :aria-label="t('reviews.productField')"
      />
    </div>

    <div v-if="product" class="picked">
      <ProductArt :image="product.image" :tint="product.tint" ratio="1 / 1" class="mini" />
      <div class="grow">
        <strong>{{ product.name }}</strong>
        <p class="small muted">{{ product.category }}</p>
      </div>
    </div>

    <BaseNotice icon="gift" class="new-note">
      <template v-if="alreadyRewardedProduct">
        {{
          isVi
            ? 'Bạn đã nhận thưởng đánh giá cho sản phẩm này (vẫn có thể gửi thêm nhận xét mới).'
            : 'You already earned review points for this product (you can still post another review).'
        }}
      </template>
      <template v-else>
        <template v-if="isVi">
          Gửi đánh giá sản phẩm hợp lệ nhận ngay <strong>+{{ reviewRewardPts }} điểm khả dụng</strong>!
        </template>
        <template v-else>
          Submit a valid review to earn <strong>+{{ reviewRewardPts }} available points</strong>!
        </template>
      </template>
    </BaseNotice>

    <div class="field">
      <BaseStarInput v-model="form.rating" :legend="t('reviews.ratingLegend')" @update:model-value="ratingError = false" />
      <p v-if="ratingError" class="err-inline" role="alert">
        <span role="img" :aria-label="t('common.errorLabel')">⚠</span> {{ t('reviews.ratingError') }}
      </p>
    </div>

    <fieldset class="field">
      <legend>{{ t('reviews.cropField') }}</legend>
      <div class="pill-wrap">
        <button
          v-for="item in CROPS"
          :key="item"
          type="button"
          class="sel-pill"
          :class="{ active: form.crop === item }"
          @click="form.crop = item"
        >
          <BaseIcon name="sprout" :size="13" />
          {{ item }}
        </button>
      </div>
    </fieldset>

    <div class="field">
      <label for="rv-days">{{ t('reviews.daysField') }}</label>
      <span id="rv-days-hint" class="hint">{{ t('reviews.daysHint', { days: LOYALTY_RULES.newProductMinUsedDays }) }}</span>
      <input
        id="rv-days"
        v-model.number="form.usedDays"
        class="input"
        type="number"
        inputmode="numeric"
        :min="minDays"
        :max="LOYALTY_RULES.reviewMaxUsedDays"
        aria-describedby="rv-days-hint"
      />
    </div>

    <div class="field">
      <div class="row-between">
        <label for="rv-text">{{ t('reviews.textField') }}</label>
        <span class="cnt" :class="{ ok: textCount >= LOYALTY_RULES.reviewMinChars }">
          {{ textCount }}/{{ LOYALTY_RULES.reviewMinChars }}
        </span>
      </div>
      <span id="rv-text-hint" class="hint">
        {{ t('reviews.textHint', { min: LOYALTY_RULES.reviewMinChars, max: LOYALTY_RULES.reviewMaxChars }) }}
      </span>
      <textarea
        id="rv-text"
        v-model="form.text"
        class="input"
        :maxlength="LOYALTY_RULES.reviewMaxChars"
        :placeholder="t('reviews.textHint', { min: LOYALTY_RULES.reviewMinChars, max: LOYALTY_RULES.reviewMaxChars })"
        aria-describedby="rv-text-hint"
      ></textarea>
    </div>

    <div class="field">
      <div class="row-between">
        <span class="lbl">
          {{ t('reviews.photosLabel') }}
          <span class="muted">{{ t('reviews.photosMax', { max: maxPhotos }) }}</span>
        </span>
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
        <span class="lg-ico lg-sm lg-emerald"><BaseIcon name="camera" :size="18" /></span>
        <span>
          {{
            isFull
              ? isVi
                ? `Đã chọn đủ ${maxPhotos}/${maxPhotos} ảnh`
                : `Selected ${maxPhotos}/${maxPhotos} photos`
              : t('reviews.uploadBtn')
          }}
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

    <label class="check-pill agree">
      <input v-model="form.agree" type="checkbox" />
      <span>{{ t('reviews.agreeLabel') }}</span>
    </label>

    <BaseButton type="submit" block :loading="sending" class="submit">
      {{ sending ? t('reviews.submittingBtn') : t('reviews.submitBtn') }}
    </BaseButton>
    <p class="muted small center">{{ t('reviews.moderationNote') }}</p>
  </form>
</template>

<style scoped>
.rv-form { border-radius: 1.5714rem; display: grid; gap: 1rem; }
.field { margin: 0; }
.picked {
  display: flex;
  gap: 0.8571rem;
  align-items: center;
  padding: 0.7143rem;
  border-radius: 1.1429rem;
  background: var(--bg);
  border: 0.0714rem solid var(--line);
}
.picked .grow { flex: 1; min-inline-size: 0; }
.picked strong { display: block; font-size: 1.0057rem; }
.picked p { margin: 0.1429rem 0 0; }
.mini { inline-size: 3.8571rem; border-radius: 0.8571rem; flex: none; }
.mini :deep(.art-flag) { display: none; }
.err-inline { color: var(--red); font-size: 0.9371rem; margin: 0; }

.pill-wrap { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-block-start: 0.2857rem; }
.sel-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  min-block-size: 2.4286rem;
  min-inline-size: auto;
  padding: 0.3571rem 0.7857rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line-strong);
  background: var(--input-fill);
  color: var(--ink-2);
  font-size: 0.8914rem;
  font-weight: 660;
}
.sel-pill.active {
  background: var(--green-800);
  border-color: var(--green-800);
  color: var(--c-white);
}

.cnt { font-size: 0.8229rem; font-weight: 750; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.cnt.ok { color: var(--green-600); }

.lbl { font-weight: 700; font-size: 0.9829rem; }
.upload {
  position: relative;
  overflow: hidden;
  inline-size: 100%;
  max-inline-size: 100%;
  display: flex;
  align-items: center;
  gap: 0.8571rem;
  border: 0.1071rem dashed var(--line-strong);
  border-radius: 1.1429rem;
  padding: 0.8571rem 1rem;
  color: var(--ink);
  font-weight: 650;
  font-size: 0.96rem;
  cursor: pointer;
  background: var(--input-fill);
}
.upload.disabled { opacity: .62; cursor: not-allowed; }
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
.agree { border-radius: 1rem; padding: 0.7143rem 0.8571rem; inline-size: 100%; }
.submit { margin-block-start: 0.2857rem; }
.center { text-align: center; margin: 0; }
</style>
