/**
 * I18n registry for the billing module.
 *
 * Registers the module's dictionaries and re-exports the canonical i18n
 * functions from @serafort/platform-core.
 */

import { registerDictionary } from '@serafort/platform-core'
import en from '../data/dictionaries/en.json'
import fr from '../data/dictionaries/fr.json'
import ar from '../data/dictionaries/ar.json'

export const billingDictionaries = {
  en,
  fr,
  ar,
}

registerDictionary(billingDictionaries as any)

export {
  registerDictionary,
  getMergedDictionary,
  getAvailableLocales,
  type DictionaryMap,
  i18n,
  type Locale,
} from '@serafort/platform-core'
