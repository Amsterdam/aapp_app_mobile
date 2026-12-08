import type {QueryReturnValue} from '@reduxjs/toolkit/query'
import {GlobalApiSlug} from '@/environment'
import type {ModuleServerConfig} from '@/modules/types'
import {baseApi} from '@/services/baseApi'
import {clearModuleAlerts, initModuleAlerts} from '@/store/slices/moduleAlerts'
import {setCachedServerModules} from '@/store/slices/modules'
import {VERSION_NUMBER} from '@/utils/version'

export type ModulesResponse = {
  created: string
  deprecated: string
  isDeprecated: boolean
  isSupported: boolean
  latestReleaseNotes: string
  latestVersion: string
  modified: string
  modules: ModuleServerConfig[]
  published: string
  releaseNotes: string
  unpublished: string
  version: string
}

export const modulesApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getRelease: builder.query<ModulesResponse, void>({
      providesTags: ['Modules'],
      query: () => ({
        slug: GlobalApiSlug.modules,
        url: `/release/${VERSION_NUMBER}`,
        afterSuccess: (
          {data}: QueryReturnValue<ModulesResponse>,
          {dispatch},
        ) => {
          if (!data) {
            return
          }

          dispatch(setCachedServerModules(data.modules))

          data.modules.forEach(({moduleSlug, alerts}) => {
            if (alerts?.length) {
              dispatch(initModuleAlerts([moduleSlug, alerts]))
            } else {
              dispatch(clearModuleAlerts(moduleSlug))
            }
          })
        },
      }),
    }),
  }),
  overrideExisting: true,
})

export const {useGetReleaseQuery} = modulesApi
