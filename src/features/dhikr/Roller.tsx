import { useMemo, useRef } from 'react';
import { Animated, PanResponder, Platform, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

const native = Platform.OS !== 'web';

export function Roller({ height, disabled, advance }: {
  height: number;
  disabled: boolean;
  advance: () => void;
}) {
  const offset = useRef(new Animated.Value(0)).current;
  const pitch = height / 5;
  const responder = useMemo(() => {
    const settle = (value: number) => {
      Animated.timing(offset, { toValue: value, duration: 135, useNativeDriver: native })
        .start(({ finished }) => {
          if (finished) offset.setValue(0);
        });
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: () => offset.setValue(0),
      onPanResponderMove: (_, { dy }) => offset.setValue(Math.max(0, Math.min(pitch, dy))),
      onPanResponderRelease: (_, { dx, dy }) => {
        const accepted = dy >= pitch * 0.55 && dy > Math.abs(dx);
        if (accepted) advance();
        settle(accepted ? pitch : 0);
      },
      onPanResponderTerminate: () => settle(0),
    });
  }, [advance, disabled, offset, pitch]);

  return (
    <View
      {...responder.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel="Zikir sayısını artır"
      accessibilityState={{ disabled }}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => { if (!disabled) advance(); }}
      style={{
        width: '84%', maxWidth: 390, height, borderRadius: height * 0.2,
        overflow: 'hidden', backgroundColor: '#483744', touchAction: 'none',
        boxShadow: '0 4px 9px #643f5633, 0 -2px 5px #48243355',
      }}>
      <Animated.View pointerEvents="none" style={{ top: -pitch, height: pitch * 7, transform: [{ translateY: offset }] }}>
        <Svg width="100%" height="100%" viewBox="0 0 320 210" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="rib" x1="0" y1="0" x2="0" y2="100%">
              <Stop offset="0" stopColor="#bc9dcc" />
              <Stop offset=".32" stopColor="#f9edff" />
              <Stop offset=".52" stopColor="#e6d2f4" />
              <Stop offset=".92" stopColor="#ab8fba" />
              <Stop offset="1" stopColor="#997ba9" />
            </LinearGradient>
          </Defs>
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <Rect key={i} y={30 * i} width="320" height="31" rx="9" fill="url(#rib)" />
          ))}
        </Svg>
      </Animated.View>
      <Svg pointerEvents="none" style={{ position: 'absolute' }} width="100%" height="100%" viewBox="0 0 320 150" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="shade" x1="0" y1="0" x2="0" y2="100%">
            <Stop offset="0" stopColor="#251429" stopOpacity=".94" />
            <Stop offset=".16" stopColor="#412148" stopOpacity=".08" />
            <Stop offset=".42" stopColor="#fff" stopOpacity=".12" />
            <Stop offset=".72" stopColor="#321336" stopOpacity=".08" />
            <Stop offset="1" stopColor="#210f25" stopOpacity=".94" />
          </LinearGradient>
          <LinearGradient id="grip" x1="0" y1="0" x2="0" y2="100%">
            <Stop offset="0" stopColor="#ffd1b8" />
            <Stop offset=".26" stopColor="#ff9382" />
            <Stop offset=".8" stopColor="#fa7262" />
            <Stop offset="1" stopColor="#b94439" />
          </LinearGradient>
        </Defs>
        <Rect width="320" height="150" fill="url(#shade)" />
        <Rect y="60" width="320" height="30" rx="12" fill="url(#grip)" />
        <Path d="M152 69l8 6 8-6 M152 76l8 6 8-6" stroke="#ae4038" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </Svg>
    </View>
  );
}
