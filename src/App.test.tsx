import { render, screen } from '@testing-library/react'
import App from './App'
import { AuthProvider } from './context/AuthContext'

describe('App', () => {
  it('renders the app shell after auth state resolves', async () => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>,
    )

    expect(await screen.findByRole('heading', { name: /access portal/i })).toBeInTheDocument()
  })

  it('shows confirmed demo login credentials', async () => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>,
    )

    expect(await screen.findByDisplayValue('scrum@retrotrack.dev')).toBeInTheDocument()
    expect(screen.getByDisplayValue('RetroTrack123!')).toBeInTheDocument()
    expect(screen.getByText('Demo Access')).toBeInTheDocument()
    expect(screen.getByText('alex@retrotrack.dev')).toBeInTheDocument()
    expect(screen.getByText('priya@retrotrack.dev')).toBeInTheDocument()
    expect(screen.getByText('po@retrotrack.dev')).toBeInTheDocument()
  })
})
