import { Chip, useTheme } from 'react-native-paper';

const HSChipText = ({ label, onPress, selected, marginVertical = 4, extraStyle }) => {
  const theme = useTheme();

  return (
    <Chip
      onPress={onPress}
      style={{
        backgroundColor: selected ? theme.colors.secondaryButtonBackground : theme.colors.onPrimary,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? theme.colors.primary : theme.colors.outlineVariant,
        marginRight: 10,
        marginBottom: 8,
        width: 'auto',
        elevation: selected ? 4 : 0,
        ...extraStyle
      }}
      textStyle={[
        theme.fonts.displaySmall,
        {
          color: selected ? '#333333' : '#828282',
          marginVertical: marginVertical
        }
      ]}
    >
      {label}
    </Chip>
  );
};

export default HSChipText;
