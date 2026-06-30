import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Animated, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface DashboardTransitionProps {
  isLoading: boolean;
  message?: string;
  progress?: number;
}

export function DashboardTransition({
  isLoading,
  message = 'Setting up your dashboard...',
  progress = 0,
}: DashboardTransitionProps) {
  const colors = useColors();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  useEffect(() => {
    if (isLoading) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isLoading, fadeAnim, scaleAnim]);

  if (!isLoading) return null;

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }],
        ...StyleSheet.absoluteFillObject,
      }}
      className="flex-1 bg-background items-center justify-center"
    >
      <View className="gap-6 items-center">
        {/* Logo/Icon */}
        <View className="w-20 h-20 rounded-full bg-primary/20 items-center justify-center">
          <Text className="text-4xl">🚀</Text>
        </View>

        {/* Loading Spinner */}
        <ActivityIndicator size="large" color={colors.primary} />

        {/* Message */}
        <View className="gap-2 items-center">
          <Text className="text-lg font-semibold text-foreground">{message}</Text>
          {progress > 0 && (
            <Text className="text-sm text-muted">{Math.round(progress)}%</Text>
          )}
        </View>

        {/* Progress Bar */}
        {progress > 0 && (
          <View className="w-48 h-2 bg-surface rounded-full overflow-hidden">
            <View
              className="h-full bg-primary"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </View>
        )}
      </View>
    </Animated.View>
  );
}
