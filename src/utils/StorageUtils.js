import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    PROFILE: '@yazboz_profile',
    HISTORY: '@yazboz_history',
};

export const saveProfile = async (profile) => {
    try {
        await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
    } catch (e) {
        console.error("Failed to save profile", e);
    }
};

export const loadProfile = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(KEYS.PROFILE);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (e) {
        console.error("Failed to load profile", e);
        return null;
    }
};

export const saveGameHistory = async (history) => {
    try {
        await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(history));
    } catch (e) {
        console.error("Failed to save history", e);
    }
};

export const loadGameHistory = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(KEYS.HISTORY);
        // Default structure: { single: [], paired: [] }
        const defaultHistory = { single: [], paired: [] };
        return jsonValue != null ? { ...defaultHistory, ...JSON.parse(jsonValue) } : defaultHistory;
    } catch (e) {
        console.error("Failed to load history", e);
        return { single: [], paired: [] };
    }
};

export const clearAllData = async () => {
    try {
        await AsyncStorage.clear();
    } catch (e) {
        console.error("Failed to clear data", e);
    }
}

// Active Game Persistence
const ACTIVE_KEYS = {
    PAIRED: '@yazboz_active_paired',
    SINGLE: '@yazboz_active_single',
};

export const saveActiveGame = async (type, data) => {
    try {
        const key = type === 'paired' ? ACTIVE_KEYS.PAIRED : ACTIVE_KEYS.SINGLE;
        await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error(`Failed to save active ${type} game`, e);
    }
};

export const loadActiveGame = async (type) => {
    try {
        const key = type === 'paired' ? ACTIVE_KEYS.PAIRED : ACTIVE_KEYS.SINGLE;
        const jsonValue = await AsyncStorage.getItem(key);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (e) {
        console.error(`Failed to load active ${type} game`, e);
        return null;
    }
};

export const clearActiveGame = async (type) => {
    try {
        const key = type === 'paired' ? ACTIVE_KEYS.PAIRED : ACTIVE_KEYS.SINGLE;
        await AsyncStorage.removeItem(key);
    } catch (e) {
        console.error(`Failed to clear active ${type} game`, e);
    }
};
