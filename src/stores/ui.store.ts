import { create } from "zustand";

interface UIStore {
    isBalanceHidden: boolean;
    toggleBalanceVisibility: () => void;

    transactionsFilter: "all" | "income" | "expense";
    setTransactionFilter: (filter: "all" | "income" | "expense") => void;

    // Pengingat WhatsApp di Beranda bisa ditutup untuk sesi ini saja.
    isWhatsAppBannerDismissed: boolean;
    dismissWhatsAppBanner: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
    isBalanceHidden: true,
    toggleBalanceVisibility: () =>
        set((state) => ({ isBalanceHidden: !state.isBalanceHidden })),

    transactionsFilter: "all",
    setTransactionFilter: (filter) => set({ transactionsFilter: filter }),

    isWhatsAppBannerDismissed: false,
    dismissWhatsAppBanner: () => set({ isWhatsAppBannerDismissed: true }),
}))