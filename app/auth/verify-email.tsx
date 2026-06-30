import { ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import { useColors } from "@/hooks/use-colors";
import { supabase } from "@/lib/supabase-client";

export default function VerifyEmailScreen() {
  const router = useRouter();
  const colors = useColors();
  const { email } = useLocalSearchParams<{ email: string }>();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    // Check if there's a verification token in the URL (from email link)
    const checkVerification = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user?.email_confirmed_at) {
          setVerified(true);
        }
      } catch (err) {
        console.error("Verification check error:", err);
      }
    };

    checkVerification();
  }, []);

  const handleResendEmail = async () => {
    if (!email) return;

    try {
      setLoading(true);
      setError(null);

      // Resend verification email
      // Note: Supabase doesn't have a direct resend method in the client library
      // Users should click the link in their original email
      // In production, you'd use the Supabase Admin API or a backend endpoint
      throw new Error('Please check your email for the verification link sent during signup');
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to resend email";
      setError(message);
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (verified) {
      router.replace("/(tabs)");
    } else {
      // Prompt user to check email again
      alert("Please verify your email first by clicking the link in your inbox.");
    }
  };

  if (verified) {
    return (
      <ScreenContainer className="p-0">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View className="flex-1 justify-between p-6">
            {/* Success State */}
            <View className="gap-4 pt-20">
              <View className="w-20 h-20 rounded-full bg-success/20 items-center justify-center self-center">
                <Text className="text-5xl">✓</Text>
              </View>
              <View className="gap-2">
                <Text className="text-3xl font-bold text-foreground text-center">
                  Email Verified!
                </Text>
                <Text className="text-base text-muted text-center">
                  Your account is ready to use
                </Text>
              </View>
            </View>

            {/* Action Button */}
            <View className="gap-4">
              <TouchableOpacity
                className="bg-primary rounded-lg p-4 items-center"
                onPress={handleContinue}
              >
                <Text className="text-background font-semibold text-base">
                  Go to Dashboard
                </Text>
              </TouchableOpacity>
            </View>

            <View />
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-between p-6">
          {/* Header */}
          <View className="gap-4 pt-12">
            <View className="w-16 h-16 rounded-full bg-primary/20 items-center justify-center self-center">
              <Text className="text-4xl">✉️</Text>
            </View>
            <View className="gap-2">
              <Text className="text-3xl font-bold text-foreground text-center">
                Verify Your Email
              </Text>
              <Text className="text-base text-muted text-center">
                We've sent a verification link to {email || "your email"}
              </Text>
            </View>
          </View>

          {/* Instructions */}
          <View className="gap-6">
            <View className="gap-3 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm font-semibold text-foreground">What to do:</Text>
              <View className="gap-2">
                <View className="flex-row gap-3">
                  <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                    <Text className="text-white text-xs font-bold">1</Text>
                  </View>
                  <Text className="flex-1 text-sm text-foreground">
                    Check your email inbox
                  </Text>
                </View>
                <View className="flex-row gap-3">
                  <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                    <Text className="text-white text-xs font-bold">2</Text>
                  </View>
                  <Text className="flex-1 text-sm text-foreground">
                    Click the verification link
                  </Text>
                </View>
                <View className="flex-row gap-3">
                  <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                    <Text className="text-white text-xs font-bold">3</Text>
                  </View>
                  <Text className="flex-1 text-sm text-foreground">
                    Return here to continue
                  </Text>
                </View>
              </View>
            </View>

            {/* Error Message */}
            {error && (
              <View className="bg-error/10 rounded-lg p-3 border border-error">
                <Text className="text-error text-sm">{error}</Text>
              </View>
            )}

            {/* Action Buttons */}
            <View className="gap-3">
              <TouchableOpacity
                className="bg-primary rounded-lg p-4 items-center"
                onPress={handleContinue}
              >
                <Text className="text-background font-semibold text-base">
                  Email Verified, Continue
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-surface rounded-lg p-4 items-center border border-border"
                onPress={handleResendEmail}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.foreground} />
                ) : (
                  <Text className="text-foreground font-semibold text-base">
                    Resend Verification Email
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Help Text */}
            <View className="gap-2 bg-warning/10 rounded-lg p-3 border border-warning">
              <Text className="text-xs font-semibold text-warning">Tip:</Text>
              <Text className="text-xs text-warning">
                Check your spam folder if you don't see the email. It may take a few minutes to arrive.
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View className="flex-row justify-center gap-1">
            <Text className="text-muted text-sm">Need help?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/login")}>
              <Text className="text-primary font-semibold text-sm">Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
