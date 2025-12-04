import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  blePermission: null
};

// slice
const AppReducer = createSlice({
  name: 'AppReducer',
  initialState: initialState,
  reducers: {
    setBlePermission: (state, action) => {
      state.blePermission = action.payload;
    }
  }
});

export default AppReducer;

export const { setBlePermission } = AppReducer.actions;
