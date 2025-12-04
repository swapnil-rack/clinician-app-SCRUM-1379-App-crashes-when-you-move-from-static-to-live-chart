import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  authDetails: {
    isAuthenticated: false,
    isAuthModalVisible: false,
    sessionToken: null,
    refreshToken: null,
    practitioner: null,
    currentScreen: null,
    deviceSettings: null
  },
  lookupData: [],
  deviceId: '',
  deviceName: '',
  organization: null,
  menuStatus: 'pre-paired',
  deviceDetails: null
};

// slice
const UserReducer = createSlice({
  name: 'UserReducer',
  initialState: initialState,
  reducers: {
    setLookupData: (state, action) => {
      state.lookupData = action.payload;
    },
    setAuthenticate: (state, action) => {
      return {
        ...state,
        authDetails: { ...state.authDetails, ...action.payload }
      };
    },
    setLogout: (state) => {
      state.authDetails = initialState.authDetails;
    },
    setDeviceId: (state, action) => {
      state.deviceId = action.payload;
    },
    setDeviceName: (state, action) => {
      state.deviceName = action.payload;
    },
    setOrganization: (state, action) => {
      state.organization = action.payload;
    },
    setMenuStatus: (state, action) => {
      state.menuStatus = action.payload;
    },
    setCurrentScreen: (state, action) => {
      state.currentScreen = action.payload;
    },
    setDeviceDetails: (state, action) => {
      state.deviceDetails = action.payload;
    }
  }
});

export default UserReducer;

export const {
  setLookupData,
  setAuthenticate,
  setLogout,
  setDeviceId,
  setDeviceName,
  setOrganization,
  setMenuStatus,
  setCurrentScreen,
  setDeviceDetails
} = UserReducer.actions;
