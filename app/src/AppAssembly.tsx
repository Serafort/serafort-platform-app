import React, { useState, useEffect } from 'react'
import { assembleApp, markModuleInstalledAt, moduleEnablementService } from '@serafort/platform-core'
import { LayoutRouteWrapper } from '@serafort/layout'
import type { CAPModule } from '@serafort/shared-types'

// Dynamic runtime store for uploaded / runtime registered modules
const dynamicModulesStore: CAPModule[] = []
const dynamicListeners = new Set<() => void>()

export const registerDynamicModule = (moduleContract: CAPModule) => {
  if (!dynamicModulesStore.some((m) => m.id === moduleContract.id)) {
    dynamicModulesStore.push(moduleContract)
    markModuleInstalledAt(moduleContract.id)
    dynamicListeners.forEach((listener) => listener())
  }
}

// The glob automatically imports all index.ts files it finds in the modules directory.
// The sandbox module is not a CAPModule (no routes or menu entries of its own) and must stay out of this
// eager import: it is loaded on demand by SandboxGate, only on the sandbox deployment.
const moduleImports = import.meta.glob(
  ['../../packages/modules/*/src/index.ts', '!../../packages/modules/sandbox/src/index.ts'],
  { eager: true },
)

export const assembleModules = (): CAPModule[] => {
  const assembledModules: CAPModule[] = []
  const registeredIds = new Set<string>()

  // 1. Static Vite glob imports
  for (const path in moduleImports) {
    const mod = moduleImports[path] as Record<string, any>

    for (const key in mod) {
      const exportVal = mod[key]
      if (
        exportVal &&
        typeof exportVal === 'object' &&
        typeof exportVal.id === 'string' &&
        typeof exportVal.version === 'string'
      ) {
        if (!registeredIds.has(exportVal.id)) {
          registeredIds.add(exportVal.id)
          assembledModules.push(exportVal as CAPModule)
        }
      }
    }
  }

  // 2. Dynamic runtime modules
  for (const mod of dynamicModulesStore) {
    if (!registeredIds.has(mod.id)) {
      registeredIds.add(mod.id)
      assembledModules.push(mod)
    }
  }

  return assembledModules
}

export const globalModules = assembleModules()

export const App: React.FC = () => {
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const handleUpdate = () => setRevision((r) => r + 1)
    dynamicListeners.add(handleUpdate)
    // Enabling or disabling a module in Module Management re-assembles the
    // shell, so its routes and menu entries appear or vanish immediately.
    const unsubscribeEnablement = moduleEnablementService.subscribe(handleUpdate)
    return () => {
      dynamicListeners.delete(handleUpdate)
      unsubscribeEnablement()
    }
  }, [])

  // Intentional: the assembled shell is a component built from the current
  // module set, memoised on `revision`. Enabling or disabling a module bumps it,
  // and the new component identity is what remounts the shell with fresh routes.
  const AssembledAppComponent = React.useMemo(() => {
    const currentModules = assembleModules()
    return assembleApp({ modules: currentModules, layoutWrapper: LayoutRouteWrapper })
  }, [revision])

  // eslint-disable-next-line react-hooks/static-components -- see the note on the memo above
  return <AssembledAppComponent />
}

export default App
