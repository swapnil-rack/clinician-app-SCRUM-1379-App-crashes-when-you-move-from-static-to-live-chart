import { createSlice } from '@reduxjs/toolkit';
import { createAsyncThunk } from '@reduxjs/toolkit';
import _ from 'lodash';
import DeviceInfo from 'react-native-device-info';

import constants from '../../helpers/Constants';
import ApiService from '../../service/ApiService';

export const closeRecord = createAsyncThunk('chart/closeRecord', async (val, { getState, rejectWithValue }) => {
  try {
    const state = getState();
    const chartState = state.ChartReducer;
    const userState = state.UserReducer;

    const positions = _.map(chartState.logBookData, (logData) => ({
      position: logData.position,
      subPosition: logData.subPosition,
      startTime: logData.chartData[0].time,
      endTime: logData.chartData[logData.chartData.length - 1].time,
      meanICPValue: logData.meanICPValue
    }));

    const apiPayload = {
      subject: chartState.patientData?._id,
      sessionId: chartState.bleHeaderData?.sessionId,
      puckId: chartState.bleHeaderData?.puckId,
      kioskId: userState?.deviceId,
      implantId: chartState.bleHeaderData?.implantNo,
      organizationId: userState?.organization?.owner,
      duration: Number(_.get(_.last(chartState.chartData), 'time', null)),
      readings: chartState.chartData,
      positions,
      appVersion: DeviceInfo.getVersion()
    };

    if (chartState.observationId) {
      apiPayload.observation = chartState.observationId;
    }

    const { data } = await ApiService.saveFinalObservationAsync(apiPayload);
    return data;
  } catch (err) {
    console.error('closeRecord error:', err);
    return rejectWithValue(err?.response?.data || { message: err.message || 'unknown error' });
  }
});

const initialState = {
  peripheralId: '',
  serviceUUId: '',
  bleHeaderData: {},
  patientData: {},
  chartData: [],
  logBookData: [],
  staticChartVisibleData: [],
  staticIcpValues: '',
  observationId: '',
  icpUnit: constants.conversionUnits[0].label,
  icpData: {
    // ChartReducer state
    staticLogData: [],
    staticIcpValues: '',
    observationId: '',
    valveValue: null,
    valveValueDate: null,
    notes: '',
    unWellSymptoms: [],
    wellSymptoms: null
  },
  icpStudies: {
    icpType: null,
    studyDuration: null,
    icpLength: null,
    scanFrequency: null,
    preSetStartTime: null,
    numberofMeasurments: null,
    symptomLog: null,
    templateName: null,
    templateList: null,
    icpStudiesId: null
  }
};

const ChartReducer = createSlice({
  name: 'ChartReducer',
  initialState: initialState,
  reducers: {
    setPeripheralId: (state, action) => {
      state.peripheralId = action.payload;
    },
    setServiceUUId: (state, action) => {
      state.serviceUUId = action.payload;
    },
    setBleHeaderData: (state, action) => {
      state.bleHeaderData = action.payload;
    },
    setPatientData: (state, action) => {
      state.patientData = action.payload;
    },
    setChartData: (state, action) => {
      state.chartData.push(...action.payload);
    },
    setLogBookData: (state, action) => {
      state.logBookData = [action.payload, ...state.logBookData];
    },
    setStaticIcpValues: (state, action) => {
      state.staticIcpValues = action.payload;
    },
    setObservationId: (state, action) => {
      state.observationId = action.payload;
    },
    setDeleteLogBookData: (state, action) => {
      state.logBookData = state.logBookData.filter((entry) => entry.logNo !== action.payload);
    },
    setUpdateLogBookData: (state, action) => {
      const { index, updatedData } = action.payload;
      const dataIndex = state.logBookData.findIndex((entry) => entry.logNo === index);
      if (dataIndex !== -1) {
        state.logBookData[dataIndex] = {
          ...state.logBookData[dataIndex],
          ...updatedData
        };
      }
    },
    setICPUnit: (state, action) => {
      state.icpUnit = action.payload;
    },
    updateIcpData: (state, action) => {
      state.icpData = { ...state.icpData, ...action.payload };
    },
    setHomeStudyIcpDetails: (state, action) => {
      state.icpStudies = {
        ...state.icpStudies,
        ...action.payload
      };
    },
    clearHomeStudyIcpDetails(state) {
      state.icpStudies = initialState.icpStudies;
    },
    resetChartSliceData() {
      return initialState;
    }
  }
});

export default ChartReducer;

export const {
  setPeripheralId,
  setServiceUUId,
  setBleHeaderData,
  setPatientData,
  setChartData,
  setLogBookData,
  setStaticIcpValues,
  setObservationId,
  setDeleteLogBookData,
  setUpdateLogBookData,
  setICPUnit,
  updateIcpData,
  setHomeStudyIcpDetails,
  clearHomeStudyIcpDetails,
  resetChartSliceData
} = ChartReducer.actions;
