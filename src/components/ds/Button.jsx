import cls from './Button.module.css'

export function Button({ variant = 'primary', size = 'md', children, ...props }){
  return (
    <button className={[cls.button, cls[variant], cls[size]].join(' ')} {...props}>
      {children}
    </button>
  )
}
