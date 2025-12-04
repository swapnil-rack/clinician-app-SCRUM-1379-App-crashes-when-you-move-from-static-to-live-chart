const Constants = {
  platform: {
    ios: 'ios',
    android: 'android'
  },
  padding: 8,
  paddingSmall: 12,
  paddingMedium: 16,
  paddingLarge: 20,
  paddingExtraLarge: 40,
  margin: 8,
  marginSmall: 12,
  marginMedium: 16,
  marginLarge: 20,
  pollingInterval: 5000,
  scanInterval: 5,
  tickInterval: 600,
  defaultTimeInterval: 10, //seconds
  intervalTime: 1000,
  dataPerSecond: 60,
  screen: {
    chart: 'Chart',
    pairingScreen: 'PairingScreen',
    homeScreen: 'HomeScreen',
    puckWizard: 'PuckWizard',
    puckEnd: 'PuckEnd',
    adminSettings: 'AdminSettings',
    editAdminSettings: 'editAdminSettings',
    aboutDisplay: 'AboutDisplay',
    addPatientInfo: 'AddPatientInfo',
    implantInPatient: 'ImplantInPatient',
    logBook: 'LogBook',
    logBookGraph: 'LogBookGraph',
    searchPatientRecord: 'SearchPatientRecord',
    staticChartScreen: 'StaticChartScreen',
    patientInfo: 'patientInfo',
    icpStudies: 'ICPStudies',
    icpStudyType: 'ICPStudyType',
    icpStudyParameters: 'ICPStudyParameters',
    icpStudyConfirmation: 'ICPStudyConfirmation',
    reviewStudySettings: 'ReviewStudySettings',
    templateReviewSettings: 'TemplateReviewSettings',
    scanPreImplantationChart: 'ScanPreImplantationChart',
    icpStudyDetail: 'ICPStudyDetail',
    icpStudyDetailView: 'ICPStudyDetailView',
    orderedHomeStudyDetail: 'OrderedHomeStudyDetail'
  },
  subPositionsUpright: ['Sitting', 'Standing'],
  subPositionsLyingDown: ['Supine', 'Lumbar'],
  positionImg: {
    Upright: require('../assets/images/uprightDisplay.png'),
    'Lying Down': require('../assets/images/lyingDownDisplay.png'),
    Standing: require('../assets/images/standingDisplay.png'),
    Sitting: require('../assets/images/sittingDisplay.png'),
    Supine: require('../assets/images/supineDisplay.png'),
    Lumbar: require('../assets/images/lumbarDisplay.png'),
    CustomUpright: require('../assets/images/customSubPosition.png'),
    CustomLyingDown: require('../assets/images/customLyingDown.png')
  },

  ICPStudiesImg: {
    'Head Upright': 'Head Upright',
    'Head Down': 'Head Down',
    day: 'day',
    night: 'night'
  },

  ICPLength: [
    { label: '10 seconds', value: 10 }, // As there are 60 records (data points in 10 seconds as per excel).
    { label: '20 seconds', value: 20 },
    { label: '30 seconds', value: 30 },
    { label: '1 minute', value: 60 }
  ],

  conversionUnits: [
    { label: 'mmHg', value: 1 },
    { label: 'cmH2O', value: 1.3596 }
  ],

  ICPUnits: { mmHg: 1, cmH2O: 1.3596 },

  sliderValue: {
    0: 20, //value in seconds
    0.15: 40,
    0.3: 60,
    0.45: 120,
    0.6: 180,
    0.75: 210,
    0.9: null //Full Zoom
  },
  sliderValues: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9],
  adminSettings: {
    dateFormat: 'Mon dd, yyyy',
    timeFormat: '12-hour clock (AM/PM)',
    timezone: 'Pacific Daylight Time (PT)',
    whereToSendReports: 'Dr John Brown and 3 more',
    additionalReports: 'Yes, allow sending reports via email',
    promptForEMREntry: 'Link to EMR during Patient Setup',
    enabledLoginOptions: 'Face, fingerprint, PIN'
  },
  regularStudyDuration: [
    [
      {
        value: 24,
        unit: 'h',
        display: '24:00'
      }
    ]
  ],
  denseStudyDuration: [
    [
      {
        value: 2,
        unit: 'h',
        display: '02:00'
      }
    ]
  ],
  icpMeasurementLength: [
    [
      {
        value: 10,
        unit: 's',
        display: '10 sec'
      }
    ],
    [
      {
        value: 20,
        unit: 's',
        display: '20 sec'
      }
    ],
    [
      {
        value: 30,
        unit: 's',
        display: '30 sec'
      }
    ],
    [
      {
        value: 1,
        unit: 'm',
        display: '1 min'
      }
    ],
    [
      {
        value: 2,
        unit: 'm',
        display: '2 min'
      }
    ]
  ],
  units: {
    h: 'hours',
    m: 'min',
    s: 'sec'
  },
  displayUnits: {
    minutes: 'min'
  },
  symptomLog: [
    { label: 'No', value: false },
    { label: 'Yes', value: true }
  ],
  ICPOrientation: {
    0: 'Horizontal',
    0.15: 'Horizontal',
    0.3: 'Horizontal',
    0.45: 'Vertical',
    0.6: null,
    0.75: null,
    0.9: null //Full Zoom
  },
  whereToSendReports: [{ label: 'Dr John Brown and 3 more', value: 'Dr John Brown and 3 more' }],
  additionalReports: [{ label: 'Yes, allow sending reports via email', value: 'Yes, allow sending reports via email' }],
  promptForEMREntry: [{ label: 'Link to EMR during Patient Setup', value: 'Link to EMR during Patient Setup' }],
  enabledLoginOptions: [{ label: 'Face, fingerprint, PIN', value: 'Face, fingerprint, PIN' }]
};

export default Constants;
