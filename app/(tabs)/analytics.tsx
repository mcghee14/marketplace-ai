import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useAnalytics } from '@/hooks/use-analytics';

export default function AnalyticsScreen() {
  const colors = useColors();
  const { metrics, dailySales, categoryMetrics, marketplaceMetrics, loading, fetchAllAnalytics } =
    useAnalytics();
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<30 | 7 | 90>(30);

  useEffect(() => {
    fetchAllAnalytics(period);
  }, [period]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllAnalytics(period);
    setRefreshing(false);
  };

  const StatCard = ({ label, value, subtext, color }: any) => (
    <View className={`flex-1 rounded-lg p-4 bg-surface border border-border`}>
      <Text className="text-xs text-muted mb-1">{label}</Text>
      <Text className={`text-2xl font-bold text-${color || 'primary'}`}>{value}</Text>
      {subtext && <Text className="text-xs text-muted mt-1">{subtext}</Text>}
    </View>
  );

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View className="p-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Analytics</Text>
            <Text className="text-base text-muted">Track your sales performance</Text>
          </View>

          {/* Period Selector */}
          <View className="flex-row gap-2">
            {([7, 30, 90] as const).map((p) => (
              <TouchableOpacity
                key={p}
                className={`flex-1 rounded-lg py-2 items-center border ${
                  period === p ? 'bg-primary border-primary' : 'bg-surface border-border'
                }`}
                onPress={() => setPeriod(p)}
              >
                <Text
                  className={`text-sm font-semibold ${
                    period === p ? 'text-background' : 'text-foreground'
                  }`}
                >
                  {p}d
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : metrics ? (
            <>
              {/* Key Metrics */}
              <View className="gap-3">
                <Text className="text-lg font-semibold text-foreground">Performance</Text>
                <View className="flex-row gap-3">
                  <StatCard
                    label="Total Revenue"
                    value={`$${(metrics.totalRevenue || 0).toFixed(0)}`}
                    subtext={`${metrics.soldItems || 0} items sold`}
                  />
                  <StatCard
                    label="Avg Price"
                    value={`$${(metrics.averagePrice || 0).toFixed(0)}`}
                    subtext={`${(metrics.conversionRate || 0).toFixed(1)}% conversion`}
                  />
                </View>
                <View className="flex-row gap-3">
                  <StatCard
                    label="Active Listings"
                    value={metrics.activeListings || 0}
                    subtext={`${metrics.totalListings || 0} total`}
                  />
                  <StatCard
                    label="Sold Items"
                    value={metrics.soldItems || 0}
                    subtext={`${metrics.totalListings ? ((metrics.soldItems / metrics.totalListings) * 100).toFixed(1) : 0}% sell rate`}
                  />
                </View>
              </View>

              {/* Daily Sales Chart */}
              {dailySales && dailySales.length > 0 && (
                <View className="gap-3">
                  <Text className="text-lg font-semibold text-foreground">Daily Sales</Text>
                  <View className="bg-surface rounded-lg p-4 border border-border gap-3">
                    {dailySales.slice(-7).map((day: any, idx: number) => (
                      <View key={idx} className="gap-1">
                        <View className="flex-row justify-between items-center">
                          <Text className="text-xs text-muted">{day.date}</Text>
                          <Text className="text-sm font-semibold text-foreground">
                            ${(day.revenue || 0).toFixed(0)}
                          </Text>
                        </View>
                        <View className="bg-primary/20 rounded-full h-2 overflow-hidden">
                          <View
                            className="bg-primary h-full"
                            style={{
                              width: `${(day.revenue / ((metrics.totalRevenue || 1) / 7)) * 100}%`,
                            }}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Category Performance */}
              {categoryMetrics && categoryMetrics.length > 0 && (
                <View className="gap-3">
                  <Text className="text-lg font-semibold text-foreground">Top Categories</Text>
                  <View className="bg-surface rounded-lg border border-border overflow-hidden">
                    {categoryMetrics.slice(0, 5).map((cat: any, idx: number) => (
                      <View
                        key={idx}
                        className={`p-4 flex-row justify-between items-center ${
                          idx < (categoryMetrics.length || 0) - 1 ? 'border-b border-border' : ''
                        }`}
                      >
                        <View className="flex-1 gap-1">
                          <Text className="text-sm font-semibold text-foreground">
                            {cat.category}
                          </Text>
                          <Text className="text-xs text-muted">
                            {cat.sales} sales • ${(cat.revenue || 0).toFixed(0)}
                          </Text>
                        </View>
                        <View className="items-end gap-1">
                          <Text className="text-sm font-bold text-primary">
                            ${(cat.averagePrice || 0).toFixed(0)}
                          </Text>
                          <Text className="text-xs text-muted">avg</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Marketplace Comparison */}
              {marketplaceMetrics && marketplaceMetrics.length > 0 && (
                <View className="gap-3">
                  <Text className="text-lg font-semibold text-foreground">
                    Marketplace Performance
                  </Text>
                  <View className="bg-surface rounded-lg border border-border overflow-hidden">
                    {marketplaceMetrics.map((mp: any, idx: number) => (
                      <View
                        key={idx}
                        className={`p-4 flex-row justify-between items-center ${
                          idx < (marketplaceMetrics.length || 0) - 1 ? 'border-b border-border' : ''
                        }`}
                      >
                        <View className="flex-1 gap-1">
                          <Text className="text-sm font-semibold text-foreground capitalize">
                            {mp.marketplace}
                          </Text>
                          <Text className="text-xs text-muted">
                            {mp.activeListings} active • {mp.sales} sales
                          </Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-sm font-bold text-success">
                            ${(mp.revenue || 0).toFixed(0)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </>
          ) : (
            <View className="py-8 items-center gap-2">
              <Text className="text-foreground font-semibold">No data available</Text>
              <Text className="text-muted text-sm">Create and sell some products to see analytics</Text>
            </View>
          )}

          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
