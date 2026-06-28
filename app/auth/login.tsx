import { ScrollView, View, Text, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

export default function LoginScreen() {
  const router = useRouter();
  const colors = useColors();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Call auth.signIn(email, password)
      console.log("Login with:", email, password);
      // Simulate successful login
      router.replace("/(tabs)");
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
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
            {error && (
              <Card className="bg-error/10 border-error/20">
                <Text className="text-sm text-error">{error}</Text>
              </Card>
            )}

            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              editable={!isLoading}
            />

            <Input
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!isLoading}
            />

            <Pressable onPress={() => router.push("/auth/forgot-password")}>
              <Text className="text-sm text-primary font-medium">Forgot password?</Text>
            </Pressable>

            <Button
              size="lg"
              onPress={handleLogin}
              disabled={isLoading}
              isLoading={isLoading}
              className="mt-4"
            >
              Sign In
            </Button>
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
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="flex-row items-center justify-center gap-2 border border-border rounded-lg py-3"
            >
              <IconSymbol name="paperplane.fill" size={20} color={colors.foreground} />
              <Text className="font-semibold text-foreground">Continue with Google</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="flex-row items-center justify-center gap-2 border border-border rounded-lg py-3"
            >
              <IconSymbol name="paperplane.fill" size={20} color={colors.foreground} />
              <Text className="font-semibold text-foreground">Continue with Apple</Text>
            </Pressable>
          </View>

          {/* Signup Link */}
          <View className="flex-row items-center justify-center gap-1">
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
