import type { Theme } from './theme'

/**
 * Mermaid palettes, one per theme.
 *
 * Mermaid's own `dark` theme is not used: it renders notes in a colour close to its actor boxes, and
 * the notes here are where every rule lives. They have to be the thing your eye lands on in both
 * themes, which is a deliberate choice rather than a default worth accepting.
 */
export function mermaidConfig(theme: Theme) {
  const light = {
    primaryColor: '#f6f5f3',
    primaryTextColor: '#1c1b1a',
    primaryBorderColor: '#c9c5bd',
    lineColor: '#8a857c',
    actorBkg: '#ffffff',
    actorBorder: '#c9c5bd',
    actorTextColor: '#1c1b1a',
    noteBkgColor: '#fdf6e3',
    noteBorderColor: '#d9cfae',
    noteTextColor: '#3a352c',
    signalColor: '#4a463f',
    signalTextColor: '#1c1b1a',
    labelBoxBkgColor: '#f6f5f3',
    labelBoxBorderColor: '#c9c5bd',
    labelTextColor: '#1c1b1a',
    loopTextColor: '#1c1b1a',
    altBackground: '#faf9f7',
sequenceNumberColor: '#ffffff',
  }
  const dark = {
    primaryColor: '#26262b',
    primaryTextColor: '#e8e6e3',
    primaryBorderColor: '#44444c',
    lineColor: '#7d7d88',
    actorBkg: '#2e2e35',
    actorBorder: '#4a4a54',
    actorTextColor: '#e8e6e3',
    noteBkgColor: '#3a3524',
    noteBorderColor: '#6b6142',
    noteTextColor: '#f0e6c8',
    signalColor: '#a8a8b4',
    signalTextColor: '#e8e6e3',
    labelBoxBkgColor: '#2e2e35',
    labelBoxBorderColor: '#4a4a54',
    labelTextColor: '#e8e6e3',
    loopTextColor: '#e8e6e3',
    altBackground: '#232329',
    sequenceNumberColor: '#1c1b1a',
  }
  return {
    startOnLoad: false,
    theme: 'base' as const,
    securityLevel: 'strict' as const,
    themeVariables: {
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      fontSize: '13px',
      ...(theme === 'dark' ? dark : light),
    },
  }
}
