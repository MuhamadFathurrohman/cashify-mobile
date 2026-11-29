import { PROFILE_HELP_ITEMS } from "@/features/profile/ProfileHelpContent";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

// Satu pertanyaan terbuka pada satu waktu. Komponen ini khusus dipakai layar
// Bantuan & FAQ, sehingga tetap berada di fitur profile.
export function HelpAccordion() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <View className="overflow-hidden rounded-[16px] border border-[rgba(196,198,206,0.3)] bg-white">
            {PROFILE_HELP_ITEMS.map((item, index) => {
                const isOpen = openIndex === index;
                return (
                    <View
                        key={item.question}
                        className={index > 0 ? "border-t border-[rgba(196,198,206,0.2)]" : ""}
                    >
                        <Pressable
                            onPress={() => setOpenIndex(isOpen ? null : index)}
                            android_ripple={{ color: "rgba(0,0,0,0.04)" }}
                            className="flex-row items-center justify-between gap-3 px-4 py-4"
                            accessibilityRole="button"
                            accessibilityState={{ expanded: isOpen }}
                            accessibilityLabel={item.question}
                        >
                            <Text className="font-sans flex-1 text-sm font-semibold leading-5 text-[#121c2a]">
                                {item.question}
                            </Text>
                            <Ionicons
                                name={isOpen ? "chevron-up" : "chevron-down"}
                                size={16}
                                color="#74777e"
                            />
                        </Pressable>
                        {isOpen ? (
                            <View className="px-4 pb-4">
                                <Text className="font-sans text-sm leading-5 text-[#43474d]">
                                    {item.answer}
                                </Text>
                            </View>
                        ) : null}
                    </View>
                );
            })}
        </View>
    );
}
