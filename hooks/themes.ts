import type { ThemeSetArgs } from 'claude-code'

import { bungeoppang, camp, catWindow } from './scenes'

export type Theme = { id: string; names: string[]; title: string; scene: () => string; tint: `#${string}`; bubble: `#${string}`; ink: `#${string}` }

/** 이름은 한글로도 영어로도 부를 수 있다. 첫 번째가 안내에 나오는 이름이다. */
export const THEMES: Theme[] = [
  { id: 'cat', names: ['고양이', 'cat'], title: '창가 고양이', scene: catWindow, tint: '#1a2146', bubble: '#f3b673', ink: '#2b1a18' },
  { id: 'bungeoppang', names: ['붕어빵', 'bungeoppang'], title: '붕어빵 골목', scene: bungeoppang, tint: '#20203f', bubble: '#ffe0a8', ink: '#4a2410' },
  { id: 'camp', names: ['캠핑', 'camp'], title: '별밤 캠핑', scene: camp, tint: '#0f1a3a', bubble: '#f0a45a', ink: '#2a1608' },
]

export const OFF = ['끄기', 'off']

export const find = (name: string) => THEMES.find(theme => theme.names.includes(name.trim().toLowerCase()))

export const look = (theme: Theme): ThemeSetArgs => ({
  backdrop: { scene: theme.id, glass: { blur: 14, tint: theme.tint, opacity: 0.72 } },
  overrideColorScheme: 'dark',
})

export const bubbles = (theme: Theme): ThemeSetArgs['style'] => ({
  UserMessage: { backgroundColor: theme.bubble, color: theme.ink, radius: 18 },
})
