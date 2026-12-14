import { FUN_JOKES_AND_RIDDLES } from '../fun-prompts.data'

const RIDDLE_BREAK_PATTERN = /\b(do vui|ke chuyen|tho|tinh|gia|diem|phan|thuoc)\b/
const FUN_TRIGGER_PATTERN = /\b(ke chuyen|chuyen cuoi|do vui|lam tho|doc tho|hat di|chem gio|vui ve|hai huoc|joke|riddle|poem)\b/

export const riddleAnswerStrategy = {
  id: 'riddle_answer',
  handle(context) {
    const pending = context.state.getPendingRiddle()
    if (!pending || RIDDLE_BREAK_PATTERN.test(context.normalizedQuery)) return null

    const reveal = pending.replace(/\{name\}/g, context.shortName)
    context.state.clearRiddle()
    return {
      text: {
        vi: reveal,
        en: `Nice guess ${context.shortName}! Want another fun riddle or shall we check on your ${context.crop} farm?`,
      },
      actions: [],
    }
  },
}

export const funPromptStrategy = {
  id: 'fun_prompt',
  handle(context) {
    if (!FUN_TRIGGER_PATTERN.test(context.normalizedQuery)) return null

    const funItem = context.pickFresh('intent_fun', FUN_JOKES_AND_RIDDLES)
    if (funItem.type === 'riddle') context.state.setPendingRiddle(funItem.answer)
    return {
      text: {
        vi: funItem.vi.replace(/\{name\}/g, context.shortName),
        en: `Here's a quick smile for you ${context.shortName} 😄: Why did the farmer win an award? Because he was outstanding in his field! Want another one?`,
      },
      actions: [],
    }
  },
}
