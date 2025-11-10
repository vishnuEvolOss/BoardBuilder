import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import Home from './routes/Home'

const router = createMemoryRouter([
  { path: '/', element: <App />, children: [{ index: true, element: <Home /> }] }
])

test('renders header brand', () => {
  render(<RouterProvider router={router} />)
  expect(screen.getByText(/Board & Builder/i)).toBeInTheDocument()
})
