import { useState } from 'react'
import { Button } from '../components/ds/Button.jsx'
import { IconButton } from '../components/ds/IconButton.jsx'
import { TextField } from '../components/ds/TextField.jsx'
import { Switch } from '../components/ds/Switch.jsx'
import { Checkbox } from '../components/ds/Checkbox.jsx'
import { Select } from '../components/ds/Select.jsx'
import { Tooltip } from '../components/ds/Tooltip.jsx'
import { Tabs } from '../components/molecules/Tabs.jsx'
import { Modal } from '../components/molecules/Modal.jsx'
import { InlineAlert } from '../components/molecules/InlineAlert.jsx'
import { useToast } from '../components/molecules/Toast.jsx'
import badge from '../components/ds/Badge.module.css'

export default function Home(){
  const { show } = useToast()
  const [open, setOpen] = useState(false)
  const [checked, setChecked] = useState(false)
  const [select, setSelect] = useState('alpha')

  return (
    <div className="container">
      <h1>Design System</h1>
      <p className={badge.badge}>Token preview</p>

      <section>
        <h2>Atoms</h2>
        <div style={{display:'flex', gap:12, flexWrap:'wrap', alignItems:'center'}}>
          <Button onClick={() => show('Saved!', { type: 'success' })}>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Tooltip label="Settings">
            <IconButton label="Settings">⚙️</IconButton>
          </Tooltip>
        </div>

        <div style={{marginTop:16, display:'grid', gap:12, maxWidth:460}}>
          <TextField label="Name" placeholder="Jane Doe" />
          <TextField label="Email" type="email" placeholder="jane@doe.com" help="We never share your email." />
          <Switch label="Enable notifications" />
          <Checkbox label="Receive weekly summary" checked={checked} onChange={setChecked} />
          <Select label="Project" value={select} onChange={setSelect} options={[
            { value: 'alpha', label: 'Alpha' },
            { value: 'beta', label: 'Beta' },
            { value: 'gamma', label: 'Gamma' },
          ]} />
        </div>
      </section>

      <section style={{marginTop:24}}>
        <h2>Molecules</h2>
        <div style={{display:'grid', gap:8, marginBottom:12}}>
          <InlineAlert type="info">This is an informational inline alert.</InlineAlert>
          <InlineAlert type="success">Your changes have been saved.</InlineAlert>
          <InlineAlert type="warning">This action has potential risks.</InlineAlert>
          <InlineAlert type="error">There was an error processing your request.</InlineAlert>
        </div>
        <Tabs items={[
          { label: 'Profile', content: <div>Profile content</div> },
          { label: 'Notifications', content: <div>Notification settings</div> },
          { label: 'Billing', content: <div>Billing info</div> },
        ]} />

        <div style={{marginTop:12, display:'flex', gap:12}}>
          <Button onClick={() => setOpen(true)}>Open Modal</Button>
          <Button onClick={() => show('This is an info toast', { type: 'info' })}>Show Toast</Button>
        </div>

        <Modal open={open} onClose={() => setOpen(false)} title="Example modal">
          <h3 style={{marginTop:0}}>Example modal</h3>
          <p>Press Escape or click outside to close.</p>
          <div style={{display:'flex', justifyContent:'flex-end', gap:8}}>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => { setOpen(false); show('Confirmed', { type: 'success' }) }}>Confirm</Button>
          </div>
        </Modal>
      </section>
    </div>
  )
}
