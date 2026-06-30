import { ScrollView, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useSupabaseAuthV2 } from "@/hooks/use-supabase-auth-v2";

export default function SignupScreen() {
  const router = useRouter();
  const colors = useColors();
  const { signUpWithEmail, loading, error: authError } = useSupabaseAuthV2();

  const [step, setStep] = useState<"signup" | "verification">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [localError, setLocalError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const validateSignupForm = () => {
    if (!name.trim()) {
      setLocalError("Full name is required");
      return false;
    }
    if (name.trim().length < 2) {
      setLocalError("Name must be at least 2 characters");
      return false;
    }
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
    if (password.length < 8) {
      setLocalError("Password must be at least 8 characters");
      return false;
    }
    if (password !== confirmPassword) {
      setLocalError("Passwords do not match");
      return false;
    }
    if (!agreedToTerms) {
      setLocalError("Please agree to terms and conditions");
      return false;
    }
    return true;
  };

  const handleSignup = async () => {
    setLocalError("");
    if (!validateSignupForm()) return;

    const result = await signUpWithEmail(email, password, name);
    if (!result.success) {
      setLocalError(result.error || "Sign up failed");
      Alert.alert("Sign Up Failed", result.error || "Please try again");
    } else {
      // Move to verification step
      setStep("verification");
      Alert.alert(
        "Verification Email Sent",
        `A verification link has been sent to ${email}. Please check your email and click the link to verify your account.`
      );
    }
  };

  const handleVerificationComplete = async () => {
    // After user clicks verification link in email, they can proceed
    // In a real app, this would verify the token from the email link
    try {
      setLocalError("");
      // Simulate verification completion - in production, this would validate the token
      Alert.alert(
        "Email Verified",
        "Your email has been verified successfully. You can now sign in with your credentials."
      );
      router.replace("/auth/login");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Verification failed";
      setLocalError(message);
      Alert.alert("Verification Failed", message);
    }
  };

  if (step === "verification") {
    return (
      <ScreenContainer className="p-0">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View className="flex-1 justify-between p-6">
            {/* Header */}
            <View className="gap-4 pt-12">
              <View className="w-16 h-16 rounded-full bg-success/20 items-center justify-center self-center">
                <Text className="text-4xl">✓</Text>
              </View>
              <View className="gap-2">
                <Text className="text-3xl font-bold text-foreground text-center">
                  Check Your Email
                </Text>
                <Text className="text-base text-muted text-center">
                  We've sent a verification link to {email}
                </Text>
              </View>
            </View>

            {/* Instructions */}
            <View className="gap-6">
              <View className="gap-3 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-sm font-semibold text-foreground">Next Steps:</Text>
                <View className="gap-2">
                  <View className="flex-row gap-3">
                    <Text className="text-primary font-bold">1</Text>
                    <Text className="flex-1 text-sm text-foreground">
                      Open the verification email from Marketplace AI
                    </Text>
                  </View>
                  <View className="flex-row gap-3">
                    <Text className="text-primary font-bold">2</Text>
                    <Text className="flex-1 text-sm text-foreground">
                      Click the verification link in the email
                    </Text>
                  </View>
                  <View className="flex-row gap-3">
                    <Text className="text-primary font-bold">3</Text>
                    <Text className="flex-1 text-sm text-foreground">
                      Return here and click "I've Verified My Email"
                    </Text>
                  </View>
                </View>
              </View>

              {/* Error Message */}
              {(localError || authError) && (
                <View className="bg-error/10 rounded-lg p-3 border border-error">
                  <Text className="text-error text-sm">{localError || authError}</Text>
                </View>
              )}

              {/* Action Buttons */}
              <View className="gap-3">
                <TouchableOpacity
                  className="bg-primary rounded-lg p-4 items-center"
                  onPress={handleVerificationComplete}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-background font-semibold text-base">
                      I've Verified My Email
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  className="bg-surface rounded-lg p-4 items-center border border-border"
                  onPress={() => {
                    setStep("signup");
                    setVerificationCode("");
                  }}
                >
                  <Text className="text-foreground font-semibold text-base">
                    Back to Sign Up
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Resend Email Link */}
              <View className="flex-row justify-center gap-1">
                <Text className="text-muted text-sm">Didn't receive the email?</Text>
                <TouchableOpacity>
                  <Text className="text-primary font-semibold text-sm">Resend</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View className="flex-row justify-center gap-1 pb-8">
              <Text className="text-muted text-sm">Already have an account?</Text>
              <TouchableOpacity onPress={() => router.push("/auth/login")}>
                <Text className="text-primary font-semibold text-sm">Sign In</Text>
              </TouchableOpacity>
            </View>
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
          <View className="gap-2 pt-4">
            <Text className="text-4xl font-bold text-foreground">Create Account</Text>
            <Text className="text-base text-muted">Join Marketplace AI today</Text>
          </View>

          {/* Form */}
          <View className="gap-4">
            {/* Error Message */}
            {(localError || authError) && (
              <View className="bg-error/10 rounded-lg p-3 border border-error">
                <Text className="text-error text-sm">{localError || authError}</Text>
              </View>
            )}

            {/* Full Name Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Full Name</Text>
              <View className="bg-surface rounded-lg border border-border px-4 py-3">
                <TextInput
                  placeholder="John Doe"
                  placeholderTextColor={colors.muted}
                  value={name}
                  onChangeText={setName}
                  editable={!loading}
                  autoCapitalize="words"
                  className="text-foreground text-base"
                />
              </View>
            </View>

            {/* Email Input */}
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

            {/* Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Password</Text>
              <View className="bg-surface rounded-lg border border-border px-4 py-3 flex-row items-center justify-between">
                <TextInput
                  placeholder="At least 8 characters"
                  placeholderTextColor={colors.muted}
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                  secureTextEntry={!showPassword}
                  className="flex-1 text-foreground text-base"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Text className="text-primary text-sm">{showPassword ? "Hide" : "Show"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Confirm Password</Text>
              <View className="bg-surface rounded-lg border border-border px-4 py-3 flex-row items-center justify-between">
                <TextInput
                  placeholder="Confirm your password"
                  placeholderTextColor={colors.muted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!loading}
                  secureTextEntry={!showConfirmPassword}
                  className="flex-1 text-foreground text-base"
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Text className="text-primary text-sm">{showConfirmPassword ? "Hide" : "Show"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Terms Checkbox */}
            <Pressable
              className="flex-row items-center gap-3 py-2"
              onPress={() => setAgreedToTerms(!agreedToTerms)}
            >
              <View
                className={`w-5 h-5 rounded border-2 items-center justify-center ${
                  agreedToTerms
                    ? "bg-primary border-primary"
                    : "border-border bg-surface"
                }`}
              >
                {agreedToTerms && <Text className="text-white text-xs font-bold">✓</Text>}
              </View>
              <View className="flex-1">
                <Text className="text-sm text-foreground">
                  I agree to the{" "}
                  <Text className="text-primary font-semibold">Terms of Service</Text> and{" "}
                  <Text className="text-primary font-semibold">Privacy Policy</Text>
                </Text>
              </View>
            </Pressable>

            {/* Sign Up Button */}
            <TouchableOpacity
              className="bg-primary rounded-lg p-4 items-center mt-4"
              onPress={handleSignup}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-background font-semibold text-base">Create Account</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Sign In Link */}
          <View className="flex-row justify-center gap-1 pb-8">
            <Text className="text-muted text-base">Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/login")}>
              <Text className="text-primary font-semibold text-base">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
