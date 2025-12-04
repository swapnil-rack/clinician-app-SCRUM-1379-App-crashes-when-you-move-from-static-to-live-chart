import _ from 'lodash';

import constants from './Constants';
import dateUtils from './dateUtils';
import utils from './Utils';

const calculateDerivative = (data, dsPeriod) => {
  const derivative = [];
  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      // Forward difference for the first point
      derivative.push((-3 * data[i] + 4 * data[i + 1] - data[i + 2]) / (2 * dsPeriod));
    } else if (i === data.length - 1) {
      // Backward difference for the last point
      derivative.push((3 * data[i] - 4 * data[i - 1] + data[i - 2]) / (2 * dsPeriod));
    } else {
      // Central difference for other points
      derivative.push((data[i + 1] - data[i - 1]) / (2 * dsPeriod));
    }
  }
  return derivative;
};

const findPeaksAndValleys = (data, derivative, meanICP) => {
  const peaks = [];
  const valleys = [];
  let findValley = true;
  let descending = false;
  let valleySearching = false;
  let findPeak = false;
  let ascending = false;
  let peakSearching = false;

  let currentMinIdx = null;
  let currentMaxIdx = null;

  for (let i = 0; i < data.length; i++) {
    if (findValley) {
      if (data[i] < meanICP) {
        if (derivative[i] < 0) descending = true;

        if (derivative[i] >= 0 && descending && !valleySearching) {
          valleySearching = true;
          currentMinIdx = i - 1;
        }

        if (valleySearching && data[i] < data[currentMinIdx]) {
          currentMinIdx = i;
        }
      }

      if (valleySearching && derivative[i] > 0 && data[i] >= meanICP) {
        valleys.push(currentMinIdx);
        findValley = false;
        descending = false;
        valleySearching = false;
        findPeak = true;
      }
    }

    if (findPeak) {
      if (data[i] > meanICP) {
        if (derivative[i] > 0) ascending = true;

        if (derivative[i] <= 0 && ascending && !peakSearching) {
          peakSearching = true;
          currentMaxIdx = i - 1;
        }

        if (peakSearching && data[i] > data[currentMaxIdx]) {
          currentMaxIdx = i;
        }
      }

      if (peakSearching && derivative[i] < 0 && data[i] <= meanICP) {
        peaks.push(currentMaxIdx);
        findPeak = false;
        ascending = false;
        peakSearching = false;
        findValley = true;
      }
    }
  }

  // Ensure equal number of peaks and valleys
  if (valleys.length > peaks.length) valleys.pop();

  return { peaks, valleys };
};

const convertUnit = (value, unitType) => {
  return Number((value * constants.ICPUnits[unitType]).toFixed(1));
};

const calculateMwa = (icpValues) => {
  if (_.includes(icpValues, null) || _.includes(icpValues, undefined)) {
    return { meanICP: 0, mwa: 0, message: 'Gap(s) in ICP trace\nMetrics can not be calculated' };
  }

  if (_.includes(icpValues, '')) {
    return { meanICP: 0, mwa: 0, message: 'Waiting for data\nMetrics can not be calculated yet' };
  }

  // Step 1: Calculate the mean of the dataset
  const meanICP = _.meanBy(icpValues);

  const chunkSize = constants.dataPerSecond * 2; //2 seconds chunk
  const splitArrays = _.chunk(icpValues, chunkSize);
  const mwaArray = [];
  splitArrays.forEach((icpArray) => {
    // Step 2: Calculate the first derivative using finite difference formulas
    const primeICP = calculateDerivative(icpArray, constants.dataPerSecond);

    // Step 3: Find peaks and valleys in the dataset
    const { peaks, valleys } = findPeaksAndValleys(icpArray, primeICP, meanICP);

    // Step 4: Calculate wave amplitudes and mean wave amplitude
    const waveAmps = peaks.map((peakIdx, i) => icpArray[peakIdx] - icpArray[valleys[i]]);
    const mwa = peaks.length > 0 ? Number(_.meanBy(waveAmps)) : 0;
    if (mwa > 0) {
      mwaArray.push(mwa);
    }
  });
  const mwa = _.meanBy(mwaArray, Number).toFixed(1);

  return { meanICP: Number(meanICP.toFixed(1)), mwa: mwa === 'NaN' ? 0 : Number(mwa) };
};

const DECIMATION_RANGES = [
  { start: 10800, end: 21600, mod: 2 },
  { start: 21601, end: 32400, mod: 3 },
  { start: 32401, end: 43200, mod: 4 },
  { start: 43201, end: 54000, mod: 5 },
  { start: 54001, end: 64800, mod: 6 },
  { start: 64801, end: 75600, mod: 7 },
  { start: 75601, end: 86400, mod: 8 },
  { start: 86401, end: 97200, mod: 9 },
  { start: 97201, end: 108000, mod: 10 },
  { start: 108001, end: 216000, mod: 20 },
  { start: 216001, end: 432000, mod: 40 }
];

const computeVisibleData = (inputArray) => {
  const length = _.size(inputArray);

  if (length <= 10800) return inputArray;
  if (length > 432000) throw new Error('System Error: Unexpected Data Volume - please contact Administrator');

  const decimationRule = _.find(DECIMATION_RANGES, ({ start, end }) => length >= start && length <= end);

  if (!decimationRule) {
    return inputArray;
  }

  return _.filter(inputArray, (_, index) => index % decimationRule.mod === 0);
};

function expandData(data) {
  const result = [];
  let currentTime = 0;

  for (const { icp, gap } of data) {
    if (gap && gap > 0) {
      currentTime = currentTime;
      for (let i = gap - 60; i < gap; i++) {
        result.push({ time: currentTime++, icp: null });
      }
    } else {
      result.push({ time: currentTime++, icp });
    }
  }

  return result;
}

const getTimeBarPercentage = (idx, timeBarData) => {
  const totalPercentage = 95;
  const foundItem = _.find(timeBarData, (item) => item.index === idx);
  if (foundItem) {
    return { barTime: foundItem.time, barPercentage: totalPercentage - utils.calculatePercentage(foundItem.index, timeBarData) };
  }
  const lowerItem = _.findLast(timeBarData, (item) => item.index <= idx);
  const upperItem = _.find(timeBarData, (item) => item.index >= idx);

  const lowerPercentage = utils.calculatePercentage(lowerItem?.index, timeBarData);
  const higherPercentage = utils.calculatePercentage(upperItem?.index, timeBarData);
  const percent = totalPercentage - (higherPercentage + lowerPercentage) / 2;
  const midTime = dateUtils.getMidTime(lowerItem?.time, upperItem?.time);
  return { barTime: midTime, barPercentage: percent };
};

function compressData(data, startTime, timeDiff, threshold) {
  const data_length = data.length;
  if (threshold >= data_length || threshold === 0) {
    return data.map((item, idx) => ({
      index: item.time,
      time: new Date(startTime.getTime() + idx * (1000 / (1 / timeDiff))),
      icp: item.icp
    }));
  }

  const dataPointsPerSec = 1 / timeDiff; // points per second
  let trackerTime = new Date(startTime.getTime()); // clone startTime

  const sampled = [];
  let sampled_index = 0;

  const every = (data_length - 2) / (threshold - 2);

  let a = 0;
  let max_area_point, max_area, area, next_a;

  // Add first point
  sampled[sampled_index++] = {
    index: data[a].time,
    time: new Date(trackerTime.getTime()),
    icp: data[a].icp
  };

  for (let i = 0; i < threshold - 2; i++) {
    let avg_x = 0,
      avg_y = 0,
      avg_range_start = Math.floor((i + 1) * every) + 1,
      avg_range_end = Math.floor((i + 2) * every) + 1;

    avg_range_end = avg_range_end < data_length ? avg_range_end : data_length;
    const avg_range_length = avg_range_end - avg_range_start;

    for (let j = avg_range_start; j < avg_range_end; j++) {
      avg_x += data[j].time * 1;
      avg_y += data[j].icp * 1;
    }
    avg_x /= avg_range_length;
    avg_y /= avg_range_length;

    let range_offs = Math.floor(i * every) + 1,
      range_to = Math.floor((i + 1) * every) + 1;

    const point_a_x = data[a].time * 1,
      point_a_y = data[a].icp * 1;

    max_area = area = -1;

    for (; range_offs < range_to; range_offs++) {
      const point_b_x = data[range_offs].time * 1;
      const point_b_y = data[range_offs].icp * 1;

      area = Math.abs((point_a_x - avg_x) * (point_b_y - point_a_y) - (point_a_x - point_b_x) * (avg_y - point_a_y)) * 0.5;

      if (area > max_area) {
        max_area = area;
        max_area_point = data[range_offs];
        next_a = range_offs;
      }
    }

    trackerTime = new Date(startTime.getTime() + next_a * (1000 / dataPointsPerSec));

    sampled[sampled_index++] = {
      index: max_area_point.time,
      time: new Date(trackerTime.getTime()),
      icp: max_area_point.icp
    };

    a = next_a;
  }

  trackerTime = new Date(startTime.getTime() + (data_length - 1) * (1000 / dataPointsPerSec));
  sampled[sampled_index++] = {
    index: data[data_length - 1].time,
    time: new Date(trackerTime.getTime()),
    icp: data[data_length - 1].icp
  };

  return sampled;
}

const convertUnits = (uints, unitType) => {
  return {
    meanICP: Number((uints?.meanICP * constants.ICPUnits[unitType]).toFixed(1)),
    mwa: Number((uints?.mwa * constants.ICPUnits[unitType]).toFixed(1))
  };
};

export default {
  calculateMwa,
  computeVisibleData,
  convertUnit,
  expandData,
  compressData,
  getTimeBarPercentage,
  convertUnits
};
