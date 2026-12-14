import { knowledgeTopicStrategy } from './knowledge.strategy'
import { mathStrategy } from './math.strategy'
import { productStrategy } from './product.strategy'
import { funPromptStrategy, riddleAnswerStrategy } from './riddle.strategy'
import { smalltalkStrategy } from './smalltalk.strategy'

/**
 * Open/Closed Principle (OCP) Strategy Registry:
 * Mở rộng thêm intent mới bằng cách đăng ký thêm strategy vào pipeline
 * mà không cần sửa đổi bộ điều phối trung tâm trong local-responder.js.
 */
export function createDefaultChatbotStrategies() {
  return [
    productStrategy,
    riddleAnswerStrategy,
    mathStrategy,
    funPromptStrategy,
    smalltalkStrategy,
    knowledgeTopicStrategy,
  ]
}
