import {EmptyList} from '@/components/features/EmptyList'
import {Box} from '@/components/ui/containers/Box'
import {ParkingSessionsList} from '@/modules/parking/components/sessionsList/ParkingSessionsList'
import {ParkingSessionStatus} from '@/modules/parking/types'

const ListEmptyComponent = () => (
  <Box grow>
    <EmptyList
      testID="ParkingPlannedSessionsEmptyList"
      title="U heeft geen geplande parkeersessie."
    />
  </Box>
)

export const ParkingPlannedSessionsList = () => (
  <ParkingSessionsList
    ListEmptyComponent={ListEmptyComponent}
    sortAscending
    status={ParkingSessionStatus.planned}
  />
)
