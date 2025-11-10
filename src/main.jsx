import React from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App.jsx'
import './styles/index.css'
import Builder from './routes/Builder.jsx'
import Kanban from './routes/Kanban.jsx'
import Home from './routes/Home.jsx'
import { ToastProvider } from './components/molecules/Toast.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: '/builder', element: <Builder /> },
      { path: '/kanban', element: <Kanban /> }
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  </React.StrictMode>
)
