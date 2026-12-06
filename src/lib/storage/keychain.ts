import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "cashify_access_token";
const REFRESH_TOKEN_KEY = "cashify_refresh_token";
const EXPIRES_AT_KEY = "cashify_expires_at";

export interface StoredTokens {
    accessToken: string;
    refreshToken: string;
    // Unix timestamp (detik) dari backend. Opsional agar token lama tetap terbaca.
    expiresAt?: number;
}

export async function saveTokens(tokens: StoredTokens): Promise<void> {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
    if (tokens.expiresAt === undefined) {
        await SecureStore.deleteItemAsync(EXPIRES_AT_KEY);
    } else {
        await SecureStore.setItemAsync(EXPIRES_AT_KEY, String(tokens.expiresAt));
    }
}

export async function getTokens(): Promise<StoredTokens | null> {
    const [accessToken, refreshToken, expiresAtRaw] = await Promise.all([
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.getItemAsync(EXPIRES_AT_KEY),
    ]);

    if (!accessToken || !refreshToken) return null;

    const expiresAt = expiresAtRaw ? Number(expiresAtRaw) : undefined;

    return {
        accessToken,
        refreshToken,
        expiresAt:
            expiresAt !== undefined && Number.isFinite(expiresAt)
                ? expiresAt
                : undefined,
    };
}

export async function clearTokens(): Promise<void> {
    await Promise.all([
        SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.deleteItemAsync(EXPIRES_AT_KEY),
    ]);
}
