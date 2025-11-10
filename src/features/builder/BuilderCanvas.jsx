import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './Builder.module.css'
import { COLS, GAP, ROW_H, snap, toPixels, resolve, collide } from './grid.js'
import { useBuilderStore } from './store.js'
import { Button } from '../../components/ds/Button.jsx'

function useRafThrottle(fn){
  const ref = useRef(null)
  return (...args) => {
    if(ref.current) return
    ref.current = requestAnimationFrame(() => {
      ref.current = null
      fn(...args)
    })
  }
}

export default function BuilderCanvas(){
  const containerRef = useRef(null)
  const [size, setSize] = useState({ width: 0 })
  const {
    layouts,
    currentBp,
    setBp,
    select,
    selectedId,
    addItem,
    setItems,
    updateItem,
    undo,
    redo,
  } = useBuilderStore()
  const items = layouts[currentBp] || []
  const [active, setActive] = useState(null) // { id, mode: 'move'|'resize', startX, startY, orig }

  // Resize observer for container width
  useEffect(() => {
    const el = containerRef.current
    if(!el) return
    const obs = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      setSize({ width: w })
      // Breakpoints
      const bp = w < 600 ? 'xs' : w < 900 ? 'sm' : w < 1200 ? 'md' : 'lg'
      setBp(bp)
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [setBp])

  const onPointerDown = (e, id, mode='move') => {
    if(e.button !== 0) return
    const rect = containerRef.current.getBoundingClientRect()
    const startX = e.clientX - rect.left
    const startY = e.clientY - rect.top
    const it = items.find(x => x.id===id)
    setActive({ id, mode, startX, startY, orig: { ...it } })
    select(id)
    e.preventDefault()
  }

  const moveThrottled = useRafThrottle((clientX, clientY) => {
    setItems(curr => {
      if(!active) return curr
      const rect = containerRef.current.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top

      const it = curr.find(x => x.id===active.id)
      const others = curr.filter(x => x.id!==active.id)

      let next
      if(active.mode==='move'){
        const dx = x - active.startX
        const dy = y - active.startY
        const px = toPixels(active.orig, size.width)
        next = snap(px.left + dx, px.top + dy, px.width, px.height, size.width)
        next = { ...it, ...next }
      } else { // resize from bottom-right
        const px = toPixels(active.orig, size.width)
        const w = Math.max(24, (x - (px.left)) )
        const h = Math.max(24, (y - (px.top)) )
        const snapped = snap(px.left, px.top, w, h, size.width)
        next = { ...it, x: active.orig.x, y: active.orig.y, w: snapped.w, h: snapped.h }
      }

      // prevent overlaps: if collides, temporarily push down using resolve
      const temp = [...others, next]
      const compact = resolve(temp)
      return compact
    })
  })

  useEffect(() => {
    const onMove = e => {
      if(!active) return
      moveThrottled(e.clientX, e.clientY)
    }
    const onUp = () => setActive(null)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [active, moveThrottled])

  const gridRows = useMemo(() => {
    const maxBottom = items.reduce((m, it) => Math.max(m, it.y + it.h), 6)
    return maxBottom + 3
  }, [items])

  // Keyboard navigation for selected card
  useEffect(() => {
    const el = containerRef.current
    if(!el) return
    function onKey(e){
      if(!selectedId) return
      const delta = (key) => {
        const it = items.find(i => i.id===selectedId)
        if(!it) return
        let patch = {}
        const step = e.shiftKey ? 0 : 1
        if(key==='ArrowUp') patch = { y: Math.max(0, it.y - 1) }
        if(key==='ArrowDown') patch = { y: it.y + 1 }
        if(key==='ArrowLeft') patch = { x: Math.max(0, it.x - 1) }
        if(key==='ArrowRight') patch = { x: Math.min(COLS - it.w, it.x + 1) }
        if(e.shiftKey){
          if(key==='ArrowRight') patch = { w: Math.min(COLS - it.x, it.w + 1) }
          if(key==='ArrowLeft') patch = { w: Math.max(1, it.w - 1) }
          if(key==='ArrowDown') patch = { h: it.h + 1 }
          if(key==='ArrowUp') patch = { h: Math.max(1, it.h - 1) }
        }
        if(Object.keys(patch).length){ e.preventDefault(); updateItem(selectedId, patch) }
      }
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) delta(e.key)
      if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='z' && !e.shiftKey){ e.preventDefault(); undo() }
      if(((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='z' && e.shiftKey) || ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='y')){ e.preventDefault(); redo() }
    }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [items, selectedId, updateItem, undo, redo])

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <strong>Breakpoint: {currentBp.toUpperCase()}</strong>
        <Button onClick={() => addItem({ title: `Card ${items.length+1}` })}>Add Card</Button>
        <Button variant="ghost" onClick={undo} aria-keyshortcuts="Ctrl+Z">Undo</Button>
        <Button variant="ghost" onClick={redo} aria-keyshortcuts="Ctrl+Shift+Z">Redo</Button>
        <ExportImportAll />
      </div>
      <div
        ref={containerRef}
        className={styles.canvas}
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: GAP }}
        tabIndex={0}
        aria-label="Grid canvas"
        aria-describedby="builder-instructions"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown"
      >
        <p id="builder-instructions" className={styles.srOnly}>
          Use Arrow keys to move the selected card. Hold Shift and use Arrow keys to resize. Click or Tab to a card to select it. Use Ctrl or Command plus Z to undo, and Shift+Z to redo.
        </p>
        {/* Grid background rows */}
        {Array.from({ length: gridRows }).map((_, i) => (
          <div key={i} aria-hidden className={styles.row} style={{ height: ROW_H }} />
        ))}

        {/* Cards */}
        {size.width>0 && items.map(it => {
          const px = toPixels(it, size.width)
          return (
            <div
              key={it.id}
              role="group"
              aria-label={it.title}
              className={[styles.card, selectedId===it.id?styles.selected:''].join(' ')}
              style={{ left: px.left, top: px.top, width: px.width, height: px.height }}
              tabIndex={0}
              onFocus={() => select(it.id)}
              onPointerDown={(e) => onPointerDown(e, it.id, 'move')}
            >
              <div className={styles.cardHeader}>{it.title}</div>
              <div className={styles.cardBody}>x{it.x}, y{it.y}, w{it.w}, h{it.h}</div>
              <div className={styles.handle} onPointerDown={(e) => onPointerDown(e, it.id, 'resize')} aria-label="Resize" />
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ExportImportAll(){
  const { layouts, currentBp, setItems, setAllLayouts, clear } = useBuilderStore()
  const onExport = () => {
    const blob = new Blob([JSON.stringify({ layouts }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'layouts.json'
    a.click()
    URL.revokeObjectURL(url)
  }
  const onImport = async (e) => {
    const file = e.target.files?.[0]
    if(!file) return
    try{
      const text = await file.text()
      const json = JSON.parse(text)
      if(json && json.layouts){ setAllLayouts(json.layouts) }
      else if(Array.isArray(json)){ setItems(json) } // backward compat
    } catch {}
    e.target.value = ''
  }
  return (
    <div className={styles.exportRow}>
      <Button variant="ghost" onClick={onExport}>Export</Button>
      <label className={styles.importBtn}>
        <input type="file" accept="application/json" onChange={onImport} style={{ display:'none' }} />
        <span>Import</span>
      </label>
      <Button variant="ghost" onClick={clear}>Clear {currentBp.toUpperCase()}</Button>
    </div>
  )
}
