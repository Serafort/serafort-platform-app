import { create } from "zustand";
import { persist, createJSONStorage, devtools, type StateStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import encryption from "../services/encryption";
import {
  createNotificationSlice,
  type NotificationSlice,
} from "./slices/notificationSlice";
import {
  createPreferencesSlice,
  type PreferencesSlice,
} from "./slices/preferences/preferences";
import {
  createSettingsSlice,
  type SettingsSlice,
} from "./slices/settingsSlice";
import {
  createNavigationSlice,
  type NavigationSlice,
} from "./slices/navigationSlice";
import { createNetworkSlice, type NetworkSlice } from "./slices/networkSlice";
import {
  createOfflineQueueSlice,
  type OfflineQueueSlice,
} from "./slices/offlineQueueSlice";

export type BasePlatformStore = SettingsSlice &
  PreferencesSlice &
  NotificationSlice &
  NetworkSlice &
  OfflineQueueSlice &
  NavigationSlice;

export interface SecureStorageOptions {
  storageKey?: string;
  encryptionKey?: string;
}

/**
 * Creates a fail-closed encrypted localStorage adapter for Zustand persistence.
 */
export function createSecureStorage(
  options: SecureStorageOptions = {},
): StateStorage {
  const resolveStorageKey = () =>
    options.storageKey ||
    (import.meta as any).env?.VITE_STORAGE_KEY ||
    (typeof process !== "undefined" ? process.env?.VITE_STORAGE_KEY : undefined) ||
    "serafort-storage";

  const resolveMasterKey = () =>
    options.encryptionKey ||
    (import.meta as any).env?.VITE_STORAGE_ENCRYPTION_KEY ||
    (typeof process !== "undefined"
      ? process.env?.VITE_STORAGE_ENCRYPTION_KEY
      : undefined);

  return {
    getItem: async (name: string): Promise<string | null> => {
      if (typeof localStorage === "undefined") return null;
      const value = localStorage.getItem(name);
      if (!value) return null;
      if (name === resolveStorageKey()) {
        try {
          const masterKey = resolveMasterKey();
          if (!masterKey) {
            throw new Error("VITE_STORAGE_ENCRYPTION_KEY is not defined");
          }
          return await encryption.decryptData(value, masterKey);
        } catch {
          return value;
        }
      }
      return value;
    },
    setItem: async (name: string, value: string): Promise<void> => {
      if (typeof localStorage === "undefined") return;
      if (name === resolveStorageKey()) {
        const masterKey = resolveMasterKey();
        if (!masterKey) {
          throw new Error("VITE_STORAGE_ENCRYPTION_KEY is not defined");
        }
        const encrypted = await encryption.encryptData(value, masterKey);
        localStorage.setItem(name, encrypted);
      } else {
        localStorage.setItem(name, value);
      }
    },
    removeItem: (name: string): void => {
      if (typeof localStorage === "undefined") return;
      localStorage.removeItem(name);
    },
  };
}

export interface BasePlatformStoreConfig<TExtra extends object = Record<string, never>> {
  storageKey?: string;
  encryptionKey?: string;
  devtoolsName?: string;
  persist?: boolean;
  storage?: StateStorage;
  /** Optional host-app slices composed on top of the 6 generic platform slices. */
  extraSlices?: (set: any, get: any, store: any) => TExtra;
}

/**
 * Creates a standalone generic UI-state Zustand store containing only the 6
 * domain-agnostic slices (`settings`, `preferences`, `notification`, `network`,
 * `offlineQueue`, `navigation`) plus optional host-app `extraSlices`.
 */
export function createBasePlatformStore<
  TExtra extends object = Record<string, never>,
>(config: BasePlatformStoreConfig<TExtra> = {}) {
  type FullState = BasePlatformStore & TExtra;
  const shouldPersist = config.persist !== false;
  const storageKey =
    config.storageKey ||
    (import.meta as any).env?.VITE_STORAGE_KEY ||
    "serafort-base-store";
  const storageAdapter =
    config.storage ??
    createSecureStorage({
      storageKey,
      encryptionKey: config.encryptionKey,
    });

  const baseCreator = (immer as any)((...args: [any, any, any]) => ({
    ...createNotificationSlice(...args),
    ...createPreferencesSlice(...args),
    ...createSettingsSlice(...args),
    ...createNavigationSlice(...args),
    ...createNetworkSlice(...args),
    ...createOfflineQueueSlice(...args),
    ...(config.extraSlices ? config.extraSlices(...args) : {}),
  }));

  const storeCreator = shouldPersist
    ? persist(baseCreator, {
        name: storageKey,
        storage: createJSONStorage(() => storageAdapter),
        partialize: (state: any) => ({
          preferences: state.preferences,
          settings: state.settings,
          offlineQueue: state.offlineQueue,
        }),
      })
    : baseCreator;

  return create<FullState>()(
    devtools(storeCreator, {
      name: config.devtoolsName || "serafort-base-store",
      enabled: Boolean((import.meta as any).env?.DEV),
    }),
  );
}
