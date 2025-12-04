import { useState, useEffect } from 'react';

import { TouchableOpacity } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import ActionButtons from '../../components/ActionButtons';
import HSButton from '../../components/HSButton';
import HSTextInput from '../../components/HSTextInput';
import Constants from '../../helpers/Constants';

export default function CustomPositionModal({ onAddSubPosition, customSubPosition, onClose, title }) {
  const theme = useTheme();
  const [subPosition, setSubPosition] = useState(customSubPosition || '');

  useEffect(() => {
    setSubPosition(customSubPosition || '');
  }, [customSubPosition]);

  const onSaveSubPosition = () => {
    onAddSubPosition(subPosition);
  };

  return (
    <>
      <Text variant='headlineMedium'>{title ? title : 'Custom'}</Text>
      <HSTextInput
        name={'customSubPosition'}
        value={subPosition}
        mode='outlined'
        placeholder={'Enter'}
        onChangeText={setSubPosition}
        paddingTop={Constants.paddingSmall}
        maxLength={50}
      />
      <ActionButtons customStyle={{ paddingTop: Constants.paddingLarge }}>
        <TouchableOpacity
          style={{
            backgroundColor: theme.colors.secondaryButtonBackground,
            borderWidth: 2,
            borderColor: theme.colors.secondaryButtonBorder,
            borderRadius: 8,
            paddingHorizontal: Constants.paddingLarge,
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onPress={() => {
            setSubPosition(''), onClose();
          }}
        >
          <Text style={[theme.fonts.titleMedium, { color: theme.colors.secondaryButtonBorder }]}>Cancel</Text>
        </TouchableOpacity>
        <HSButton text={'Save'} width={'100%'} onPress={onSaveSubPosition} disabled={!subPosition} />
      </ActionButtons>
    </>
  );
}
