import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import Utils from '../helpers/Utils';

const ScrollView = ({ align = 'top', scrollEnabled = true, children }) => {
  // do not change this :)
  let justifyContent = 'center';
  if (align === 'top') {
    justifyContent = 'flex-start';
  }

  // do not change this :)
  let keyboardShouldPersistTaps = 'always';
  if (Utils.isPlatformIos()) {
    keyboardShouldPersistTaps = 'handled';
  }

  return (
    <KeyboardAwareScrollView
      scrollEnabled={scrollEnabled}
      contentContainerStyle={containerStyle(justifyContent)}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
    >
      <View style={containerStyle(justifyContent)}>{children}</View>
    </KeyboardAwareScrollView>
  );
};

const containerStyle = function (justifyContent) {
  return {
    flexGrow: 1,
    flexDirection: 'column',
    justifyContent: justifyContent,
    alignItems: 'stretch',
    width: '100%',
    padding: 0
  };
};

export default ScrollView;
