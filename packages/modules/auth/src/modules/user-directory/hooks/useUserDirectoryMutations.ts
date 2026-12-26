// useUserDirectoryMutations.ts
// TanStack React Query v5 Mutation Hooks for User Directory

import { useMutation, useQueryClient, UseMutationOptions } from '@tanstack/react-query'
import { FetchResponse, HttpError, useNotifications } from '@serafort/platform-core'
import userDirectoryService from '../services/userDirectory.service'
import { userDirectoryKeys } from './useUserDirectoryQuery'
import {
  InviteUserRequestDTO,
  UpdateUserRequestDTO,
  UpdateUserStatusRequestDTO,
  AssignRolesRequestDTO,
  BulkUserActionRequestDTO,
  UserDirectoryFilterParams,
  UserDirectoryItemDTO,
} from '../types/userDirectory.types'
import { BulkInviteUserFormData } from '../schemas/userDirectory.schema'
import { getErrorMessage } from '../types/api.types'

/**
 * Mutation hook for inviting single user
 */
export function useInviteUserMutation(
  options?: UseMutationOptions<FetchResponse, HttpError, InviteUserRequestDTO>,
) {
  const queryClient = useQueryClient()
  const { addNotification } = useNotifications()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}

  return useMutation({
    mutationFn: (data: InviteUserRequestDTO) => userDirectoryService.inviteUser(data),
    onSuccess: (res, vars, context) => {
      queryClient.invalidateQueries({ queryKey: userDirectoryKeys.lists() })
      addNotification?.({
        type: 'success',
        title: 'User Invited',
        message: `Invitation email sent successfully to ${vars.email}.`,
      })
      if (customOnSuccess) {
        ;(customOnSuccess as (...args: unknown[]) => unknown)(res, vars, context)
      }
    },
    onError: (err: HttpError, vars, context) => {
      const message =
        getErrorMessage(err, 'Failed to invite user. Please check the details.')
      addNotification?.({
        type: 'error',
        title: 'Invitation Failed',
        message,
      })
      if (customOnError) {
        ;(customOnError as (...args: unknown[]) => unknown)(err, vars, context)
      }
    },
    ...restOptions,
  })
}

/**
 * Mutation hook for bulk inviting users
 */
export function useBulkInviteUsersMutation(
  options?: UseMutationOptions<FetchResponse, HttpError, BulkInviteUserFormData>,
) {
  const queryClient = useQueryClient()
  const { addNotification } = useNotifications()
  const { onSuccess: customOnSuccess, onError: customOnError, ...restOptions } = options || {}

  return useMutation({
    mutationFn: (data: BulkInviteUserFormData) => {
      const emails = data.emails
        .split(/[,\n;]+/)
        .map((e) => e.trim())
        .filter(Boolean)
      return userDirectoryService.bulkInviteUsers({
        emails,
        roleIds: data.roleIds,
        department: data.department,
        sendInviteEmail: data.sendInviteEmail,
      })
    },
    onSuccess: (res, vars, context) => {
      queryClient.invalidateQueries({ queryKey: userDirectoryKeys.lists() })
      addNotification?.({
        type: 'success',
        title: 'Bulk Invitations Sent',
        message: 'All user invitations have been queued successfully.',
      })
      if (customOnSuccess) {
        ;(customOnSuccess as (...args: unknown[]) => unknown)(res, vars, context)
      }
    },
    onError: (err: HttpError, vars, context) => {
      addNotification?.({
        type: 'error',
        title: 'Bulk Invite Failed',
        message: getErrorMessage(err, 'Failed to send bulk invitations.'),
      })
      if (customOnError) {
        ;(customOnError as (...args: unknown[]) => unknown)(err, vars, context)
      }
    },
    ...restOptions,
  })
}

/**
 * Mutation hook for export
 */
export function useExportUsersMutation() {
  const { addNotification } = useNotifications()

  return useMutation({
    mutationFn: ({
      filters,
      fallbackData,
    }: {
      filters: UserDirectoryFilterParams
      fallbackData?: UserDirectoryItemDTO[]
    }) => userDirectoryService.exportUsers(filters, fallbackData),
    onSuccess: () => {
      addNotification?.({
        type: 'success',
        title: 'Export Complete',
        message: 'User directory CSV export has been downloaded.',
      })
    },
    onError: (err: unknown) => {
      addNotification?.({
        type: 'error',
        title: 'Export Failed',
        message: getErrorMessage(err, 'Failed to export user directory.'),
      })
    },
  })
}
