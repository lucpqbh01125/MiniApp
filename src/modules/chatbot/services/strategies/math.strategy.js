import { trySolveMath } from '../deck.util'

export const mathStrategy = {
  id: 'math',
  handle(context) {
    const mathResult = trySolveMath(context.rawInput)
    if (!mathResult) return null

    if (mathResult.divZero) {
      return {
        text: {
          vi: `Á à ${context.shortName} định hack não em bằng phép chia cho 0 hả 😆! Phép này máy tính cũng bó tay luôn đó — thử đổi số khác xem em tính nhanh cỡ nào nè?`,
          en: `Haha trying to divide by zero ${context.shortName}? Give me another calculation and watch how fast I solve it!`,
        },
        actions: [],
      }
    }

    const vi = context.pickFresh('intent_math', [
      `Bấm máy trong 0,01 giây nè ${context.shortName} ⚡: ${mathResult.expr} = ${mathResult.result}! Chuẩn không cần chỉnh luôn — ${context.shortName} đang tính tiền phân bón, diện tích vườn hay thử độ nhanh của em đó? 😉`,
      `Dễ ợt luôn ${context.shortName} ơi 😎! ${mathResult.expr} = ${mathResult.result} nha. Còn phép tính nào hay cần em tính luôn lượng phân theo diện tích vườn không?`,
      `Ting! Đáp án là ${mathResult.result} (${mathResult.expr}) nha ${context.shortName} ✨! Tính nhanh vậy xứng đáng mấy điểm nè, hay cần em tính tiếp bài khác?`,
    ])
    return {
      text: { vi, en: `${mathResult.expr} = ${mathResult.result}! Need another quick calculation?` },
      actions: [],
    }
  },
}
