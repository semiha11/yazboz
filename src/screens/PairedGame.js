

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import PaperBackground from '../components/PaperBackground';
import ScoreRow from '../components/ScoreRow';
import { saveActiveGame, loadActiveGame, clearActiveGame } from '../utils/StorageUtils';
import ToastNotification from '../components/ToastNotification';

import { useKeepAwake } from 'expo-keep-awake';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';

const PairedGame = ({ navigation, onSaveGame }) => {
    useKeepAwake(); // Keep screen on during game

    const [player1Name, setPlayer1Name] = useState('');
    const [player2Name, setPlayer2Name] = useState('');

    // Game Settings Inputs
    const [inputTotalHands, setInputTotalHands] = useState('');
    const [inputRoundsPerHand, setInputRoundsPerHand] = useState('');

    // Active Game Settings
    const [activeTotalHands, setActiveTotalHands] = useState(0);
    const [activeRoundsPerHand, setActiveRoundsPerHand] = useState(0);

    // Game State
    const [currentHand, setCurrentHand] = useState(1);
    const [dealerIndex, setDealerIndex] = useState(0); // 0: Team 1, 1: Team 2
    const [handWins, setHandWins] = useState({ p1: 0, p2: 0 });
    const [scores, setScores] = useState([]);

    // Accumulates completed hands for the current game
    const [gameHistory, setGameHistory] = useState([]);

    // History State (Previous Game)
    const [previousGame, setPreviousGame] = useState(null);
    const [isHistoryMode, setIsHistoryMode] = useState(false);

    // Totals Visibility State
    const [totalsVisible, setTotalsVisible] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

    // Load active game on mount
    useEffect(() => {
        const loadState = async () => {
            const savedState = await loadActiveGame('paired');
            if (savedState) {
                if (savedState.player1Name) setPlayer1Name(savedState.player1Name);
                if (savedState.player2Name) setPlayer2Name(savedState.player2Name);
                if (savedState.inputTotalHands) setInputTotalHands(savedState.inputTotalHands);
                if (savedState.inputRoundsPerHand) setInputRoundsPerHand(savedState.inputRoundsPerHand);
                if (savedState.activeTotalHands) setActiveTotalHands(savedState.activeTotalHands);
                if (savedState.activeRoundsPerHand) setActiveRoundsPerHand(savedState.activeRoundsPerHand);
                if (savedState.currentHand) setCurrentHand(savedState.currentHand);
                if (savedState.dealerIndex !== undefined) setDealerIndex(savedState.dealerIndex);
                if (savedState.handWins) setHandWins(savedState.handWins);
                if (savedState.scores) setScores(savedState.scores);
                if (savedState.gameHistory) setGameHistory(savedState.gameHistory);
                // If we loaded a game, we assume it's not history mode initially unless savedState says so (but we usually want to resume play)
            } else {
                // Initial reset if no save found
                resetScores(0);
            }
            setIsLoaded(true);
        };
        loadState();
    }, []);

    // Save active game on state change
    useEffect(() => {
        if (!isLoaded || isHistoryMode) return; // Don't save if loading or viewing history

        const stateToSave = {
            player1Name,
            player2Name,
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
        saveActiveGame('paired', stateToSave);
    }, [
        isLoaded, isHistoryMode,
        player1Name, player2Name, inputTotalHands, inputRoundsPerHand,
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
        const newScores = Array.from({ length: count }, (_, i) => ({
            id: Date.now() + i,
            p1: '',
            p2: '',
            penalties: { p1: 0, p2: 0 }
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
        if (!player1Name.trim() || !player2Name.trim()) {
            Alert.alert("Hata", "Lütfen takım isimlerini giriniz.");
            return;
        }

        setActiveTotalHands(total);
        setActiveRoundsPerHand(rounds);
        setIsHistoryMode(false);
        resetScores(rounds);
        setTotalsVisible(false);

        setNotification({
            visible: true,
            message: `${total} El, ${rounds} Tur üzerinden oyun başlatıldı.`,
            type: 'info'
        });
    };

    const updateScore = (id, player, value) => {
        if (isHistoryMode) return;
        const newScores = scores.map(row => {
            if (row.id === id) {
                return { ...row, [player]: value };
            }
            return row;
        });
        setScores(newScores);
        setTotalsVisible(false);
    };

    const calculateTotal = (currentScores, player) => {
        return currentScores.reduce((sum, row) => {
            const val = parseInt(row[player]) || 0;
            return sum + val;
        }, 0);
    };

    const addRound = () => {
        if (isHistoryMode) return;
        setScores([...scores, { id: Date.now(), p1: '', p2: '' }]);
        setTotalsVisible(false);
    };

    const handleRemoveLastRound = () => {
        if (isHistoryMode || !scores || scores.length === 0) return;
        setScores(scores.slice(0, -1));
        setTotalsVisible(false);
    };

    const [isFinishing, setIsFinishing] = useState(false);

    const finishHand = (forceFinish = false) => {
        if (isHistoryMode || isFinishing) return;

        const totals = {
            p1: calculateTotal(scores, 'p1'),
            p2: calculateTotal(scores, 'p2')
        };

        // Determine winner(s) - lowest score
        let minScore = Math.min(totals.p1, totals.p2);
        const winners = [];
        if (totals.p1 === minScore) winners.push('p1');
        if (totals.p2 === minScore) winners.push('p2');

        // Removed tie blocking logic as per user request
        // if (winners.length === 2 && minScore !== 0) {
        //     Alert.alert("Berabere", "Her iki takım da eşit puan aldı.");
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
                players: { p1: player1Name, p2: player2Name },
                history: updatedHistory,
                handWins: newWins,
                totalHands: activeTotalHands,
                roundsPerHand: activeRoundsPerHand,
            };
            setPreviousGame(gameData);
            setGameHistory([]);

            // Determine overall winner
            let maxWins = Math.max(newWins.p1, newWins.p2);
            let overallWinnerName = 'Berabere';
            if (newWins.p1 > newWins.p2) overallWinnerName = player1Name || 'Oyuncu 1';
            else if (newWins.p2 > newWins.p1) overallWinnerName = player2Name || 'Oyuncu 2';

            // Save to persistent history
            // Save to persistent history logic moved to saveGame function
            // if (onSaveGame) { ... }

            setNotification({
                visible: true,
                message: `Oyun Bitti! Kazanan: ${overallWinnerName}`,
                type: 'success'
            });
            setIsFinishing(false);
            return;
        }

        setCurrentHand(prev => prev + 1);
        setDealerIndex(prev => (prev + 1) % 2); // Rotate dealer
        resetScores(activeRoundsPerHand);
        setTotalsVisible(false);
    };

    const saveGame = () => {
        const totals = {
            p1: calculateTotal(scores, 'p1'),
            p2: calculateTotal(scores, 'p2')
        };

        // Determine winner(s) - lowest score
        let minScore = Math.min(totals.p1, totals.p2);
        const winners = [];
        if (totals.p1 === minScore) winners.push('p1');
        if (totals.p2 === minScore) winners.push('p2');

        // Calculate new wins (local calculation, doesn't update state yet)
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
        let overallWinnerName = 'Berabere';
        if (newWins.p1 > newWins.p2) overallWinnerName = player1Name || 'Oyuncu 1';
        else if (newWins.p2 > newWins.p1) overallWinnerName = player2Name || 'Oyuncu 2';

        if (onSaveGame) {
            onSaveGame({
                winner: overallWinnerName,
                score1: newWins.p1,
                score2: newWins.p2,
                player1Name: player1Name || 'Oyuncu 1',
                player2Name: player2Name || 'Oyuncu 2',
                history: updatedHistory
            });
            Alert.alert("Başarılı", "Oyun kaydedildi.");
        }
    };

    const startNewGame = () => {
        setPlayer1Name('');
        setPlayer2Name('');
        setInputTotalHands('');
        setInputRoundsPerHand('');

        setActiveTotalHands(0);
        setActiveRoundsPerHand(0);
        setCurrentHand(1);
        setDealerIndex(0);
        setHandWins({ p1: 0, p2: 0 });
        setGameHistory([]);
        setIsHistoryMode(false);
        resetScores(0);
        setTotalsVisible(false);
        setIsFinishing(false);
        clearActiveGame('paired');
    };

    const toggleHistory = () => {
        setIsHistoryMode(!isHistoryMode);
    };

    const toggleTotals = () => {
        setTotalsVisible(!totalsVisible);
    };

    const addPenalty = () => {
        Alert.alert(
            "Ceza Ekle (+101)",
            "Kime ceza yazılacak?",
            [
                { text: `1. ${player1Name || '1. Takım'}`, onPress: () => applyPenalty('p1') },
                { text: `2. ${player2Name || '2. Takım'}`, onPress: () => applyPenalty('p2') },
                { text: "İptal", style: "cancel" }
            ]
        );
    };

    const applyPenalty = (playerKey) => {
        // Find the last row that has any data entered
        let targetRowIndex = -1;
        for (let i = scores.length - 1; i >= 0; i--) {
            const row = scores[i];
            if (row.p1 || row.p2) {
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

    // Determine what data to show
    // If history mode, we use previousGame
    const activeData = isHistoryMode && previousGame ? previousGame : {
        player1Name,
        player2Name,
        scores,
        handWins,
        totalHands: activeTotalHands,
        roundsPerHand: activeRoundsPerHand,
        currentHand
    };

    // For inputs in settings row
    const displayTotalHands = isHistoryMode ? activeData.totalHands.toString() : inputTotalHands;
    const displayRoundsPerHand = isHistoryMode ? activeData.roundsPerHand.toString() : inputRoundsPerHand;

    // Totals for the footer (only relevant for active game or if we want to show grand total of wins?)
    // In active game, it shows current hand totals.
    // In history mode, maybe show total wins?
    const total1 = !isHistoryMode ? calculateTotal(scores, 'p1') : activeData.handWins.p1;
    const total2 = !isHistoryMode ? calculateTotal(scores, 'p2') : activeData.handWins.p2;

    // Footer label
    const footerLabel = isHistoryMode ? "TOPLAM EL" : "TOPLAM";

    const renderTicks = (count) => {
        return (
            <View style={styles.tickContainer}>
                {Array.from({ length: count }).map((_, i) => (
                    <Text key={i} style={styles.tick}>✓</Text>
                ))}
            </View>
        );
    };

    // 1. Inside Dashboard component, before the return statement, define p1Name and p2Name derived from activeData.
    const p1Name = activeData.player1Name || 'Oyuncu 1';
    const p2Name = activeData.player2Name || 'Oyuncu 2';

    const getEffectiveDealerIndex = () => {
        if (isHistoryMode) return dealerIndex;
        if (!scores || scores.length === 0) return dealerIndex;

        let fullRowsCount = 0;
        for (const row of scores) {
            if (row.p1 !== '' && row.p2 !== '') {
                fullRowsCount++;
            }
        }

        return (dealerIndex + fullRowsCount) % 2;
    };

    const effectiveDealerIndex = getEffectiveDealerIndex();

    // Calculate active row index (first row that is not fully filled)
    let activeRowIndex = -1;
    if (!isHistoryMode && scores.length > 0) {
        for (let i = 0; i < scores.length; i++) {
            const row = scores[i];
            if (row.p1 === '' || row.p2 === '') {
                activeRowIndex = i;
                break;
            }
        }
        // If all rows are full, activeRowIndex remains -1 (or maybe last row?)
        // User request: "When the first row is full, the icon dice above the player names will move to the second player."
        // This implies it should be on the row currently being edited.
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
                        <Text style={styles.appTitle}>YazBoz (Eşli)</Text>
                        <View style={{ width: 30 }} />
                    </View>
                    <View style={styles.header}>
                        <View style={styles.playerHeader}>
                            <View style={{ alignItems: 'center', height: 24 }}>
                                {effectiveDealerIndex === 0 && <MaterialCommunityIcons name="dice-5" size={24} color="#555" />}
                            </View>
                            <View style={styles.nameRow}>
                                <TextInput
                                    style={[styles.nameInput, { flex: 1, marginRight: 10 }]}
                                    placeholder="1. Takım Adı"
                                    value={player1Name}
                                    onChangeText={setPlayer1Name}
                                    editable={!isHistoryMode}
                                />
                                {renderTicks(activeData.handWins.p1)}
                            </View>
                        </View>
                        <View style={styles.playerHeader}>
                            <View style={{ alignItems: 'center', height: 24 }}>
                                {effectiveDealerIndex === 1 && <MaterialCommunityIcons name="dice-5" size={24} color="#555" />}
                            </View>
                            <View style={styles.nameRow}>
                                <TextInput
                                    style={[styles.nameInput, { flex: 1, marginRight: 10 }]}
                                    placeholder="2. Takım Adı"
                                    value={player2Name}
                                    onChangeText={!isHistoryMode ? setPlayer2Name : undefined}
                                    editable={!isHistoryMode}
                                />
                                {renderTicks(activeData.handWins.p2)}
                            </View>
                        </View>
                    </View>
                    <ScrollView
                        style={styles.scrollContent}
                        contentContainerStyle={styles.scrollContentContainer}
                    >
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
                                <View style={styles.dividerLine} />
                                {activeData.scores.map((row, index) => (
                                    <ScoreRow
                                        key={row.id}
                                        roundIndex={index}
                                        score1={row.p1}
                                        score2={row.p2}
                                        onChangeScore1={(text) => updateScore(row.id, 'p1', text)}
                                        onChangeScore2={(text) => updateScore(row.id, 'p2', text)}
                                        penalties={row.penalties}
                                        editable={true}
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
                                    <ScoreRow
                                        key={row.id || rIndex}
                                        roundIndex={rIndex}
                                        score1={row.p1}
                                        score2={row.p2}
                                        editable={false}
                                    />
                                ))}
                                <View style={styles.handSummary}>
                                    <Text style={styles.handSummaryText}>
                                        EL SONUCU: {hand.total1} - {hand.total2}
                                        {/* 2. In the history rendering map, replace "Sol" and "Sağ" with p1Name and p2Name. */}
                                        {hand.total1 < hand.total2 ? ` (Kazanan: ${p1Name})` : hand.total2 < hand.total1 ? ` (Kazanan: ${p2Name})` : " (Berabere)"}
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
                                    <TouchableOpacity style={styles.deleteButton} onPress={handleRemoveLastRound}>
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
                                            currentHand >= activeTotalHands && styles.disabledButton // Add disabled style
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
                            <>
                                <View style={[styles.totalBox, !isHistoryMode && total1 < total2 && styles.winningBox]}>
                                    <Text style={styles.totalLabel}>{footerLabel}</Text>
                                    <Text style={styles.totalScore}>{total1}</Text>
                                </View>
                                <View style={[styles.totalBox, !isHistoryMode && total2 < total1 && styles.winningBox]}>
                                    <Text style={styles.totalLabel}>{footerLabel}</Text>
                                    <Text style={styles.totalScore}>{total2}</Text>
                                </View>
                            </>
                        )}
                    </View>
                </PaperBackground>
            </View>
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f0e6d2',
    },
    container: {
        flex: 1,
        flexDirection: 'column',
    },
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
    scrollContent: {
        flex: 1,
    },
    scrollContentContainer: {
        minHeight: '100%',
        paddingTop: 10, // Adjusted padding top to account for the new title
        // 3. In styles.scrollContentContainer, increase paddingBottom to 50 or 80 to ensure the button is visible.
        paddingBottom: 80,
    },
    historyBanner: {
        backgroundColor: '#ddd',
        padding: 10,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#999',
    },
    historyBannerText: {
        fontWeight: 'bold',
        color: '#555',
    },
    header: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingBottom: 5,
        alignItems: 'flex-end',
        height: 80,
    },
    playerHeader: {
        flex: 1,
        paddingHorizontal: 10,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#555',
    },
    tickContainer: {
        flexDirection: 'row',
    },
    tick: {
        color: 'green',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 2,
    },
    nameInput: {
        fontSize: 18,
        fontFamily: 'OpenSans_400Regular',
        borderBottomWidth: 1,
        borderBottomColor: '#555',
        borderStyle: 'dashed',
        height: 30,
    },
    handIndicatorContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 5,
        borderBottomWidth: 2,
        borderBottomColor: '#555',
    },
    handIndicatorText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        fontFamily: 'OpenSans_700Bold',
    },
    dividerLine: {
        height: 0,
    },
    historyHandContainer: {
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        paddingBottom: 10,
    },
    handSummary: {
        alignItems: 'center',
        padding: 5,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    handSummaryText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#555',
    },
    controlsContainer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#aec0d6',
        marginTop: 20,
    },
    rowButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 15,
    },
    addButton: {
        alignItems: 'center',
        padding: 25,
        marginHorizontal: 10,
    },
    addButtonText: {
        color: '#555',
        fontSize: 24,
        fontWeight: 'bold',
    },
    deleteButton: {
        alignItems: 'center',
        padding: 25,
        marginHorizontal: 10,
    },
    deleteButtonText: {
        color: '#555',
        fontSize: 24,
        fontWeight: 'bold',
    },
    settingsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        marginBottom: 15,
    },
    settingItem: {
        alignItems: 'center',
    },
    settingLabel: {
        fontSize: 14,
        color: '#555',
        marginBottom: 5,
    },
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
        height: 50, // Fixed height to match penalty button
    },
    penaltyButton: {
        borderWidth: 1,
        borderColor: '#999',
        borderRadius: 5,
        padding: 0, // Remove padding to center text vertically with flex
        width: 100,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#d9534f', // Keep red for penalty or change? User didn't specify color, just size. But usually penalty is red.
        // Wait, user said "kutucuklarla aynı boy ve genişlikte". Input fields have white/transparent bg.
        // If I make it look like a button, it should probably have a color.
        // Let's keep it red but sized correctly.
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
    // 4. In styles.finishHandButton, ensure it has marginBottom. (It already does)
    finishHandButton: {
        backgroundColor: '#555',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 10,
    },
    finishHandText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    endGameButton: {
        backgroundColor: '#d9534f',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 10,
    },
    endGameButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    bottomButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    secondaryButton: {
        padding: 10,
        backgroundColor: '#ddd',
        borderRadius: 5,
        flex: 1,
        marginHorizontal: 5,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#333',
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        borderTopWidth: 2,
        borderTopColor: '#555',
        paddingVertical: 0,
        height: 80,
        backgroundColor: '#f0e6d2',
    },
    totalBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
    },
    winningBox: {
        backgroundColor: '#d0f0c0',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    totalScore: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
        marginTop: 5,
    },
    calculateButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4a90e2',
        margin: 10,
        borderRadius: 8,
    },
    calculateButtonText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
});

export default PairedGame;
