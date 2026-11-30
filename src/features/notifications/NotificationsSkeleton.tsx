import { SkeletonBlock, SkeletonPulse } from "@/components/ui/Skeleton";
import { View } from "react-native";

// Satu denyut untuk seluruh kerangka; balok di dalamnya statis (kelas tidak berubah
// agar radius tidak hilang — lihat catatan di SegmentedControl).
export function NotificationsSkeleton() {
  return (
    <SkeletonPulse accessibilityLabel="Memuat notifikasi">
      <View className="gap-[10px]">
        {Array.from({ length: 6 }).map((_, index) => (
          <View
            key={index}
            className="rounded-2xl border border-[rgba(196,198,206,0.3)] bg-white px-[14px] py-[14px]"
          >
            <View className="flex-row">
              <SkeletonBlock className="h-10 w-10 rounded-xl" />
              <View className="ml-3 flex-1 gap-[8px]">
                <SkeletonBlock className="h-[14px] w-3/5 rounded-full" />
                <SkeletonBlock className="h-3 w-11/12 rounded-full" />
                <SkeletonBlock className="h-3 w-2/3 rounded-full" />
                <SkeletonBlock className="h-[9px] w-24 rounded-full" />
              </View>
            </View>
          </View>
        ))}
      </View>
    </SkeletonPulse>
  );
}
