const Enums = {
  status: {
    prePaired: 'pre-paired', // pairing screen
    pairedViaRemote: 'paired-via-remote', // came from search patient screen
    bluetoothDisConnected: 'bluetooth-disConnected', // bluethooth not connected
    pairedWithAll: 'paired-with-all', // live chart screen
    pairedWithPuck: 'paired-with-puck', // puck wizard screen
    pairEndWithImpant: 'paired-end-with-implant' // all data passed from emulator
  },
  position: {
    upright: 'Upright',
    lyingDown: 'Lying Down'
  },
  patientInfoPickerType: {
    hydrocephalus: 'Hydrocephalus',
    valveLocation: 'Valve location'
  },
  shuntInsertion: {
    hydrosense: 'hydrosense',
    prior: 'prior'
  },
  studyType: {
    regularStudy: 'Regular Study',
    denseStudy: 'Dense Study',
    useTempate: 'Use template'
  },
  logbookOptions: {
    dateRange: 'Select date range',
    fullHistory: 'Full history'
  },
  patientFeeling: {
    well: 'well',
    unWell: 'unWell'
  },
  modalValues: {
    observation: 'observation'
  },
  symptoms: 'Symptoms',
  severityLevels: 'Severity',
  fromScreen: {
    history: 'history',
    LogBook: 'LogBook'
  },
  templateStudyType: {
    Regular: 'Regular',
    Dense: 'Dense',
    Custom: 'Custom'
  },
  chartMode: {
    live: 'live',
    static: 'static'
  },
  icpStudyStatus: {
    Ordered: 'Ordered',
    InProgress: 'In Progress',
    Completed: 'Completed',
    Cancelled: 'Cancelled',
    Expired: 'Expired',
    cancelled: 'Cancelled',
    active: 'Active',
    finished: 'Finished',
    uploaded: 'Uploaded',
    delivered: 'Delivered'
  },
  bleCurrentState: {
    off: 'off',
    on: 'on'
  },
  stage: {
    ordered: 'Ordered',
    inProgress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled'
  },
  ICPOrientation: {
    vertical: 'Vertical',
    horizontal: 'Horizontal'
  },
  timeFormat: {
    '12-Hour-Format': '12 Hour Clock (AM/PM)',
    '24-Hour-Format': '24 Hour Clock'
  },
  dateFormat: {
    'MM/DD/YYYY': 'MM/DD/YYYY',
    'DD/MM/YYYY': 'DD/MM/YYYY',
    'DD-MM-YYYY': 'DD-MM-YYYY'
  },

  timezones: {
    'Eastern Time - EST': 'America/New_York',
    'Central Time - CST': 'America/Chicago',
    'Mountain Time - MST': 'America/Denver',
    'Arizona Time - MST (no DST)': 'America/Phoenix',
    'Pacific Time - PST': 'America/Los_Angeles',
    'Alaska Time - AKST': 'America/Anchorage',
    'Hawaii Time - HAST': 'Pacific/Honolulu'
  },

  displayTimeFormat: {
    '12-Hour-Format': 'h:mm A',
    '24-Hour-Format': 'HH:mm'
  }
};

export default Enums;
