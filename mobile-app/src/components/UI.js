import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme/colors';

export function Title({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Subtitle({ children, style }) {
  return <Text style={[styles.subtitle, style]}>{children}</Text>;
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function StatCard({ label, value, helper, tone = 'accent' }) {
  const toneStyle = toneMap[tone] || toneMap.accent;
  return (
    <View style={[styles.statCard, toneStyle]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

export function AppButton({ title, onPress, variant = 'primary', disabled, style }) {
  const buttonStyle = variant === 'secondary' ? styles.buttonSecondary : styles.buttonPrimary;
  const textStyle = variant === 'secondary' ? styles.buttonSecondaryText : styles.buttonPrimaryText;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        buttonStyle,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
        style,
      ]}
    >
      <Text style={textStyle}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={String(value ?? '')}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );
}

export function PillTabs({ options, value, onChange }) {
  return (
    <View style={styles.pills}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.pill, active && styles.pillActive]}
          >
            <Text style={[styles.pillText, active && styles.pillTextActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Notice({ children, type = 'info' }) {
  return (
    <View style={[styles.notice, noticeMap[type] || noticeMap.info]}>
      <Text style={styles.noticeText}>{children}</Text>
    </View>
  );
}

const toneMap = {
  accent: { backgroundColor: '#11324a', borderColor: '#1f566f' },
  success: { backgroundColor: '#103526', borderColor: '#1b6c48' },
  warning: { backgroundColor: '#3a2d11', borderColor: '#8f6b1c' },
};

const noticeMap = {
  info: { backgroundColor: '#102638', borderColor: '#1f425e' },
  error: { backgroundColor: '#3b1f24', borderColor: '#8b3741' },
  success: { backgroundColor: '#103526', borderColor: '#1b6c48' },
};

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.subtext,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 16,
    gap: 10,
  },
  statCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 6,
  },
  statLabel: {
    color: colors.subtext,
    fontSize: 13,
  },
  statValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  helper: {
    color: colors.muted,
    fontSize: 12,
  },
  button: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
  },
  buttonSecondary: {
    backgroundColor: '#163145',
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonPrimaryText: {
    color: '#041016',
    fontWeight: '800',
    fontSize: 15,
  },
  buttonSecondaryText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 15,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    transform: [{ scale: 0.99 }],
  },
  fieldWrap: {
    gap: 8,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#06141f',
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  pills: {
    flexDirection: 'row',
    backgroundColor: '#091521',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  pill: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  pillActive: {
    backgroundColor: colors.accent,
  },
  pillText: {
    color: colors.subtext,
    fontWeight: '700',
  },
  pillTextActive: {
    color: '#031015',
  },
  notice: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  noticeText: {
    color: colors.text,
    lineHeight: 20,
  },
});
