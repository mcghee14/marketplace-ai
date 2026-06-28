import { ScrollView, View, Text, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

export default function SignupScreen() {
  const router = useRouter();
  const colors = useColors();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (!agreedToTerms) {
      setError("Please agree to terms and conditions");
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Call auth.signUp(email, password, name)
      console.log("Signup with:", name, email, password);
      // Simulate successful signup
      router.replace("/(tabs)");
    } catch (err) {
      setError("Signup failed. Please try again.");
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
            <Text className="text-4xl font-bold text-foreground">Create Account</Text>
            <Text className="text-base text-muted">Join Marketplace AI today</Text>
          </View>

          {/* Form */}
          <View className="gap-4">
            {error && (
              <Card className="bg-error/10 border-error/20">
                <Text className="text-sm text-error">{error}</Text>
              </Card>
            )}

            <Input
              label="Full Name"
              placeholder="John Doe"
              value={name}
              onChangeText={setName}
              editable={!isLoading}
            />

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

            <Input
              label="Confirm Password"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              editable={!isLoading}
            />

            {/* Terms Checkbox */}
            <Pressable
              onPress={() => setAgreedToTerms(!agreedToTerms)}
              className="flex-row items-center gap-3"
            >
              <View
                className={`w-5 h-5 rounded border-2 items-center justify-center ${
                  agreedToTerms ? "bg-primary border-primary" : "border-border"
                }`}
              >
                {agreedToTerms && (
                  <IconSymbol name="paperplane.fill" size={12} color={colors.background} />
                )}
              </View>
              <Text className="text-sm text-muted flex-1">
                I agree to the{" "}
                <Text className="text-primary font-semibold">Terms of Service</Text> and{" "}
                <Text className="text-primary font-semibold">Privacy Policy</Text>
              </Text>
            </Pressable>

            <Button
              size="lg"
              onPress={handleSignup}
              disabled={isLoading}
              isLoading={isLoading}
              className="mt-4"
            >
              Create Account
            </Button>
          </View>

          {/* Divider */}
          <View className="flex-row items-center gap-3">
            <View className="flex-1 h-px bg-border" />
            <Text className="text-sm text-muted">Or sign up with</Text>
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

          {/* Login Link */}
          <View className="flex-row items-center justify-center gap-1">
            <Text className="text-sm text-muted">Already have an account?</Text>
            <Pressable onPress={() => router.push("/auth/login")}>
              <Text className="text-sm text-primary font-semibold">Sign in</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
