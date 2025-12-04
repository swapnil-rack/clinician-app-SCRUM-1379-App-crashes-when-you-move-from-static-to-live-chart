import { combineReducers } from '@reduxjs/toolkit';

import AppReducer from './Slice/AppSlice';
import ChartReducer from './Slice/ChartSlice';
import UserReducer from './Slice/UserSlice';

const reducer = combineReducers({
  AppReducer: AppReducer.reducer,
  ChartReducer: ChartReducer.reducer,
  UserReducer: UserReducer.reducer
});

const rootReducer = (state, action) => {
  return reducer(state, action);
};

export default rootReducer;
