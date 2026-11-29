import { useTabBarClearance } from "@/components/ui/BottomTabBar";
import { TransactionHeader } from "@/features/transactions/TransactionHeader";
import { useRouter } from "expo-router";
import { Image, ScrollView, Text, View } from "react-native";

const LOGO_ICON = require("@/assets/images/logo-icon-cashify.png");

export default function ProfileAboutScreen() {
    const router = useRouter();
    const tabBarSpace = useTabBarClearance();

    return (
        <View className="flex-1 bg-[#f8f9ff]">
            <TransactionHeader
                title="Tentang Cashify"
                subtitle="Versi 1.0.0"
                onClose={() => router.back()}
                leadingIcon="back"
            />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: tabBarSpace + 24 }}
            >
                <View className="mt-6 items-center gap-3 rounded-[24px] border border-[rgba(196,198,206,0.3)] bg-white p-7">
                    <Image
                        source={LOGO_ICON}
                        className="h-[72px] w-[78px]"
                        resizeMode="contain"
                    />
                    <Text className="font-sans text-[20px] font-bold leading-[26px] text-[#001d37]">
                        Cashify
                    </Text>
                    <Text className="font-sans text-center text-[13px] leading-[21px] text-[#43474d]">
                        Pencatatan dan pengelolaan keuangan mandiri.
                    </Text>
                </View>
                <View className="mt-4 gap-3 rounded-[16px] border border-[rgba(196,198,206,0.3)] bg-white p-5">
                    <Text className="font-sans text-[13px] leading-[21px] text-[#43474d]">
                        Cashify membantu kamu mencatat pemasukan dan pengeluaran,
                        menyusun anggaran bulanan, dan memantau ringkasan keuangan
                        dari satu tempat.
                    </Text>
                    <Text className="font-sans text-[13px] leading-[21px] text-[#43474d]">
                        Data tersimpan di akun Cashify-mu dan dapat dibuka kembali
                        kapan saja di aplikasi ini.
                    </Text>
                    <View className="mt-1 flex-row items-center justify-between border-t border-[rgba(196,198,206,0.25)] pt-3">
                        <Text className="font-sans text-[12px] text-[#74777e]">Versi</Text>
                        <Text className="font-sans text-[12px] font-semibold text-[#121c2a]">
                            1.0.0
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}
