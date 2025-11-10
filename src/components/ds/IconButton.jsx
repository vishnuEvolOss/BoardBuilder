import styles from './IconButton.module.css'

export function IconButton({ label, children, ...props }){
  return (
    <button className={styles.iconButton} aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}
