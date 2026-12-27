/**
 * I18n Registry for Landing Module
 *
 * Registers module-specific dictionaries and re-exports canonical
 * i18n functions from @serafort/platform-core.
 */

import { registerDictionary, type DictionaryMap } from '@serafort/platform-core'
import en from '../data/dictionaries/en.json'
import fr from '../data/dictionaries/fr.json'
import ar from '../data/dictionaries/ar.json'

export const landingDictionaries: DictionaryMap = {
  en,
  fr,
  ar,
}

// Register landing dictionaries in the framework-wide i18n registry
registerDictionary(landingDictionaries)

export {
  registerDictionary,
  getMergedDictionary,
  getAvailableLocales,
  type DictionaryMap,
  i18n,
  type Locale,
} from '@serafort/platform-core'
