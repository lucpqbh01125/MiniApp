import { createRouter, createWebHashHistory } from 'vue-router'
import { ROUTE_NAMES, ROUTE_PATHS, TAB_KEYS } from '@/constants'

const routes = [
  { path: ROUTE_PATHS.HOME, name: ROUTE_NAMES.HOME, component: () => import('@/pages/home/HomePage.vue'), meta: { titleKey: 'routes.home', tab: TAB_KEYS.HOME } },
  { path: ROUTE_PATHS.ABOUT, name: ROUTE_NAMES.ABOUT, component: () => import('@/pages/about/AboutPage.vue'), meta: { titleKey: 'routes.about', back: true } },
  { path: ROUTE_PATHS.NEWS, name: ROUTE_NAMES.NEWS, component: () => import('@/pages/news/NewsPage.vue'), meta: { titleKey: 'routes.news', tab: TAB_KEYS.NEWS } },
  { path: ROUTE_PATHS.NEWS_DETAIL, name: ROUTE_NAMES.NEWS_DETAIL, component: () => import('@/pages/news/NewsDetailPage.vue'), meta: { titleKey: 'routes.newsDetail', tab: TAB_KEYS.NEWS, back: true } },
  { path: ROUTE_PATHS.PRODUCTS, name: ROUTE_NAMES.PRODUCTS, component: () => import('@/pages/products/ProductsPage.vue'), meta: { titleKey: 'routes.products', tab: TAB_KEYS.PRODUCTS } },
  { path: ROUTE_PATHS.PRODUCT_DETAIL, name: ROUTE_NAMES.PRODUCT_DETAIL, component: () => import('@/pages/products/ProductDetailPage.vue'), meta: { titleKey: 'routes.productDetail', tab: TAB_KEYS.PRODUCTS, back: true } },
  { path: ROUTE_PATHS.POINTS, name: ROUTE_NAMES.POINTS, component: () => import('@/pages/points/PointsPage.vue'), meta: { titleKey: 'routes.points', tab: TAB_KEYS.POINTS } },
  { path: ROUTE_PATHS.VOUCHERS, name: ROUTE_NAMES.VOUCHERS, component: () => import('@/pages/vouchers/VouchersPage.vue'), meta: { titleKey: 'routes.vouchers', tab: TAB_KEYS.POINTS, back: true } },
  { path: ROUTE_PATHS.REVIEWS, name: ROUTE_NAMES.REVIEWS, component: () => import('@/pages/reviews/ReviewsPage.vue'), meta: { titleKey: 'routes.reviews', back: true } },
  { path: ROUTE_PATHS.REVIEW_WRITE, name: ROUTE_NAMES.REVIEW_WRITE, component: () => import('@/pages/reviews/ReviewWritePage.vue'), meta: { titleKey: 'routes.reviewWrite', back: true } },
  { path: ROUTE_PATHS.EVENTS, name: ROUTE_NAMES.EVENTS, component: () => import('@/pages/events/EventsPage.vue'), meta: { titleKey: 'routes.events', back: true } },
  { path: ROUTE_PATHS.EVENT_DETAIL, name: ROUTE_NAMES.EVENT_DETAIL, component: () => import('@/pages/events/EventDetailPage.vue'), meta: { titleKey: 'routes.eventDetail', back: true } },
  { path: ROUTE_PATHS.ACCOUNT, name: ROUTE_NAMES.ACCOUNT, component: () => import('@/pages/account/AccountPage.vue'), meta: { titleKey: 'routes.account', tab: TAB_KEYS.ACCOUNT } },
  { path: ROUTE_PATHS.FARM, name: ROUTE_NAMES.FARM, component: () => import('@/pages/farm/FarmPage.vue'), meta: { titleKey: 'routes.farm', tab: TAB_KEYS.ACCOUNT, back: true } },
  { path: ROUTE_PATHS.CROP_REPORT, name: ROUTE_NAMES.CROP_REPORT, component: () => import('@/pages/crop-report/CropReportPage.vue'), meta: { titleKey: 'routes.cropReport', tab: TAB_KEYS.ACCOUNT, back: true } },
  { path: ROUTE_PATHS.REFERRAL, name: ROUTE_NAMES.REFERRAL, component: () => import('@/pages/referral/ReferralPage.vue'), meta: { titleKey: 'routes.referral', tab: TAB_KEYS.ACCOUNT, back: true } },
  { path: ROUTE_PATHS.MISSIONS, name: ROUTE_NAMES.MISSIONS, component: () => import('@/pages/missions/MissionsPage.vue'), meta: { titleKey: 'routes.missions', tab: TAB_KEYS.POINTS, back: true } },
  { path: ROUTE_PATHS.NOTIFICATIONS, name: ROUTE_NAMES.NOTIFICATIONS, component: () => import('@/pages/notifications/NotificationsPage.vue'), meta: { titleKey: 'routes.notifications', back: true } },
  { path: '/:pathMatch(.*)*', name: ROUTE_NAMES.NOT_FOUND, component: () => import('@/pages/not-found/NotFoundPage.vue'), meta: { titleKey: 'routes.notFound', back: true } },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    return saved || { top: 0 }
  },
})

export default router
