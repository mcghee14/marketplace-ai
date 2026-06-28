import { Modal, View, Text, Pressable } from "react-native";
import { cn } from "@/lib/utils";
import { useColors } from "@/hooks/use-colors";
import { SafeAreaView } from "react-native-safe-area-context";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function ModalComponent({ visible, onClose, title, children, className }: ModalProps) {
  const colors = useColors();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <SafeAreaView
        style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        className="flex-1 items-center justify-center"
      >
        <Pressable
          style={{ flex: 1, width: "100%" }}
          onPress={onClose}
          className="flex-1 items-center justify-center"
        >
          <Pressable
            style={{
              backgroundColor: colors.background,
              borderRadius: 12,
              maxHeight: "90%",
              width: "90%",
            }}
            onPress={(e) => e.stopPropagation()}
          >
            <View className={cn("p-6 gap-4", className)}>
              {title && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-xl font-bold text-foreground">{title}</Text>
                  <Pressable onPress={onClose} hitSlop={8}>
                    <Text className="text-2xl text-muted">×</Text>
                  </Pressable>
                </View>
              )}

              {children}
            </View>
          </Pressable>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}
