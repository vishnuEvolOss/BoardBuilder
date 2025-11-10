import { useEffect, useId, useMemo, useRef, useState } from 'react'
import styles from './Tabs.module.css'

export function Tabs({ items = [] }){
  const listRef = useRef(null)
  const panelId = useId()
  const [index, setIndex] = useState(0)
  const ids = useMemo(() => items.map(() => crypto.randomUUID()), [items])

  useEffect(() => {
    const list = listRef.current
    if(!list) return
    const onKey = e => {
      if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) e.preventDefault()
      const count = items.length
      let next = index
      if(e.key === 'ArrowRight') next = (index + 1) % count
      if(e.key === 'ArrowLeft') next = (index - 1 + count) % count
      if(e.key === 'Home') next = 0
      if(e.key === 'End') next = count - 1
      if(next !== index){
        setIndex(next)
        requestAnimationFrame(() => {
          const btns = list.querySelectorAll('button[role="tab"]')
          btns[next]?.focus?.()
        })
      }
    }
    list.addEventListener('keydown', onKey)
    return () => list.removeEventListener('keydown', onKey)
  }, [items.length, index])

  return (
    <div className={styles.tabs}>
      <div ref={listRef} role="tablist" aria-label="Tabs" className={styles.list}>
        {items.map((it, i) => (
          <button
            key={ids[i]}
            role="tab"
            id={`tab-${ids[i]}`}
            aria-selected={i===index}
            aria-controls={`${panelId}-${i}`}
            tabIndex={i===index?0:-1}
            className={i===index?styles.active:styles.tab}
            onClick={() => setIndex(i)}
          >
            {it.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${panelId}-${index}`} aria-labelledby={`tab-${ids[index]}`} className={styles.panel}>
        {items[index]?.content}
      </div>
    </div>
  )
}

