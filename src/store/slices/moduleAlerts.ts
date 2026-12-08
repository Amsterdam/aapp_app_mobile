import {createSlice, PayloadAction} from '@reduxjs/toolkit'
import {useCallback, useMemo} from 'react'
import {AlertVariant} from '@/components/ui/feedback/alert/Alert.types'
import {useDispatch} from '@/hooks/redux/useDispatch'
import {useSelector} from '@/hooks/redux/useSelector'
import type {ModuleSlug} from '@/modules/generated/slugs.generated'
import type {ModuleAlert} from '@/modules/types'
import {ReduxKey} from '@/store/types/reduxKey'
import {type RootState} from '@/store/types/rootState'

export type ModuleAlertWithId = ModuleAlert & {id: string}

export type ModuleAlertsState = {
  dismissedAlerts: Partial<Record<ModuleSlug, Array<string>>>
  moduleAlerts: Partial<Record<ModuleSlug, Array<ModuleAlertWithId>>>
}

const initialState: ModuleAlertsState = {moduleAlerts: {}, dismissedAlerts: {}}

/**
 * We create a unique string that identifies the alert by its content.
 * This id is used for keeping track of dismissed alerts that the user no longer wishes to see.
 */
const createModuleAlertKey = (moduleSlug: ModuleSlug, alert: ModuleAlert) =>
  encodeURI(
    [
      moduleSlug,
      alert.title,
      alert.body,
      alert.type.toString(),
      alert.url,
      alert.urlLabel,
    ]
      .filter(Boolean)
      .map(String)
      .join('\n'),
  )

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
      {
        payload: [module, alerts],
      }: PayloadAction<[ModuleSlug, Array<ModuleAlert>]>,
    ) => {
      const incomingAlertsWithId = alerts.map(alert => ({
        ...alert,
        id: createModuleAlertKey(module, alert),
      }))

      state.moduleAlerts[module] = incomingAlertsWithId

      const filteredDismissedAlerts = state.dismissedAlerts[module]?.filter(
        dismissedAlertId =>
          incomingAlertsWithId.some(alert => alert.id === dismissedAlertId),
      )

      if (filteredDismissedAlerts?.length) {
        state.dismissedAlerts[module] = filteredDismissedAlerts
      } else {
        delete state.dismissedAlerts[module]
      }
    },
    /**
     * Used for adding a record of dismissed module alerts so they don't show again
     */
    addDismissedAlert: (
      state,
      {
        payload: [module, alertToDismiss],
      }: PayloadAction<[ModuleSlug, ModuleAlertWithId]>,
    ) => {
      if (!state.moduleAlerts[module]) {
        return
      }

      state.moduleAlerts[module] = state.moduleAlerts[module].filter(
        alert => alert.id !== alertToDismiss.id,
      )

      if (alertToDismiss.type === AlertVariant.information) {
        state.dismissedAlerts[module] = Array.from(
          new Set([
            ...(state.dismissedAlerts[module] ?? []),
            alertToDismiss.id,
          ]),
        )
      }
    },
    /**
     * Used for clearing module alerts (including dismissed)
     */
    clearModuleAlerts: (
      state,
      {payload: module}: PayloadAction<ModuleSlug>,
    ) => {
      delete state.moduleAlerts[module]
      delete state.dismissedAlerts[module]
    },
  },
})

export const {reset, initModuleAlerts, clearModuleAlerts, addDismissedAlert} =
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
    (alertToDismiss: ModuleAlertWithId) => {
      dispatch(addDismissedAlert([moduleSlug, alertToDismiss]))
    },
    [dispatch, moduleSlug],
  )

  return {moduleAlerts, dismissedAlertIds, dismissAlert}
}
