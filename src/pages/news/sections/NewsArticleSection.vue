<script setup>
import { computed } from 'vue'
import { BaseButton, BaseIcon, BaseNotice } from '@/components/base'
import { useFormat, useI18n, useShare, useToast } from '@/composables'
import { NEWS_CATEGORY_KEYS, ROUTE_PATHS, STORE_INFO } from '@/constants'
import { newsService } from '@/services'
import { resolvePublicImage } from '@/utils'
import NewsReadingCoinOrb from './NewsReadingCoinOrb.vue'

const props = defineProps({
  article: { type: Object, required: true },
})

const { isVi, t } = useI18n()
const { fmtDate } = useFormat()
const { shareContent } = useShare()
const { notify } = useToast()

const categoryLabel = computed(() =>
  NEWS_CATEGORY_KEYS[props.article.category]
    ? t(NEWS_CATEGORY_KEYS[props.article.category])
    : props.article.category,
)
const viewsCount = computed(() => newsService.getViews(props.article))
const likesCount = computed(() => newsService.getLikes(props.article))
const isLiked = computed(() => newsService.isLiked(props.article.id))

function onToggleLike() {
  const liked = newsService.toggleLike(props.article)
  notify(
    liked
      ? isVi.value
        ? 'Đã thích bài viết'
        : 'Article liked'
      : isVi.value
        ? 'Đã bỏ thích bài viết'
        : 'Like removed',
  )
}

function onShare() {
  shareContent({
    title: props.article.title,
    url: location.href,
    copiedMsg: t('news.copiedLink'),
  })
}
</script>

<template>
  <article class="article">
    <p class="eyebrow">{{ categoryLabel }}</p>
    <h1 class="page-title">{{ article.title }}</h1>

    <div class="meta-bar">
      <span class="meta-author">{{ article.author || STORE_INFO.name }}</span>
      <span>· {{ fmtDate(article.date) }}</span>
      <span>· {{ t('news.readTime', { min: article.read }) }}</span>
      <span>· {{ viewsCount }} {{ isVi ? 'lượt xem' : 'views' }}</span>
    </div>

    <img
      class="cover"
      :src="resolvePublicImage(article.image)"
      :alt="article.title"
      width="960"
      height="540"
      fetchpriority="high"
    />

    <p class="lead">{{ article.excerpt }}</p>

    <template v-for="(block, idx) in (Array.isArray(article.body) ? article.body : [])" :key="idx">
      <h2 v-if="block[0] === 'h'">{{ block[1] }}</h2>
      <p v-else>{{ block[1] }}</p>
    </template>

    <BaseNotice tone="warn" icon="alert">{{ t('news.disclaimer') }}</BaseNotice>

    <div class="row wrap actions">
      <button
        type="button"
        class="like-btn"
        :class="{ active: isLiked }"
        :aria-pressed="isLiked"
        @click="onToggleLike"
      >
        <BaseIcon name="heart" :size="15" />
        <span>{{ isLiked ? (isVi ? 'Đã thích' : 'Liked') : (isVi ? 'Thích' : 'Like') }} ({{ likesCount }})</span>
      </button>
      <BaseButton :to="ROUTE_PATHS.CROP_REPORT" icon="camera" size="sm">{{ t('news.askTech') }}</BaseButton>
      <BaseButton variant="ghost" icon="share" size="sm" @click="onShare">{{ t('common.share') }}</BaseButton>
    </div>

    <NewsReadingCoinOrb :article="article" />
  </article>
</template>

<style scoped>
.meta-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2857rem 0.4286rem;
  margin: 0.4286rem 0 1rem;
  font-size: 0.8914rem;
  color: var(--ink-3);
}
.meta-author {
  font-weight: 700;
  color: var(--green-700);
}
.cover { border-radius: 1.2857rem; inline-size: 100%; aspect-ratio: 16 / 9; object-fit: cover; box-shadow: var(--shadow-sm); }
.lead { font-size: 1.1429rem; color: var(--ink-2); margin-block: 1rem; font-weight: 550; }
.article h2 { font-size: 1.2343rem; margin-block: 1.2857rem 0.4286rem; color: var(--ink); }
.article p { font-size: 1.0743rem; line-height: 1.62; }
.actions { margin-block-start: 1.1429rem; }
.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4286rem;
  min-inline-size: auto;
  min-block-size: 2.5714rem;
  padding: 0.4286rem 0.9286rem;
  border-radius: 71.3571rem;
  border: 0.0714rem solid var(--line);
  background: var(--card);
  color: var(--ink-2);
  font-size: 0.9371rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform .15s ease, background .18s ease, color .18s ease, border-color .18s ease;
}
.like-btn:active { transform: scale(.95); }
.like-btn.active {
  background: var(--c-rose-5);
  border-color: var(--c-rose-a35-7);
  color: var(--c-rose-2);
}
</style>
