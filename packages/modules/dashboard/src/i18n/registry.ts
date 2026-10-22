/**
 * I18n Registry for Dashboard Module
 *
 * Registers module-specific dictionaries and re-exports canonical
 * i18n functions from @serafort/platform-core.
 */

import { registerDictionary } from "@serafort/platform-core";
import en from "../data/dictionaries/en.json";
import fr from "../data/dictionaries/fr.json";
import ar from "../data/dictionaries/ar.json";

export const dashboardDictionaries = {
  en,
  fr,
  ar,
};

// Register dashboard dictionaries in the framework-wide i18n registry
registerDictionary(dashboardDictionaries as any);

export {
  registerDictionary,
  getMergedDictionary,
  getAvailableLocales,
  type DictionaryMap,
  i18n,
  type Locale,
} from "@serafort/platform-core";
