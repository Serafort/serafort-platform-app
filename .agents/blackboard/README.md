# Multi-Agent Blackboard Directory

This directory serves as the inter-agent shared blackboard for the **Serafort Multi-Tenant Platform**. Agents write context, active task statuses, findings, and verification screenshots here to share information and eliminate redundant analysis.

---

## Directory Structure

```
.agents/blackboard/
  ├── README.md               # This specification
  ├── active-task.json        # Currently running multi-agent task state and handoff context
  └── shots/                  # Playwright driver verification screenshots
```

---

## Active Task Schema (`active-task.json`)

When an agent initiates a task or passes context to another specialist, it writes or updates `active-task.json` conforming to the unified schema:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "taskId": "task-uuid-or-slug",
  "feature": "tenant-storage-isolation-hardening",
  "phase": "frontend",
  "originatingAgent": "@architect",
  "activeSpecialist": "@tenant-lifecycle",
  "targetFiles": {
    "backend": [],
    "contracts": [],
    "frontend": [
      "packages/platform-store/src/slices/tenantSlice.ts",
      "packages/layout/src/components/ThemeBridge.tsx"
    ]
  },
  "verificationStatus": {
    "tenantScope": "skipped",
    "routeParity": "skipped",
    "architecture": "passed",
    "typeCheck": "passed"
  },
  "notes": "Verified AES-GCM encryption on tenant-scoped key (tenantId:userId:key).",
  "verificationArtifacts": [
    ".agents/blackboard/shots/tenant-switch-verified.png"
  ]
}
```

### Schema Property Specifications

| Property | Type | Description |
| :--- | :--- | :--- |
| `taskId` | `string` | Unique task identifier |
| `feature` | `string` | Descriptive feature or bugfix slug |
| `phase` | `enum` | `"backend"`, `"contract-sync"`, `"frontend"`, `"verification"`, `"completed"`, `"idle"` |
| `originatingAgent` | `string` | Agent persona who created or initiated the task |
| `activeSpecialist` | `string` | Specialist persona currently operating on the task |
| `targetFiles` | `object` | Workspace-relative paths split into `backend`, `contracts`, and `frontend` arrays |
| `verificationStatus` | `object` | Gate status (`pending`, `passed`, `failed`, or `skipped`). In isolated frontend workflows, `tenantScope` and `routeParity` are marked `"skipped"`, while `architecture` and `typeCheck` track local gates |
| `notes` | `string` | Contextual notes, findings, or handoff comments |
| `verificationArtifacts` | `array` | Output paths to Playwright screenshots, reports, or test logs |

---

## Blackboard Invariants

1. **Zero-PII**: Never write raw user passwords, tokens, or PII into blackboard JSON files.
2. **Deterministic References**: Use workspace-relative paths for code references and screenshots.
3. **Continuous Cleanup**: Archived or finished tasks are logged in `.agents/memory/lessons-learned.md` before `active-task.json` is reset for the next task.
