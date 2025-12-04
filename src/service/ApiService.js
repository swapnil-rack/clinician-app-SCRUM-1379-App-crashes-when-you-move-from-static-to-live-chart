import axios from 'axios';

// Auth===========================================================================================

async function getLookupDataAsync() {
  const config = {
    method: 'get',
    url: 'lookup/list'
  };
  return await axios(config);
}

async function practitionerLoginAsync(data) {
  const config = {
    method: 'post',
    url: 'practitioner/login',
    data: data
  };
  return await axios(config);
}

async function getPatientInfoByIdAsync(implantNo) {
  const config = {
    method: 'get',
    url: `device/patient/${implantNo}`
  };
  return await axios(config);
}

async function savePatientInfoAsync(data) {
  const config = {
    method: 'post',
    url: `patient`,
    data: data
  };
  return await axios(config);
}

async function getPatientsInfoAsync(data) {
  const config = {
    method: 'post',
    url: `patient/patientsInfo`,
    data: data
  };
  return await axios(config);
}

async function saveDeviceConfigAsync(data) {
  const config = {
    method: 'post',
    url: `device/config`,
    data: data
  };
  return await axios(config);
}

async function saveIcpToLogAsync(data) {
  const config = {
    method: 'post',
    url: `observation`,
    data: data
  };
  return await axios(config);
}

async function updateIcpToLogAsync(data) {
  const config = {
    method: 'put',
    url: `observation/component`,
    data: data
  };
  return await axios(config);
}

async function getSaveICPLogDataAsync(patientId) {
  const config = {
    method: 'get',
    url: `observation/patient/${patientId}`
  };
  return await axios(config);
}

async function savePatientConditionAsync(data) {
  const config = {
    method: 'post',
    url: `condition`,
    data: data
  };
  return await axios(config);
}

async function saveFinalObservationAsync(data) {
  const config = {
    method: 'put',
    url: `observation/final`,
    data: data
  };
  return await axios(config);
}

async function getLogbookHistoryDetailsAsync(observationId) {
  const config = {
    method: 'get',
    url: `observation/detail/${observationId}`
  };
  return await axios(config);
}

async function deleteObservationAsync(observationId, code) {
  const config = {
    method: 'delete',
    url: `observation/component/${observationId}/${code}`
  };
  return await axios(config);
}

async function saveIcpStudyAsync(data) {
  const config = {
    method: 'post',
    url: `home-study`,
    data: data
  };
  return await axios(config);
}

async function getIcpTemplatesAsync(patientId) {
  const config = {
    method: 'get',
    url: `home-study/template/options/${patientId}`
  };
  return await axios(config);
}

async function getIcpTemplateDetailAsync(icpStudyId) {
  const config = {
    method: 'get',
    url: `home-study/template/${icpStudyId}`
  };
  return await axios(config);
}

async function getICPStudiesAsync(patientId) {
  const config = {
    method: 'get',
    url: `home-study/settings/patient/${patientId}`
  };
  return await axios(config);
}

async function deleteHomeStudyTemplateAsync(_id) {
  const config = {
    method: 'delete',
    url: `home-study/template/${_id}`
  };
  return await axios(config);
}

async function getICPStudyDetailsAsync(observationId) {
  const config = {
    method: 'get',
    url: `home-study/observations/detail/${observationId}`
  };
  return await axios(config);
}

async function updateHomeStudyStatusAsync(data) {
  const config = {
    method: 'put',
    url: `home-study/patient`,
    data: data
  };
  return await axios(config);
}
async function savePractitionerSettingAsync(data) {
  const config = {
    method: 'post',
    url: 'practitioner/setting',
    data: data
  };
  return await axios(config);
}

async function saveHomeStudyMeasurementsAsync(data) {
  const config = {
    method: 'post',
    url: 'home-study/measurements',
    data: data
  };
  return await axios(config);
}

export default {
  getLookupDataAsync,
  getPatientInfoByIdAsync,
  practitionerLoginAsync,
  savePatientInfoAsync,
  getPatientsInfoAsync,
  saveDeviceConfigAsync,
  saveIcpToLogAsync,
  updateIcpToLogAsync,
  getSaveICPLogDataAsync,
  savePatientConditionAsync,
  saveFinalObservationAsync,
  getLogbookHistoryDetailsAsync,
  deleteObservationAsync,
  saveIcpStudyAsync,
  getIcpTemplatesAsync,
  getIcpTemplateDetailAsync,
  getICPStudiesAsync,
  deleteHomeStudyTemplateAsync,
  getICPStudyDetailsAsync,
  updateHomeStudyStatusAsync,
  savePractitionerSettingAsync,
  saveHomeStudyMeasurementsAsync
};
