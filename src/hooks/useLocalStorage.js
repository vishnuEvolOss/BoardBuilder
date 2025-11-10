import { useCallback, useEffect, useState } from 'react'

export function useLocalStorage(key, initialValue){
  const read = useCallback(() => {
    try {
      const v = window.localStorage.getItem(key)
      return v ? JSON.parse(v) : initialValue
    } catch {
      return initialValue
    }
  }, [key, initialValue])

  const [value, setValue] = useState(read)

  useEffect(() => { setValue(read()) }, [read])

  const set = useCallback((v) => {
    const next = v instanceof Function ? v(value) : v
    setValue(next)
    try { window.localStorage.setItem(key, JSON.stringify(next)) } catch {}
  }, [key, value])

  return [value, set]
}
