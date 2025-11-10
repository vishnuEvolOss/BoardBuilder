export function trapFocus(container) {
  const focusable = container.querySelectorAll(
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
  )
  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  function handle(e){
    if(e.key !== 'Tab') return
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus() }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus() }
  }

  container.addEventListener('keydown', handle)
  return () => container.removeEventListener('keydown', handle)
}
