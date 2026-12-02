import Ionicons from "@react-native-vector-icons/ionicons";
import { Text, TouchableOpacity, View } from "react-native";
import { toast } from "sonner-native";

// Class harus string utuh (bukan hasil interpolasi) agar terdeteksi scanner Tailwind
const VARIANT_CONFIG = {
  success: {
    box: "bg-[#ecfdf5] border-[#22c55e]",
    circle: "bg-[#15803d]",
    icon: "checkmark",
  },
  error: {
    box: "bg-[#fef2f2] border-[#ef4444]",
    circle: "bg-[#b91c1c]",
    icon: "close",
  },
  warning: {
    box: "bg-[#fffbeb] border-[#f59e0b]",
    circle: "bg-[#b45309]",
    icon: null, // dirender sebagai teks "!"
  },
  info: {
    box: "bg-[#eff6ff] border-[#3b82f6]",
    circle: "bg-[#1d4ed8]",
    icon: "information",
  },
} as const;

export type CustomToastVariant = keyof typeof VARIANT_CONFIG;

type CustomToastProps = {
  id: string | number; // dipakai untuk toast.dismiss(id)
  variant: CustomToastVariant;
  title: string;
  description?: string;
};

// Shadow tetap lewat style: elevation Android tidak dipetakan class NativeWind
const SHADOW = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.05,
  shadowRadius: 20,
  elevation: 3,
} as const;

export function CustomToast({
  id,
  variant,
  title,
  description,
}: CustomToastProps) {
  const config = VARIANT_CONFIG[variant];

  return (
    <View
      className={`mx-4 flex-row items-center rounded-[16px] border-[1.5px] p-3 ${config.box}`}
      style={SHADOW}
    >
      {/* Lingkaran ikon */}
      <View
        className={`mr-3.5 h-8 w-8 items-center justify-center rounded-full ${config.circle}`}
      >
        {config.icon ? (
          <Ionicons name={config.icon} size={18} color="#ffffff" />
        ) : (
          <Text className="font-sans text-[18px] font-extrabold leading-[22px] text-white">
            !
          </Text>
        )}
      </View>

      {/* Teks: tanpa numberOfLines agar pesan terbaca penuh */}
      <View className="mr-1 flex-1">
        <Text className="font-sans text-[13px] font-bold leading-[20px] tracking-[-0.3px] text-[#0f172a]">
          {title}
        </Text>
        {description ? (
          <Text className="font-sans mt-0.5 text-[11px] font-normal leading-[17px] text-[#475569]">
            {description}
          </Text>
        ) : null}
      </View>

      {/* Tombol tutup */}
      <TouchableOpacity
        onPress={() => toast.dismiss(id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        className="p-1.5"
      >
        <Ionicons name="close" size={14} color="#94a3b8" />
      </TouchableOpacity>
    </View>
  );
}
