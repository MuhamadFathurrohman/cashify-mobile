import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface OnboardingHeaderProps {
  onSkip: () => void;
  isSkipping: boolean;
  disabled?: boolean;
}

// Header tiga kolom dengan slot kiri/kanan selebar sama. Judul tetap center
// saat tombol "Lewati" berganti menjadi spinner.
export function OnboardingHeader({
  onSkip,
  isSkipping,
  disabled = false,
}: OnboardingHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-row items-center px-5"
      style={{ paddingTop: insets.top + 16, paddingBottom: 8 }}
    >
      <View className="w-14" />

      <View className="flex-1 items-center">
        <Text className="font-sans text-[#001d37] text-[16px] font-semibold tracking-[-0.4px] leading-[24px]">
          Pengaturan Awal
        </Text>
      </View>

      <View className="w-14 items-end">
        <TouchableOpacity
          onPress={onSkip}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Lewati pengaturan awal"
        >
          {isSkipping ? (
            <ActivityIndicator size="small" color="#74777e" />
          ) : (
            <Text className="font-sans text-[#74777e] text-[12px] font-normal leading-[18px]">
              Lewati
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
