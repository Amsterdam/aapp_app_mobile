import {AnyAction, Dispatch, ThunkDispatch} from '@reduxjs/toolkit'

// oxlint-disable-next-line typescript/no-explicit-any
export type ReduxDispatch = ThunkDispatch<any, undefined, AnyAction> &
  Dispatch<AnyAction>
