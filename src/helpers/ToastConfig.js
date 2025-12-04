import { BaseToast, ErrorToast } from 'react-native-toast-message';
/*
  1. Create the config
*/
const ToastConfig = {
  success: (props) => (
    <BaseToast
      {...props}
      text2NumberOfLines={3}
      style={{ borderLeftColor: '#49A542', height: 'auto' }}
      contentContainerStyle={{ padding: 8 }}
    />
  ),
  error: (props) => (
    <ErrorToast
      {...props}
      text2NumberOfLines={3}
      style={{ borderLeftColor: '#BA1A1A', height: 'auto' }}
      contentContainerStyle={{ padding: 8 }}
    />
  )
};

export default ToastConfig;
