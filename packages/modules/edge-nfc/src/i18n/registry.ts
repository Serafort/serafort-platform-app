/**
 * I18n registry for the edge-nfc module.
 *
 * Registers the module's dictionaries and re-exports the canonical i18n
 * functions from @serafort/platform-core.
 */

import { registerDictionary } from '@serafort/platform-core'
import en from '../data/dictionaries/en.json'
import fr from '../data/dictionaries/fr.json'
import ar from '../data/dictionaries/ar.json'

export const edgeNfcDictionaries = {
  en,
  fr,
  ar,
}

export const accessControlDictionaries = edgeNfcDictionaries

registerDictionary(edgeNfcDictionaries as any)

export {
  registerDictionary,
  getMergedDictionary,
  getAvailableLocales,
  type DictionaryMap,
  i18n,
  type Locale,
} from '@serafort/platform-core'
