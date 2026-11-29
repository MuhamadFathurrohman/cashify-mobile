import { useTabBarClearance } from "@/components/ui/BottomTabBar";
import { HelpAccordion } from "@/features/profile/HelpAccordion";
import { TransactionHeader } from "@/features/transactions/TransactionHeader";
import { useRouter } from "expo-router";
import { ScrollView, View } from "react-native";

export default function ProfileHelpScreen() {
    const router = useRouter();
    const tabBarSpace = useTabBarClearance();

    return (
        <View className="flex-1 bg-[#f8f9ff]">
            <TransactionHeader
                title="Bantuan & FAQ"
                subtitle="Panduan penggunaan Cashify"
                onClose={() => router.back()}
                leadingIcon="back"
            />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: tabBarSpace + 24 }}
            >
                <HelpAccordion />
            </ScrollView>
        </View>
    );
}
