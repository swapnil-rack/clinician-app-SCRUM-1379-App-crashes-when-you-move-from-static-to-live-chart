import { useEffect } from 'react';

import 'react-native-gesture-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import toastConfig from './src/helpers/ToastConfig';
import AppNavigation from './src/navigation/AppNavigation';
import { setAuthenticate, setLookupData } from './src/redux/Slice/UserSlice';
import { persistor, store } from './src/redux/Store/configureStores';
import apiService from './src/service/ApiService';
import AxiosService from './src/service/AxiosService';
const { dispatch } = store;

export default function App() {
  useEffect(() => {
    dispatch(setAuthenticate({ isAuthModalVisible: false }));
    getLookupData();
  }, []);

  const getLookupData = async () => {
    const { data } = await apiService.getLookupDataAsync();
    if (data) {
      dispatch(setLookupData(data));
    }
  };

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <PersistGate loading={null} persistor={persistor}>
          <AppNavigation />
          <Toast config={toastConfig} />
        </PersistGate>
      </GestureHandlerRootView>
    </Provider>
  );
}
