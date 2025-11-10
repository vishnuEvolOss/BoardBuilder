import { create } from 'zustand'

const KEY = 'bb:kanban:v1'

function load(){
  try{ const v = JSON.parse(localStorage.getItem(KEY)); if(v && v.columns) return v } catch{}
  const col1 = { id: crypto.randomUUID(), title: 'Backlog', color: '#64748b', cards: [] }
  const col2 = { id: crypto.randomUUID(), title: 'In Progress', color: '#2563eb', cards: [] }
  const col3 = { id: crypto.randomUUID(), title: 'Done', color: '#16a34a', cards: [] }
  return { columns: [col1, col2, col3] }
}

export const useKanban = create((set, get) => ({
  columns: load().columns,
  filterQuery: '',
  filterTags: [],
  history: [],
  future: [],

  // Derived helpers (selectors)
  allTags: () => Array.from(new Set(get().columns.flatMap(c => c.cards.flatMap(cd => cd.tags || [])))).sort(),

  // Filters
  setFilterQuery: (q) => set({ filterQuery: q }),
  toggleFilterTag: (tag) => set(state => {
    const on = state.filterTags.includes(tag)
    return { filterTags: on ? state.filterTags.filter(t=>t!==tag) : [...state.filterTags, tag] }
  }),
  clearFilters: () => set({ filterQuery: '', filterTags: [] }),

  // Column operations
  addColumn: (title='New Column') => set(state => pushHistory(state, {
    columns: [...state.columns, { id: crypto.randomUUID(), title, color: '#334155', cards: [] }]
  })),
  renameColumn: (id, title) => set(state => pushHistory(state, {
    columns: state.columns.map(c => c.id===id ? { ...c, title } : c)
  })),
  setColumnColor: (id, color) => set(state => pushHistory(state, {
    columns: state.columns.map(c => c.id===id ? { ...c, color } : c)
  })),
  deleteColumn: (id) => set(state => pushHistory(state, {
    columns: state.columns.filter(c => c.id!==id)
  })),

  // Card operations
  addCard: (columnId, title='New Card') => set(state => pushHistory(state, {
    columns: state.columns.map(c => c.id===columnId ? { ...c, cards: [...c.cards, { id: crypto.randomUUID(), title, desc: '', color: '#0ea5e9', tags: [] }] } : c)
  })),
  updateCard: (cardId, patch) => set(state => pushHistory(state, {
    columns: state.columns.map(c => ({
      ...c,
      cards: c.cards.map(cd => cd.id===cardId ? { ...cd, ...patch } : cd)
    }))
  })),
  deleteCard: (cardId) => set(state => pushHistory(state, {
    columns: state.columns.map(c => ({ ...c, cards: c.cards.filter(cd => cd.id!==cardId) }))
  })),
  addCardTag: (cardId, tag) => set(state => pushHistory(state, {
    columns: state.columns.map(c => ({
      ...c,
      cards: c.cards.map(cd => cd.id===cardId ? { ...cd, tags: Array.from(new Set([...(cd.tags||[]), tag])) } : cd)
    }))
  })),
  removeCardTag: (cardId, tag) => set(state => pushHistory(state, {
    columns: state.columns.map(c => ({
      ...c,
      cards: c.cards.map(cd => cd.id===cardId ? { ...cd, tags: (cd.tags||[]).filter(t=>t!==tag) } : cd)
    }))
  })),

  moveCard: (cardId, toColumnId, toIndex) => set(state => {
    let card = null
    const without = state.columns.map(c => {
      const idx = c.cards.findIndex(cd => cd.id===cardId)
      if(idx>-1){ card = c.cards[idx]; return { ...c, cards: c.cards.filter((_,i)=>i!==idx) } }
      return c
    })
    if(!card) return {}
    const nextCols = without.map(c => {
      if(c.id!==toColumnId) return c
      const cards = [...c.cards]
      const idx = Math.max(0, Math.min(cards.length, toIndex))
      cards.splice(idx, 0, card)
      return { ...c, cards }
    })
    return pushHistory(state, { columns: nextCols })
  }),

  // Undo/Redo
  undo: () => set(state => {
    if(state.history.length===0) return {}
    const prev = state.history[state.history.length-1]
    return { columns: prev, history: state.history.slice(0,-1), future: [state.columns, ...state.future] }
  }),
  redo: () => set(state => {
    if(state.future.length===0) return {}
    const [next, ...rest] = state.future
    return { columns: next, history: [...state.history, state.columns], future: rest }
  }),
}))

function pushHistory(state, patch){
  return { ...patch, history: [...state.history, state.columns], future: [] }
}

useKanban.subscribe(state => {
  try{ localStorage.setItem(KEY, JSON.stringify({ columns: state.columns })) } catch{}
})
