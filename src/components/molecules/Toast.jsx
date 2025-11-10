import { createContext, useContext, useMemo, useState } from 'react'
import styles from './Toast.module.css'

const ToastCtx = createContext(null)

export function ToastProvider({ children }){
  const [toasts, setToasts] = useState([])

  const api = useMemo(() => ({
    show: (message, opts={}) => {
      const id = crypto.randomUUID()
      const toast = { id, message, type: opts.type || 'info', duration: opts.duration ?? 3000 }
      setToasts(t => [...t, toast])
      if(toast.duration) setTimeout(() => dismiss(id), toast.duration)
      return id
    },
  }), [])

  const dismiss = id => setToasts(t => t.filter(x => x.id !== id))

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className={styles.stack} aria-live="polite" aria-atomic="true">
        {toasts.map(t => (
          <div key={t.id} className={[styles.toast, styles[t.type]].join(' ')} role="status">
            <span>{t.message}</span>
            <button className={styles.close} aria-label="Dismiss" onClick={() => dismiss(t.id)}>✕</button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast(){
  const ctx = useContext(ToastCtx)
  if(!ctx) throw new Error('useToast must be used within <ToastProvider>')
  return ctx
}
