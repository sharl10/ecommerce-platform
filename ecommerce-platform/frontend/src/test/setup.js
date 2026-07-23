import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './msw/server'
import { setAuthToken } from '../lib/api'

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  setAuthToken(null)
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})
