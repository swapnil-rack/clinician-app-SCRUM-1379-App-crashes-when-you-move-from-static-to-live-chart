import { useState } from 'react';

import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';

import LogBookModal from './LogbookModal';
import LogGraph from '../../assets/images/logbook_graph_view.svg';
import HSIcon from '../../components/Icon';
import { default as constants, default as Constants } from '../../helpers/Constants';
import HSStyles from '../../helpers/Styles';

const LogBookGraph = ({ navigation }) => {
  const theme = useTheme();
  const [showCustomModal, setShowCustomModal] = useState(false);

  const renderBackButton = () => {
    return (
      <View style={[styles.modalItem, HSStyles(theme).flexRowCenter]}>
        <HSIcon name='angle-left' color={theme.colors.disabled} onPress={() => navigation.goBack()} size={28} />
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text
            variant='labelLarge'
            style={{
              color: theme.colors.iconText,
              paddingLeft: constants.padding
            }}
          >
            Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <>
      {renderBackButton()}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <LogGraph onPress={() => setShowCustomModal(true)} />
      </View>
      <Modal visible={showCustomModal} transparent animationType='fade'>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.4)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: Constants.paddingLarge
          }}
        >
          <View
            style={{
              backgroundColor: theme.colors.background,
              borderRadius: 12,
              padding: 12,
              width: '100%'
            }}
          >
            <LogBookModal
              item={{}}
              // onAddSubPosition={handleAddCustomSymptom}

              onClose={() => {
                setShowCustomModal(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  modalItem: {
    paddingVertical: constants.paddingSmall,
    paddingHorizontal: constants.paddingMedium,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    elevation: 1
  }
});

export default LogBookGraph;
