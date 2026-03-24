import React from 'react';
import Renderer from 'react-test-renderer';
import { AppNavigator } from './src/navigation/AppNavigator';

console.log('Starting render...');
try {
    const root = Renderer.create(<AppNavigator />);
    console.log('Success, no crash!');
} catch (e) {
    console.error('CRASH:', e.message);
    if (e.stack) console.error(e.stack);
}
