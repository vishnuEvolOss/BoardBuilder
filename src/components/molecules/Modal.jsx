import { useEffect, useRef } from 'react'
import styles from './Modal.module.css'
import { trapFocus } from '../../utils/a11y.js'

export function Modal({ open, onClose, title, children }){
  const ref = useRef(null)

  useEffect(() => {
    if(!open || !ref.current) return
    const el = ref.current
    const restore = trapFocus(el)
    const prev = document.activeElement
    el.focus()

    function onKey(e){ if(e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)

    return () => {
      restore()
      document.removeEventListener('keydown', onKey)
      prev && prev.focus?.()
    }
  }, [open, onClose])

  if(!open) return null
  return (
    <div className={styles.backdrop} role="presentation" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={styles.modal}
        ref={ref}
        tabIndex={-1}
        onMouseDown={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}
