import { Animated, Easing, PanResponder } from "react-native";
import { useCallback, useEffect, useMemo, useState } from "react";

const OPEN_DURATION = 260;
const CLOSE_DURATION = 200;
const CLOSE_THRESHOLD = 0.5;
const CLOSE_VELOCITY = 0.5;

interface Options {
    visible: boolean;
    // Tinggi sheet dalam dp; dipakai untuk memetakan posisi dan ambang geser.
    sheetHeight: number;
    onClose: () => void;
}

function clampProgress(value: number) {
    return Math.min(Math.max(value, 0), 1);
}

// Satu nilai `progress` menggerakkan sheet sekaligus memudar backdrop.
// 1 = di luar layar, 0 = terbuka penuh. Pola ini dipakai ulang dari
// TransactionFilterSheet supaya perilaku handle konsisten antar sheet.
export function useBottomSheetDismiss({ visible, sheetHeight, onClose }: Options) {
    const [progress] = useState(() => new Animated.Value(1));

    const translateY = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, sheetHeight],
    });
    const backdropOpacity = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0],
    });

    useEffect(() => {
        if (!visible) return;
        progress.setValue(1);
        Animated.timing(progress, {
            toValue: 0,
            duration: OPEN_DURATION,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();
    }, [visible, progress]);

    const requestClose = useCallback(() => {
        Animated.timing(progress, {
            toValue: 1,
            duration: CLOSE_DURATION,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
        }).start(() => onClose());
    }, [progress, onClose]);

    const snapBack = useCallback(() => {
        Animated.spring(progress, {
            toValue: 0,
            bounciness: 0,
            useNativeDriver: true,
        }).start();
    }, [progress]);

    const panHandlers = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponderCapture: () => true,
                onStartShouldSetPanResponder: () => true,
                onMoveShouldSetPanResponderCapture: (_event, gesture) =>
                    gesture.dy > 4 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
                onMoveShouldSetPanResponder: (_event, gesture) =>
                    gesture.dy > 4 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
                onPanResponderMove: (_event, gesture) => {
                    progress.setValue(clampProgress(gesture.dy / (sheetHeight || 1)));
                },
                onPanResponderRelease: (_event, gesture) => {
                    const dragged = gesture.dy / (sheetHeight || 1);
                    if (dragged > CLOSE_THRESHOLD || gesture.vy > CLOSE_VELOCITY) {
                        requestClose();
                    } else {
                        snapBack();
                    }
                },
                onPanResponderTerminate: snapBack,
            }).panHandlers,
        [progress, requestClose, snapBack, sheetHeight],
    );

    return { translateY, backdropOpacity, panHandlers, requestClose };
}
