self.onmessage = (e) => {
  const { columns, query } = e.data || {}
  const q = (query || '').trim().toLowerCase()
  if(!q){ self.postMessage({ ids: [] }); return }
  const ids = []
  for(const col of columns||[]){
    for(const cd of col.cards||[]){
      const t = (cd.title||'').toLowerCase()
      const d = (cd.desc||'').toLowerCase()
      if(t.includes(q) || d.includes(q)) ids.push(cd.id)
    }
  }
  self.postMessage({ ids })
}
