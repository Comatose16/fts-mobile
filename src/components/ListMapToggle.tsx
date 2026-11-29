import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/theme';
import { ListIcon, MapIcon } from './Icons';

export type ViewMode = 'list' | 'map';

interface ListMapToggleProps {
  value: ViewMode;
  onChange: (next: ViewMode) => void;
  translucent?: boolean;
}

export function ListMapToggle({
  value,
  onChange,
  translucent = false,
}: ListMapToggleProps) {
  const { theme } = useTheme();
  const isList = value === 'list';

  return (
    <View
      className="flex-row rounded-[12px] p-1"
      style={{
        gap: 4,
        backgroundColor: translucent
          ? theme.surfaceTranslucent
          : theme.segmentTrackBg,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <Pressable
        onPress={() => onChange('list')}
        accessibilityRole="tab"
        accessibilityState={{ selected: isList }}
        className="flex-1 flex-row items-center justify-center rounded-[9px]"
        style={{
          height: 40,
          gap: 7,
          backgroundColor: isList ? theme.accentFill : 'transparent',
        }}
      >
        <ListIcon
          size={15}
          color={isList ? theme.accentInk : theme.textMuted}
        />
        <Text
          style={{
            fontFamily: FONTS.bold,
            fontSize: 14,
            color: isList ? theme.accentInk : theme.textMuted,
          }}
        >
          List
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onChange('map')}
        accessibilityRole="tab"
        accessibilityState={{ selected: !isList }}
        className="flex-1 flex-row items-center justify-center rounded-[9px]"
        style={{
          height: 40,
          gap: 7,
          backgroundColor: !isList ? theme.accentFill : 'transparent',
        }}
      >
        <MapIcon
          size={15}
          color={!isList ? theme.accentInk : theme.textMuted}
        />
        <Text
          style={{
            fontFamily: FONTS.bold,
            fontSize: 14,
            color: !isList ? theme.accentInk : theme.textMuted,
          }}
        >
          Map
        </Text>
      </Pressable>
    </View>
  );
}
