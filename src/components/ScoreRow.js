import React from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ScoreRow = ({
    roundIndex,
    score1,
    score2,
    onChangeScore1,
    onChangeScore2,
    penalties // { p1: boolean, p2: boolean }
}) => {
    const s1 = parseInt(score1);
    const s2 = parseInt(score2);

    // Check if both are valid numbers to compare
    const hasScores = !isNaN(s1) && !isNaN(s2);
    const isS1Winning = hasScores && s1 < s2;
    const isS2Winning = hasScores && s2 < s1;

    return (
        <View style={styles.container}>
            <View style={[styles.inputContainer, isS1Winning && styles.winningCell]}>
                <TextInput
                    style={styles.input}
                    value={score1}
                    onChangeText={(text) => onChangeScore1(text.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    placeholder="-"
                    placeholderTextColor="#999"
                />
                {penalties?.p1 > 0 && (
                    <View style={styles.penaltyContainer}>
                        {Array.from({ length: penalties.p1 }).map((_, i) => (
                            <Text key={i} style={styles.penaltyIndicator}>+101</Text>
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.divider} />

            <View style={[styles.inputContainer, isS2Winning && styles.winningCell]}>
                <TextInput
                    style={styles.input}
                    value={score2}
                    onChangeText={(text) => onChangeScore2(text.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    placeholder="-"
                    placeholderTextColor="#999"
                />
                {penalties?.p2 > 0 && (
                    <View style={styles.penaltyContainer}>
                        {Array.from({ length: penalties.p2 }).map((_, i) => (
                            <Text key={i} style={styles.penaltyIndicator}>+101</Text>
                        ))}
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        height: 40, // Matches LINE_HEIGHT
        alignItems: 'center',
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#aec0d6', // Light blue line
    },
    inputContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
    },
    winningCell: {
        backgroundColor: '#d0f0c0', // Soft green
    },
    input: {
        fontSize: 20,
        fontFamily: 'OpenSans_400Regular', // Monospace font for typewriter feel
        color: '#333',
        textAlign: 'center',
        width: '100%',
        height: '100%',
    },
    divider: {
        width: 1,
        height: '100%',
        backgroundColor: '#999',
        borderStyle: 'dashed',
        opacity: 0.5,
    },
    penaltyContainer: {
        position: 'absolute',
        top: 2,
        right: 2,
        alignItems: 'flex-end',
    },
    penaltyIndicator: {
        fontSize: 10,
        color: 'rgba(255, 0, 0, 0.5)', // Faint red
        fontWeight: 'bold',
    },
});

export default ScoreRow;
