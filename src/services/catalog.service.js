import { reactive } from 'vue'
import {
  ALL_FILTER,
  APP_LIMITS,
  LEDGER_TYPES,
  LOYALTY_RULES,
  NOTIFICATION_CATEGORIES,
  POINT_BUCKETS,
  PRODUCT_SORT_KEYS,
  ROUTE_PATHS,
  STORAGE_KEYS,
} from '@/constants'
import { ARTICLES_MOCK, LIVE_ARTICLES_POOL, PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import { MISSION_TYPES } from '@/mocks/missions.mock'
import { appendLedgerEntry, logActivity, memberState, pushNotification } from '@/stores'
import { normalizeSearchText, safeStorageGet, safeStorageSet, todayIso } from '@/utils'
import { missionService } from './mission.service'

function loadPublishedLiveEntries() {
  const saved = safeStorageGet(STORAGE_KEYS.liveNewsState)
  if (Array.isArray(saved?.entries)) return saved.entries
  return []
}

function loadLiveStep() {
  const saved = safeStorageGet(STORAGE_KEYS.liveNewsState)
  const step = Number(saved?.step)
  return Number.isFinite(step) && step >= 1 ? step : 1
}

export const liveNewsState = reactive({
  entries: loadPublishedLiveEntries(), // [{ id, publishedDate }] newest first
  step: loadLiveStep(), // next wait duration in minutes: 1 -> 2 -> 3 -> 4 -> 5 ...
})

function persistLiveNews() {
  safeStorageSet(STORAGE_KEYS.liveNewsState, {
    entries: liveNewsState.entries,
    step: liveNewsState.step,
  })
}

function getAllArticlesReactive() {
  const liveArticles = liveNewsState.entries
    .map((publishedEntry) => {
      const templateArticle = LIVE_ARTICLES_POOL.find((article) => article.id === publishedEntry.id)
      if (!templateArticle) return null
      return {
        ...templateArticle,
        date: publishedEntry.publishedDate || todayIso(),
        isLiveNew: true,
      }
    })
    .filter(Boolean)

  return [...liveArticles, ...ARTICLES_MOCK]
}

export const productService = {
  getAll() {
    return PRODUCTS_MOCK
  },

  getFeatured(limit = APP_LIMITS.featuredProductsCount) {
    return PRODUCTS_MOCK.slice(0, limit)
  },

  getById(id) {
    return PRODUCTS_MOCK.find((item) => item.id === id) || null
  },

  getRelated(product, limit = APP_LIMITS.relatedProductsCount) {
    if (!product) return []
    return PRODUCTS_MOCK.filter(
      (item) => item.id !== product.id && item.category === product.category,
    ).slice(0, limit)
  },

  isNewProduct(product) {
    return Array.isArray(product?.badges) && product.badges.includes('Sản phẩm mới')
  },

  filter({ category = ALL_FILTER, crop = '', query = '', sort = PRODUCT_SORT_KEYS.POPULAR } = {}) {
    const term = normalizeSearchText(query)
    let list = PRODUCTS_MOCK.filter((item) => {
      const matchCat = category === ALL_FILTER || item.category === category
      const matchCrop = !crop || item.crops.includes(crop)
      const haystack = normalizeSearchText(`${item.name} ${item.category} ${item.short}`)
      return matchCat && matchCrop && haystack.includes(term)
    })

    if (sort === PRODUCT_SORT_KEYS.NAME) {
      list = [...list].sort((first, second) => first.name.localeCompare(second.name, 'vi'))
    } else if (sort === PRODUCT_SORT_KEYS.POINTS) {
      list = [...list].sort((first, second) => second.badges.length - first.badges.length)
    }
    return list
  },
}

export const newsService = {
  getAll() {
    return getAllArticlesReactive()
  },

  getLatest(limit = APP_LIMITS.latestNewsCount) {
    return getAllArticlesReactive().slice(0, limit)
  },

  getFeatured() {
    const all = getAllArticlesReactive()
    return all.find((item) => item.isLiveNew) || all.find((item) => item.featured) || all[0] || null
  },

  getById(id) {
    return getAllArticlesReactive().find((item) => item.id === id) || null
  },

  getRelated(article, limit = APP_LIMITS.relatedNewsCount) {
    if (!article) return []
    return getAllArticlesReactive().filter((item) => item.id !== article.id).slice(0, limit)
  },

  filter({ category = ALL_FILTER, query = '' } = {}) {
    const term = normalizeSearchText(query)
    return getAllArticlesReactive().filter((item) => {
      const matchCat = category === ALL_FILTER || item.category === category
      const haystack = normalizeSearchText(`${item.title} ${item.excerpt} ${item.category} ${item.author || ''}`)
      return matchCat && haystack.includes(term)
    })
  },

  /**
   * Publishes the next unseen article from LIVE_ARTICLES_POOL to the top of the News feed
   * and pushes a live News notification with sound & direct deep-link.
   */
  publishNextLiveArticle() {
    const publishedIds = new Set(liveNewsState.entries.map((publishedEntry) => publishedEntry.id))
    const nextTemplate = LIVE_ARTICLES_POOL.find((item) => !publishedIds.has(item.id))
    if (!nextTemplate) return null

    const publishedDate = todayIso()
    liveNewsState.entries.unshift({
      id: nextTemplate.id,
      publishedDate,
    })
    liveNewsState.step += 1
    persistLiveNews()

    const publishedArticle = {
      ...nextTemplate,
      date: publishedDate,
      isLiveNew: true,
    }
    const readRewardPoints = publishedArticle.rewardPoints || LOYALTY_RULES.newsReadRewardPoints

    pushNotification({
      category: NOTIFICATION_CATEGORIES.NEWS,
      icon: 'book',
      tone: 'lg-emerald',
      to: `${ROUTE_PATHS.NEWS}/${publishedArticle.id}`,
      dedupeKey: `live-news-${publishedArticle.id}`,
      title: {
        vi: `Bài viết mới vừa đăng · Đọc nhận +${readRewardPoints}đ`,
        en: `New article published · Read for +${readRewardPoints} pts`,
      },
      body: {
        vi: publishedArticle.title,
        en: publishedArticle.title,
      },
      badge: { vi: 'Bài mới', en: 'New' },
    })

    return publishedArticle
  },

  hasMoreLiveArticles() {
    const publishedIds = new Set(liveNewsState.entries.map((publishedEntry) => publishedEntry.id))
    return LIVE_ARTICLES_POOL.some((item) => !publishedIds.has(item.id))
  },

  isRead(id) {
    return memberState.readNewsIds.includes(id)
  },

  isRewarded(id) {
    return memberState.rewardedNewsIds.includes(id)
  },

  isLiked(id) {
    return memberState.likedNewsIds.includes(id)
  },

  getViews(article) {
    if (!article) return 0
    return (article.views || 0) + (memberState.newsViewBoosts?.[article.id] || 0)
  },

  getLikes(article) {
    if (!article) return 0
    return (article.likes || 0) + (memberState.likedNewsIds.includes(article.id) ? 1 : 0)
  },

  recordView(article) {
    if (!article?.id) return
    if (!memberState.newsViewBoosts) memberState.newsViewBoosts = {}
    memberState.newsViewBoosts[article.id] = (memberState.newsViewBoosts[article.id] || 0) + 1
  },

  toggleLike(article) {
    if (!article?.id) return false
    const likedIndex = memberState.likedNewsIds.indexOf(article.id)
    if (likedIndex >= 0) {
      memberState.likedNewsIds.splice(likedIndex, 1)
      return false
    }
    memberState.likedNewsIds.push(article.id)
    logActivity(`Thích bài viết "${article.title}"`)
    // Chỉ tính tiến độ nhiệm vụ tương tác 1 lần cho mỗi bài viết (chống thích/bỏ thích lặp lại)
    if (!Array.isArray(memberState.likedNewsRewardedIds)) {
      memberState.likedNewsRewardedIds = []
    }
    if (!memberState.likedNewsRewardedIds.includes(article.id)) {
      memberState.likedNewsRewardedIds.push(article.id)
      missionService.track(MISSION_TYPES.INTERACT_CONTENT, 1)
    }
    return true
  },

  completeReadingReward(article) {
    if (!article?.id) return { awarded: false, points: 0 }
    if (!memberState.readNewsIds.includes(article.id)) {
      memberState.readNewsIds.push(article.id)
    }
    if (memberState.rewardedNewsIds.includes(article.id)) {
      return { awarded: false, points: 0 }
    }
    const rewardPoints = article.rewardPoints || LOYALTY_RULES.newsReadRewardPoints
    const readDurationSeconds = LOYALTY_RULES.newsReadDurationSeconds
    memberState.rewardedNewsIds.push(article.id)
    appendLedgerEntry({
      type: LEDGER_TYPES.EARN,
      bucket: POINT_BUCKETS.AVAILABLE,
      points: rewardPoints,
      title: `Đọc tin: ${article.title}`,
      detail: `Hoàn tất đọc ${readDurationSeconds} giây · +${rewardPoints} điểm`,
    })
    logActivity(`Đọc đủ ${readDurationSeconds}s bài "${article.title}" (+${rewardPoints} điểm)`)
    pushNotification({
      category: NOTIFICATION_CATEGORIES.NEWS,
      icon: 'book',
      tone: 'lg-emerald',
      to: `${ROUTE_PATHS.NEWS}/${article.id}`,
      dedupeKey: `news-reward-${memberState.user.id}-${article.id}`,
      title: {
        vi: `Chúc mừng! Bạn nhận +${rewardPoints} điểm đọc tin`,
        en: `Congrats! +${rewardPoints} reading points earned`,
      },
      body: {
        vi: `Bạn đã đọc xong bài “${article.title}”. Điểm đã cộng vào số dư khả dụng.`,
        en: `Finished reading “${article.title}”. Points added to your available balance.`,
      },
      badge: { vi: `+${rewardPoints}đ`, en: `+${rewardPoints}` },
    })
    missionService.track(MISSION_TYPES.READ_NEWS, 1)
    return { awarded: true, points: rewardPoints }
  },
}
