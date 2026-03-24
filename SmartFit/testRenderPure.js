const React = require('react');
const Renderer = require('react-test-renderer');
const { NavigationContainer } = require('@react-navigation/native');
const { createNativeStackNavigator } = require('@react-navigation/native-stack');
const { View, Text } = require('react-native');

// Mock out native modules
require('react-native').NativeModules.UIManager = { getViewManagerConfig: () => ({}) };

const Stack = createNativeStackNavigator();
const DummyScreen = () => React.createElement(View, null, React.createElement(Text, null, 'Dummy'));

const AppNavigator = () => {
    return React.createElement(
        NavigationContainer,
        null,
        React.createElement(
            Stack.Navigator,
            null,
            React.createElement(Stack.Screen, { name: 'Login', component: DummyScreen })
        )
    );
};

console.log('Starting programmatic render...');
try {
    Renderer.create(React.createElement(AppNavigator));
    console.log('Success, pure JS rendered without crash!');
} catch (e) {
    console.error('CRASH:', e.message);
    console.error(e.stack);
}
