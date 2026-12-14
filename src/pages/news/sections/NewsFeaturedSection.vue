<script setup>
import { computed } from 'vue'
import { BaseIcon } from '@/components/base'
import { useFormat, useI18n } from '@/composables'
import { LOYALTY_RULES, ROUTE_PATHS } from '@/constants'
import { newsService } from '@/services'
import { resolvePublicImage } from '@/utils'

const props = defineProps({
  article: { type: Object, required: true },
})

const { isVi, t } = useI18n()
const { fmtDate } = useFormat()
const isUnread = computed(() => !newsService.isRead(props.article.id))
const isRewarded = computed(() => newsService.isRewarded(props.article.id))
const viewsCount = computed(() => newsService.getViews(props.article))
const rewardPoints = computed(() => {
  const raw = props.article?.rewardPoints
  return raw === null || raw === undefined || raw === ''
    ? LOYALTY_RULES.newsReadRewardPoints
    : Number(raw)
})
</script>

<template>
  <RouterLink :to="`${ROUTE_PATHS.NEWS}/${article.id}`" class="section today-card stagger-in" style="--i: 0">
    <img :src="resolvePublicImage(article.image)" :alt="article.title" width="960" height="540" fetchpriority="high" />
    <div class="f-top-row">
      <span class="f-pill"><BaseIcon name="sparkle" :size="12" /> {{ t('news.featuredBadge') }}</span>
      <span v-if="!isRewarded" class="f-reward">
        <span v-if="isUnread" class="f-dot"></span>
        +{{ rewardPoints }}{{ isVi ? 'đ' : ' pts' }} · {{ LOYALTY_RULES.newsReadDurationSeconds }}s
      </span>
      <span v-else class="f-done"><BaseIcon name="check" :size="11" /> {{ isVi ? 'Đã đọc' : 'Read' }}</span>
    </div>

    <div class="f-glass">
      <h2>{{ article.title }}</h2>
      <p>{{ article.excerpt }}</p>
      <div class="f-meta">
        <span>{{ fmtDate(article.date) }} · {{ viewsCount }} {{ isVi ? 'xem' : 'views' }}</span>
        <span class="f-cta">{{ t('news.readArticle') }} <BaseIcon name="chevron" :size="14" /></span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.today-card {
  position: relative;
  border-radius: 1.8571rem;
  overflow: hidden;
  min-block-size: 19.4286rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  text-decoration: none;
  color: var(--c-white);
  isolation: isolate;
  box-shadow: var(--shadow-lg);
  transition: transform .2s var(--spring-bounce);
}
.today-card:active { transform: scale(.975); }
.today-card img {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  z-index: -2;
  transition: transform .6s var(--spring);
}
.today-card:hover img { transform: scale(1.04); }
.today-card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, var(--c-forest-a26-24) 0%, var(--c-forest-a10-25) 40%, var(--c-forest-a68-26) 100%);
}
.f-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  padding: 1rem;
}
.f-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.3571rem 0.7857rem;
  border-radius: 71.3571rem;
  font-size: 0.7771rem;
  font-weight: 750;
  background: var(--c-gold-a94-12);
  color: var(--c-amber-9);
  box-shadow: 0 0.2857rem 0.8571rem var(--c-black-a18);
}
.f-reward,
.f-done {
  display: inline-flex;
  align-items: center;
  gap: 0.3571rem;
  padding: 0.3571rem 0.7143rem;
  border-radius: 71.3571rem;
  font-size: 0.7771rem;
  font-weight: 800;
  box-shadow: 0 0.2857rem 0.8571rem var(--c-black-a18);
}
.f-reward {
  background: linear-gradient(135deg, var(--c-emerald-1), var(--c-emerald-2));
  color: var(--c-white);
}
.f-dot {
  inline-size: 0.5rem;
  block-size: 0.5rem;
  border-radius: 71.3571rem;
  background: var(--c-gold-4);
}
.f-done {
  background: var(--c-white-a90);
  color: var(--green-700);
}
.f-glass {
  margin: 0.7143rem;
  padding: 1rem 1.0714rem;
  border-radius: 1.4286rem;
  background: var(--c-forest-a66-27);
  backdrop-filter: saturate(160%) blur(1.2857rem);
  -webkit-backdrop-filter: saturate(160%) blur(1.2857rem);
  border: 0.0714rem solid var(--c-white-a16);
  display: grid;
  gap: 0.3571rem;
}
.f-glass h2 { font-size: 1.2343rem; font-weight: 750; line-height: 1.26; }
.f-glass p {
  margin: 0;
  color: var(--c-white-a82);
  font-size: 0.8914rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.f-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5714rem;
  margin-block-start: 0.2857rem;
  font-size: 0.8229rem;
  color: var(--c-white-a72);
}
.f-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.1429rem;
  padding: 0.2857rem 0.7143rem;
  border-radius: 71.3571rem;
  background: var(--c-emerald-a22-24);
  color: var(--leaf);
  font-weight: 700;
}
</style>
