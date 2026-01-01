import React from 'react';
import { View, StyleSheet } from 'react-native';

const PaperBackground = ({ children }) => {
    return (
        <View style={styles.container}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0e6d2', // Beige paper color
    },
});

export default PaperBackground;
