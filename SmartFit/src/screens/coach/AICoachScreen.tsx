import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

type Message = {
    id: string;
    text: string;
    sender: 'ai' | 'user';
};

const INITIAL_MESSAGE: Message = {
    id: '1',
    text: 'Hi there! I am your AI Fitness Coach. What muscle group do you want to train today?',
    sender: 'ai',
};

const FAQ_DATA = [
    { 
        question: "How many days should I workout?", 
        answer: "For most people, a frequency of 3-5 days per week is ideal. This balance allows for consistent progress while giving your muscles the 48 hours of recovery they need between intense sessions." 
    },
    { 
        question: "What should I eat for muscle gain?", 
        answer: "Prioritize protein (1.6g-2.2g per kg of body weigh) and stay in a slight caloric surplus. Complex carbs like oats and sweet potatoes provide the energy needed for heavy lifting." 
    },
    { 
        question: "Is form more important than weight?", 
        answer: "Absolutely. Proper form ensures you target the correct muscles and prevents long-term joint injury. Only increase weight once you can perform the full range of motion with perfect control." 
    },
    { 
        question: "How much water do I need?", 
        answer: "Aim for 3-4 liters daily. Dehydration can reduce strength by up to 10% and slow down your metabolic recovery after a tough workout." 
    },
    { 
        question: "How do I lose fat faster?", 
        answer: "Consistency is key. Combine strength training (to keep muscle) with a high-protein diet and a daily caloric deficit of about 300-500 calories. Walking 10k steps a day is a hidden superpower for fat loss!" 
    },
];

const AICoachScreen = () => {
    const navigation = useNavigation();
    const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
    const [isTyping, setIsTyping] = useState(false);
    const scrollViewRef = useRef<ScrollView>(null);

    const handleQuestionPress = (question: string, answer: string) => {
        if (isTyping) return;

        const userMsg: Message = { id: Date.now().toString(), text: question, sender: 'user' };
        setMessages((prev) => [...prev, userMsg]);
        
        setIsTyping(true);

        // Simulated AI thought process
        setTimeout(() => {
            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                text: answer,
                sender: 'ai',
            };
            setMessages((prev) => [...prev, aiResponse]);
            setIsTyping(false);
        }, 1200);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>AI Personal Coach</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView 
                ref={scrollViewRef}
                contentContainerStyle={styles.chatContainer}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {messages.map((msg) => {
                    const isUser = msg.sender === 'user';
                    return (
                        <View key={msg.id} style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
                            <Text style={[styles.messageText, isUser ? styles.userText : styles.aiText]}>{msg.text}</Text>
                        </View>
                    );
                })}
                {isTyping && (
                    <View style={[styles.messageBubble, styles.aiBubble]}>
                        <Text style={[styles.messageText, styles.aiText, { opacity: 0.5 }]}>Coach is typing...</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles.questionArea}>
                <Text style={styles.questionAreaLabel}>POPULAR QUESTIONS</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.buttonScroll}>
                    {FAQ_DATA.map((item, index) => (
                        <TouchableOpacity 
                            key={index} 
                            style={styles.faqButton} 
                            onPress={() => handleQuestionPress(item.question, item.answer)}
                            disabled={isTyping}
                        >
                            <Text style={styles.faqButtonText}>{item.question}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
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
        backgroundColor: '#101030',
        borderBottomWidth: 1,
        borderBottomColor: '#202050',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#050510',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#202050',
    },
    backButtonText: {
        color: '#00D1FF',
        fontSize: 20,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    chatContainer: {
        padding: 24,
        paddingBottom: 20,
    },
    messageBubble: {
        maxWidth: '85%',
        padding: 16,
        borderRadius: 20,
        marginBottom: 16,
    },
    aiBubble: {
        alignSelf: 'flex-start',
        backgroundColor: '#101030',
        borderBottomLeftRadius: 4,
        borderWidth: 1,
        borderColor: '#202050',
    },
    userBubble: {
        alignSelf: 'flex-end',
        backgroundColor: '#00D1FF',
        borderBottomRightRadius: 4,
    },
    messageText: {
        fontSize: 15,
        lineHeight: 22,
    },
    aiText: {
        color: '#FFFFFF',
    },
    userText: {
        color: '#050510',
        fontWeight: '600',
    },
    questionArea: {
        backgroundColor: '#101030',
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#202050',
    },
    questionAreaLabel: {
        color: '#505070',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 2,
        marginLeft: 24,
        marginBottom: 12,
    },
    buttonScroll: {
        paddingHorizontal: 16,
    },
    faqButton: {
        backgroundColor: '#050510',
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 14,
        marginHorizontal: 8,
        borderWidth: 1,
        borderColor: '#00D1FF',
        justifyContent: 'center',
    },
    faqButtonText: {
        color: '#00D1FF',
        fontSize: 13,
        fontWeight: '500',
    },
});

export default AICoachScreen;
