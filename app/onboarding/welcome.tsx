import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';

interface OnboardingStep {
  icon: string;
  title: string;
  description: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    icon: '📸',
    title: 'Take Photos',
    description: 'Capture or upload photos of items you want to sell',
  },
  {
    icon: '🤖',
    title: 'AI Recognition',
    description: 'Our AI automatically detects product details and generates listings',
  },
  {
    icon: '💰',
    title: 'Smart Pricing',
    description: 'Get pricing suggestions based on market data and item condition',
  },
  {
    icon: '🌐',
    title: 'Multi-Platform',
    description: 'List on eBay, Etsy, Mercari, Poshmark, Vinted, and more',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [currentStep, setCurrentStep] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [currentStep, fadeAnim]);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
      fadeAnim.setValue(0);
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  const step = ONBOARDING_STEPS[currentStep];
  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

  return (
    <ScreenContainer className="p-0 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-between p-6">
          {/* Progress Bar */}
          <View className="gap-2">
            <View className="h-1 bg-surface rounded-full overflow-hidden">
              <View
                className="h-full bg-primary"
                style={{ width: `${progress}%` }}
              />
            </View>
            <Text className="text-xs text-muted text-center">
              {currentStep + 1} of {ONBOARDING_STEPS.length}
            </Text>
          </View>

          {/* Content */}
          <Animated.View
            style={{ opacity: fadeAnim }}
            className="flex-1 justify-center items-center gap-8"
          >
            {/* Icon */}
            <View className="w-24 h-24 rounded-full bg-primary/20 items-center justify-center">
              <Text className="text-6xl">{step.icon}</Text>
            </View>

            {/* Text */}
            <View className="gap-3 items-center">
              <Text className="text-3xl font-bold text-foreground text-center">
                {step.title}
              </Text>
              <Text className="text-base text-muted text-center leading-relaxed">
                {step.description}
              </Text>
            </View>
          </Animated.View>

          {/* Indicators */}
          <View className="flex-row justify-center gap-2">
            {ONBOARDING_STEPS.map((_, index) => (
              <View
                key={index}
                className={`h-2 rounded-full ${
                  index === currentStep
                    ? 'bg-primary w-8'
                    : index < currentStep
                      ? 'bg-primary w-2'
                      : 'bg-border w-2'
                }`}
              />
            ))}
          </View>

          {/* Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              className="bg-primary rounded-lg p-4 items-center"
              onPress={handleNext}
            >
              <Text className="text-background font-semibold text-base">
                {currentStep === ONBOARDING_STEPS.length - 1 ? 'Get Started' : 'Next'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-surface rounded-lg p-4 items-center border border-border"
              onPress={handleSkip}
            >
              <Text className="text-foreground font-semibold text-base">Skip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
