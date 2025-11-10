import { Outlet, NavLink } from 'react-router-dom'
import styles from './styles/App.module.css'
import { ThemeToggle } from './components/ThemeToggle.jsx'

export default function App() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>Board & Builder</div>
        <nav className={styles.nav} aria-label="Main">
          <NavLink to="/" className={({isActive}) => isActive ? styles.active : undefined}>Design System</NavLink>
          <NavLink to="/builder" className={({isActive}) => isActive ? styles.active : undefined}>Layout Builder</NavLink>
          <NavLink to="/kanban" className={({isActive}) => isActive ? styles.active : undefined}>Kanban</NavLink>
        </nav>
        <ThemeToggle />
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
