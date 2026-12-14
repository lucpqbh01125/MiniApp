import { formatCurrency, formatDate, formatNumber, getGreetingKeyByHour, maskPhone } from '@/utils'
import { useI18n } from './useI18n'

/**
 * Composable định dạng số, tiền tệ, ngày tháng tự động theo ngôn ngữ đang chọn (vi/en).
 */
export function useFormat() {
  const { locale, t } = useI18n()

  const fmtNumber = (value) => formatNumber(value, locale.value)
  const fmtCurrency = (value, currencyCode = 'VND') => formatCurrency(value, locale.value, currencyCode)
  const fmtDate = (isoDate, options) => formatDate(isoDate, options, locale.value)
  const fmtGreeting = (date) => t(getGreetingKeyByHour(date))

  return {
    fmtNumber,
    fmtCurrency,
    fmtDate,
    fmtGreeting,
    maskPhone,
  }
}
