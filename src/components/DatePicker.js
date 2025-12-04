import DateTimePickerModal from 'react-native-modal-datetime-picker';

import Utils from '../helpers/Utils';

const DatePicker = ({ name, mode, date, onConfirm, onCancel, ...props }) => {
  const today = new Date();
  const defaultDate = date ? date : today;
  return (
    <DateTimePickerModal
      name={name}
      isVisible={true}
      mode={mode}
      minuteInterval={1}
      date={defaultDate}
      display={Utils.isPlatformIos() ? 'spinner' : 'default'}
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
    />
  );
};

export default DatePicker;
