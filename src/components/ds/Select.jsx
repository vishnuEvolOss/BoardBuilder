import styles from './Select.module.css'
import { useId } from 'react'

export function Select({ label, options = [], value, onChange, ...props }){
  const id = useId()
  return (
    <label className={styles.field} htmlFor={id}>
      <span className={styles.label}>{label}</span>
      <select id={id} className={styles.select} value={value} onChange={e => onChange?.(e.target.value, e)} {...props}>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </label>
  )
}
