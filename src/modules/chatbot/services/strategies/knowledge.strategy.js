import { buildKnowledgeTopics } from '../knowledge.topics'
import { FOLLOWUP_PATTERN } from '../matcher'

export const knowledgeTopicStrategy = {
  id: 'knowledge_topic',
  handle(context) {
    const topics = buildKnowledgeTopics(context.pickFresh)
    if (context.chatState.lastTopic && FOLLOWUP_PATTERN.test(context.normalizedQuery)) {
      const previousTopic = topics.find((topic) => topic.id === context.chatState.lastTopic)
      if (previousTopic?.followup) return previousTopic.followup()
    }

    let bestTopic = null
    let bestScore = 0
    for (const topic of topics) {
      let score = 0
      for (const pattern of topic.patterns) {
        const matches = context.normalizedQuery.match(new RegExp(pattern.source, 'g'))
        if (matches) score += matches.length
      }
      if (score > bestScore) {
        bestScore = score
        bestTopic = topic
      }
    }

    if (bestTopic) {
      context.state.clearRiddle()
      context.chatState.lastTopic = bestTopic.id
      return bestTopic.reply()
    }

    return null
  },
}
