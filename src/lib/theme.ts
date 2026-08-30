import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'sequence-diagram-lab-theme'

/**
 * Theme, remembered per browser.
 *
 * Defaults to the operating system rather than to light. A lab that argues with the machine it is
 * opened on is a lab someone has to adjust before they can read it.
 *
 * localStorage is wrapped because it throws outright in some contexts — a private window with site
 * data blocked, for one. A reader that cannot remember a preference is fine; a reader that will not
 * open is not.
 */
export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const stored = localStorage.getItem(KEY)
      if (stored === 'light' || stored === 'dark') return stored
    } catch {
      /* storage unavailable — fall through to the system preference */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.dataset['theme'] = theme
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const setTheme = (next: Theme) => {
    setThemeState(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* preference is not remembered; the lab still works */
    }
  }

  return [theme, setTheme]
}
