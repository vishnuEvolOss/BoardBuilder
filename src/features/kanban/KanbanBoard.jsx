import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './Kanban.module.css'
import { useKanban } from './store.js'
import { Button } from '../../components/ds/Button.jsx'
import VirtualList from './VirtualList.jsx'

export default function KanbanBoard(){
  const {
    columns,
    addColumn,
    filterQuery,
    setFilterQuery,
    filterTags,
    toggleFilterTag,
    clearFilters,
    allTags,
    undo,
    redo,
  } = useKanban()

  const tags = allTags()
  // Optional worker for search matching IDs
  const workerRef = useRef(null)
  const [searchIds, setSearchIds] = useState(null) // null => no restriction
  useEffect(() => {
    workerRef.current = new Worker(new URL('./searchWorker.js', import.meta.url), { type: 'module' })
    const w = workerRef.current
    w.onmessage = (e) => setSearchIds(e.data?.ids || [])
    return () => { w.terminate(); workerRef.current = null }
  }, [])
  useEffect(() => {
    if(!workerRef.current) return
    const w = workerRef.current
    const q = filterQuery
    if(!q){ setSearchIds(null); return }
    const timer = setTimeout(() => { w.postMessage({ columns, query: q }) }, 150)
    return () => clearTimeout(timer)
  }, [columns, filterQuery])
  return (
    <div className={styles.board}>
      <div className={styles.header}>
        <div className={styles.toolbar}>
          <input
            className={styles.search}
            type="search"
            placeholder="Search cards..."
            value={filterQuery}
            onChange={e=>setFilterQuery(e.target.value)}
          />
          <div className={styles.tagsRow}>
            {tags.length===0 ? <span className={styles.muted}>No tags yet</span> : tags.map(tag => (
              <button key={tag} className={[styles.tag, filterTags.includes(tag)?styles.tagActive:''].join(' ')} onClick={()=>toggleFilterTag(tag)}>{tag}</button>
            ))}
            {(filterQuery || filterTags.length>0) && (
              <button className={styles.clear} onClick={clearFilters}>Clear</button>
            )}
          </div>
        </div>
        <div className={styles.headerRight}>
          <Button variant="ghost" onClick={undo}>Undo</Button>
          <Button variant="ghost" onClick={redo}>Redo</Button>
          <Button onClick={() => addColumn('New Column')}>Add Column</Button>
        </div>
      </div>
      <div className={styles.columns}>
        {columns.map(col => (
          <Column key={col.id} column={col} filterQuery={filterQuery} filterTags={filterTags} searchIds={searchIds} />
        ))}
      </div>
    </div>
  )
}

function Column({ column, filterQuery, filterTags, searchIds }){
  const { renameColumn, deleteColumn, setColumnColor, addCard, moveCard } = useKanban()
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(column.title)

  const filteredCards = useMemo(() => {
    const q = filterQuery.trim().toLowerCase()
    return column.cards.filter(cd => {
      const matchesQ = searchIds ? searchIds.includes(cd.id) : (q ? (cd.title?.toLowerCase().includes(q) || cd.desc?.toLowerCase().includes(q)) : true)
      const matchesTags = filterTags.length ? (filterTags.every(t => (cd.tags||[]).includes(t))) : true
      return matchesQ && matchesTags
    })
  }, [column.cards, filterQuery, filterTags, searchIds])

  function onDropColumn(e){
    e.preventDefault()
    const cardId = e.dataTransfer.getData('text/plain')
    if(cardId){ moveCard(cardId, column.id, column.cards.length) }
  }

  return (
    <div className={styles.column} onDragOver={(e)=>e.preventDefault()} onDrop={onDropColumn} style={{ '--col': column.color }}>
      <header className={styles.colHeader}>
        <span className={styles.colDot} style={{ background: column.color }} />
        {editing ? (
          <form onSubmit={e => { e.preventDefault(); renameColumn(column.id, title); setEditing(false) }} className={styles.inlineForm}>
            <input className={styles.titleInput} value={title} onChange={e=>setTitle(e.target.value)} onBlur={()=>{ renameColumn(column.id, title); setEditing(false) }} autoFocus />
          </form>
        ) : (
          <h3 className={styles.colTitle} onClick={()=>setEditing(true)}>{column.title}</h3>
        )}
        <input className={styles.color} type="color" value={column.color} title="Column color" onChange={e=>setColumnColor(column.id, e.target.value)} />
        <button className={styles.icon} aria-label="Delete column" onClick={()=>deleteColumn(column.id)}>✕</button>
      </header>
      <VirtualList
        className={styles.cards}
        items={filteredCards}
        rowHeight={100}
        overscan={6}
        renderRow={(card, idx) => (
          <Card key={card.id} card={card} columnId={column.id} index={idx} />
        )}
      />
      <div className={styles.footer}>
        <Button variant="ghost" onClick={() => addCard(column.id, 'New Card')}>Add Card</Button>
      </div>
    </div>
  )
}

function Card({ card, columnId, index }){
  const { updateCard, deleteCard, moveCard, addCardTag, removeCardTag } = useKanban()
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(card.title)
  const [tagInput, setTagInput] = useState('')
  const [desc, setDesc] = useState(card.desc || '')

  function onDragStart(e){
    e.dataTransfer.setData('text/plain', card.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  function onDropBefore(e){
    e.preventDefault()
    const cardId = e.dataTransfer.getData('text/plain')
    if(cardId){ moveCard(cardId, columnId, index) }
  }
  function onDropAfter(e){
    e.preventDefault()
    const cardId = e.dataTransfer.getData('text/plain')
    if(cardId){ moveCard(cardId, columnId, index+1) }
  }

  return (
    <div className={styles.cardWrap}>
      <div className={styles.dropZone} onDragOver={(e)=>e.preventDefault()} onDrop={onDropBefore} aria-hidden />
      <article
        role="article"
        aria-label={card.title}
        className={styles.card}
        draggable
        onDragStart={onDragStart}
        style={{ borderLeftColor: card.color }}
      >
        <header className={styles.cardHeader}>
          {editing ? (
            <form onSubmit={e=>{e.preventDefault(); updateCard(card.id, { title }); setEditing(false)}} className={styles.inlineForm}>
              <input className={styles.titleInput} value={title} onChange={e=>setTitle(e.target.value)} onBlur={()=>{ updateCard(card.id, { title }); setEditing(false) }} autoFocus />
            </form>
          ) : (
            <h4 className={styles.cardTitle} onClick={()=>setEditing(true)}>{card.title}</h4>
          )}
          <input className={styles.color} type="color" value={card.color} title="Card color" onChange={e=>updateCard(card.id, { color: e.target.value })} />
          <button className={styles.icon} aria-label="Delete card" onClick={()=>deleteCard(card.id)}>✕</button>
        </header>
        <div className={styles.cardDesc}>
          <form onSubmit={e=>{e.preventDefault(); updateCard(card.id, { desc });}}>
            <textarea
              className={styles.descInput}
              placeholder="Add a description..."
              value={desc}
              onChange={e=>setDesc(e.target.value)}
              onBlur={()=>updateCard(card.id, { desc })}
              rows={3}
            />
          </form>
        </div>
        <div className={styles.cardTags}>
          {(card.tags||[]).map(t => (
            <span key={t} className={styles.tagChip} onClick={()=>removeCardTag(card.id, t)}>{t} ✕</span>
          ))}
          <form onSubmit={e=>{e.preventDefault(); const v=tagInput.trim(); if(v){ addCardTag(card.id, v); setTagInput('') }}}>
            <input className={styles.tagInput} placeholder="Add tag" value={tagInput} onChange={e=>setTagInput(e.target.value)} />
          </form>
        </div>
      </article>
      <div className={styles.dropZone} onDragOver={(e)=>e.preventDefault()} onDrop={onDropAfter} aria-hidden />
    </div>
  )
}
