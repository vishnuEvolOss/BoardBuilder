import styles from './Checkbox.module.css'
import { useId } from 'react'

export function Checkbox({ label, checked, onChange, ...props }){
  const id = useId()
  return (
    <div className={styles.wrap}>
      <input id={id} type="checkbox" className={styles.box} checked={checked} onChange={e => onChange?.(e.target.checked, e)} {...props} />
      {label && <label htmlFor={id} className={styles.label}>{label}</label>}
    </div>
  )
}
