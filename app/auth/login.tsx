import { ScrollView, View, Text, Pressable, TextInput, ActivityIndicator, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useSupabaseAuthV2 } from "@/hooks/use-supabase-auth-v2";

export default function LoginScreen() {
  const router = useRouter();
  const colors = useColors();
  const { signInWithEmail, signInWithApple, signInWithGoogle, loading, error: authError } = useSupabaseAuthV2();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    if (!email.trim()) {
      setLocalError("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLocalError("Please enter a valid email");
      return false;
    }
    if (!password) {
      setLocalError("Password is required");
      return false;
    }
    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters");
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    setLocalError("");
    if (!validateForm()) return;

    const result = await signInWithEmail(email, password);
    if (!result.success) {
      setLocalError(result.error || "Sign in failed");
      Alert.alert("Sign In Failed", result.error || "Please try again");
    } else {
      router.replace("/(tabs)");
    }
  };

  const handleAppleSignIn = async () => {
    setLocalError("");
    const result = await signInWithApple();
    if (!result.success) {
      Alert.alert("Sign In Failed", result.error || "Please try again");
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalError("");
    const result = await signInWithGoogle();
    if (!result.success) {
      Alert.alert("Sign In Failed", result.error || "Please try again");
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-between p-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-4xl font-bold text-foreground">Welcome Back</Text>
            <Text className="text-base text-muted">Sign in to your account</Text>
          </View>

          {/* Form */}
          <View className="gap-4">
            {(localError || authError) && (
              <View className="bg-error/10 rounded-lg p-3 border border-error">
                <Text className="text-error text-sm">{localError || authError}</Text>
              </View>
            )}

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Email</Text>
              <View className="bg-surface rounded-lg border border-border px-4 py-3">
                <TextInput
                  placeholder="you@example.com"
                  placeholderTextColor={colors.muted}
                  value={email}
                  onChangeText={setEmail}
                  editable={!loading}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="text-foreground text-base"
                />
              </View>
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Password</Text>
              <View className="bg-surface rounded-lg border border-border px-4 py-3 flex-row items-center justify-between">
                <TextInput
                  placeholder="Enter your password"
                  placeholderTextColor={colors.muted}
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                  secureTextEntry={!showPassword}
                  className="flex-1 text-foreground text-base"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  <Text className="text-primary text-sm">{showPassword ? "Hide" : "Show"}</Text>
                </Pressable>
              </View>
            </View>

            <Pressable onPress={() => router.push("/auth/forgot-password")}>
              <Text className="text-primary text-sm font-semibold">Forgot password?</Text>
            </Pressable>

            <Pressable
              className="bg-primary rounded-lg p-4 items-center mt-4"
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-background font-semibold text-base">Sign In</Text>
              )}
            </Pressable>
          </View>

          {/* Divider */}
          <View className="flex-row items-center gap-3">
            <View className="flex-1 h-px bg-border" />
            <Text className="text-sm text-muted">Or continue with</Text>
            <View className="flex-1 h-px bg-border" />
          </View>

          {/* OAuth Buttons */}
          <View className="gap-3">
            <Pressable
              onPress={handleGoogleSignIn}
              disabled={loading}
              className="flex-row items-center justify-center gap-2 border border-border rounded-lg py-3"
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <Text className="font-semibold text-foreground">🔍 Sign in with Google</Text>
            </Pressable>

            <Pressable
              onPress={handleAppleSignIn}
              disabled={loading}
              className="flex-row items-center justify-center gap-2 border border-border rounded-lg py-3"
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <Text className="font-semibold text-foreground">🍎 Sign in with Apple</Text>
            </Pressable>
          </View>

          {/* Signup Link */}
          <View className="flex-row items-center justify-center gap-1 pb-8">
            <Text className="text-sm text-muted">Don't have an account?</Text>
            <Pressable onPress={() => router.push("/auth/signup")}>
              <Text className="text-sm text-primary font-semibold">Sign up</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
