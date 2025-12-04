import { useEffect, useRef } from 'react';

import { Animated, Modal } from 'react-native';
import { useTheme } from 'react-native-paper';

const CustomDrawerModal = ({ isVisible, onClose, children }) => {
  const theme = useTheme();
  const slideAnimation = useRef(new Animated.Value(800)).current;

  useEffect(() => {
    Animated.timing(slideAnimation, {
      toValue: isVisible ? 0 : 800,
      duration: 300,
      useNativeDriver: true
    }).start();
  }, [isVisible]);

  return (
    <Modal transparent visible={isVisible} animationType='none' onRequestClose={onClose}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '100%',
          height: '100%',
          backgroundColor: theme.colors.onPrimary,
          transform: [{ translateX: slideAnimation }],
          elevation: 10,
          shadowOpacity: 0.3,
          shadowRadius: 5
        }}
      >
        {children}
      </Animated.View>
    </Modal>
  );
};

export default CustomDrawerModal;
