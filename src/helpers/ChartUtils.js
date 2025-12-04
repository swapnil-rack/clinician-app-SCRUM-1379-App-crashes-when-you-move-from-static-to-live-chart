import _ from 'lodash';

import Constants from './Constants';
import Enums from './Enums';

const getIcpLabel = (icpLength, slideValue) => {
  const baseLabel = _.replace(icpLength?.label || Constants.ICPLength[0].label, ' (default)', '');
  const labelMap = {
    '10 seconds': {
      0.45: '10 s',
      0.6: '10 s',
      0.75: '10s',
      0.9: '10s'
    },
    '20 seconds': {
      0.75: '20 s',
      0.9: '20 s'
    },
    '30 seconds': {
      0.75: '30 s',
      0.9: '30 s'
    },
    '1 minute': {
      0.75: '1 min',
      0.9: '1 min'
    }
  };

  return labelMap[baseLabel]?.[slideValue] ?? baseLabel;
};

//Find mode for YScaling
const findMode = (roundedNumber) => {
  const numbersFrequency = _.countBy(roundedNumber);
  const maxFrequency = _.max(_.values(numbersFrequency));
  const modes = _.keys(numbersFrequency)
    .filter((value) => numbersFrequency[value] === maxFrequency)
    .map(Number);
  const meanOfModes = _.mean(modes);
  return meanOfModes;
};

const roundUpToNearest5 = (value) => Math.ceil(value / 5) * 5;

const roundDownToNearest5 = (value) => Math.floor(value / 5) * 5;

const roundedNumber = (value) => Math.round(value * 100) / 100;

const viewPort = (data, timeRange, chartMode) => {
  if (chartMode === Enums.chartMode.static) {
    return { x: [data[data.length - timeRange]?.time ?? 0, data[data.length - 1].time] };
  } else {
    return [];
  }
};

const getYDomain = (data) => {
  const validData = data.filter((item) => item.icp !== '' || !item.icp);
  const maxIcpValue = _.maxBy(validData.filter(x => typeof x.icp === 'number' && !isNaN(x.icp)), 'icp')?.icp;
  const minIcpValue = _.minBy(validData.filter(x => typeof x.icp === 'number' && !isNaN(x.icp)), 'icp')?.icp;
  const range = maxIcpValue - minIcpValue;

  let yDomain = [-5, 20];

  const roundedMaxIcp = roundUpToNearest5(maxIcpValue);
  const roundedMinIcp = roundDownToNearest5(minIcpValue);

  if (range > -5 && range < 15 && maxIcpValue <= 15) {
    yDomain = [-15, 20];
  } else if (range <= 20 && (maxIcpValue > 15 && minIcpValue < -5)) {
    // Mode logic is commented as per Sunil's mail on Sep 12 2025.
    // const roundedNumbers = validData.map(value => _.round(value.icp));
    // const center = roundDownToNearest5(findMode(roundedNumbers));
    // yDomain = [center - 15, center + 15];

    const yMin = roundedMinIcp - 10;
    yDomain = [yMin, yMin + 35];
  } else {
    //Expanded Y-Axis of +5 units from max value and -10 units from min value
    yDomain = [roundedMinIcp - 10, roundedMaxIcp + 5];
  }
  return { yDomain, maxIcpValue, minIcpValue };
};

const getYTickValues = (domain) => {
  const yTickArr = [];
  const yMax = domain[1];
  const yMin = domain[0];
  for (let i = yMin; i <= yMax; i += 5) {
    yTickArr.push(i);
  }
  return yTickArr;
};

const formatLabel = (sec) => {
  if (sec < 60) {
    return sec.toString(); // Return as it is
  } else {
    let hours = Math.floor(sec / 60); // Get hours
    let minutes = sec % 60; // Get remaining minutes
    return `${hours}:${minutes.toString().padStart(2, '0')}`; // Format like "1:00"
  }
};

export default {
  getIcpLabel,
  findMode,
  roundUpToNearest5,
  roundDownToNearest5,
  viewPort,
  getYDomain,
  getYTickValues,
  formatLabel,
  roundedNumber
};
