import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ListScreen } from '../screens/ListScreen';
import { ScanScreen } from '../screens/ScanScreen';
import { FicheScreen } from '../screens/FicheScreen';
import { RootTabParamList } from '../types/navigation';
import { useAppTheme } from '../theme/theme';
import { useInventory } from '../context/InventoryContext';

const Tab = createBottomTabNavigator<RootTabParamList>();

export const AppNavigator: React.FC = () => {
  const theme = useAppTheme();
  const { movementsQueue } = useInventory();

  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName="Liste"
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: theme.tabBarBg,
            borderTopColor: theme.tabBarBorder,
            height: 60,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarActiveTintColor: theme.tabBarActive,
          tabBarInactiveTintColor: theme.tabBarInactive,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen
          name="Liste"
          component={ListScreen}
          options={{
            tabBarLabel: 'Liste',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="list" size={size || 22} color={color} />
            ),
          }}
        />

        <Tab.Screen
          name="Scan"
          component={ScanScreen}
          options={{
            tabBarLabel: 'Scan',
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="barcode-scan" size={size || 22} color={color} />
            ),
          }}
        />

        <Tab.Screen
          name="Fiche"
          component={FicheScreen}
          options={{
            tabBarLabel: 'Fiche',
            tabBarBadge: movementsQueue.length > 0 ? movementsQueue.length : undefined,
            tabBarBadgeStyle: {
              backgroundColor: '#d97706',
              color: '#ffffff',
              fontSize: 10,
              fontWeight: '700',
            },
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="document-text-outline" size={size || 22} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
