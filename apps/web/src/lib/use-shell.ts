import { createContext, useContext } from 'react'
import type { Shell } from './shell.functions'

const ShellContext = createContext<Shell | null>(null)

export const ShellProvider = ShellContext.Provider

export function useShell(): Shell {
  const shell = useContext(ShellContext)
  if (shell === null) {
    throw new Error('useShell must be used inside the root layout')
  }
  return shell
}
