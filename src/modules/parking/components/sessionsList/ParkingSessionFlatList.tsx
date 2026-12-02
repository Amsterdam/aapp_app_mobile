import {useMemo, type ComponentType} from 'react'
import {FlatList, StyleSheet, type FlatListProps} from 'react-native'
import {
  useSafeAreaInsets,
  type EdgeInsets,
} from 'react-native-safe-area-context'
import {ParkingSessionListRenderItem} from '@/modules/parking/components/sessionsList/ParkingSessionListRenderItem'
import {ParkingSessionOrDummy} from '@/modules/parking/types'
import {layoutStyles} from '@/styles/layoutStyles'
import type {Theme} from '@/themes/themes'
import {useThemable} from '@/themes/useThemable'
import {sortByDate} from '@/utils/sort/sortByDate'

type Props = {
  ListEmptyComponent?: ComponentType
  ListHeaderComponent?: ComponentType
  isLoading: boolean
  sessions?: ParkingSessionOrDummy[]
  sortAscending?: boolean
} & Pick<FlatListProps<ParkingSessionOrDummy>, 'onViewableItemsChanged'>

export const ParkingSessionsFlatList = ({
  ListEmptyComponent,
  ListHeaderComponent,
  sessions,
  sortAscending = false,
  onViewableItemsChanged,
  isLoading = false,
}: Props) => {
  const {bottom} = useSafeAreaInsets()
  const styles = useThemable(createStyles(bottom))

  const sortedSessions = useMemo(
    () => sortByDate<ParkingSessionOrDummy>(sessions, sortAscending),
    [sortAscending, sessions],
  )

  return (
    <FlatList
      contentContainerStyle={[layoutStyles.grow, styles.container]}
      data={sortedSessions}
      ListEmptyComponent={isLoading ? null : ListEmptyComponent}
      ListHeaderComponent={ListHeaderComponent}
      onViewableItemsChanged={onViewableItemsChanged}
      renderItem={({item}) => <ParkingSessionListRenderItem item={item} />}
    />
  )
}

const createStyles =
  (bottom: EdgeInsets['bottom']) =>
  ({size}: Theme) =>
    StyleSheet.create({
      container: {
        paddingBottom: Math.max(bottom, size.spacing.md),
      },
    })
