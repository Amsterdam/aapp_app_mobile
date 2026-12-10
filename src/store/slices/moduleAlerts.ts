import {createSlice, PayloadAction} from '@reduxjs/toolkit'
import {useCallback, useMemo} from 'react'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {useSelector} from '@/hooks/redux/useSelector'
import type {ModuleSlug} from '@/modules/generated/slugs.generated'
import {
  ModuleAlertType,
  type ModuleAlert,
  type ModuleServerConfig,
} from '@/modules/types'
import {ReduxKey} from '@/store/types/reduxKey'
import {type RootState} from '@/store/types/rootState'

export type ModuleAlertsState = {
  dismissedAlerts: Partial<Record<ModuleSlug, Array<string>>>
  moduleAlerts: Partial<Record<ModuleSlug, Array<ModuleAlert>>>
}

const initialState: ModuleAlertsState = {moduleAlerts: {}, dismissedAlerts: {}}

export const moduleAlertsSlice = createSlice({
  name: ReduxKey.moduleAlerts,
  initialState,
  reducers: {
    reset: () => initialState,
    /**
     * Used for initiating the module alerts. **Only use this once, upon receiving the modules from the server**
     */
    initModuleAlerts: (
      state,
      {payload: modules}: PayloadAction<ModuleServerConfig[]>,
    ) => {
      for (const {moduleSlug, alerts} of modules) {
        if (!alerts?.length) {
          delete state.moduleAlerts[moduleSlug]
          delete state.dismissedAlerts[moduleSlug]

          continue
        }

        const incomingAlertsWithId: ModuleAlert[] = alerts.map(alert => ({
          ...alert,
          id: JSON.stringify({moduleSlug, ...alert}), // id is overwritten to include a stringified entry of all fields, so we can check based on content AND id
        }))

        state.moduleAlerts[moduleSlug] = incomingAlertsWithId

        const filteredDismissedAlerts = state.dismissedAlerts[
          moduleSlug
        ]?.filter(dismissedAlertId =>
          incomingAlertsWithId.some(alert => alert.id === dismissedAlertId),
        )

        if (filteredDismissedAlerts?.length) {
          state.dismissedAlerts[moduleSlug] = filteredDismissedAlerts
        } else {
          delete state.dismissedAlerts[moduleSlug]
        }
      }
    },
    /**
     * Used for adding a record of dismissed module alerts so they don't show again
     */ addDismissedAlert: (
      state,
      {
        payload: [module, alertToDismiss],
      }: PayloadAction<[ModuleSlug, ModuleAlert]>,
    ) => {
      if (!state.moduleAlerts[module]) {
        return
      }

      state.moduleAlerts[module] = state.moduleAlerts[module].filter(
        alert => alert.id !== alertToDismiss.id,
      )

      if (alertToDismiss.type === ModuleAlertType.info) {
        state.dismissedAlerts[module] = Array.from(
          new Set([
            ...(state.dismissedAlerts[module] ?? []),
            alertToDismiss.id,
          ]),
        )
      }
    },
  },
})

export const {reset, initModuleAlerts, addDismissedAlert} =
  moduleAlertsSlice.actions

export const selectModuleAlerts = (state: RootState) =>
  state[ReduxKey.moduleAlerts].moduleAlerts

export const selectDismissedModuleAlerts = (state: RootState) =>
  state[ReduxKey.moduleAlerts].dismissedAlerts

export const useModuleAlerts = (moduleSlug: ModuleSlug) => {
  const dispatch = useDispatch()
  const allModulesAlerts = useSelector(selectModuleAlerts)
  const allModulesDismissedAlerts = useSelector(selectDismissedModuleAlerts)

  const dismissedAlertIds = useMemo(
    () => allModulesDismissedAlerts[moduleSlug] ?? [],

    [moduleSlug, allModulesDismissedAlerts],
  )

  const moduleAlerts = useMemo(
    () =>
      (allModulesAlerts[moduleSlug] ?? [])?.filter(
        alert => !dismissedAlertIds.includes(alert.id),
      ),
    [moduleSlug, allModulesAlerts, dismissedAlertIds],
  )

  const dismissAlert = useCallback(
    (alertToDismiss: ModuleAlert) => {
      dispatch(addDismissedAlert([moduleSlug, alertToDismiss]))
    },
    [dispatch, moduleSlug],
  )

  return {moduleAlerts, dismissedAlertIds, dismissAlert}
}
