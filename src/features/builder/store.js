import { create } from 'zustand'

const KEY = 'bb:builder:v2'
const BPS = ['xs','sm','md','lg']

function emptyLayouts(){ return { xs: [], sm: [], md: [], lg: [] } }

function load(){
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    if(v && typeof v === 'object' && v.layouts) return v
  } catch {}
  return { layouts: emptyLayouts(), currentBp: 'md' }
}

export const useBuilderStore = create((set, get) => ({
  // state
  layouts: load().layouts,
  currentBp: load().currentBp,
  selectedId: null,
  history: { xs: [], sm: [], md: [], lg: [] },
  future: { xs: [], sm: [], md: [], lg: [] },

  // helpers
  setBp: (bp) => set({ currentBp: bp }),
  select: (id) => set({ selectedId: id }),

  // CRUD for current breakpoint
  addItem: (partial={}) => set(state => {
    const id = crypto.randomUUID()
    const item = { id, x: 0, y: 0, w: 3, h: 4, title: 'Card', ...partial }
    const bp = state.currentBp
    const next = [...state.layouts[bp], item]
    return pushHistory(state, { [bp]: next })
  }),
  updateItem: (id, patch) => set(state => {
    const bp = state.currentBp
    const next = state.layouts[bp].map(it => it.id===id ? { ...it, ...patch } : it)
    return pushHistory(state, { [bp]: next })
  }),
  setItems: (nextOrFn) => set(state => {
    const bp = state.currentBp
    const current = state.layouts[bp]
    const next = typeof nextOrFn === 'function' ? nextOrFn(current) : nextOrFn
    return pushHistory(state, { [bp]: Array.isArray(next) ? next : [] })
  }),
  clear: () => set(state => {
    const bp = state.currentBp
    return pushHistory(state, { [bp]: [] })
  }),

  // Import all layouts at once (no history push for simplicity)
  setAllLayouts: (layouts) => set(state => ({
    layouts: { xs: layouts.xs||[], sm: layouts.sm||[], md: layouts.md||[], lg: layouts.lg||[] },
    history: state.history, // unchanged
    future: state.future
  })),

  // Undo / Redo
  undo: () => set(state => {
    const bp = state.currentBp
    const hist = state.history[bp]
    if(hist.length === 0) return {}
    const current = state.layouts[bp]
    const prev = hist[hist.length - 1]
    return {
      layouts: { ...state.layouts, [bp]: prev },
      history: { ...state.history, [bp]: hist.slice(0, -1) },
      future: { ...state.future, [bp]: [current, ...state.future[bp]] }
    }
  }),
  redo: () => set(state => {
    const bp = state.currentBp
    const fut = state.future[bp]
    if(fut.length === 0) return {}
    const current = state.layouts[bp]
    const next = fut[0]
    return {
      layouts: { ...state.layouts, [bp]: next },
      history: { ...state.history, [bp]: [...state.history[bp], current] },
      future: { ...state.future, [bp]: fut.slice(1) }
    }
  }),
}))

function pushHistory(state, patchByBp){
  const bp = state.currentBp
  const current = state.layouts[bp]
  const nextLayouts = { ...state.layouts, ...Object.fromEntries(Object.entries(patchByBp).map(([k,v]) => [k, v])) }
  return {
    layouts: nextLayouts,
    history: { ...state.history, [bp]: [...state.history[bp], current] },
    future: { ...state.future, [bp]: [] }
  }
}

useBuilderStore.subscribe(state => {
  try { localStorage.setItem(KEY, JSON.stringify({ layouts: state.layouts, currentBp: state.currentBp })) } catch {}
})
