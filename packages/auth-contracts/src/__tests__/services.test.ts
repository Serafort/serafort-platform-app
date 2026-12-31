import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiClient } from "@serafort/platform-store";
import { API_ENDPOINTS, ENDPOINTS } from "@serafort/api-contracts";
import { dashboardService } from "../services/dashboardService";
import { contactService } from "../services/contactService";
import { developerService } from "../services/developerService";
import { themeService } from "../services/themeService";
import { blockchainService } from "../services/blockchainService";
import { adminService } from "../services/adminService";

vi.mock("@serafort/platform-store", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockRes = <T,>(data: T) => ({
  data,
  status: 200,
  statusText: "OK",
  headers: new Headers(),
  config: {},
  ok: true,
});

describe("@serafort/auth-contracts services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiClient.get).mockResolvedValue(mockRes({}));
    vi.mocked(apiClient.post).mockResolvedValue(mockRes({}));
    vi.mocked(apiClient.put).mockResolvedValue(mockRes({}));
    vi.mocked(apiClient.patch).mockResolvedValue(mockRes({}));
    vi.mocked(apiClient.delete).mockResolvedValue(mockRes({}));
  });

  describe("dashboardService", () => {
    it("unwraps data from getStats, getPlatformOverview, and getTenantOverview", async () => {
      vi.mocked(apiClient.get).mockResolvedValueOnce(
        mockRes({ organizationName: "Acme", activeSessions: 2 }),
      );
      const stats = await dashboardService.getStats();
      expect(stats).toEqual({ organizationName: "Acme", activeSessions: 2 });
      expect(apiClient.get).toHaveBeenCalledWith(ENDPOINTS.dashboard.stats, {
        signal: undefined,
      });

      await dashboardService.getPlatformOverview();
      expect(apiClient.get).toHaveBeenCalledWith(
        ENDPOINTS.dashboard.platformOverview,
        { signal: undefined },
      );

      await dashboardService.getTenantOverview();
      expect(apiClient.get).toHaveBeenCalledWith(
        ENDPOINTS.dashboard.tenantOverview,
        { signal: undefined },
      );
    });

    it("sends x-organization-id header for layout operations when orgId is provided", async () => {
      await dashboardService.getLayout("home", "org-1");
      expect(apiClient.get).toHaveBeenCalledWith(
        ENDPOINTS.dashboards.layouts("home"),
        { headers: { "x-organization-id": "org-1" } },
      );

      await dashboardService.saveLayout("home", { layoutConfig: {} }, "org-1");
      expect(apiClient.put).toHaveBeenCalledWith(
        ENDPOINTS.dashboards.updateLayout("home"),
        { layoutConfig: {} },
        { headers: { "x-organization-id": "org-1" } },
      );

      await dashboardService.resetLayout("home", "org-1");
      expect(apiClient.post).toHaveBeenCalledWith(
        ENDPOINTS.dashboards.resetLayout("home"),
        {},
        { headers: { "x-organization-id": "org-1" } },
      );
    });
  });

  describe("contactService", () => {
    it("submits, lists, and updates contact messages using canonical endpoints", async () => {
      const payload = {
        fullName: "Jane Doe",
        email: "jane@example.com",
        subject: "Help",
        message: "Hello",
      };
      await contactService.submitContactMessage(payload, "org-9");
      expect(apiClient.post).toHaveBeenCalledWith(
        ENDPOINTS.contact.submit,
        payload,
        { headers: { "x-organization-id": "org-9" } },
      );

      await contactService.listContactMessages({ status: "unread", page: 1 });
      expect(apiClient.get).toHaveBeenCalledWith(ENDPOINTS.contact.messages, {
        params: { status: "unread", page: 1 },
      });

      await contactService.updateContactMessageStatus(42, "resolved");
      expect(apiClient.patch).toHaveBeenCalledWith(
        ENDPOINTS.contact.updateMessageStatus(42),
        { status: "resolved" },
      );
    });
  });

  describe("developerService", () => {
    it("routes API key and webhook CRUD calls through ENDPOINTS.developer", async () => {
      await developerService.listApiKeys();
      expect(apiClient.get).toHaveBeenCalledWith(ENDPOINTS.developer.apiKeys);

      await developerService.createApiKey({ name: "ci-key" });
      expect(apiClient.post).toHaveBeenCalledWith(ENDPOINTS.developer.apiKeys, {
        name: "ci-key",
      });

      await developerService.deleteApiKey("key-1");
      expect(apiClient.delete).toHaveBeenCalledWith(
        ENDPOINTS.developer.apiKeyById("key-1"),
      );

      await developerService.updateWebhook("wh-1", { isActive: false });
      expect(apiClient.patch).toHaveBeenCalledWith(
        ENDPOINTS.developer.webhookById("wh-1"),
        { isActive: false },
      );

      await developerService.testWebhook("wh-1");
      expect(apiClient.post).toHaveBeenCalledWith(
        ENDPOINTS.developer.testWebhook("wh-1"),
        {},
      );
    });
  });

  describe("themeService", () => {
    it("calls generate, getTenantTheme, saveTenantTheme, and getPresets", async () => {
      await themeService.generateTheme({ prompt: "ocean dark" });
      expect(apiClient.post).toHaveBeenCalledWith(ENDPOINTS.themes.generate, {
        prompt: "ocean dark",
      });

      await themeService.getTenantTheme("org-2");
      expect(apiClient.get).toHaveBeenCalledWith(ENDPOINTS.themes.tenant, {
        headers: { "x-organization-id": "org-2" },
      });

      await themeService.saveTenantTheme("org-2", {
        themeConfig: {} as never,
        isDark: true,
      });
      expect(apiClient.put).toHaveBeenCalledWith(
        ENDPOINTS.themes.saveTenant,
        { themeConfig: {}, isDark: true },
        { headers: { "x-organization-id": "org-2" } },
      );

      await themeService.getPresets();
      expect(apiClient.get).toHaveBeenCalledWith(ENDPOINTS.themes.presets);
    });
  });

  describe("blockchainService", () => {
    it("routes DID, VC, and audit log calls through API_ENDPOINTS.blockchain", async () => {
      await blockchainService.generateDID();
      expect(apiClient.post).toHaveBeenCalledWith(
        API_ENDPOINTS.blockchain.generateDid,
      );

      await blockchainService.resolveDID("did:example:123");
      expect(apiClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.blockchain.resolveDid("did:example:123"),
      );

      await blockchainService.listCredentials();
      expect(apiClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.blockchain.credentials,
      );

      await blockchainService.getAuditLogs();
      expect(apiClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.blockchain.auditLogs,
      );
    });
  });

  describe("adminService", () => {
    it("validates orgId on access policy calls", async () => {
      await expect(adminService.getAccessPolicies(0)).rejects.toThrow(
        /organization context/i,
      );
      await expect(adminService.saveAccessPolicies(NaN, [])).rejects.toThrow(
        /organization context/i,
      );
      expect(apiClient.get).not.toHaveBeenCalled();
      expect(apiClient.post).not.toHaveBeenCalled();
    });

    it("routes OIDC client, audit log, and RBAC calls through ENDPOINTS", async () => {
      await adminService.listOIDCClients();
      expect(apiClient.get).toHaveBeenCalledWith(ENDPOINTS.admin.clients.index);

      await adminService.getImpersonationLogs({ page: 2, limit: 10 });
      expect(apiClient.get).toHaveBeenCalledWith(
        ENDPOINTS.admin.auditLogs.index,
        {
          params: { page: 2, limit: 10, action: "USER_IMPERSONATION_START" },
        },
      );

      await adminService.getAccessPolicies(7);
      expect(apiClient.get).toHaveBeenCalledWith(
        ENDPOINTS.rbac.accessPolicies,
        { headers: { "x-organization-id": "7" } },
      );

      await adminService.listRoles({ search: "admin" });
      expect(apiClient.get).toHaveBeenCalledWith(ENDPOINTS.rbac.roles.list, {
        params: { search: "admin" },
      });
    });
  });
});
