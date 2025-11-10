import { useEffect, useMemo, useRef, useState } from 'react'

export default function VirtualList({ items, rowHeight=84, overscan=4, renderRow, className }){
  const ref = useRef(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    const el = ref.current
    if(!el) return
    const onScroll = () => setScrollTop(el.scrollTop)
    const ro = new ResizeObserver(() => setHeight(el.clientHeight))
    el.addEventListener('scroll', onScroll)
    ro.observe(el)
    setHeight(el.clientHeight)
    return () => { el.removeEventListener('scroll', onScroll); ro.disconnect() }
  }, [])

  const total = items.length * rowHeight
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const visibleCount = Math.ceil(height / rowHeight) + overscan*2
  const endIndex = Math.min(items.length, startIndex + visibleCount)
  const offsetY = startIndex * rowHeight
  const slice = useMemo(() => items.slice(startIndex, endIndex), [items, startIndex, endIndex])

  return (
    <div ref={ref} className={className} style={{ overflowY: 'auto' }}>
      <div style={{ position: 'relative', height: total }}>
        <div style={{ position: 'absolute', inset: '0 0 auto 0', transform: `translateY(${offsetY}px)` }}>
          {slice.map((item, i) => renderRow(item, startIndex + i))}
        </div>
      </div>
    </div>
  )
}
