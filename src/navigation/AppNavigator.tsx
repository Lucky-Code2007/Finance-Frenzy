import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {LifeScreen} from '../screens/LifeScreen';
import {FinancialsScreen} from '../screens/FinancialsScreen';
import {CareerScreen} from '../screens/CareerScreen';
import {BusinessScreen} from '../screens/BusinessScreen';
import {AssetsScreen} from '../screens/AssetsScreen';
import {StatsScreen} from '../screens/StatsScreen';
import {SettingsScreen} from '../screens/SettingsScreen';
import {RelationshipsScreen} from '../screens/RelationshipsScreen';
import {Text} from 'react-native';
import {DevModeGate} from '../screens/DevModeGate';
import {GroupsDashboard} from '../screens/groups/GroupsDashboard';
import {GroupDetailScreen} from '../screens/groups/GroupDetail';
import {UserDetailScreen} from '../screens/groups/UserDetail';
import {GroupsStackParamList} from './types';

const Tab = createBottomTabNavigator();
const GroupsStack = createNativeStackNavigator<GroupsStackParamList>();

const GroupsNavigator = () => (
  <GroupsStack.Navigator screenOptions={{headerShown: false}}>
    <GroupsStack.Screen name="GroupsGate" component={DevModeGate} />
    <GroupsStack.Screen name="GroupsDashboard" component={GroupsDashboard} />
    <GroupsStack.Screen name="GroupDetail" component={GroupDetailScreen} />
    <GroupsStack.Screen name="UserDetail" component={UserDetailScreen} />
  </GroupsStack.Navigator>
);

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#E91E63',
          tabBarInactiveTintColor: '#757575',
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: '#E0E0E0',
            paddingBottom: 8,
            paddingTop: 8,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}>
        <Tab.Screen
          name="Life"
          component={LifeScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>📅</Text>,
          }}
        />
        <Tab.Screen
          name="Financials"
          component={FinancialsScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>💰</Text>,
          }}
        />
        <Tab.Screen
          name="Career"
          component={CareerScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>💼</Text>,
          }}
        />
        <Tab.Screen
          name="Business"
          component={BusinessScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>🏢</Text>,
          }}
        />
        <Tab.Screen
          name="Assets"
          component={AssetsScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>📊</Text>,
          }}
        />
        <Tab.Screen
          name="Relationships"
          component={RelationshipsScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>❤️</Text>,
          }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>📈</Text>,
          }}
        />
        <Tab.Screen
          name="Groups"
          component={GroupsNavigator}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>🛡️</Text>,
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            tabBarIcon: ({color}) => <Text style={{color, fontSize: 20}}>⚙️</Text>,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
