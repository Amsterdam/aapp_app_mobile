import {type ReactNode} from 'react'
import {AppInsights} from '@/app/init/AppInsights'
import {AppStateListener} from '@/app/init/AppStateListener'
import {CheckPermissions} from '@/app/init/CheckPermissions'
import {DeviceRegistration} from '@/app/init/DeviceRegistration'
import {DisplayNotificationOnForeground} from '@/app/init/DisplayNotificationOnForeground'
import {GetLocation} from '@/app/init/GetLocation'
import {LogGeneralAnalytics} from '@/app/init/LogGeneralAnalytics'
import {PostRenderComponents} from '@/app/init/PostRenderComponents'
import {PreRenderComponents} from '@/app/init/PreRenderComponents'
import {useModules} from '@/hooks/useModules'

type Props = {children: ReactNode}

// oxlint-disable-next-line amsterdam/exported-component-requires-stories
export const Init = ({children}: Props) => {
  const {enabledModules} = useModules()

  return (
    <>
      <AppStateListener />
      <AppInsights />
      <CheckPermissions />
      <DisplayNotificationOnForeground />
      <LogGeneralAnalytics />
      <DeviceRegistration />
      <GetLocation />
      <PreRenderComponents enabledModules={enabledModules} />
      {children}
      <PostRenderComponents enabledModules={enabledModules} />
      {/* temporarily hide this component, until the issue that makes it appear too often is fixed */}
      {/* <NoInternet /> */}
    </>
  )
}
