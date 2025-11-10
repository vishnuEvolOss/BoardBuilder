import { useTheme } from '../hooks/useTheme.js'
import btn from './ds/Button.module.css'

export function ThemeToggle(){
  const { theme, toggle } = useTheme()
  return (
    <button className={btn.button} aria-label="Toggle color theme" onClick={toggle}>
      {theme === 'light' ? '🌞' : '🌙'}
    </button>
  )
}
