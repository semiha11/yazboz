import React, { useState, useEffect } from 'react';
import { useKeepAwake } from 'expo-keep-awake';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import PaperBackground from '../components/PaperBackground';
import ScoreRow4 from '../components/ScoreRow4';
import { saveActiveGame, loadActiveGame, clearActiveGame } from '../utils/StorageUtils';
import ToastNotification from '../components/ToastNotification';

const SingleGame = ({ navigation, onSaveGame, userProfile }) => {
    // 4 Players
    const [players, setPlayers] = useState({
        p1: userProfile?.name || 'Siz',
        p2: '',
        p3: '',
        p4: ''
    });

    // Update p1 if userProfile changes (though usually static during game)
    useEffect(() => {
        if (userProfile?.name) {
            setPlayers(prev => ({ ...prev, p1: userProfile.name }));
        }
    }, [userProfile]);

    // Game Settings
    const [inputTotalHands, setInputTotalHands] = useState('');
    const [inputRoundsPerHand, setInputRoundsPerHand] = useState('');
    const [activeTotalHands, setActiveTotalHands] = useState(0);
    const [activeRoundsPerHand, setActiveRoundsPerHand] = useState(0);

    // Game State
    const [currentHand, setCurrentHand] = useState(1);
    const [dealerIndex, setDealerIndex] = useState(0); // 0: p1, 1: p2, 2: p3, 3: p4
    const [handWins, setHandWins] = useState({ p1: 0, p2: 0, p3: 0, p4: 0 });
    const [scores, setScores] = useState([]); // Array of { id, p1, p2, p3, p4 }

    const [gameHistory, setGameHistory] = useState([]);
    const [previousGame, setPreviousGame] = useState(null);
    const [isHistoryMode, setIsHistoryMode] = useState(false);
    const [totalsVisible, setTotalsVisible] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

    // Load active game on mount
    useEffect(() => {
        const loadState = async () => {
            const savedState = await loadActiveGame('single');
            if (savedState) {
                if (savedState.players) setPlayers(savedState.players);
                if (savedState.inputTotalHands) setInputTotalHands(savedState.inputTotalHands);
                if (savedState.inputRoundsPerHand) setInputRoundsPerHand(savedState.inputRoundsPerHand);
                if (savedState.activeTotalHands) setActiveTotalHands(savedState.activeTotalHands);
                if (savedState.activeRoundsPerHand) setActiveRoundsPerHand(savedState.activeRoundsPerHand);
                if (savedState.currentHand) setCurrentHand(savedState.currentHand);
                if (savedState.dealerIndex !== undefined) setDealerIndex(savedState.dealerIndex);
                if (savedState.handWins) setHandWins(savedState.handWins);
                if (savedState.scores) setScores(savedState.scores);
                if (savedState.gameHistory) setGameHistory(savedState.gameHistory);
            } else {
                resetScores(0);
            }
            setIsLoaded(true);
        };
        loadState();
    }, []);

    // Save active game on state change
    useEffect(() => {
        if (!isLoaded || isHistoryMode) return;

        const stateToSave = {
            players,
            inputTotalHands,
            inputRoundsPerHand,
            activeTotalHands,
            activeRoundsPerHand,
            currentHand,
            dealerIndex,
            handWins,
            scores,
            gameHistory
        };
        saveActiveGame('single', stateToSave);
    }, [
        isLoaded, isHistoryMode,
        players, inputTotalHands, inputRoundsPerHand,
        activeTotalHands, activeRoundsPerHand, currentHand, dealerIndex,
        handWins, scores, gameHistory
    ]);

    // Initial reset only if NOT loaded from save (handled in loadState)
    // useEffect(() => {
    //     if (!isHistoryMode) {
    //         resetScores(activeRoundsPerHand);
    //     }
    // }, []);

    const resetScores = (roundCount) => {
        const count = roundCount || 0;
        const newScores = Array.from({ length: count }).map((_, i) => ({
            id: Date.now() + i,
            p1: '', p2: '', p3: '', p4: '',
            penalties: { p1: 0, p2: 0, p3: 0, p4: 0 }
        }));
        setScores(newScores);
        setTotalsVisible(false);
    };

    const applySettingsAndStart = () => {
        const total = parseInt(inputTotalHands);
        const rounds = parseInt(inputRoundsPerHand);

        if (!total || total <= 0) {
            Alert.alert("Hata", "Lütfen geçerli bir el sayısı giriniz.");
            return;
        }
        if (!rounds || rounds <= 0) {
            Alert.alert("Hata", "Lütfen geçerli bir tur sayısı giriniz.");
            return;
        }
        if (!players.p1.trim() || !players.p2.trim() || !players.p3.trim() || !players.p4.trim()) {
            Alert.alert("Hata", "Lütfen tüm oyuncu isimlerini giriniz.");
            return;
        }

        setActiveTotalHands(total);
        setActiveRoundsPerHand(rounds);

        setCurrentHand(1);
        setHandWins({ p1: 0, p2: 0, p3: 0, p4: 0 });
        setGameHistory([]);
        setIsHistoryMode(false);
        resetScores(rounds);
        setTotalsVisible(false);

        setNotification({
            visible: true,
            message: `${total} El, ${rounds} Tur üzerinden oyun başlatıldı.`,
            type: 'info'
        });
    };

    const updateScore = (id, playerKey, value) => {
        if (isHistoryMode) return;
        const newScores = scores.map(row => {
            if (row.id === id) {
                return { ...row, [playerKey]: value };
            }
            return row;
        });
        setScores(newScores);
        setTotalsVisible(false);
    };

    const calculateTotal = (currentScores, playerKey) => {
        return currentScores.reduce((sum, row) => {
            const val = parseInt(row[playerKey]) || 0;
            return sum + val;
        }, 0);
    };

    const addRound = () => {
        if (isHistoryMode) return;
        setScores([...scores, { id: Date.now(), p1: '', p2: '', p3: '', p4: '' }]);
        setTotalsVisible(false);
    };

    const removeLastRound = () => {
        if (isHistoryMode || scores.length === 0) return;
        setScores(scores.slice(0, -1));
        setTotalsVisible(false);
    };

    const [isFinishing, setIsFinishing] = useState(false);

    const finishHand = (forceFinish = false) => {
        if (isHistoryMode || isFinishing) return;

        const totals = {
            p1: calculateTotal(scores, 'p1'),
            p2: calculateTotal(scores, 'p2'),
            p3: calculateTotal(scores, 'p3'),
            p4: calculateTotal(scores, 'p4')
        };

        // Determine winner(s) - lowest score
        let minScore = Infinity;
        Object.values(totals).forEach(t => {
            if (t < minScore) minScore = t;
        });

        const winners = Object.keys(totals).filter(k => totals[k] === minScore);

        // Removed tie blocking logic
        // if (winners.length === 4 && minScore !== 0) {
        //     Alert.alert("Berabere", "Herkes eşit puan aldı.");
        //     return;
        // }

        // Update wins
        let newWins = { ...handWins };
        winners.forEach(w => {
            newWins[w] += 1;
        });

        setHandWins(newWins);

        // Save history
        const handData = {
            handNumber: currentHand,
            scores: [...scores],
            winners,
            totals
        };
        const updatedHistory = [...gameHistory, handData];
        setGameHistory(updatedHistory);

        if (forceFinish) {
            setIsFinishing(true);
            // Game Over
            const gameData = {
                players,
                history: updatedHistory,
                handWins: newWins,
                totalHands: activeTotalHands,
                roundsPerHand: activeRoundsPerHand,
            };
            setPreviousGame(gameData);
            setGameHistory([]);

            // Determine overall winner
            let maxWins = -1;
            Object.values(newWins).forEach(w => { if (w > maxWins) maxWins = w; });
            const overallWinners = Object.keys(newWins).filter(k => newWins[k] === maxWins);
            const winnerNames = overallWinners.map(k => players[k] || k.toUpperCase()).join(', ');

            // Save to persistent history
            // Save to persistent history logic moved to saveGame function
            // if (onSaveGame) { ... }

            setNotification({
                visible: true,
                message: `Oyun Bitti! Kazanan: ${winnerNames}`,
                type: 'success'
            });
            setIsFinishing(false);
            return;
        }

        setCurrentHand(prev => prev + 1);
        setDealerIndex(prev => (prev + 1) % 4); // Rotate dealer
        resetScores(activeRoundsPerHand);
        setTotalsVisible(false);
    };

    const saveGame = () => {
        const totals = {
            p1: calculateTotal(scores, 'p1'),
            p2: calculateTotal(scores, 'p2'),
            p3: calculateTotal(scores, 'p3'),
            p4: calculateTotal(scores, 'p4')
        };

        // Determine winner(s) - lowest score
        let minScore = Infinity;
        Object.values(totals).forEach(t => {
            if (t < minScore) minScore = t;
        });

        const winners = Object.keys(totals).filter(k => totals[k] === minScore);

        // Calculate new wins
        let newWins = { ...handWins };
        winners.forEach(w => {
            newWins[w] += 1;
        });

        // Prepare history
        const handData = {
            handNumber: currentHand,
            scores: [...scores],
            winners,
            totals
        };
        const updatedHistory = [...gameHistory, handData];

        // Determine overall winner
        let maxWins = -1;
        Object.values(newWins).forEach(w => { if (w > maxWins) maxWins = w; });
        const overallWinners = Object.keys(newWins).filter(k => newWins[k] === maxWins);
        const winnerNames = overallWinners.map(k => players[k] || k.toUpperCase()).join(', ');

        const finalScores = [totals.p1, totals.p2, totals.p3, totals.p4];

        if (onSaveGame) {
            onSaveGame({
                winner: winnerNames,
                scores: finalScores,
                winnersKeys: overallWinners,
                players: players,
                history: updatedHistory,
                totalHands: activeTotalHands,
                roundsPerHand: activeRoundsPerHand,
                handWins: newWins
            });
            Alert.alert("Başarılı", "Oyun kaydedildi.");
        }
    };

    const startNewGame = () => {
        setPlayers({
            p1: userProfile?.name || 'Siz',
            p2: '',
            p3: '',
            p4: ''
        });
        setInputTotalHands('');
        setInputRoundsPerHand('');
        setActiveTotalHands(0);
        setActiveRoundsPerHand(0);
        setCurrentHand(1);
        setDealerIndex(0);
        setHandWins({ p1: 0, p2: 0, p3: 0, p4: 0 });
        setGameHistory([]);
        setIsHistoryMode(false);
        resetScores(0);
        setTotalsVisible(false);
        setIsFinishing(false);
        clearActiveGame('single');
    };

    const toggleHistory = () => setIsHistoryMode(!isHistoryMode);
    const toggleTotals = () => setTotalsVisible(!totalsVisible);

    const addPenalty = () => {
        Alert.alert(
            "Ceza Ekle (+101)",
            "Kime ceza yazılacak?",
            [
                { text: `1. ${players.p1}`, onPress: () => applyPenalty('p1') },
                { text: `2. ${players.p2}`, onPress: () => applyPenalty('p2') },
                { text: `3. ${players.p3}`, onPress: () => applyPenalty('p3') },
                { text: `4. ${players.p4}`, onPress: () => applyPenalty('p4') },
                { text: "İptal", style: "cancel" }
            ]
        );
    };

    const applyPenalty = (playerKey) => {
        // Find the last row that has any data entered
        let targetRowIndex = -1;
        for (let i = scores.length - 1; i >= 0; i--) {
            const row = scores[i];
            if (row.p1 || row.p2 || row.p3 || row.p4) {
                targetRowIndex = i;
                break;
            }
        }

        // If no data found, default to the first row
        if (targetRowIndex === -1) targetRowIndex = 0;

        const targetRow = scores[targetRowIndex];
        const currentScore = parseInt(targetRow[playerKey]) || 0;

        // Update score and set penalty flag
        const newScores = [...scores];
        newScores[targetRowIndex] = {
            ...targetRow,
            [playerKey]: (currentScore + 101).toString(),
            penalties: {
                ...targetRow.penalties,
                [playerKey]: (targetRow.penalties[playerKey] || 0) + 1
            }
        };
        setScores(newScores);
        setTotalsVisible(false);
    };

    const activeData = isHistoryMode && previousGame ? previousGame : {
        players,
        scores,
        handWins,
        totalHands: activeTotalHands,
        roundsPerHand: activeRoundsPerHand,
        currentHand
    };

    const displayTotalHands = isHistoryMode ? activeData.totalHands.toString() : inputTotalHands;
    const displayRoundsPerHand = isHistoryMode ? activeData.roundsPerHand.toString() : inputRoundsPerHand;

    const currentTotals = {
        p1: !isHistoryMode ? calculateTotal(scores, 'p1') : activeData.handWins.p1,
        p2: !isHistoryMode ? calculateTotal(scores, 'p2') : activeData.handWins.p2,
        p3: !isHistoryMode ? calculateTotal(scores, 'p3') : activeData.handWins.p3,
        p4: !isHistoryMode ? calculateTotal(scores, 'p4') : activeData.handWins.p4,
    };

    const renderTicks = (count) => (
        <View style={styles.tickContainer}>
            {Array.from({ length: count }).map((_, i) => <Text key={i} style={styles.tick}>✓</Text>)}
        </View>
    );

    const getEffectiveDealerIndex = () => {
        if (isHistoryMode) return dealerIndex;
        if (!scores || scores.length === 0) return dealerIndex;

        let fullRowsCount = 0;
        for (const row of scores) {
            if (row.p1 !== '' && row.p2 !== '' && row.p3 !== '' && row.p4 !== '') {
                fullRowsCount++;
            }
        }

        return (dealerIndex + fullRowsCount) % 4;
    };

    const effectiveDealerIndex = getEffectiveDealerIndex();

    const renderPlayerHeader = (key) => (
        <View style={styles.playerHeader}>
            <View style={{ alignItems: 'center', height: 20 }}>
                {effectiveDealerIndex === parseInt(key.replace('p', '')) - 1 && (
                    <MaterialCommunityIcons name="dice-5" size={20} color="#555" />
                )}
            </View>
            <View style={styles.nameRow}>
                {renderTicks(activeData.handWins[key])}
            </View>
            <TextInput
                style={[styles.nameInput, key === 'p1' && styles.disabledInput]}
                value={activeData.players[key]}
                onChangeText={!isHistoryMode && key !== 'p1' ? (t) => setPlayers({ ...players, [key]: t }) : undefined}
                editable={!isHistoryMode && key !== 'p1'}
                placeholder={key === 'p1' ? 'Siz' : `Oyuncu ${key.replace('p', '')}`}
                placeholderTextColor="#999"
            />
        </View>
    );

    // Find min total for highlighting
    let minTotal = Infinity;
    if (!isHistoryMode) {
        Object.values(currentTotals).forEach(t => { if (t < minTotal) minTotal = t; });
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <ToastNotification
                visible={notification.visible}
                message={notification.message}
                type={notification.type}
                onHide={() => setNotification(prev => ({ ...prev, visible: false }))}
            />
            <View style={styles.container}>
                <PaperBackground>
                    <View style={styles.topBar}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Text style={styles.backButtonText}>←</Text>
                        </TouchableOpacity>
                        <Text style={styles.appTitle}>YazBoz (Tekli)</Text>
                        <View style={{ width: 30 }} />
                    </View>

                    <View style={styles.header}>
                        {renderPlayerHeader('p1')}
                        {renderPlayerHeader('p2')}
                        {renderPlayerHeader('p3')}
                        {renderPlayerHeader('p4')}
                    </View>

                    <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContentContainer}>
                        {isHistoryMode && (
                            <View style={styles.historyBanner}>
                                <Text style={styles.historyBannerText}>GEÇMİŞ OYUN ÖZETİ</Text>
                            </View>
                        )}

                        {!isHistoryMode && (
                            <>
                                <View style={styles.handIndicatorContainer}>
                                    <Text style={styles.handIndicatorText}>{activeData.currentHand}. EL</Text>
                                </View>
                                {activeData.scores.map((row, index) => (
                                    <ScoreRow4
                                        key={row.id}
                                        roundIndex={index}
                                        scores={row}
                                        onChangeScore={(playerKey, text) => updateScore(row.id, playerKey, text)}
                                        editable={!isHistoryMode}
                                        penalties={row.penalties}
                                    />
                                ))}
                            </>
                        )}

                        {isHistoryMode && activeData.history && activeData.history.map((hand, hIndex) => (
                            <View key={hIndex} style={styles.historyHandContainer}>
                                <View style={styles.handIndicatorContainer}>
                                    <Text style={styles.handIndicatorText}>{hand.handNumber}. EL</Text>
                                </View>
                                {hand.scores.map((row, rIndex) => (
                                    <ScoreRow4
                                        key={row.id || rIndex}
                                        roundIndex={rIndex}
                                        scores={row}
                                        editable={false}
                                    />
                                ))}
                                <View style={styles.handSummary}>
                                    <Text style={styles.handSummaryText}>
                                        EL SONUCU: {hand.totals.p1}-{hand.totals.p2}-{hand.totals.p3}-{hand.totals.p4}
                                        {(() => {
                                            if (!hand.winners || hand.winners.length === 0) return "";
                                            const winnerNames = hand.winners.map(k => activeData.players[k] || `Oyuncu ${k.replace('p', '')}`).join(', ');
                                            return ` (Kazanan: ${winnerNames})`;
                                        })()}
                                    </Text>
                                </View>
                            </View>
                        ))}

                        <View style={styles.controlsContainer}>
                            {!isHistoryMode && (
                                <View style={styles.rowButtonsContainer}>
                                    <TouchableOpacity style={styles.addButton} onPress={addRound}>
                                        <Text style={styles.addButtonText}>+</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.deleteButton} onPress={removeLastRound}>
                                        <Text style={styles.deleteButtonText}>-</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            <View style={styles.settingsRow}>
                                <View style={styles.settingItem}>
                                    <Text style={styles.settingLabel}>El Sayısı:</Text>
                                    <TextInput
                                        style={styles.settingInput}
                                        value={displayTotalHands}
                                        onChangeText={!isHistoryMode ? (text) => setInputTotalHands(text.replace(/[^0-9]/g, '')) : undefined}
                                        editable={!isHistoryMode}
                                        keyboardType="numeric"
                                        placeholder="-"
                                        placeholderTextColor="#999"
                                    />
                                </View>
                                <View style={styles.settingItem}>
                                    <Text style={styles.settingLabel}>Tur Sayısı:</Text>
                                    <TextInput
                                        style={styles.settingInput}
                                        value={displayRoundsPerHand}
                                        onChangeText={!isHistoryMode ? (text) => setInputRoundsPerHand(text.replace(/[^0-9]/g, '')) : undefined}
                                        editable={!isHistoryMode}
                                        keyboardType="numeric"
                                        placeholder="-"
                                        placeholderTextColor="#999"
                                    />
                                </View>
                                {!isHistoryMode && (
                                    <TouchableOpacity
                                        style={styles.penaltyButton}
                                        onPress={addPenalty}
                                        disabled={activeTotalHands === 0}
                                    >
                                        <Text style={styles.penaltyButtonText}>CEZA</Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                            {!isHistoryMode && (
                                <TouchableOpacity
                                    style={[styles.startButton, activeTotalHands > 0 && styles.disabledStartButton]}
                                    onPress={applySettingsAndStart}
                                    disabled={activeTotalHands > 0}
                                >
                                    <Text style={styles.startButtonText}>BAŞLA</Text>
                                </TouchableOpacity>
                            )}

                            {!isHistoryMode ? (
                                <>
                                    <TouchableOpacity
                                        style={[
                                            styles.finishHandButton,
                                            { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc' },
                                            currentHand >= activeTotalHands && styles.disabledButton
                                        ]}
                                        onPress={() => finishHand(false)}
                                        disabled={currentHand >= activeTotalHands}
                                    >
                                        <Text style={[styles.finishHandText, { color: currentHand >= activeTotalHands ? '#999' : '#333' }]}>
                                            {`${currentHand + 1}. ELE GEÇ`}
                                        </Text>
                                    </TouchableOpacity>

                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                        <TouchableOpacity
                                            style={[styles.endGameButton, { backgroundColor: '#4a90e2', flex: 1, marginRight: 5 }]}
                                            onPress={saveGame}
                                        >
                                            <Text style={styles.endGameButtonText}>OYUNU KAYDET</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.endGameButton, { backgroundColor: '#d9534f', flex: 1, marginLeft: 5 }]}
                                            onPress={() => finishHand(true)}
                                        >
                                            <Text style={styles.endGameButtonText}>OYUNU BİTİR</Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            ) : (
                                <TouchableOpacity style={styles.finishHandButton} onPress={toggleHistory}>
                                    <Text style={styles.finishHandText}>OYUNA DÖN</Text>
                                </TouchableOpacity>
                            )}

                            <View style={styles.bottomButtons}>
                                {previousGame && !isHistoryMode && (
                                    <TouchableOpacity style={styles.secondaryButton} onPress={toggleHistory}>
                                        <Text style={styles.secondaryButtonText}>Önceki Oyun</Text>
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity style={styles.secondaryButton} onPress={startNewGame}>
                                    <Text style={styles.secondaryButtonText}>Yeni Oyun / Temizle</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>

                    <View style={styles.footer}>
                        {!isHistoryMode && !totalsVisible ? (
                            <TouchableOpacity style={styles.calculateButton} onPress={toggleTotals}>
                                <Text style={styles.calculateButtonText}>HESAPLA</Text>
                            </TouchableOpacity>
                        ) : (
                            ['p1', 'p2', 'p3', 'p4'].map(k => (
                                <View key={k} style={[styles.totalBox, !isHistoryMode && currentTotals[k] === minTotal && styles.winningBox]}>
                                    <Text style={styles.totalLabel}>{isHistoryMode ? "EL" : "TOP"}</Text>
                                    <Text style={styles.totalScore}>{currentTotals[k]}</Text>
                                </View>
                            ))
                        )}
                    </View>
                </PaperBackground>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#f0e6d2' },
    container: { flex: 1, flexDirection: 'column' },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingTop: 10,
        paddingBottom: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#aec0d6',
    },
    backButton: { padding: 5 },
    backButtonText: { fontSize: 24, fontWeight: 'bold', color: '#333' },
    appTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        fontFamily: 'OpenSans_700Bold',
        letterSpacing: 1,
    },
    header: {
        flexDirection: 'row',
        paddingHorizontal: 5,
        paddingBottom: 5,
        alignItems: 'flex-end',
        height: 70,
    },
    playerHeader: {
        flex: 1,
        paddingHorizontal: 2,
        alignItems: 'center',
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 2,
        height: 20,
    },
    tickContainer: { flexDirection: 'row' },
    tick: { color: 'green', fontSize: 12, fontWeight: 'bold' },
    nameInput: {
        fontSize: 14,
        fontFamily: 'OpenSans_400Regular',
        borderBottomWidth: 1,
        borderBottomColor: '#555',
        borderStyle: 'dashed',
        height: 25,
        width: '100%',
        textAlign: 'center',
    },
    disabledInput: {
        color: '#333',
        fontWeight: 'bold',
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    scrollContent: { flex: 1 },
    scrollContentContainer: { minHeight: '100%', paddingTop: 10, paddingBottom: 80 },
    historyBanner: { backgroundColor: '#ddd', padding: 10, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#999' },
    historyBannerText: { fontWeight: 'bold', color: '#555' },
    handIndicatorContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 5, borderBottomWidth: 2, borderBottomColor: '#555' },
    handIndicatorText: { fontSize: 16, fontWeight: 'bold', color: '#333', fontFamily: 'OpenSans_700Bold' },
    historyHandContainer: { marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#ccc', paddingBottom: 10 },
    handSummary: { alignItems: 'center', padding: 5, backgroundColor: 'rgba(0,0,0,0.05)' },
    handSummaryText: { fontSize: 12, fontWeight: 'bold', color: '#555' },
    controlsContainer: { padding: 20, borderTopWidth: 1, borderTopColor: '#aec0d6', marginTop: 20 },
    rowButtonsContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 15 },
    addButton: { alignItems: 'center', padding: 25, marginHorizontal: 10 },
    addButtonText: {
        color: '#555',
        fontSize: 24,
        fontWeight: 'bold',
    },
    deleteButton: { alignItems: 'center', padding: 25, marginHorizontal: 10 },
    deleteButtonText: {
        color: '#555',
        fontSize: 24,
        fontWeight: 'bold',
    },
    settingsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', marginBottom: 15 },
    settingItem: { alignItems: 'center' },
    settingLabel: { fontSize: 12, color: '#555', marginBottom: 5 },
    settingInput: {
        borderWidth: 1,
        borderColor: '#999',
        borderRadius: 5,
        padding: 10,
        width: 100,
        textAlign: 'center',
        backgroundColor: 'rgba(255,255,255,0.5)',
        fontSize: 18,
        fontWeight: 'bold',
        height: 50,
    },
    penaltyButton: {
        borderWidth: 1,
        borderColor: '#999',
        borderRadius: 5,
        padding: 0,
        width: 100,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#d9534f',
    },
    penaltyButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    startButton: {
        backgroundColor: '#2ecc71',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 10,
    },
    disabledStartButton: {
        backgroundColor: '#a0c4e8',
    },
    disabledButton: {
        backgroundColor: '#eee',
        borderColor: '#ddd',
    },
    startButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    finishHandButton: { backgroundColor: '#555', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
    finishHandText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    endGameButton: { backgroundColor: '#d9534f', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
    endGameButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    bottomButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    secondaryButton: { padding: 10, backgroundColor: '#ddd', borderRadius: 5, flex: 1, marginHorizontal: 5, alignItems: 'center' },
    secondaryButtonText: { color: '#333', fontWeight: 'bold', fontSize: 12 },
    footer: { flexDirection: 'row', borderTopWidth: 2, borderTopColor: '#555', paddingVertical: 0, height: 80, backgroundColor: '#f0e6d2' },
    totalBox: { flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%', borderRightWidth: 1, borderRightColor: '#ccc' },
    winningBox: { backgroundColor: '#d0f0c0' },
    totalLabel: { fontSize: 12, fontWeight: 'bold', color: '#333' },
    totalScore: { fontSize: 18, fontWeight: 'bold', color: '#000', marginTop: 5 },
    calculateButton: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#4a90e2', margin: 10, borderRadius: 8 },
    calculateButtonText: { color: '#fff', fontSize: 20, fontWeight: 'bold', letterSpacing: 2 },
});

export default SingleGame;
