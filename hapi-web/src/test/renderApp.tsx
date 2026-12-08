import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { AppProviders, AppRoutes } from '../App'
import { createQueryClient } from '../api/queryClient'
import type { Profile } from '../api/types'
import { TOKEN_KEY } from '../auth/tokenStore'
import { MOCK_TOKEN } from '../mocks/handlers'

export const testProfile: Profile = {
  name: 'Sam',
  wakeTime: '07:00',
  sleepTime: '23:00',
  workStart: '09:00',
  workEnd: '17:00',
  goals: ['Sleep better'],
}

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}</div>
}

interface RenderAppOptions {
  /** Token placed in localStorage before render; `true` means the valid mock token. */
  token?: string | true
}

/** Render the full app (real routes, providers, MSW-backed API) at `route`. */
export function renderApp(route = '/', { token }: RenderAppOptions = {}) {
  if (token) localStorage.setItem(TOKEN_KEY, token === true ? MOCK_TOKEN : token)
  const client = createQueryClient({ retry: false })
  const user = userEvent.setup()
  const utils = render(
    <AppProviders client={client}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
        <LocationProbe />
      </MemoryRouter>
    </AppProviders>,
  )
  return { ...utils, user, client }
}
