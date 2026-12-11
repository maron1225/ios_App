import { useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

type TemperaturePoint = {
  hour: number;
  temperature: number;
};

type TemperatureChartProps = {
  data: TemperaturePoint[];
  accentColor: string;
  mutedColor: string;
};

const CHART_HEIGHT = 210;
const PLOT_LEFT = 42;
const PLOT_RIGHT = 14;
const PLOT_TOP = 17;
const PLOT_HEIGHT = 137;

export function TemperatureChart({ data, accentColor, mutedColor }: TemperatureChartProps) {
  const [width, setWidth] = useState(0);
  const usableWidth = Math.max(0, width - PLOT_LEFT - PLOT_RIGHT);
  const temperatures = data.map((point) => point.temperature);
  const minTemperature = temperatures.length
    ? Math.floor(Math.min(...temperatures) / 2) * 2 - 2
    : 0;
  const maxTemperature = temperatures.length
    ? Math.ceil(Math.max(...temperatures) / 2) * 2 + 2
    : 10;
  const temperatureRange = Math.max(1, maxTemperature - minTemperature);
  const points = data.map((point, index) => ({
    x: PLOT_LEFT + (data.length > 1 ? (index / (data.length - 1)) * usableWidth : 0),
    y:
      PLOT_TOP +
      ((maxTemperature - point.temperature) / temperatureRange) * PLOT_HEIGHT,
    hour: point.hour,
    temperature: point.temperature,
  }));
  const hourTicks = [0, 6, 12, 18, 23];

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={
        data.length
          ? `今日の時間ごとの気温。最高 ${Math.round(
              Math.max(...temperatures),
            )} 度、最低 ${Math.round(Math.min(...temperatures))} 度。`
          : '今日の時間ごとの気温データはありません。'
      }
      onLayout={handleLayout}
      style={styles.card}>
      {data.length < 2 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyEmoji, { color: accentColor }]}>🌤️</Text>
          <Text style={[styles.emptyText, { color: mutedColor }]}>
            今日の時間別予報はありません
          </Text>
        </View>
      ) : (
        <View style={styles.plot}>
          {[0, 0.5, 1].map((position, index) => {
            const y = PLOT_TOP + PLOT_HEIGHT * position;
            const value = Math.round(maxTemperature - temperatureRange * position);
            return (
              <View key={position} pointerEvents="none">
                <View style={[styles.gridLine, { left: PLOT_LEFT, right: PLOT_RIGHT, top: y }]} />
                <Text style={[styles.axisValue, { color: mutedColor, top: y - 7 }]}>
                  {value}°
                </Text>
              </View>
            );
          })}

          {width > 0 &&
            points.slice(0, -1).map((point, index) => {
              const nextPoint = points[index + 1];
              const dx = nextPoint.x - point.x;
              const dy = nextPoint.y - point.y;
              const length = Math.sqrt(dx * dx + dy * dy);
              const angle = `${(Math.atan2(dy, dx) * 180) / Math.PI}deg`;

              return (
                <View
                  key={`line-${point.hour}`}
                  pointerEvents="none"
                  style={[
                    styles.lineSegment,
                    {
                      backgroundColor: accentColor,
                      width: length,
                      left: (point.x + nextPoint.x - length) / 2,
                      top: (point.y + nextPoint.y) / 2 - 1.5,
                      transform: [{ rotate: angle }],
                    },
                  ]}
                />
              );
            })}

          {points
            .filter((point) => hourTicks.includes(point.hour))
            .map((point) => (
              <View
                key={`point-${point.hour}`}
                pointerEvents="none"
                style={[
                  styles.point,
                  {
                    left: point.x - 5,
                    top: point.y - 5,
                    backgroundColor: accentColor,
                  },
                ]}
              />
            ))}

          {hourTicks.map((hour) => {
            const pointIndex = points.findIndex((point) => point.hour === hour);
            if (pointIndex < 0) return null;

            const x =
              PLOT_LEFT +
              (data.length > 1 ? (pointIndex / (data.length - 1)) * usableWidth : 0);
            const label = hour === 0 ? '0時' : `${hour}時`;

            return (
              <Text
                key={hour}
                style={[
                  styles.axisTime,
                  { color: mutedColor, left: Math.max(0, Math.min(width - 34, x - 17)) },
                ]}>
                {label}
              </Text>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: CHART_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 10,
    shadowColor: '#6E7D88',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  plot: {
    flex: 1,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    height: 1,
    backgroundColor: '#E8EDF2',
  },
  axisValue: {
    position: 'absolute',
    left: 0,
    width: 34,
    fontSize: 10,
    textAlign: 'right',
  },
  lineSegment: {
    position: 'absolute',
    height: 3,
    borderRadius: 2,
  },
  point: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  axisTime: {
    position: 'absolute',
    top: 169,
    width: 34,
    fontSize: 10,
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 30,
  },
  emptyText: {
    fontSize: 12,
  },
});
