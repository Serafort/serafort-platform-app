import { describe, it, expect, vi } from "vitest";
import { aiWidgetGeneratorService } from "./aiWidgetGeneratorService";

describe("aiWidgetGeneratorService secure ID generation", () => {
  it("uses crypto.randomUUID when available", () => {
    const uuid = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
    const randomUuidSpy = vi
      .spyOn(globalThis.crypto, "randomUUID")
      .mockReturnValue(uuid);
    try {
      const { spec, catalogItem } =
        aiWidgetGeneratorService.generateWidget("sales chart");
      expect(randomUuidSpy).toHaveBeenCalledTimes(1);
      expect(spec.id).toMatch(new RegExp(`^template-widget-${uuid}-\\d+$`));
      expect(catalogItem.id).toBe(spec.id);
    } finally {
      randomUuidSpy.mockRestore();
    }
  });

  it("falls back to crypto.getRandomValues when randomUUID throws", () => {
    const randomUuidSpy = vi
      .spyOn(globalThis.crypto, "randomUUID")
      .mockImplementation(() => {
        throw new Error("Insecure context");
      });
    const getRandomValuesSpy = vi
      .spyOn(globalThis.crypto, "getRandomValues")
      .mockImplementation((arr) => {
        if (arr instanceof Uint8Array) {
          arr.fill(0xcd);
        }
        return arr;
      });
    try {
      const { spec } = aiWidgetGeneratorService.generateWidget("sales chart");
      expect(getRandomValuesSpy).toHaveBeenCalledTimes(1);
      expect(spec.id).toMatch(
        new RegExp(`^template-widget-${"cd".repeat(16)}-\\d+$`),
      );
    } finally {
      randomUuidSpy.mockRestore();
      getRandomValuesSpy.mockRestore();
    }
  });

  it("fails closed when crypto is unavailable", () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "crypto",
    );
    Object.defineProperty(globalThis, "crypto", {
      value: undefined,
      configurable: true,
    });
    try {
      expect(() =>
        aiWidgetGeneratorService.generateWidget("sales chart"),
      ).toThrow("Secure random source unavailable");
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(globalThis, "crypto", originalDescriptor);
      }
    }
  });
});
