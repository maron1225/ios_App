import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TemperatureChart } from '@/components/temperature-chart';
import { getWeatherCondition, useWeather, type WeatherCondition } from '@/hooks/use-weather';

type WeatherPalette = {
  background: string;
  card: string;
  accent: string;
  text: string;
  muted: string;
};

const palettes: Record<WeatherCondition['kind'], WeatherPalette> = {
  sunny: {
    background: '#FFF8EE',
    card: '#FFE7B7',
    accent: '#D98443',
    text: '#483B39',
    muted: '#8E7160',
  },
  cloudy: {
    background: '#F6F4FF',
    card: '#E6E2FF',
    accent: '#8174C8',
    text: '#3F3B57',
    muted: '#77718E',
  },
  fog: {
    background: '#F3F6F7',
    card: '#E2EAEC',
    accent: '#718C96',
    text: '#36484F',
    muted: '#75858B',
  },
  rain: {
    background: '#F0F8FF',
    card: '#D9EDFF',
    accent: '#5389B9',
    text: '#334658',
    muted: '#6E8597',
  },
  snow: {
    background: '#F0FBF8',
    card: '#D9F3EC',
    accent: '#4B9D8B',
    text: '#334D48',
    muted: '#718D87',
  },
  storm: {
    background: '#F6F1FF',
    card: '#E6D9FF',
    accent: '#7658B5',
    text: '#413750',
    muted: '#7C708F',
  },
};

function getEncouragement(kind: WeatherCondition['kind']) {
  switch (kind) {
    case 'sunny':
      return 'おひさまがにっこり。お出かけ日和だよ';
    case 'cloudy':
      return '雲がふんわり。のんびり過ごそう';
    case 'fog':
      return '視界に気をつけて、ゆっくり歩こうね';
    case 'rain':
      return '雨音が聞こえる日。傘を忘れずにね';
    case 'snow':
      return '雪の景色がきれい。あたたかくしてね';
    case 'storm':
      return '荒れた空模様。安全な場所で過ごしてね';
  }
}

function formatJapaneseDate(timestamp: string) {
  const [year, month, day] = timestamp.slice(0, 10).split('-').map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${month}月${day}日（${['日', '月', '火', '水', '木', '金', '土'][weekday]}）`;
}

export default function HomeScreen() {
  const { coordinates, error, forecast, isLoading, locationName, refreshWeather } = useWeather();
  const condition = forecast ? getWeatherCondition(forecast.current.weather_code) : null;
  const palette = palettes[condition?.kind ?? 'sunny'];
  const today = forecast?.current.time.slice(0, 10);
  const todayTemperatures =
    forecast && today
      ? forecast.hourly.time.reduce<{ hour: number; temperature: number }[]>(
          (hours, timestamp, index) => {
            if (timestamp.startsWith(today)) {
              hours.push({
                hour: Number(timestamp.slice(11, 13)),
                temperature: forecast.hourly.temperature_2m[index],
              });
            }
            return hours;
          },
          [],
        )
      : [];

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && forecast !== null}
              onRefresh={refreshWeather}
              tintColor={palette.accent}
              colors={[palette.accent]}
            />
          }>
          <View style={styles.header}>
            <View>
              <Text style={[styles.eyebrow, { color: palette.accent }]}>きょうの空</Text>
              <Text style={[styles.location, { color: palette.text }]}>{locationName}</Text>
              <Text style={[styles.locationDetail, { color: palette.muted }]}>
                {forecast
                  ? `${formatJapaneseDate(forecast.current.time)} · ${
                      coordinates ?? '現在地'
                    }`
                  : '現在地の天気をお届けします'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="天気を更新"
              onPress={refreshWeather}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.refreshButton,
                { backgroundColor: palette.card },
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.refreshIcon, { color: palette.accent }]}>↻</Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.messageCard}>
              <Text style={styles.messageIcon}>🌥️</Text>
              <Text style={[styles.messageTitle, { color: palette.text }]}>
                お天気を見つけられませんでした
              </Text>
              <Text style={[styles.messageText, { color: palette.muted }]}>{error}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={refreshWeather}
                style={({ pressed }) => [
                  styles.retryButton,
                  { backgroundColor: palette.accent },
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.retryText}>もう一度ためす</Text>
              </Pressable>
            </View>
          ) : isLoading && !forecast ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator size="large" color={palette.accent} />
              <Text style={[styles.loadingText, { color: palette.muted }]}>
                空のようすを見にいっています...
              </Text>
            </View>
          ) : forecast && condition ? (
            <>
              <View style={[styles.heroCard, { backgroundColor: palette.card }]}>
                <View style={styles.heroDecoration} pointerEvents="none">
                  <Text style={styles.decorationStar}>✦</Text>
                  <Text style={styles.decorationDot}>·</Text>
                </View>
                <View style={styles.heroTopRow}>
                  <View style={[styles.todayBadge, { backgroundColor: '#FFFFFFA8' }]}>
                    <Text style={[styles.todayBadgeText, { color: palette.accent }]}>
                      {forecast.current.is_day ? '☀️ いまの空' : '🌙 いまの空'}
                    </Text>
                  </View>
                  <Text style={styles.weatherIcon}>{condition.icon}</Text>
                </View>
                <Text style={[styles.temperature, { color: palette.text }]}>
                  {Math.round(forecast.current.temperature_2m)}°
                </Text>
                <Text style={[styles.condition, { color: palette.text }]}>
                  {condition.description}
                </Text>
                <Text style={[styles.encouragement, { color: palette.muted }]}>
                  {getEncouragement(condition.kind)}
                </Text>
                <View style={styles.todayDetails}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailEmoji}>🌡️</Text>
                    <View>
                      <Text style={[styles.detailLabel, { color: palette.muted }]}>体感</Text>
                      <Text style={[styles.detailValue, { color: palette.text }]}>
                        {Math.round(forecast.current.apparent_temperature)}°
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.detailDivider, { backgroundColor: '#554B4522' }]} />
                  <View style={styles.detailItem}>
                    <Text style={styles.detailEmoji}>🔺</Text>
                    <View>
                      <Text style={[styles.detailLabel, { color: palette.muted }]}>最高</Text>
                      <Text style={[styles.detailValue, { color: palette.text }]}>
                        {Math.round(forecast.daily.temperature_2m_max[0])}°
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.detailDivider, { backgroundColor: '#554B4522' }]} />
                  <View style={styles.detailItem}>
                    <Text style={styles.detailEmoji}>🔻</Text>
                    <View>
                      <Text style={[styles.detailLabel, { color: palette.muted }]}>最低</Text>
                      <Text style={[styles.detailValue, { color: palette.text }]}>
                        {Math.round(forecast.daily.temperature_2m_min[0])}°
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.chartHeader}>
                <View>
                  <Text style={[styles.chartTitle, { color: palette.text }]}>今日の気温</Text>
                  <Text style={[styles.chartSubtitle, { color: palette.muted }]}>
                    1時間ごとの気温のうつりかわり
                  </Text>
                </View>
                <Text style={[styles.chartUnit, { color: palette.accent }]}>°C</Text>
              </View>
              <TemperatureChart
                data={todayTemperatures}
                accentColor={palette.accent}
                mutedColor={palette.muted}
              />
              <Text style={[styles.attribution, { color: palette.muted }]}>
                天気データ: Open-Meteo
              </Text>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 620,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'web' ? 100 : 28,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  location: {
    fontSize: 24,
    fontWeight: '800',
  },
  locationDetail: {
    fontSize: 12,
    marginTop: 5,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshIcon: {
    fontSize: 28,
    lineHeight: 34,
  },
  pressed: {
    opacity: 0.72,
  },
  heroCard: {
    borderRadius: 30,
    padding: 22,
    paddingBottom: 18,
    marginBottom: 26,
    overflow: 'hidden',
    shadowColor: '#75645B',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 3,
  },
  heroDecoration: {
    position: 'absolute',
    right: 35,
    top: 54,
    opacity: 0.55,
  },
  decorationStar: {
    color: '#FFFFFF',
    fontSize: 31,
  },
  decorationDot: {
    color: '#FFFFFF',
    fontSize: 42,
    position: 'absolute',
    right: -24,
    top: 48,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  todayBadge: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  todayBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  weatherIcon: {
    fontSize: 62,
    marginRight: 4,
    marginTop: -7,
  },
  temperature: {
    fontSize: 76,
    lineHeight: 84,
    fontWeight: '300',
    letterSpacing: -4,
    marginTop: 1,
  },
  condition: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: -2,
  },
  encouragement: {
    fontSize: 12,
    marginTop: 6,
  },
  todayDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 23,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF88',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  detailEmoji: {
    fontSize: 15,
  },
  detailLabel: {
    fontSize: 10,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 1,
  },
  detailDivider: {
    width: 1,
    height: 29,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  chartTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  chartSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },
  chartUnit: {
    fontSize: 16,
    fontWeight: '700',
  },
  attribution: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 15,
  },
  loadingCard: {
    minHeight: 300,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
    padding: 24,
  },
  loadingText: {
    fontSize: 14,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    alignItems: 'center',
    padding: 24,
    marginTop: 20,
  },
  messageIcon: {
    fontSize: 42,
    marginBottom: 9,
  },
  messageTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  messageText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  retryButton: {
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 18,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
