import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import PaperBackground from './src/components/PaperBackground';
import GameSelection from './src/screens/GameSelection';
import PairedGame from './src/screens/PairedGame';
import SingleGame from './src/screens/SingleGame';
import Profile from './src/screens/Profile';
import { loadProfile, saveProfile, loadGameHistory, saveGameHistory } from './src/utils/StorageUtils';

import { useFonts, OpenSans_400Regular, OpenSans_700Bold } from '@expo-google-fonts/open-sans';

const Stack = createNativeStackNavigator();

const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Selection');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <PaperBackground>
      <View style={styles.splashContainer}>
        <Text style={styles.logoText}>YazBoz</Text>
      </View>
    </PaperBackground>
  );
};

export default function App() {
  let [fontsLoaded] = useFonts({
    OpenSans_400Regular,
    OpenSans_700Bold,
  });

  const [userProfile, setUserProfile] = useState(null);
  const [gameHistory, setGameHistory] = useState({ single: [], paired: [] });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!fontsLoaded) return;

    const loadData = async () => {
      const profile = await loadProfile();
      const history = await loadGameHistory();
      if (profile) setUserProfile(profile);
      if (history) setGameHistory(history);
      setIsLoaded(true);
    };
    loadData();
  }, [fontsLoaded]);

  // Persist profile whenever it changes
  useEffect(() => {
    if (isLoaded && userProfile) {
      saveProfile(userProfile);
    }
  }, [userProfile, isLoaded]);

  // Persist history whenever it changes
  useEffect(() => {
    if (isLoaded) {
      saveGameHistory(gameHistory);
    }
  }, [gameHistory, isLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  const handleSaveProfile = (newProfile) => {
    setUserProfile(newProfile);
  };

  const handleSaveGame = (gameData, mode) => {
    setGameHistory(prevHistory => ({
      ...prevHistory,
      [mode]: [...prevHistory[mode], { ...gameData, timestamp: Date.now() }]
    }));
  };

  const handleUpdateHistory = (newHistory) => {
    setGameHistory(newHistory);
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Selection">
            {props => (
              <GameSelection
                {...props}
                userProfile={userProfile}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Single">
            {props => (
              <SingleGame
                {...props}
                userProfile={userProfile}
                onSaveGame={(game) => handleSaveGame(game, 'single')}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Paired">
            {props => (
              <PairedGame
                {...props}
                onSaveGame={(game) => handleSaveGame(game, 'paired')}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Profile">
            {props => (
              <Profile
                {...props}
                userProfile={userProfile}
                gameHistory={gameHistory}
                onSaveProfile={handleSaveProfile}
                onUpdateHistory={handleUpdateHistory}
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 60,
    fontWeight: 'bold',
    fontFamily: 'OpenSans_700Bold',
    color: '#333',
    letterSpacing: 5,
  },
});
