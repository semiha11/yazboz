
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import PaperBackground from '../components/PaperBackground';

const GameSelection = ({ navigation, userProfile }) => {
    const photoUri = userProfile?.photoUri || 'https://randomuser.me/api/portraits/men/32.jpg';
    const name = userProfile?.name || 'Misafir';

    return (
        <PaperBackground>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.profileContainer} onPress={() => navigation.navigate('Profile')}>
                        <Image
                            source={{ uri: photoUri }}
                            style={styles.profileImage}
                        />
                        <View style={styles.onlineIndicator} />
                        <View style={styles.profileTextContainer}>
                            <Text style={styles.greetingText}>Merhaba,</Text>
                            <Text style={styles.profileName}>{name}</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.contentContainer}>
                    <Text style={styles.title}>OYUN TÜRÜ</Text>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => navigation.navigate('Single')}
                    >
                        <View style={styles.iconCircle}>
                            <Text style={styles.iconText}>👤</Text>
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.buttonText}>TEKLİ OYUN</Text>
                            <Text style={styles.subText}>4 Kişilik • Herkes Tek</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => navigation.navigate('Paired')}
                    >
                        <View style={styles.iconCircle}>
                            <Text style={styles.iconText}>👥</Text>
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.buttonText}>EŞLİ OYUN</Text>
                            <Text style={styles.subText}>2 Takım • Ortak Puan</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </PaperBackground>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        alignItems: 'flex-start',
    },
    profileContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 5,
        backgroundColor: 'rgba(255,255,255,0.8)',
        padding: 5,
        borderRadius: 35,
        paddingRight: 15,
    },
    profileImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#fff',
    },
    onlineIndicator: {
        position: 'absolute',
        bottom: 5,
        left: 38,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#4cd964',
        borderWidth: 2,
        borderColor: '#fff',
        zIndex: 1,
    },
    profileTextContainer: {
        marginLeft: 10,
    },
    greetingText: {
        fontSize: 12,
        color: '#666',
    },
    profileName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    contentContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 30,
        marginTop: -50, // Offset to center content visually despite header
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 40,
        fontFamily: 'OpenSans_700Bold',
        letterSpacing: 2,
        textAlign: 'center',
    },
    button: {
        backgroundColor: '#fff',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 25,
        borderRadius: 16,
        marginVertical: 12,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    iconCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#f0f4f8',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 20,
    },
    iconText: {
        fontSize: 24,
    },
    textContainer: {
        flex: 1,
    },
    buttonText: {
        color: '#333',
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    subText: {
        color: '#888',
        fontSize: 14,
        marginTop: 4,
        fontWeight: '500',
    },
});

export default GameSelection;
