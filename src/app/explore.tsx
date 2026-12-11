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

import { getWeatherCondition, useWeather } from '@/hooks/use-weather';

function getWeekday(date: string, index: number) {
  if (index === 0) return '今日';

  const [year, month, day] = date.split('-').map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return ['日', '月', '火', '水', '木', '金', '土'][weekday];
}

function formatShortDate(date: string) {
  const [, month, day] = date.split('-');
  return `${Number(month)}/${Number(day)}`;
}

export default function WeeklyForecastScreen() {
  const { coordinates, error, forecast, isLoading, locationName, refreshWeather } = useWeather();

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && forecast !== null}
              onRefresh={refreshWeather}
              tintColor="#8578C9"
              colors={['#8578C9']}
            />
          }>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>COMING UP</Text>
              <Text style={styles.title}>1週間の天気</Text>
              <Text style={styles.subtitle}>
                {locationName} · {coordinates ?? '現在地'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="天気を更新"
              onPress={refreshWeather}
              disabled={isLoading}
              style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed]}>
              <Text style={styles.refreshIcon}>↻</Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.messageCard}>
              <Text style={styles.messageIcon}>🌥️</Text>
              <Text style={styles.messageTitle}>予報を表示できません</Text>
              <Text style={styles.messageText}>{error}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={refreshWeather}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                <Text style={styles.retryText}>もう一度ためす</Text>
              </Pressable>
            </View>
          ) : isLoading && !forecast ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator size="large" color="#8578C9" />
              <Text style={styles.loadingText}>週間予報を準備しています...</Text>
            </View>
          ) : forecast ? (
            <>
              <View style={styles.weekSummary}>
                <Text style={styles.summaryIcon}>🗓️</Text>
                <View style={styles.summaryCopy}>
                  <Text style={styles.summaryTitle}>この先7日間</Text>
                  <Text style={styles.summarySubtitle}>毎日の空模様と気温をチェック</Text>
                </View>
                <Text style={styles.summarySparkle}>✦</Text>
              </View>

              <View style={styles.listHeader}>
                <Text style={styles.listTitle}>週間予報</Text>
                <Text style={styles.listCaption}>最高 / 最低</Text>
              </View>
              <View style={styles.forecastCard}>
                {forecast.daily.time.map((date, index) => {
                  const condition = getWeatherCondition(forecast.daily.weather_code[index]);
                  return (
                    <View
                      key={date}
                      style={[
                        styles.forecastRow,
                        index === 0 && styles.todayRow,
                        index === forecast.daily.time.length - 1 && styles.lastRow,
                      ]}>
                      <View style={styles.dayColumn}>
                        <Text style={[styles.forecastDay, index === 0 && styles.todayText]}>
                          {getWeekday(date, index)}
                        </Text>
                        <Text style={styles.forecastDate}>{formatShortDate(date)}</Text>
                      </View>
                      <Text style={styles.forecastIcon}>{condition.icon}</Text>
                      <Text style={styles.forecastCondition}>{condition.description}</Text>
                      <View style={styles.temperatures}>
                        <Text style={styles.highTemperature}>
                          {Math.round(forecast.daily.temperature_2m_max[index])}°
                        </Text>
                        <Text style={styles.lowTemperature}>
                          {Math.round(forecast.daily.temperature_2m_min[index])}°
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
              <Text style={styles.attribution}>天気データ: Open-Meteo</Text>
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
    backgroundColor: '#F6F4FF',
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
    paddingBottom: Platform.OS === 'web' ? 100 : 30,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 23,
  },
  eyebrow: {
    color: '#8578C9',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 5,
  },
  title: {
    color: '#34334A',
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: '#858397',
    fontSize: 12,
    marginTop: 6,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8E4FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshIcon: {
    color: '#766AB3',
    fontSize: 28,
    lineHeight: 34,
  },
  pressed: {
    opacity: 0.72,
  },
  weekSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8E4FA',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 17,
    marginBottom: 27,
  },
  summaryIcon: {
    fontSize: 32,
    marginRight: 13,
  },
  summaryCopy: {
    flex: 1,
  },
  summaryTitle: {
    color: '#49436F',
    fontSize: 15,
    fontWeight: '800',
  },
  summarySubtitle: {
    color: '#77718E',
    fontSize: 11,
    marginTop: 4,
  },
  summarySparkle: {
    color: '#A99FE1',
    fontSize: 25,
    marginLeft: 8,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  listTitle: {
    color: '#34334A',
    fontSize: 19,
    fontWeight: '800',
  },
  listCaption: {
    color: '#858397',
    fontSize: 11,
  },
  forecastCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 4,
    shadowColor: '#777194',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  forecastRow: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0EEF7',
  },
  todayRow: {
    backgroundColor: '#F8F7FF',
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  dayColumn: {
    width: 58,
  },
  forecastDay: {
    color: '#47465C',
    fontSize: 13,
    fontWeight: '700',
  },
  todayText: {
    color: '#776AB5',
  },
  forecastDate: {
    color: '#9B99AA',
    fontSize: 10,
    marginTop: 3,
  },
  forecastIcon: {
    width: 40,
    textAlign: 'center',
    fontSize: 22,
  },
  forecastCondition: {
    color: '#77768A',
    fontSize: 11,
    flex: 1,
    marginLeft: 6,
  },
  temperatures: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  highTemperature: {
    color: '#48475C',
    fontSize: 14,
    fontWeight: '700',
    minWidth: 28,
    textAlign: 'right',
  },
  lowTemperature: {
    color: '#9694A5',
    fontSize: 14,
    minWidth: 28,
    textAlign: 'right',
  },
  attribution: {
    color: '#9693A7',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 17,
  },
  loadingCard: {
    minHeight: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
    padding: 24,
  },
  loadingText: {
    color: '#858397',
    fontSize: 13,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    alignItems: 'center',
    padding: 24,
    marginTop: 18,
  },
  messageIcon: {
    fontSize: 42,
    marginBottom: 9,
  },
  messageTitle: {
    color: '#34334A',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  messageText: {
    color: '#858397',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#8578C9',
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
