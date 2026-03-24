import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    StatusBar,
    Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type IntakeScreenProp = NativeStackNavigationProp<RootStackParamList, 'Intake'>;

export interface UserIntake {
    age: string;
    gender: 'Male' | 'Female' | 'Other' | '';
    height: string;
    weight: string;
    goal: 'Lose fat' | 'Build muscle' | 'Gain strength' | 'Improve endurance' | 'Flexibility / mobility' | 'General fitness' | '';
    experience: 'Beginner' | 'Intermediate' | 'Advanced' | '';
    preference: 'Calisthenics' | 'Gym / Bodybuilding' | 'Home workouts' | 'Mixed' | '';
    days: number;
    time: number;
    injuries: string;
    equipment: 'None' | 'Dumbbells' | 'Full gym' | 'Resistance bands' | '';
}

const IntakeScreen = () => {
    const navigation = useNavigation<IntakeScreenProp>();
    const [step, setStep] = useState(1);
    const totalSteps = 5;

    const [form, setForm] = useState<UserIntake>({
        age: '',
        gender: '',
        height: '',
        weight: '',
        goal: '',
        experience: '',
        preference: '',
        days: 3,
        time: 45,
        injuries: '',
        equipment: '',
    });

    const updateForm = (key: keyof UserIntake, value: any) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const nextStep = () => {
        if (step < totalSteps) setStep(step + 1);
        else generatePlan();
    };

    const prevStep = () => {
        if (step > 1) setStep(step - 1);
        else navigation.goBack();
    };

    const generatePlan = () => {
        // Basic validation
        if (!form.weight || !form.goal || !form.experience) {
            Alert.alert('Missing Info', 'Please ensure you fill out all core fields.');
            return;
        }
        navigation.navigate('PersonalizedPlan', { userIntake: form });
    };

    const renderOptions = (key: keyof UserIntake, options: string[]) => {
        return (
            <View style={styles.optionsContainer}>
                {options.map((opt) => (
                    <TouchableOpacity
                        key={opt}
                        style={[
                            styles.optionCard,
                            form[key] === opt && styles.optionCardActive,
                        ]}
                        onPress={() => updateForm(key, opt)}
                    >
                        <Text
                            style={[
                                styles.optionText,
                                form[key] === opt && styles.optionTextActive,
                            ]}
                        >
                            {opt}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <View>
                        <Text style={styles.header}>Basic Info</Text>
                        <Text style={styles.subtext}>Let's get to know you first.</Text>
                        
                        <Text style={styles.label}>Age</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            placeholder="e.g. 25"
                            placeholderTextColor="#666"
                            value={form.age}
                            onChangeText={(val) => updateForm('age', val)}
                        />

                        <Text style={styles.label}>Gender</Text>
                        {renderOptions('gender', ['Male', 'Female', 'Other'])}

                        <View style={styles.row}>
                            <View style={{ flex: 1, marginRight: 8 }}>
                                <Text style={styles.label}>Height (cm)</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    placeholder="e.g. 175"
                                    placeholderTextColor="#666"
                                    value={form.height}
                                    onChangeText={(val) => updateForm('height', val)}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 8 }}>
                                <Text style={styles.label}>Weight (kg)</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    placeholder="e.g. 70"
                                    placeholderTextColor="#666"
                                    value={form.weight}
                                    onChangeText={(val) => updateForm('weight', val)}
                                />
                            </View>
                        </View>
                    </View>
                );
            case 2:
                return (
                    <View>
                        <Text style={styles.header}>Your Goal</Text>
                        <Text style={styles.subtext}>What is your primary focus right now?</Text>
                        {renderOptions('goal', [
                            'Lose fat',
                            'Build muscle',
                            'Gain strength',
                            'Improve endurance',
                            'Flexibility / mobility',
                            'General fitness',
                        ])}
                    </View>
                );
            case 3:
                return (
                    <View>
                        <Text style={styles.header}>Experience & Preference</Text>
                        
                        <Text style={styles.label}>Experience Level</Text>
                        {renderOptions('experience', ['Beginner', 'Intermediate', 'Advanced'])}

                        <Text style={styles.label}>Training Style Preference</Text>
                        {renderOptions('preference', [
                            'Calisthenics',
                            'Gym / Bodybuilding',
                            'Home workouts',
                            'Mixed',
                        ])}
                    </View>
                );
            case 4:
                return (
                    <View>
                        <Text style={styles.header}>Availability</Text>
                        
                        <Text style={styles.label}>Days per week ({form.days})</Text>
                        <View style={styles.optionsContainer}>
                            {[2, 3, 4, 5, 6, 7].map((num) => (
                                <TouchableOpacity
                                    key={num}
                                    style={[
                                        styles.optionCard,
                                        form.days === num && styles.optionCardActive,
                                        { paddingVertical: 12, paddingHorizontal: 16 }
                                    ]}
                                    onPress={() => updateForm('days', num)}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            form.days === num && styles.optionTextActive,
                                        ]}
                                    >
                                        {num}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.label}>Time per session ({form.time} min)</Text>
                        <View style={styles.optionsContainer}>
                            {[15, 30, 45, 60, 90].map((num) => (
                                <TouchableOpacity
                                    key={num}
                                    style={[
                                        styles.optionCard,
                                        form.time === num && styles.optionCardActive,
                                        { paddingVertical: 12, paddingHorizontal: 16 }
                                    ]}
                                    onPress={() => updateForm('time', num)}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            form.time === num && styles.optionTextActive,
                                        ]}
                                    >
                                        {num}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                );
            case 5:
                return (
                    <View>
                        <Text style={styles.header}>Constraints</Text>
                        
                        <Text style={styles.label}>Equipment Available</Text>
                        {renderOptions('equipment', [
                            'None',
                            'Dumbbells',
                            'Full gym',
                            'Resistance bands',
                        ])}

                        <Text style={styles.label}>Injuries or Pain (Optional)</Text>
                        <TextInput
                            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                            placeholder="e.g. Bad lower back, shoulder pain..."
                            placeholderTextColor="#666"
                            multiline
                            value={form.injuries}
                            onChangeText={(val) => updateForm('injuries', val)}
                        />
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <ScrollView contentContainerStyle={styles.scroll}>
                
                {/* Progress Bar */}
                <View style={styles.progressContainer}>
                    <TouchableOpacity onPress={prevStep} style={styles.backBtn}>
                        <Text style={styles.backText}>←</Text>
                    </TouchableOpacity>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${(step / totalSteps) * 100}%` }]} />
                    </View>
                    <Text style={styles.stepText}>{step} / {totalSteps}</Text>
                </View>

                {renderStep()}

                <TouchableOpacity style={styles.nextBtn} onPress={nextStep}>
                    <Text style={styles.nextText}>
                        {step === totalSteps ? 'Generate My Plan 🚀' : 'Continue'}
                    </Text>
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050510',
    },
    scroll: {
        padding: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 40,
    },
    backBtn: {
        padding: 8,
        marginRight: 16,
    },
    backText: {
        color: '#FFF',
        fontSize: 24,
    },
    progressBar: {
        flex: 1,
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#00D1FF',
    },
    stepText: {
        color: '#A0A0C0',
        marginLeft: 16,
        fontSize: 14,
        fontWeight: 'bold',
    },
    header: {
        color: '#FFF',
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtext: {
        color: '#A0A0C0',
        fontSize: 16,
        marginBottom: 30,
    },
    label: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
        marginTop: 16,
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        borderRadius: 12,
        padding: 16,
        color: '#FFF',
        fontSize: 16,
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    optionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 16,
    },
    optionCard: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    optionCardActive: {
        backgroundColor: 'rgba(0, 209, 255, 0.15)',
        borderColor: '#00D1FF',
    },
    optionText: {
        color: '#A0A0C0',
        fontSize: 15,
        fontWeight: '600',
    },
    optionTextActive: {
        color: '#00D1FF',
    },
    nextBtn: {
        backgroundColor: '#00D1FF',
        borderRadius: 16,
        padding: 18,
        alignItems: 'center',
        marginTop: 40,
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 6,
    },
    nextText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default IntakeScreen;
