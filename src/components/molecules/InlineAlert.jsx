import styles from './InlineAlert.module.css'

export function InlineAlert({ type = 'info', children, role }){
  const ariaRole = role || (type === 'error' ? 'alert' : 'status')
  return (
    <div className={[styles.alert, styles[type]].join(' ')} role={ariaRole}>
      {children}
    </div>
  )
}
