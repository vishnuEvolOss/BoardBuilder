import { useEffect, useState } from 'react'
import { useLocalStorage } from './useLocalStorage.js'

const prefersLight = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches

export function useTheme(){
  const [stored, setStored] = useLocalStorage('bb:theme', null)
  const [theme, setTheme] = useState(stored || (prefersLight() ? 'light' : 'dark'))

  useEffect(() => { setStored(theme) }, [theme, setStored])

  useEffect(() => {
    const root = document.documentElement
    if(theme === 'light') root.classList.add('light'); else root.classList.remove('light')
  }, [theme])

  const toggle = () => setTheme(t => (t === 'light' ? 'dark' : 'light'))

  return { theme, setTheme, toggle }
}
