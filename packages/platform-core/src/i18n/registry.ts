// Re-export only. The dictionary registry now lives in @serafort/shared-types (Tier 0).
// Keeping this shim preserves the `@serafort/platform-core` public surface that feature
// modules already import, while the single registry singleton lives in Tier 0.
export {
  registerDictionary,
  getMergedDictionary,
  getAvailableLocales,
  type DictionaryMap,
} from '@serafort/shared-types'
