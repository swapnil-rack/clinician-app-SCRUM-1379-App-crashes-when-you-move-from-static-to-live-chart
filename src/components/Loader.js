import { ActivityIndicator, View } from 'react-native';

const Loader = () => {
  return (
    <View style={{ justifyContent: 'center', alignItems: 'center', flex: 1 }}>
      <ActivityIndicator />
    </View>
  );
};

export default Loader;
