import { apiClient, FetchResponse, ENDPOINTS } from '@serafort/platform-core'

export interface OpenAPIParameter {
  name: string
  in: 'path' | 'query' | 'header' | 'body'
  required?: boolean
  description?: string
  schema?: {
    type?: string
    default?: unknown
    example?: unknown
    enum?: string[]
  }
}

export interface OpenAPIPathItem {
  summary?: string
  description?: string
  operationId?: string
  security?: Array<Record<string, string[]>>
  tags?: string[]
  parameters?: OpenAPIParameter[]
  requestBody?: {
    required?: boolean
    content?: {
      'application/json'?: {
        schema?: unknown
        example?: unknown
      }
    }
  }
  responses?: Record<string, { description?: string; content?: unknown }>
  [key: string]: unknown
}

export interface OpenAPISpec {
  openapi?: string
  info?: {
    title?: string
    version?: string
    description?: string
  }
  paths?: Record<string, Record<string, OpenAPIPathItem>>
  components?: Record<string, unknown>
}

export interface SandboxExecutionParams {
  path: string
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | string
  data?: unknown
  headers?: Record<string, string>
  params?: Record<string, string>
}

export interface SandboxExecutionResult {
  status: number
  statusText?: string
  responseTimeMs?: number
  headers?: Record<string, string>
  data: unknown
}

const apiExplorerService = {
}

export default apiExplorerService
