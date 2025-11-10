// 12-column grid helpers and collision detection
export const COLS = 12
export const GAP = 8
export const ROW_H = 24

export function snap(x, y, w, h, width){
  const colW = (width - GAP*(COLS-1)) / COLS
  const col = Math.max(0, Math.min(COLS-1, Math.round(x / (colW+GAP))))
  const row = Math.max(0, Math.round(y / (ROW_H+GAP)))
  const span = Math.max(1, Math.min(COLS-col, Math.round(w / (colW+GAP))))
  const rows = Math.max(1, Math.round(h / (ROW_H+GAP)))
  return { x: col, y: row, w: span, h: rows }
}

export function toPixels(item, width){
  const colW = (width - GAP*(COLS-1)) / COLS
  return {
    left: item.x * (colW+GAP),
    top: item.y * (ROW_H+GAP),
    width: item.w*colW + (item.w-1)*GAP,
    height: item.h*ROW_H + (item.h-1)*GAP,
  }
}

export function collide(a, b){
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)
}

export function resolve(layout){
  // Simple vertical compaction: if overlaps, push down
  const items = [...layout].sort((a,b) => a.y - b.y || a.x - b.x)
  for(let i=0;i<items.length;i++){
    for(let j=0;j<items.length;j++){
      if(i===j) continue
      while(collide(items[i], items[j])){
        items[j] = { ...items[j], y: items[i].y + items[i].h }
      }
    }
  }
  return items
}
