import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { embeddedServer } from './server/embedded-server';

// Screens
import ChatScreen from './screens/ChatScreen';
import DiscoveryScreen from './screens/DiscoveryScreen';
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import MemoriesScreen from './screens/MemoriesScreen';
import RelationshipsScreen from './screens/RelationshipsScreen';
import NotificationsScreen from './screens/NotificationsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const [serverReady, setServerReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initializeServer();
  }, []);

  const initializeServer = async () => {
    try {
      console.log('Starting embedded server...');
      await embeddedServer.start();
      setServerReady(true);
      console.log('✅ Server ready!');
    } catch (err) {
      console.error('❌ Server initialization failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to start server');
    }
  };

  if (!serverReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#9333ea" />
        <Text style={styles.loadingText}>جاري تحضير التطبيق...</Text>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: true,
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof MaterialIcons.glyphMap = 'home';

            if (route.name === 'Chat') {
              iconName = 'chat';
            } else if (route.name === 'Discovery') {
              iconName = 'explore';
            } else if (route.name === 'Memories') {
              iconName = 'lightbulb';
            } else if (route.name === 'Relationships') {
              iconName = 'favorite';
            } else if (route.name === 'Notifications') {
              iconName = 'notifications';
            } else if (route.name === 'Profile') {
              iconName = 'person';
            } else if (route.name === 'Settings') {
              iconName = 'settings';
            }

            return <MaterialIcons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#9333ea',
          tabBarInactiveTintColor: '#666',
          tabBarStyle: {
            backgroundColor: '#1a1a2e',
            borderTopColor: '#9333ea',
            borderTopWidth: 1,
          },
          headerStyle: {
            backgroundColor: '#1a1a2e',
            borderBottomColor: '#9333ea',
            borderBottomWidth: 1,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
            color: '#fff',
          },
        })}
      >
        <Tab.Screen
          name="Chat"
          component={ChatScreen}
          options={{ title: 'الدردشة' }}
        />
        <Tab.Screen
          name="Discovery"
          component={DiscoveryScreen}
          options={{ title: 'الاكتشاف' }}
        />
        <Tab.Screen
          name="Memories"
          component={MemoriesScreen}
          options={{ title: 'الذكريات' }}
        />
        <Tab.Screen
          name="Relationships"
          component={RelationshipsScreen}
          options={{ title: 'العلاقات' }}
        />
        <Tab.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{ title: 'الإشعارات' }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ title: 'الملف الشخصي' }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'الإعدادات' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
  errorText: {
    marginTop: 16,
    fontSize: 14,
    color: '#ff6b6b',
    textAlign: 'center',
  },
});
