import { Image, StyleSheet, Text, View } from 'react-native';

export function BrandLogo({ color = '#FFF5EC' }: { color?: string }) {
  return (
    <View style={styles.row}>
      <Image accessible={false} source={require('../../assets/brand/q.png')} style={styles.mark} />
      <Text style={[styles.name, { color }]}>iQra</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mark: { width: 44, height: 44 },
  name: { fontFamily: 'LeagueSpartan_600SemiBold', fontSize: 34, letterSpacing: -0.5, includeFontPadding: false },
});
