import styles from './Switch.module.css'
import { useId, useState } from 'react'

export function Switch({ label, checked: controlled, onChange }){
  const id = useId()
  const [uncontrolled, setUncontrolled] = useState(false)
  const checked = controlled ?? uncontrolled

  const toggle = (e) => {
    const next = !checked
    setUncontrolled(next)
    onChange?.(next, e)
  }

  return (
    <div className={styles.wrap}>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        className={styles.switch}
        onClick={toggle}
      >
        <span className={styles.thumb} />
      </button>
      {label && (
        <label htmlFor={id} className={styles.label} onClick={toggle}>{label}</label>
      )}
    </div>
  )
}
