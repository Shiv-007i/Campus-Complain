import { createBrowserRouter } from 'react-router'
import StartPage from '@/pages/system/StartPage.jsx'

// Data router (README §9.1), created once outside React: React Router's docs say
// a data router must not be held in React state.
// P1-08 adds the dev-only /_design routes; P1-15 adds login, role redirect and protected routes.
export const router = createBrowserRouter([{ path: '/', Component: StartPage }])
