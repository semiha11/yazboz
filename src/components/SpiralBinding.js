import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { height } = Dimensions.get('window');
const SPIRAL_SPACING = 40;

const SpiralBinding = () => {
    const spiralCount = Math.floor(height / SPIRAL_SPACING);

    return (
        <View style={styles.container}>
            {Array.from({ length: spiralCount }).map((_, i) => (
                <View key={i} style={styles.spiralHole}>
                    <View style={styles.spiralRing} />
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 10,
        top: 20,
        bottom: 20,
        width: 30,
        alignItems: 'center',
        zIndex: 10,
        justifyContent: 'space-evenly',
    },
    spiralHole: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#333',
        marginBottom: 15,
        position: 'relative',
    },
    spiralRing: {
        position: 'absolute',
        top: -5,
        left: -8,
        width: 20,
        height: 8,
        backgroundColor: '#888', // Metal color
        borderRadius: 4,
        transform: [{ rotate: '-15deg' }],
        shadowColor: '#000',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 0.5,
        shadowRadius: 1,
    },
});

export default SpiralBinding;
