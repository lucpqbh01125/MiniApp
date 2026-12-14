<script setup>
import { computed } from 'vue'
import { BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { LOYALTY_RULES, NEWS_CATEGORY_KEYS, ROUTE_PATHS } from '@/constants'
import { newsService } from '@/services'
import { resolvePublicImage } from '@/utils'

const props = defineProps({
  article: { type: Object, required: true },
  horizontal: Boolean,
})

const { isVi, t } = useI18n()
const { fmtDate } = useFormat()
const categoryLabel = computed(() =>
  NEWS_CATEGORY_KEYS[props.article.category]
    ? t(NEWS_CATEGORY_KEYS[props.article.category])
    : props.article.category,
)
const isUnread = computed(() => !newsService.isRead(props.article.id))
const isRewarded = computed(() => newsService.isRewarded(props.article.id))
const viewsCount = computed(() => newsService.getViews(props.article))
const likesCount = computed(() => newsService.getLikes(props.article))
const rewardPoints = computed(() => {
  const raw = props.article?.rewardPoints
  return raw === null || raw === undefined || raw === ''
    ? LOYALTY_RULES.newsReadRewardPoints
    : Number(raw)
})
</script>

<template>
  <RouterLink :to="`${ROUTE_PATHS.NEWS}/${article.id}`" class="ncard card" :class="{ horizontal }">
    <template v-if="horizontal">
      <div class="nh-body">
        <div class="nh-top">
          <span v-if="isUnread" class="unread-dot" :aria-label="isVi ? 'Chưa đọc' : 'Unread'"></span>
          <span class="nh-cat">{{ categoryLabel }}</span>
          <span v-if="!isRewarded" class="pts-tag">+{{ rewardPoints }}{{ isVi ? 'đ' : ' pts' }}</span>
        </div>
        <h3>{{ article.title }}</h3>
        <p class="nmeta">
          <span>{{ fmtDate(article.date) }} · {{ t('news.readTime', { min: article.read }) }}</span>
          <span class="nstats">
            <span>{{ viewsCount }} {{ isVi ? 'xem' : 'views' }}</span>
            <span>· {{ likesCount }} ♥</span>
          </span>
        </p>
      </div>
      <div class="nh-thumb">
        <img :src="resolvePublicImage(article.image)" :alt="article.title" width="320" height="320" loading="lazy" decoding="async" />
      </div>
    </template>

    <template v-else>
      <div class="nimg">
        <img :src="resolvePublicImage(article.image)" :alt="article.title" width="960" height="540" loading="lazy" decoding="async" />
        <span class="ncat-pill">{{ categoryLabel }}</span>
        <span v-if="!isRewarded" class="npts-pill">
          <BaseIcon name="coin" :size="11" /> +{{ rewardPoints }}{{ isVi ? 'đ' : ' pts' }}
        </span>
        <span v-else class="nread-pill">
          <BaseIcon name="check" :size="11" /> {{ isVi ? 'Đã nhận' : 'Claimed' }}
        </span>
      </div>
      <div class="nbody">
        <div class="ntitle-row">
          <span v-if="isUnread" class="unread-dot" :aria-label="isVi ? 'Chưa đọc' : 'Unread'"></span>
          <h3>{{ article.title }}</h3>
        </div>
        <p class="nex">{{ article.excerpt }}</p>
        <div class="nmeta-row">
          <span class="nmeta">{{ article.author || fmtDate(article.date) }} · {{ t('news.readTime', { min: article.read }) }}</span>
          <span class="nstats">
            <span>{{ viewsCount }} {{ isVi ? 'xem' : 'views' }}</span>
            <span>· {{ likesCount }} ♥</span>
          </span>
        </div>
      </div>
    </template>
  </RouterLink>
</template>

<style scoped>
.ncard {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  border-radius: 1.4286rem;
  transition: transform .18s var(--spring-bounce), box-shadow .2s var(--spring);
}
.ncard:hover { box-shadow: var(--shadow); }
.ncard:active { transform: scale(.975); }

.unread-dot {
  flex: none;
  inline-size: 0.5714rem;
  block-size: 0.5714rem;
  border-radius: 71.3571rem;
  background: linear-gradient(135deg, var(--c-emerald-1), var(--c-emerald-2));
  box-shadow: 0 0 0 0.2143rem var(--c-emerald-a18-7);
}

/* Full editorial card */
.nimg { position: relative; aspect-ratio: 16 / 9; overflow: hidden; background: var(--green-100); }
.nimg img { inline-size: 100%; block-size: 100%; object-fit: cover; transition: transform .45s var(--spring); }
.ncard:hover .nimg img { transform: scale(1.04); }
.ncat-pill {
  position: absolute;
  inset-inline-start: 0.7143rem;
  inset-block-end: 0.7143rem;
  padding: 0.2143rem 0.6429rem;
  border-radius: 71.3571rem;
  font-size: 0.7543rem;
  font-weight: 700;
  color: var(--c-white);
  background: var(--c-forest-a74-5);
  backdrop-filter: blur(0.5714rem);
}
.npts-pill,
.nread-pill {
  position: absolute;
  inset-inline-end: 0.7143rem;
  inset-block-start: 0.7143rem;
  display: inline-flex;
  align-items: center;
  gap: 0.2143rem;
  padding: 0.2143rem 0.6429rem;
  border-radius: 71.3571rem;
  font-size: 0.7543rem;
  font-weight: 800;
  box-shadow: 0 0.2857rem 0.8571rem var(--c-black-a16);
}
.npts-pill {
  background: linear-gradient(135deg, var(--c-amber-1), var(--c-amber-3));
  color: var(--c-white);
}
.nread-pill {
  background: var(--c-white-a92);
  color: var(--green-700);
}
.nbody { padding: 0.9286rem 1rem 1rem; display: grid; gap: 0.3571rem; }
.ntitle-row { display: flex; align-items: flex-start; gap: 0.5rem; }
.ntitle-row .unread-dot { margin-block-start: 0.4286rem; }
.nmeta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  margin-block-start: 0.2143rem;
  flex-wrap: wrap;
}

/* Apple News Horizontal Card */
.ncard.horizontal {
  flex-direction: row;
  align-items: center;
  gap: 0.8571rem;
  padding: 0.8571rem;
}
.nh-body {
  flex: 1;
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3571rem;
}
.nh-top {
  display: flex;
  align-items: center;
  gap: 0.4286rem;
  flex-wrap: wrap;
}
.nh-cat {
  font-size: 0.7314rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: .05em;
  color: var(--green-600);
}
.pts-tag {
  padding: 0.0714rem 0.5rem;
  border-radius: 71.3571rem;
  font-size: 0.7086rem;
  font-weight: 800;
  color: var(--c-amber-2);
  background: var(--c-gold-2);
}
.nh-thumb {
  flex: none;
  inline-size: 6.2857rem;
  block-size: 6.2857rem;
  border-radius: 1.0714rem;
  overflow: hidden;
  background: var(--green-100);
}
.nh-thumb img {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  transition: transform .38s var(--spring);
}
.ncard.horizontal:hover .nh-thumb img { transform: scale(1.06); }

h3 {
  font-size: 1.0514rem;
  font-weight: 700;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.nex {
  margin: 0;
  color: var(--ink-2);
  font-size: 0.9143rem;
  line-height: 1.42;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.nmeta {
  margin: 0;
  color: var(--ink-3);
  font-size: 0.8114rem;
  font-weight: 550;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  flex-wrap: wrap;
}
.nstats {
  display: inline-flex;
  align-items: center;
  gap: 0.2857rem;
  font-size: 0.8rem;
  font-weight: 650;
  color: var(--ink-3);
  white-space: nowrap;
}
</style>
