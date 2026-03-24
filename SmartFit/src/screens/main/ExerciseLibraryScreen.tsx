import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    ImageBackground,
    StatusBar,
    LayoutAnimation,
    Platform,
    UIManager,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { EXERCISE_DATA, ExerciseInfo } from '../../constants/ExerciseData';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ExerciseCard = ({ exercise }: { exercise: ExerciseInfo }) => {
    const [expanded, setExpanded] = useState(false);

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpanded(!expanded);
    };

    return (
        <TouchableOpacity 
            style={styles.card} 
            onPress={toggleExpand} 
            activeOpacity={0.9}
        >
            <View style={styles.cardHeader}>
                <Image source={exercise.image} style={styles.cardImage} />
                <View style={styles.headerOverlay}>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{exercise.category}</Text>
                    </View>
                    <Text style={styles.exerciseName}>{exercise.name}</Text>
                </View>
                <Text style={styles.expandIcon}>{expanded ? '−' : '+'}</Text>
            </View>

            {expanded && (
                <View style={styles.cardContent}>
                    <Text style={styles.descriptionText}>{exercise.description}</Text>
                    
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Proper Posture</Text>
                        {exercise.posture.map((step, i) => (
                            <View key={i} style={styles.postureStep}>
                                <View style={styles.stepDot} />
                                <Text style={styles.stepText}>{step}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.aiFocusContainer}>
                        <Text style={styles.aiFocusTitle}>🤖 AI Tracking Focus</Text>
                        <Text style={styles.aiFocusText}>{exercise.aiFocus}</Text>
                    </View>
                </View>
            )}
        </TouchableOpacity>
    );
};

const ExerciseLibraryScreen = () => {
    const navigation = useNavigation();
    const [search, setSearch] = useState('');

    const filteredExercises = Object.values(EXERCISE_DATA).filter(ex => 
        ex.name.toLowerCase().includes(search.toLowerCase()) ||
        ex.category.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <ImageBackground 
                source={require('../../assets/images/bg_home.jpg')} 
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
            >
                <View style={styles.darkDimmer} />
                
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Exercise Library</Text>
                </View>

                <ScrollView contentContainerStyle={styles.scroll}>
                    <Text style={styles.subtitle}>Master your form with AI guidance.</Text>
                    
                    {filteredExercises.map((ex) => (
                        <ExerciseCard key={ex.name} exercise={ex} />
                    ))}

                    <View style={{ height: 40 }} />
                </ScrollView>
            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050510' },
    darkDimmer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(5, 5, 16, 0.8)',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 24,
        paddingBottom: 20,
    },
    backBtn: {
        padding: 8,
        marginRight: 16,
    },
    backText: {
        color: '#FFF',
        fontSize: 28,
        fontWeight: '300',
    },
    title: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    scroll: {
        paddingHorizontal: 24,
    },
    subtitle: {
        color: '#A0A0C0',
        fontSize: 16,
        marginBottom: 24,
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 24,
        overflow: 'hidden',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    cardHeader: {
        height: 180,
        position: 'relative',
    },
    cardImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
        opacity: 0.7,
    },
    headerOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    badge: {
        backgroundColor: '#00D1FF',
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 12,
        marginBottom: 8,
    },
    badgeText: {
        color: '#000',
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    exerciseName: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    expandIcon: {
        position: 'absolute',
        top: 20,
        right: 20,
        color: '#FFF',
        fontSize: 28,
        fontWeight: 'bold',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    cardContent: {
        padding: 20,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    descriptionText: {
        color: '#E0E0E0',
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 20,
        fontStyle: 'italic',
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        color: '#00D1FF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    postureStep: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    stepDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#00D1FF',
        marginTop: 8,
        marginRight: 12,
    },
    stepText: {
        color: '#D0D0D0',
        fontSize: 14,
        lineHeight: 20,
        flex: 1,
    },
    aiFocusContainer: {
        backgroundColor: 'rgba(0, 209, 255, 0.1)',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(0, 209, 255, 0.2)',
    },
    aiFocusTitle: {
        color: '#00D1FF',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    aiFocusText: {
        color: '#A0A0C0',
        fontSize: 13,
        lineHeight: 18,
    },
});

export default ExerciseLibraryScreen;
