import type { EngineInterface, Register } from 'claude-code'

import { bubbles, find, look, OFF, THEMES } from './themes'
import type { Theme } from './themes'

const KEY = 'theme'
const LIST = THEMES.map(theme => `/mingu-theme ${theme.names[0]}  ${theme.title}`).join('\n')

/** 말풍선 색을 모르는 옛 버전에서는 배경만 입힌다. */
async function wear($: EngineInterface, theme: Theme) {
  try {
    return await $.theme.set({ ...look(theme), style: bubbles(theme) })
  } catch {
    return await $.theme.set({ backdrop: look(theme).backdrop })
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'mingu-theme', description: '밍구 테마 입히기: 고양이, 붕어빵, 캠핑, 끄기' })
    const theme = find(String((await $.store.get(KEY)) ?? ''))

    if (theme !== undefined) {
      await wear($, theme)
    }

    return next(e)
  })

  on('command.run', { command: 'mingu-theme' }, async ($, e) => {
    const name = e.args.trim().toLowerCase()

    if (OFF.includes(name)) {
      await $.store.delete(KEY)
      await $.theme.clear()

      return { text: '테마를 껐어요. 원래 화면이에요.' }
    }
    const theme = find(name)

    if (theme === undefined) {
      return { text: `이렇게 골라요.\n${LIST}\n/mingu-theme 끄기  원래 화면` }
    }
    await $.store.set(KEY, theme.names[0])
    const set = await wear($, theme)

    return { text: set.isDrawn ? `${theme.title} 테마를 입혔어요. 끄려면 /mingu-theme 끄기` : `${theme.title} 테마를 골랐지만 이 화면에는 안 보여요. Claude 컴퓨터 앱의 Code 탭에서 열어 주세요.` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const theme = THEMES.find(one => one.id === e.props.scene)

    if (theme === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={theme.scene()} alt={theme.title} isInteractive />
  })
}
