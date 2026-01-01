import React from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';

const ScoreRow4 = ({
    roundIndex,
    scores, // { p1, p2, p3, p4 }
    onChangeScore, // (playerKey, text) => ...
    editable,
    penalties // { p1: boolean, p2: boolean, p3: boolean, p4: boolean }
}) => {
    // Determine winner (lowest score) for highlighting
    const parsedScores = {
        p1: parseInt(scores.p1),
        p2: parseInt(scores.p2),
        p3: parseInt(scores.p3),
        p4: parseInt(scores.p4)
    };

    let minScore = Infinity;
    let winners = [];

    // Only calculate if at least one score is entered
    const hasAnyScore = Object.values(parsedScores).some(s => !isNaN(s));

    if (hasAnyScore) {
        Object.entries(parsedScores).forEach(([key, val]) => {
            if (!isNaN(val)) {
                if (val < minScore) {
                    minScore = val;
                    winners = [key];
                } else if (val === minScore) {
                    winners.push(key);
                }
            }
        });
    }

    const renderInput = (playerKey) => (
        <View style={[styles.inputContainer, winners.includes(playerKey) && styles.winningCell]}>
            <TextInput
                style={styles.input}
                value={scores[playerKey]}
                onChangeText={(text) => onChangeScore(playerKey, text.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
                placeholder="-"
                placeholderTextColor="#999"
                editable={editable}
            />
            {penalties?.[playerKey] > 0 && (
                <View style={styles.penaltyContainer}>
                    {Array.from({ length: penalties[playerKey] }).map((_, i) => (
                        <Text key={i} style={styles.penaltyIndicator}>+101</Text>
                    ))}
                </View>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            {renderInput('p1')}
            <View style={styles.divider} />
            {renderInput('p2')}
            <View style={styles.divider} />
            {renderInput('p3')}
            <View style={styles.divider} />
            {renderInput('p4')}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        height: 40,
        alignItems: 'center',
        paddingHorizontal: 5, // Reduced padding for 4 cols
        borderBottomWidth: 1,
        borderBottomColor: '#aec0d6',
    },
    inputContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
    },
    winningCell: {
        backgroundColor: '#d0f0c0',
    },
    input: {
        fontSize: 16, // Smaller font for 4 cols
        fontFamily: 'OpenSans_400Regular',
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
        fontSize: 8, // Smaller for 4 cols
        color: 'rgba(255, 0, 0, 0.5)',
        fontWeight: 'bold',
    },
});

export default ScoreRow4;
