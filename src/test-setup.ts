import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom kann nicht scrollen; ScrollRestoration ruft es trotzdem auf.
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo

afterEach(cleanup)
