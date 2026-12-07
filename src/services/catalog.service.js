import { reactive } from 'vue'
import {
  ALL_FILTER,
  LEDGER_TYPES,
  NOTIFICATION_CATEGORIES,
  POINT_BUCKETS,
  ROUTE_PATHS,
  STORAGE_KEYS,
} from '@/constants'
import { ARTICLES_MOCK, LIVE_ARTICLES_POOL, PRODUCTS_MOCK } from '@/mocks/catalog.mock'
import { MISSION_TYPES } from '@/mocks/missions.mock'
import { logActivity, memberState, pushNotification } from '@/stores'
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
    .map((entry) => {
      const tpl = LIVE_ARTICLES_POOL.find((a) => a.id === entry.id)
      if (!tpl) return null
      return {
        ...tpl,
        date: entry.publishedDate || todayIso(),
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

  getFeatured(limit = 4) {
    return PRODUCTS_MOCK.slice(0, limit)
  },

  getById(id) {
    return PRODUCTS_MOCK.find((item) => item.id === id) || null
  },

  getRelated(product, limit = 4) {
    if (!product) return []
    return PRODUCTS_MOCK.filter(
      (item) => item.id !== product.id && item.category === product.category,
    ).slice(0, limit)
  },

  isNewProduct(product) {
    return Array.isArray(product?.badges) && product.badges.includes('Sản phẩm mới')
  },

  filter({ category = ALL_FILTER, crop = '', query = '', sort = 'popular' } = {}) {
    const term = normalizeSearchText(query)
    let list = PRODUCTS_MOCK.filter((item) => {
      const matchCat = category === ALL_FILTER || item.category === category
      const matchCrop = !crop || item.crops.includes(crop)
      const haystack = normalizeSearchText(`${item.name} ${item.category} ${item.short}`)
      return matchCat && matchCrop && haystack.includes(term)
    })

    if (sort === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi'))
    } else if (sort === 'points') {
      list = [...list].sort((a, b) => b.badges.length - a.badges.length)
    }
    return list
  },
}

export const newsService = {
  getAll() {
    return getAllArticlesReactive()
  },

  getLatest(limit = 3) {
    return getAllArticlesReactive().slice(0, limit)
  },

  getFeatured() {
    const all = getAllArticlesReactive()
    return all[0] || all.find((item) => item.featured) || null
  },

  getById(id) {
    return getAllArticlesReactive().find((item) => item.id === id) || null
  },

  getRelated(article, limit = 3) {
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
    const publishedSet = new Set(liveNewsState.entries.map((e) => e.id))
    const nextTpl = LIVE_ARTICLES_POOL.find((item) => !publishedSet.has(item.id))
    if (!nextTpl) return null

    const publishedDate = todayIso()
    liveNewsState.entries.unshift({
      id: nextTpl.id,
      publishedDate,
    })
    liveNewsState.step += 1
    persistLiveNews()

    const published = {
      ...nextTpl,
      date: publishedDate,
      isLiveNew: true,
    }

    pushNotification({
      category: NOTIFICATION_CATEGORIES.NEWS,
      icon: 'book',
      tone: 'lg-emerald',
      to: `${ROUTE_PATHS.NEWS}/${published.id}`,
      dedupeKey: `live-news-${published.id}`,
      title: {
        vi: 'Bài viết mới vừa đăng · Đọc nhận +10đ',
        en: 'New article published · Read for +10 pts',
      },
      body: {
        vi: published.title,
        en: published.title,
      },
      badge: { vi: 'Bài mới', en: 'New' },
    })

    return published
  },

  hasMoreLiveArticles() {
    const publishedSet = new Set(liveNewsState.entries.map((e) => e.id))
    return LIVE_ARTICLES_POOL.some((item) => !publishedSet.has(item.id))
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
    const idx = memberState.likedNewsIds.indexOf(article.id)
    if (idx >= 0) {
      memberState.likedNewsIds.splice(idx, 1)
      return false
    }
    memberState.likedNewsIds.push(article.id)
    logActivity(`Thích bài viết "${article.title}"`)
    missionService.track(MISSION_TYPES.INTERACT_CONTENT, 1)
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
    const pts = article.rewardPoints || 10
    memberState.rewardedNewsIds.push(article.id)
    memberState.ledger.push({
      id: `news-${article.id}-${Date.now()}`,
      date: todayIso(),
      type: LEDGER_TYPES.EARN,
      bucket: POINT_BUCKETS.AVAILABLE,
      points: pts,
      title: `Đọc tin: ${article.title}`,
      detail: `Hoàn tất đọc 30 giây · +${pts} điểm`,
    })
    logActivity(`Đọc đủ 30s bài "${article.title}" (+${pts} điểm)`)
    pushNotification({
      category: NOTIFICATION_CATEGORIES.NEWS,
      icon: 'book',
      tone: 'lg-emerald',
      to: `${ROUTE_PATHS.NEWS}/${article.id}`,
      dedupeKey: `news-reward-${article.id}`,
      title: {
        vi: `Chúc mừng! Bạn nhận +${pts} điểm đọc tin`,
        en: `Congrats! +${pts} reading points earned`,
      },
      body: {
        vi: `Bạn đã đọc xong bài “${article.title}”. Điểm đã cộng vào số dư khả dụng.`,
        en: `Finished reading “${article.title}”. Points added to your available balance.`,
      },
      badge: { vi: `+${pts}đ`, en: `+${pts}` },
    })
    missionService.track(MISSION_TYPES.READ_NEWS, 1)
    return { awarded: true, points: pts }
  },
}
