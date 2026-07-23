import { expect, test } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from './msw/server'

test('mocks API requests with MSW', async () => {
  server.use(
    http.get('/api/health', () => {
      return HttpResponse.json({ status: 'mocked' })
    }),
  )

  const response = await fetch('/api/health')
  const data = await response.json()

  expect(response.ok).toBe(true)
  expect(data).toEqual({ status: 'mocked' })
})
