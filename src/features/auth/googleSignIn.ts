import { Platform } from "react-native";

import { GOOGLE_SIGNIN_ERROR } from "./googleAuthErrors";

type GoogleSigninModule = typeof import("@react-native-google-signin/google-signin");

let configuredWebClientId: string | null = null;

export class GoogleSignInError extends Error {
    readonly code: string;

    constructor(code: string, message: string) {
        super(message);
        this.name = "GoogleSignInError";
        this.code = code;
    }
}

// Modul native tidak boleh di-import di top-level. Expo Go tidak memiliki
// RNGoogleSignin, sehingga import statis akan membuat aplikasi crash sebelum
// tombol Google sempat ditekan.
function loadGoogleSigninModule(): GoogleSigninModule {
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        return require("@react-native-google-signin/google-signin") as GoogleSigninModule;
    } catch {
        throw new GoogleSignInError(
            GOOGLE_SIGNIN_ERROR.MODULE_UNAVAILABLE,
            "Google Sign-In membutuhkan development build.",
        );
    }
}

/**
 * Membuka dialog Google dan mengembalikan id_token untuk dikirim ke backend.
 * Mengembalikan null bila pengguna membatalkan dialog.
 */
export async function requestGoogleIdToken(): Promise<string | null> {
    if (Platform.OS !== "android") {
        throw new GoogleSignInError(
            GOOGLE_SIGNIN_ERROR.UNSUPPORTED_PLATFORM,
            "Google Sign-In saat ini hanya tersedia di Android.",
        );
    }

    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
    if (!webClientId) {
        throw new GoogleSignInError(
            GOOGLE_SIGNIN_ERROR.NOT_CONFIGURED,
            "EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID belum diisi.",
        );
    }

    const google = loadGoogleSigninModule();

    if (configuredWebClientId !== webClientId) {
        google.GoogleSignin.configure({
            webClientId,
            offlineAccess: false,
        });
        configuredWebClientId = webClientId;
    }

    const playServicesAvailable = await google.GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
    });
    if (!playServicesAvailable) {
        throw new GoogleSignInError(
            GOOGLE_SIGNIN_ERROR.PLAY_SERVICES_NOT_AVAILABLE,
            "Google Play Services tidak tersedia.",
        );
    }

    const response = await google.GoogleSignin.signIn();
    if (!google.isSuccessResponse(response)) {
        return null;
    }

    const idToken = response.data.idToken;
    if (!idToken) {
        throw new GoogleSignInError(
            GOOGLE_SIGNIN_ERROR.MISSING_ID_TOKEN,
            "Google tidak mengirim id_token.",
        );
    }

    return idToken;
}
