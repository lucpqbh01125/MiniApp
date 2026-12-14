/**
 * Các tiện ích thuần cho bộ trả lời chatbot:
 * - Bộ tráo bài chống lặp câu mở đầu/kịch bản (Shuffled Deck)
 * - Nhận diện lời chào theo khung giờ
 * - Máy tính nhẩm nhanh cho các phép toán cơ bản
 */

/** Tạo bộ chọn ngẫu nhiên không lặp liên tiếp theo từng nhóm khóa */
export function createReplyDeck() {
  const poolDecks = new Map()

  return {
    pick(poolKey, variants) {
      if (!Array.isArray(variants) || variants.length === 0) return ''
      if (variants.length === 1) return variants[0]

      let deck = poolDecks.get(poolKey)
      if (!deck || deck.length === 0) {
        deck = variants.map((_, index) => index)
        for (let i = deck.length - 1; i > 0; i--) {
          const randomIndex = Math.floor(Math.random() * (i + 1))
          ;[deck[i], deck[randomIndex]] = [deck[randomIndex], deck[i]]
        }
        const lastIndex = poolDecks.get(`${poolKey}__last`)
        if (deck.length > 1 && deck[0] === lastIndex) {
          ;[deck[0], deck[1]] = [deck[1], deck[0]]
        }
      }

      const chosenIndex = deck.shift()
      poolDecks.set(poolKey, deck)
      poolDecks.set(`${poolKey}__last`, chosenIndex)
      return variants[chosenIndex]
    },

    clear() {
      poolDecks.clear()
    },
  }
}

/** Trả về cụm chào tiếng Việt tự nhiên theo giờ hiện tại */
export function getTimeGreetingVi(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 11) return 'buổi sáng mát lành'
  if (hour >= 11 && hour < 14) return 'buổi trưa'
  if (hour >= 14 && hour < 18) return 'buổi chiều'
  if (hour >= 18 && hour < 22) return 'buổi tối'
  return 'đêm khuya'
}

/** Giải nhanh biểu thức số học 2 toán hạng đơn giản (+, -, ×, ÷) */
export function trySolveMath(rawText) {
  const cleaned = String(rawText || '')
    .toLowerCase()
    .replace(/bằng mấy|bang may|la bao nhieu|là bao nhiêu|\?|=|tính giúp|tinh giup|tính|tinh/g, '')
    .replace(/×|x/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/,/g, '.')
    .trim()

  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)$/)
  if (!match) return null

  const leftOperand = Number(match[1])
  const operator = match[2]
  const rightOperand = Number(match[3])
  if (!Number.isFinite(leftOperand) || !Number.isFinite(rightOperand)) return null

  if (operator === '/' && rightOperand === 0) {
    return { expr: `${leftOperand} ÷ 0`, result: null, divZero: true }
  }

  let computedResult = 0
  if (operator === '+') computedResult = leftOperand + rightOperand
  else if (operator === '-') computedResult = leftOperand - rightOperand
  else if (operator === '*') computedResult = leftOperand * rightOperand
  else if (operator === '/') computedResult = leftOperand / rightOperand

  if (!Number.isFinite(computedResult)) return null

  const formattedResult = Number.isInteger(computedResult)
    ? String(computedResult)
    : Number(computedResult.toFixed(4)).toString()
  const prettyOperator = operator === '*' ? '×' : operator === '/' ? '÷' : operator
  return {
    expr: `${leftOperand} ${prettyOperator} ${rightOperand}`,
    result: formattedResult,
    divZero: false,
  }
}
