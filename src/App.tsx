import React, {useEffect} from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {AppNavigator} from './navigation/AppNavigator';
import {usePlayerStore} from './state/playerStore';

const App: React.FC = () => {
  const {loadGame} = usePlayerStore();

  useEffect(() => {
    // Load saved game on app start
    loadGame();
  }, [loadGame]);

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <AppNavigator />
    </>
  );
};

export default App;

