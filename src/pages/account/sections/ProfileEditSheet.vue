<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { BaseIcon } from '@/components/base'
import { useEscapeKey, useI18n, useMobileShell, useToast } from '@/composables'
import { APP_LIMITS } from '@/constants'
import { memberService } from '@/services'
import { currentTier, memberState } from '@/stores'
import { compressAvatarFile, getShortName } from '@/utils'

const props = defineProps({ open: Boolean })
const emit = defineEmits(['close'])

const { isVi, t } = useI18n()
const { notify } = useToast()

const form = reactive({
  name: '',
  age: '',
  bio: '',
  avatar: '',
})
const uploading = ref(false)
let isUnmounted = false
const { mountedShell } = useMobileShell()
const bioLength = computed(() => (form.bio || '').length)

function requestClose() {
  if (uploading.value) return
  emit('close')
}

useEscapeKey(() => props.open && !uploading.value, requestClose)

onBeforeUnmount(() => {
  isUnmounted = true
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      form.name = memberState.user.name
      form.age = memberState.user.age ?? ''
      form.bio = memberState.user.bio || ''
      form.avatar = memberState.user.avatar || ''
    }
  },
  { immediate: true },
)

async function onAvatarPick(changeEvent) {
  if (uploading.value) return
  const selectedFile = changeEvent.target.files?.[0]
  if (!selectedFile) return
  uploading.value = true
  try {
    const compressed = await compressAvatarFile(
      selectedFile,
      APP_LIMITS.avatarMaxDimensionPx,
      APP_LIMITS.avatarCompressionQuality,
    )
    if (isUnmounted) return
    form.avatar = compressed
    notify(isVi.value ? 'Đã tải ảnh đại diện mới.' : 'Avatar updated.')
  } catch {
    if (!isUnmounted) {
      notify(isVi.value ? 'Không đọc được ảnh, hãy chọn ảnh JPG/PNG.' : 'Could not load image.', 'error')
    }
  } finally {
    if (!isUnmounted) uploading.value = false
    changeEvent.target.value = ''
  }
}

function removeAvatar() {
  form.avatar = ''
}

function save() {
  if (uploading.value) return
  const res = memberService.updateProfile({
    name: form.name,
    age: form.age,
    bio: form.bio,
    avatar: form.avatar,
  })
  if (res.ok) {
    notify(isVi.value ? 'Đã cập nhật hồ sơ thành viên.' : 'Profile updated.')
    emit('close')
  } else {
    notify(res.error?.message || (isVi.value ? 'Không thể cập nhật hồ sơ.' : 'Could not update profile.'), 'error')
  }
}
</script>

<template>
  <Teleport v-if="mountedShell" to=".mobile-shell">
    <Transition name="ios-sheet">
      <div v-if="open" class="shell-sheet-backdrop" role="dialog" aria-modal="true" @click.self="requestClose">
      <section class="shell-sheet-panel edit-panel">
        <span class="shell-sheet-handle" aria-hidden="true"></span>

        <header class="e-head">
          <h2>{{ isVi ? 'Chỉnh sửa hồ sơ' : 'Edit Profile' }}</h2>
          <button type="button" class="icon-btn" :disabled="uploading" :aria-label="t('common.close')" @click="requestClose">
            <BaseIcon name="close" :size="18" />
          </button>
        </header>

        <form class="e-form" @submit.prevent="save">
          <div class="e-scroll">
            <!-- Compact iOS Avatar Row (zero clipping, clean breathing room) -->
            <div class="av-card">
              <div class="av-ring">
                <img v-if="form.avatar" :src="form.avatar" :alt="form.name" class="av-photo" />
                <span v-else class="av-photo av-init" :style="{ background: memberState.user.avatarTone }">
                  {{ getShortName(form.name || 'A')[0] || 'A' }}
                </span>
                <label class="av-cam" :aria-label="isVi ? 'Đổi ảnh đại diện' : 'Change photo'">
                  <input type="file" accept="image/*" :disabled="uploading" class="visually-hidden" @change="onAvatarPick" />
                  <BaseIcon name="camera" :size="12" />
                </label>
              </div>

              <div class="av-info">
                <strong>{{ form.name || (isVi ? 'Tên hiển thị' : 'Display name') }}</strong>
                <span class="av-tier">
                  <BaseIcon name="crown" :size="11" />
                  {{ t(currentTier.nameKey) }} · {{ memberState.referral.code }}
                </span>
                <div class="av-links">
                  <label class="av-link">
                    <input type="file" accept="image/*" :disabled="uploading" class="visually-hidden" @change="onAvatarPick" />
                    <BaseIcon name="upload" :size="12" />
                    {{ uploading ? '…' : (isVi ? 'Đổi ảnh đại diện' : 'Change photo') }}
                  </label>
                  <button v-if="form.avatar" type="button" class="av-link danger" :disabled="uploading" @click="removeAvatar">
                    {{ isVi ? 'Gỡ ảnh' : 'Remove' }}
                  </button>
                </div>
              </div>
            </div>

            <!-- iOS Grouped Form Card -->
            <div class="ios-card">
              <div class="ios-row">
                <span class="lg-ico lg-sm lg-emerald"><BaseIcon name="user" :size="16" /></span>
                <div class="ios-field">
                  <label for="pf-name">{{ isVi ? 'Tên hiển thị' : 'Display name' }}</label>
                  <input
                    id="pf-name"
                    v-model="form.name"
                    class="ios-input"
                    required
                    :maxlength="APP_LIMITS.profileNameMaxChars"
                    :placeholder="isVi ? 'Nhập họ và tên…' : 'Enter full name…'"
                  />
                </div>
              </div>

              <div class="ios-row">
                <span class="lg-ico lg-sm lg-amber"><BaseIcon name="calendar" :size="16" /></span>
                <div class="ios-field">
                  <label for="pf-age">{{ isVi ? 'Độ tuổi' : 'Age' }}</label>
                  <input
                    id="pf-age"
                    v-model="form.age"
                    class="ios-input"
                    type="number"
                    :min="APP_LIMITS.profileAgeMin"
                    :max="APP_LIMITS.profileAgeMax"
                    inputmode="numeric"
                    :placeholder="isVi ? 'VD: 38' : 'e.g. 38'"
                  />
                </div>
              </div>
            </div>

            <div class="ios-card">
              <div class="ios-bio-head">
                <span class="lg-ico lg-sm lg-sky"><BaseIcon name="edit" :size="15" /></span>
                <label for="pf-bio" class="ios-bio-lbl">{{ isVi ? 'Giới thiệu khu vườn' : 'Garden bio' }}</label>
                <span class="bio-cnt">{{ bioLength }}/{{ APP_LIMITS.profileBioMaxChars }}</span>
              </div>
              <textarea
                id="pf-bio"
                v-model="form.bio"
                class="ios-textarea"
                rows="3"
                :maxlength="APP_LIMITS.profileBioMaxChars"
                :placeholder="isVi ? 'Chia sẻ cây trồng chính, diện tích và kinh nghiệm…' : 'Share your crops and experience…'"
              ></textarea>
            </div>
          </div>

          <footer class="e-foot">
            <button type="button" class="e-btn cancel" :disabled="uploading" @click="requestClose">{{ t('common.cancel') }}</button>
            <button type="submit" class="e-btn save" :disabled="uploading">
              <BaseIcon name="check" :size="16" />
              {{ isVi ? 'Lưu hồ sơ' : 'Save changes' }}
            </button>
          </footer>
        </form>
      </section>
    </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.edit-panel {
  max-block-size: var(--sheet-h-form);
}
.e-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7143rem;
  padding: 0.4286rem 1rem 0.7143rem 1.2857rem;
  border-block-end: 0.0714rem solid var(--line);
  flex: none;
}
.e-head h2 { font-size: var(--fs-h2); font-weight: 820; margin: 0; }

.e-form {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-block-size: 0;
}
.e-scroll {
  flex: 1;
  min-block-size: 0;
  overflow-y: auto;
  padding: 1rem 1.1429rem 1.1429rem;
  display: flex;
  flex-direction: column;
  gap: 0.8571rem;
  background: var(--bg);
  scrollbar-width: none;
}
.e-scroll::-webkit-scrollbar { display: none; }

/* Compact Horizontal Avatar Card */
.av-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1.4286rem;
  background: var(--card);
  border: 0.0714rem solid var(--line);
  box-shadow: var(--shadow-sm);
}
.av-ring {
  position: relative;
  flex: none;
  inline-size: 4.7143rem;
  block-size: 4.7143rem;
}
.av-photo {
  inline-size: 4.7143rem;
  block-size: 4.7143rem;
  border-radius: 50%;
  object-fit: cover;
  border: 0.1786rem solid var(--c-white);
  box-shadow: 0 0 0 0.1429rem var(--c-emerald-1), 0 0.4286rem 1.1429rem var(--c-emerald-a22-16);
}
.av-init {
  display: grid;
  place-items: center;
  color: var(--c-white);
  font-size: 1.7714rem;
  font-weight: 850;
}
.av-cam {
  position: absolute;
  inset-inline-end: -0.1429rem;
  inset-block-end: -0.1429rem;
  inline-size: 1.7143rem;
  block-size: 1.7143rem;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--c-emerald-1), var(--c-emerald-2));
  color: var(--c-white);
  border: 0.1429rem solid var(--c-white);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.av-info {
  flex: 1;
  min-inline-size: 0;
  display: grid;
  gap: 0.2857rem;
}
.av-info strong {
  font-size: var(--fs-title);
  font-weight: 800;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.av-tier {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  font-size: var(--fs-xs);
  font-weight: 700;
  color: var(--c-amber-2);
}
.av-links {
  display: flex;
  align-items: center;
  gap: 0.7143rem;
  margin-block-start: 0.1429rem;
}
.av-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  padding: 0;
  min-block-size: auto;
  min-inline-size: auto;
  border: 0;
  background: transparent;
  color: var(--green-700);
  font-size: var(--fs-xs);
  font-weight: 760;
  cursor: pointer;
}
.av-link.danger { color: var(--c-rose-2); }

/* iOS Settings Grouped Card */
.ios-card {
  background: var(--card);
  border-radius: 1.4286rem;
  border: 0.0714rem solid var(--line);
  padding: 0.2857rem 1rem;
  box-shadow: var(--shadow-sm);
}
.ios-row {
  display: flex;
  align-items: center;
  gap: 0.8571rem;
  padding-block: 0.7143rem;
}
.ios-row + .ios-row { border-block-start: 0.0714rem solid var(--line); }
.ios-field {
  flex: 1;
  min-inline-size: 0;
  display: grid;
  gap: 0.0714rem;
}
.ios-field label {
  font-size: 0.7771rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: .04em;
  color: var(--ink-3);
}
.ios-input {
  inline-size: 100%;
  border: 0;
  background: transparent;
  padding: 0.1429rem 0;
  min-block-size: 2rem;
  font-size: 1.1429rem;
  font-weight: 650;
  color: var(--ink);
  outline: none;
}

.ios-bio-head {
  display: flex;
  align-items: center;
  gap: 0.7143rem;
  padding-block: 0.7143rem 0.5714rem;
}
.ios-bio-lbl {
  flex: 1;
  font-size: var(--fs-xs);
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: .04em;
  color: var(--ink-3);
}
.bio-cnt {
  font-size: var(--fs-xs);
  font-weight: 700;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}
.ios-textarea {
  inline-size: 100%;
  border: 0;
  border-block-start: 0.0714rem solid var(--line);
  background: transparent;
  padding: 0.7143rem 0 0.8571rem;
  font-size: 1.1429rem;
  line-height: 1.48;
  color: var(--ink);
  resize: none;
  outline: none;
}

/* Sticky Action Footer */
.e-foot {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.7143rem;
  padding: 0.7143rem 1.1429rem 1rem;
  background: var(--card-elevated);
  border-block-start: 0.0714rem solid var(--line);
  flex: none;
}
.e-btn {
  min-block-size: 3.1429rem;
  border-radius: 1.0714rem;
  font-size: var(--fs-body);
  font-weight: 780;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4286rem;
  border: 0;
  cursor: pointer;
  transition: transform .15s var(--spring-bounce);
}
.e-btn:active { transform: scale(.96); }
.e-btn.cancel {
  padding-inline: 1.2857rem;
  background: var(--input-fill);
  color: var(--ink-2);
}
.e-btn.save {
  background: linear-gradient(135deg, var(--c-emerald-2), var(--c-teal-1));
  color: var(--c-white);
  box-shadow: 0 0.4286rem 1.1429rem var(--c-emerald-a30-17);
}
</style>
