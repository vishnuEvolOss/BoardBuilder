import { useEffect, useId, useRef, useState } from 'react'
import styles from './Tooltip.module.css'

export function Tooltip({ label, children, placement = 'top' }){
  const id = useId()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if(!el) return
    const onKey = e => { if(e.key === 'Escape') setOpen(false) }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [])

  return (
    <span className={styles.wrap} ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {typeof children === 'function'
        ? children({ 'aria-describedby': open ? id : undefined, onFocus: () => setOpen(true), onBlur: () => setOpen(false) })
        : (
          <span tabIndex={0} aria-describedby={open ? id : undefined} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
            {children}
          </span>
        )}
      {open && (
        <span role="tooltip" id={id} data-placement={placement} className={styles.tip}>{label}</span>
      )}
    </span>
  )
}
