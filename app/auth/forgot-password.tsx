import { ScrollView, View, Text, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { useRouter } from "expo-router";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleResetPassword = async () => {
    if (!email) {
      setError("Please enter your email");
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Call auth.resetPassword(email)
      console.log("Reset password for:", email);
      setSuccess(true);
    } catch (err) {
      setError("Failed to send reset email. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <ScreenContainer className="p-6">
        <View className="flex-1 items-center justify-center gap-4">
          <View className="w-16 h-16 rounded-full bg-success/10 items-center justify-center">
            <Text className="text-4xl">✓</Text>
          </View>
          <Text className="text-2xl font-bold text-foreground text-center">Check Your Email</Text>
          <Text className="text-base text-muted text-center">
            We've sent a password reset link to {email}
          </Text>
          <Button
            size="lg"
            onPress={() => router.push("/auth/login")}
            className="mt-8 w-full"
          >
            Back to Login
          </Button>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-between p-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Pressable onPress={() => router.back()} className="mb-4">
              <Text className="text-base text-primary font-semibold">← Back</Text>
            </Pressable>
            <Text className="text-4xl font-bold text-foreground">Reset Password</Text>
            <Text className="text-base text-muted">
              Enter your email and we'll send you a link to reset your password
            </Text>
          </View>

          {/* Form */}
          <View className="gap-4">
            {error && (
              <Card className="bg-error/10 border-error/20">
                <Text className="text-sm text-error">{error}</Text>
              </Card>
            )}

            <Input
              label="Email Address"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              editable={!isLoading}
            />

            <Button
              size="lg"
              onPress={handleResetPassword}
              disabled={isLoading}
              isLoading={isLoading}
              className="mt-4"
            >
              Send Reset Link
            </Button>
          </View>

          {/* Footer */}
          <View className="flex-row items-center justify-center gap-1">
            <Text className="text-sm text-muted">Remember your password?</Text>
            <Pressable onPress={() => router.push("/auth/login")}>
              <Text className="text-sm text-primary font-semibold">Sign in</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
