import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type CategoryProp = NativeStackNavigationProp<RootStackParamList, 'WorkoutCategory'>;

const WorkoutCategoryScreen = () => {
    const navigation = useNavigation<CategoryProp>();

    const handleSelectCategory = (category: string) => {
        navigation.navigate('WorkoutConfig', { category });
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select Workout Type</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.content}>
                <TouchableOpacity 
                    style={styles.card} 
                    onPress={() => handleSelectCategory('bodyweight')}
                >
                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>🤸‍♂️</Text>
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.cardTitle}>Calisthenics</Text>
                        <Text style={styles.cardDesc}>Master your body weight.</Text>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>NO EQUIPMENT</Text>
                        </View>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.card}
                    onPress={() => handleSelectCategory('weighted')}
                >
                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>🏋️</Text>
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.cardTitle}>Weighted</Text>
                        <Text style={styles.cardDesc}>Strength and hypertrophy.</Text>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>DUMBBELLS & BARS</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050510',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: 24,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#202050',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#101030',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#202050',
    },
    backButtonText: {
        color: '#00D1FF',
        fontSize: 20,
        lineHeight: 22,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        padding: 24,
        flex: 1,
        justifyContent: 'center',
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#101030',
        borderRadius: 20,
        padding: 24,
        marginBottom: 24,
        borderWidth: 2,
        borderColor: '#202050',
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 20,
        backgroundColor: '#202050',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    icon: {
        fontSize: 32,
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    cardTitle: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    cardDesc: {
        color: '#A0A0C0',
        fontSize: 14,
        marginBottom: 12,
    },
    badge: {
        alignSelf: 'flex-start',
        backgroundColor: '#202050',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        color: '#00D1FF',
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
});

export default WorkoutCategoryScreen;
