import moment from 'moment-timezone';

function displayDate(date) {
  return moment(date).format('MM/DD/yyyy');
}

function displayDateTime(dateFormat, timeFormat, time, timezone) {
  return moment(time).tz(timezone).format(`${dateFormat} ${timeFormat}`);
}

function currentTime() {
  return moment().format('hh:mm A');
}

function displayTime(time, timeFormat, timezone) {
  return moment(time).tz(timezone).format(timeFormat);
}

function displayLongTime(timezone, timeFormat, time) {
  return moment(time).tz(timezone).format(timeFormat);
}

function displayDateFormat(date, formatStr, timezone) {
  return moment(date).tz(timezone).format(formatStr);
}

function displayShortTime(time) {
  return moment(time).format('ha');
}

function getTimeDuration(timeInSeconds) {
  const duration = moment.duration(timeInSeconds, 'seconds');
  const hours = Math.round(duration.asHours());
  if (hours >= 1) return `${hours}h`;

  const minutes = Math.round(duration.asMinutes());
  if (minutes >= 1) return `${minutes}m`;

  const seconds = Math.round(duration.asSeconds());
  if (seconds >= 1) return `${seconds}s`;

  return '1s';
}

const formatTime = (timeInSeconds, showMinutes) => {
  const duration = moment.duration(timeInSeconds, 'seconds');
  const hours = duration.hours();
  const minutes = duration.minutes();
  const seconds = duration.seconds();

  const padded = (val) => String(val).padStart(2, '0');
  if (showMinutes) {
    return `${padded(minutes)} min : ${padded(seconds)} sec`;
  }
  return `${padded(hours)}:${padded(minutes)}:${padded(seconds)}`;
};

function getSeconds(time) {
  return moment().diff(time, 'seconds');
}

function getMidTime(startTime, endTime) {
  const start = moment(startTime);
  const end = moment(endTime);
  const diffInMs = end.diff(start);
  return start.valueOf() + diffInMs / 2;
}

function formatTimeDuration(timeInSeconds) {
  const duration = moment.duration(timeInSeconds, 'seconds');
  const hours = duration.hours();
  const minutes = duration.minutes();
  const seconds = Math.ceil(duration.asSeconds());

  if (minutes > 0) {
    return `${minutes} min`;
  }
  if (seconds >= 1) return `${seconds} sec`;
  return `${hours} hr ${minutes} min ${seconds} sec`;
};

function formatDate(date) {
  return moment(date).format('MMMM DD, YYYY');
};

export default {
  displayDate,
  displayDateTime,
  currentTime,
  displayTime,
  displayDateFormat,
  getTimeDuration,
  formatTime,
  getSeconds,
  displayLongTime,
  getMidTime,
  displayShortTime,
  formatTimeDuration,
  formatDate,
};
