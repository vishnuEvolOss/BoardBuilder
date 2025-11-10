import BuilderCanvas from '../features/builder/BuilderCanvas.jsx'

export default function Builder(){
  return (
    <div className="container">
      <h1>Layout Builder</h1>
      <p>Drag to move, drag the corner to resize. Snaps to a 12-column grid and persists automatically.</p>
      <BuilderCanvas />
    </div>
  )
}
