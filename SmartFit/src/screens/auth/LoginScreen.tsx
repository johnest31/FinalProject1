import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    Image,
    TouchableOpacity,
    ImageBackground,
    ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Database, User } from '../../utils/Database';
import { Alert } from 'react-native';
import { useEffect } from 'react';

type RootStackParamList = {
    Login: undefined;
    MainApp: undefined;
};

type LoginScreenProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen = () => {
    const navigation = useNavigation<LoginScreenProp>();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        const checkSession = async () => {
            const user = await Database.getCurrentUser();
            if (user) {
                navigation.replace('MainApp');
            }
        };
        checkSession();
    }, []);

    const validateEmail = (email: string) => {
        const re = /\S+@\S+\.\S+/;
        return re.test(email);
    };

    const handleAction = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert("Error", "Please fill in all fields.");
            return;
        }

        if (!validateEmail(email)) {
            Alert.alert("Error", "Please enter a valid email address.");
            return;
        }

        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters long.");
            return;
        }

        setLoading(true);
        try {
            if (isLogin) {
                const user = await Database.validateUser(email, password);
                if (user) {
                    await Database.setCurrentUser(user);
                    navigation.replace('MainApp');
                } else {
                    Alert.alert("Login Failed", "Invalid email or password.");
                }
            } else {
                // Sign Up logic
                const existingUsers = await Database.getUsers();
                if (existingUsers.find(u => u.email.toLowerCase() === email.toLowerCase())) {
                    Alert.alert("Error", "An account with this email already exists.");
                } else {
                    const newUser: User = {
                        id: Date.now().toString(),
                        email: email.toLowerCase(),
                        password: password,
                        name: email.split('@')[0], // Default name from email
                    };
                    await Database.saveUser(newUser);
                    await Database.setCurrentUser(newUser);
                    Alert.alert("Success", "Account created successfully!");
                    navigation.replace('MainApp');
                }
            }
        } catch (error) {
            Alert.alert("Error", "Something went wrong. Please try again.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <ImageBackground 
                source={require('../../assets/images/bg_login.jpg')} 
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
            >
                <View style={styles.darkDimmer} />

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.keyboardView}
                >
                    <ScrollView 
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View style={styles.header}>
                            <Image 
                                source={require('../../assets/images/app_logo.jpg')} 
                                style={styles.logo} 
                            />
                            <Text style={styles.title}>
                                SmartFit <Text style={styles.accent}>Pro</Text>
                            </Text>
                            <Text style={styles.subtitle}>AI-Powered Fitness Coaching</Text>
                        </View>

                        <View style={styles.glassFormContainer}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>EMAIL</Text>
                                <TextInput
                                    style={styles.glassInput}
                                    placeholder="Enter your email"
                                    placeholderTextColor="#A0A0C0"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>PASSWORD</Text>
                                <TextInput
                                    style={styles.glassInput}
                                    placeholder="Enter your password"
                                    placeholderTextColor="#A0A0C0"
                                    secureTextEntry
                                    value={password}
                                    onChangeText={setPassword}
                                />
                            </View>

                            <TouchableOpacity style={styles.forgotPassword}>
                                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={[styles.loginButton, loading && { opacity: 0.7 }]} 
                                onPress={handleAction}
                                disabled={loading}
                            >
                                <Text style={styles.loginButtonText}>
                                    {loading ? "Please Wait..." : (isLogin ? "Sign In" : "Create Account")}
                                </Text>
                            </TouchableOpacity>

                            <View style={styles.signupContainer}>
                                <Text style={styles.signupText}>
                                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                                </Text>
                                <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                                    <Text style={styles.signupLink}>
                                        {isLogin ? "Sign Up" : "Log In"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050510',
    },
    darkDimmer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(5, 5, 16, 0.45)', // Slightly lighter to let the cinematic shot shine
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 24,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logo: {
        width: 100,
        height: 100,
        marginBottom: 20,
        borderRadius: 28,
        borderWidth: 2,
        borderColor: 'rgba(0, 209, 255, 0.3)',
    },
    title: {
        fontSize: 48,
        fontWeight: '900',
        color: '#FFFFFF',
        letterSpacing: -1.5,
        marginBottom: 8,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 4 },
        textShadowRadius: 10,
    },
    accent: {
        color: '#00D1FF',
    },
    subtitle: {
        fontSize: 16,
        color: '#FFFFFF',
        letterSpacing: 1,
        fontWeight: '500',
        opacity: 0.8,
    },
    glassFormContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 32,
        padding: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.3,
        shadowRadius: 30,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        color: '#00D1FF',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 2,
        marginBottom: 10,
        marginLeft: 4,
    },
    glassInput: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
        color: '#FFFFFF',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 30,
    },
    forgotPasswordText: {
        color: '#FFFFFF',
        fontSize: 14,
        opacity: 0.7,
    },
    loginButton: {
        backgroundColor: '#00D1FF',
        borderRadius: 20,
        paddingVertical: 18,
        alignItems: 'center',
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 15,
        elevation: 10,
    },
    loginButtonText: {
        color: '#050510',
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 1,
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 24,
    },
    signupText: {
        color: '#FFFFFF',
        fontSize: 14,
        opacity: 0.7,
    },
    signupLink: {
        color: '#00D1FF',
        fontSize: 14,
        fontWeight: 'bold',
    },
});

export default LoginScreen;
