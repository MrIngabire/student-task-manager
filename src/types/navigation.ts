import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp, CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

export type MainTabParamList = {
  Dashboard: undefined;
  BrainDump: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  TaskDetails: { taskId: string };
};

// This combines Tab and Stack props so we can navigate from a Tab screen to a Stack screen seamlessly
export type NavigationProps = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  StackNavigationProp<RootStackParamList>
>;

export type TaskDetailsRouteProp = RouteProp<RootStackParamList, 'TaskDetails'>;