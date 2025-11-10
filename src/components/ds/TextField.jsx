import styles from './TextField.module.css'
import { useId } from 'react'

export function TextField({ label, help, error, id, ...props }){
  const inputId = id || useId()
  const helpId = help ? `${inputId}-help` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const describedBy = [helpId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <label className={styles.field} htmlFor={inputId}>
      <span className={styles.label}>{label}</span>
      <input id={inputId} aria-invalid={!!error} aria-describedby={describedBy} className={styles.input} {...props} />
      {help && <span id={helpId} className={styles.help}>{help}</span>}
      {error && <span id={errorId} className={styles.error}>{error}</span>}
    </label>
  )
}
