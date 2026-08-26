import type { Answers } from '../src/lib/domain/types';

export function completeAnswers(overrides: Partial<Answers> = {}): Answers {
  return {
    problem: {
      optionId: 'homework',
      detail: 'Friday, when the whole class lost their reading logs',
    },
    who: { optionId: 'class', detail: 'The Forgetters' },
    idea: {
      when: 'forgets something important',
      does: 'sends a friendly reminder',
      so: 'the problem gets smaller',
      detail: 'because I hate losing my reading log',
    },
    memory: { optionId: 'notes' },
    where: { optionId: 'offline', detail: 'by the school gate, in the morning' },
    share: { optionId: 'world', detail: 'my grandma' },
    budget: {
      money: { optionId: 'free', label: '$0 — free tools only' },
      time: { optionId: 't30', label: '30 minutes a week' },
    },
    name: 'Homework Hero',
    sketch: {
      strokes: [{ color: '#241E4E', width: 22, points: [{ x: 100, y: 100 }, { x: 300, y: 500 }] }],
      stamps: [{ emoji: '⭐', x: 700, y: 300, size: 150 }],
    },
    pitch: {
      bestPart: { optionId: 'game', label: 'it turns boring stuff into a game' },
      ask: { optionId: 'tester', label: 'a friend to test it' },
    },
    test: {
      tester: { optionId: 'bff', label: 'my best friend' },
      task: { optionId: 'pitch', label: 'listen to my pitch' },
      watch: { optionId: 'smile', label: 'what makes them smile' },
      success: { optionId: 'wow', label: 'they say WOW' },
    },
    ...overrides,
  };
}
