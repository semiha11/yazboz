import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, TextInput, ScrollView, SafeAreaView, Alert, Modal } from 'react-native';
import PaperBackground from '../components/PaperBackground';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import ToastNotification from '../components/ToastNotification';
import { clearAllData } from '../utils/StorageUtils';

const Profile = ({ navigation, userProfile, gameHistory, onSaveProfile, onUpdateHistory }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(userProfile?.name || '');
    const [photoUri, setPhotoUri] = useState(userProfile?.photoUri || null);
    const [savedPartners, setSavedPartners] = useState(userProfile?.savedPartners || []);
    const [activeTab, setActiveTab] = useState('single'); // 'single' or 'paired'
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

    // Reset local state when userProfile changes or when entering/exiting edit mode
    useEffect(() => {
        if (!isEditing) {
            setName(userProfile?.name || '');
            setPhotoUri(userProfile?.photoUri || null);
            setSavedPartners(userProfile?.savedPartners || []);
        }
    }, [userProfile, isEditing]);

    const handleSave = () => {
        onSaveProfile({ name, photoUri, savedPartners });
        setIsEditing(false);
        setNotification({
            visible: true,
            message: "Profiliniz güncellendi.",
            type: 'success'
        });
    };

    const handleCancel = () => {
        setIsEditing(false);
        setName(userProfile?.name || '');
        setPhotoUri(userProfile?.photoUri || null);
        setSavedPartners(userProfile?.savedPartners || []);
    };

    const pickImage = async () => {
        // No permissions request is necessary for launching the image library
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setPhotoUri(result.assets[0].uri);
        }
    };

    const removePhoto = () => {
        setPhotoUri(null);
    };

    const savePartner = (partnerName) => {
        if (!savedPartners.includes(partnerName)) {
            const newPartners = [...savedPartners, partnerName];
            setSavedPartners(newPartners);
            onSaveProfile({ name, photoUri, savedPartners: newPartners }); // Save immediately
            setNotification({
                visible: true,
                message: `${partnerName} eş listenize eklendi.`,
                type: 'success'
            });
        }
    };

    const removePartner = (partnerName) => {
        const newPartners = savedPartners.filter(p => p !== partnerName);
        setSavedPartners(newPartners);
        onSaveProfile({ name, photoUri, savedPartners: newPartners });
    };

    const calculatePartnerStats = (partnerName) => {
        const games = gameHistory.paired || [];

        // Filter games where the partner played (as either player 1 or player 2)
        const relevantGames = games.filter(g =>
            g.player1Name === partnerName || g.player2Name === partnerName
        );

        let wins = 0;
        let losses = 0;
        let draws = 0;

        relevantGames.forEach(g => {
            if (g.winner === 'Berabere') {
                draws++;
            } else if (g.winner.includes(name)) {
                // If the winner string contains the user's name (e.g. "Semiha ve Yağız"), count as win
                wins++;
            } else if (g.winner === partnerName) {
                // If the partner won and it doesn't include our name, it's a loss
                losses++;
            } else {
                // Fallback: if we are here, someone else won.
                // If the partner name also includes our name (e.g. we saved "Semiha ve Yağız" as partner),
                // and the winner was "Mehmet", then it's a loss.
                losses++;
            }
        });

        const total = wins + losses + draws;
        const percentage = total > 0 ? Math.round((wins / total) * 100) : 0;

        return { total, wins, losses, draws, percentage };
    };

    const calculateSingleGameStats = () => {
        const games = gameHistory.single || [];
        let wins = 0;
        let losses = 0;
        let total = games.length;

        const currentName = name ? name.trim().toLowerCase() : '';

        games.forEach(g => {
            let isWin = false;

            // 1. Check explicit keys (new system)
            if (g.winnersKeys && Array.isArray(g.winnersKeys)) {
                if (g.winnersKeys.includes('p1')) {
                    isWin = true;
                }
            }
            // 2. Fallback to name matching (old system or if keys missing)
            else {
                const winnerName = g.winner ? g.winner.toLowerCase() : '';
                if (currentName && winnerName.includes(currentName)) {
                    isWin = true;
                } else if (winnerName.includes('siz')) {
                    isWin = true;
                }
            }

            if (isWin) wins++;
            else losses++;
        });

        const percentage = total > 0 ? Math.round((wins / total) * 100) : 0;
        return { total, wins, losses, percentage };
    };

    const renderSingleGameStatCard = () => {
        const stats = calculateSingleGameStats();
        return (
            <View style={styles.statCard}>
                <View style={styles.statHeader}>
                    <Text style={styles.statTitle}>TEKLİ OYUN İSTATİSTİKLERİ</Text>
                </View>
                <View style={styles.statBody}>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>Oyun:</Text>
                        <Text style={styles.statValue}>{stats.total}</Text>
                    </View>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>❌ (Mağlubiyet):</Text>
                        <Text style={styles.statValue}>{stats.losses}</Text>
                    </View>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>✅ (Galibiyet):</Text>
                        <Text style={styles.statValue}>{stats.wins}</Text>
                    </View>
                    <View style={styles.statFooter}>
                        <Text style={styles.statPercentageLabel}>Kazanma Yüzdesi:</Text>
                        <Text style={styles.statPercentageValue}>%{stats.percentage}</Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderPartnerStatCard = (partnerName) => {
        const stats = calculatePartnerStats(partnerName);
        return (
            <TouchableOpacity key={partnerName} style={styles.statCard} onPress={() => setSelectedPartner(partnerName)}>
                <View style={styles.statHeader}>
                    <Text style={styles.statTitle}>{name} - {partnerName}</Text>
                    <TouchableOpacity onPress={() => removePartner(partnerName)} style={styles.removePartnerButton}>
                        <Text style={styles.removePartnerButtonText}>✕</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.statBody}>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>Oyun:</Text>
                        <Text style={styles.statValue}>{stats.total}</Text>
                    </View>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>❌ (Mağlubiyet):</Text>
                        <Text style={styles.statValue}>{stats.losses}</Text>
                    </View>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>✅ (Galibiyet):</Text>
                        <Text style={styles.statValue}>{stats.wins}</Text>
                    </View>
                    <View style={styles.statFooter}>
                        <Text style={styles.statPercentageLabel}>Kazanma Yüzdesi:</Text>
                        <Text style={styles.statPercentageValue}>%{stats.percentage}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const deleteGame = (index) => {
        Alert.alert(
            "Oyunu Sil",
            "Bu oyunu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.",
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Sil",
                    style: "destructive",
                    onPress: () => {
                        const currentList = activeTab === 'single' ? gameHistory.single : gameHistory.paired;
                        // The list is displayed in reverse, so we need to find the actual index
                        // Display index 0 is the last item in the array
                        const actualIndex = currentList.length - 1 - index;

                        const newList = [...currentList];
                        newList.splice(actualIndex, 1);

                        const newHistory = {
                            ...gameHistory,
                            [activeTab]: newList
                        };

                        onUpdateHistory(newHistory);
                    }
                }
            ]
        );
    };

    const handleResetProfile = () => {
        Alert.alert(
            "Profili Sıfırla",
            "Tüm verileriniz kalıcı olarak silinecek ve uygulama varsayılan ayarlara dönecek. Emin misiniz?",
            [
                { text: "Vazgeç", style: "cancel" },
                {
                    text: "Sıfırla",
                    style: "destructive",
                    onPress: async () => {
                        await clearAllData();
                        onSaveProfile(null);
                        onUpdateHistory({ single: [], paired: [] });
                        Alert.alert("Başarılı", "Profiliniz sıfırlandı.");
                    }
                }
            ]
        );
    };

    const [selectedGame, setSelectedGame] = useState(null);

    const [selectedPartner, setSelectedPartner] = useState(null);

    const renderPartnerHistoryModal = () => {
        if (!selectedPartner) return null;

        const games = gameHistory.paired || [];
        const partnerGames = games.filter(g =>
            g.player1Name === selectedPartner || g.player2Name === selectedPartner
        ).reverse(); // Show newest first

        return (
            <Modal
                visible={!!selectedPartner}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setSelectedPartner(null)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{selectedPartner} ile Oyunlar</Text>
                            <TouchableOpacity onPress={() => setSelectedPartner(null)} style={styles.closeButton}>
                                <Text style={styles.closeButtonText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            {partnerGames.length > 0 ? (
                                partnerGames.map((game, index) => renderHistoryItem(game, index, true))
                            ) : (
                                <Text style={styles.noDetailsText}>Bu eş ile oynanmış oyun bulunamadı.</Text>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        );
    };

    const renderGameDetailsModal = () => {
        if (!selectedGame) return null;

        const isSingle = activeTab === 'single';
        const history = selectedGame.history || [];

        // Calculate summary stats for Single Game
        // Calculate summary stats for Single Game
        let summaryView = null;
        // Summary view removed as per user request
        // if (isSingle && selectedGame.totalHands) { ... }

        return (
            <Modal
                visible={!!selectedGame}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setSelectedGame(null)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Oyun Detayları</Text>
                            <TouchableOpacity onPress={() => setSelectedGame(null)} style={styles.closeButton}>
                                <Text style={styles.closeButtonText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            {/* {summaryView} */}
                            {history.length > 0 ? (
                                history.map((hand, index) => (
                                    <View key={index} style={styles.handItem}>
                                        <Text style={styles.handTitle}>{hand.handNumber}. El</Text>
                                        {isSingle ? (
                                            <View>
                                                <Text style={styles.handScoreText}>{selectedGame.players?.p1 || 'Oyuncu 1'}: {hand.totals.p1}</Text>
                                                <Text style={styles.handScoreText}>{selectedGame.players?.p2 || 'Oyuncu 2'}: {hand.totals.p2}</Text>
                                                <Text style={styles.handScoreText}>{selectedGame.players?.p3 || 'Oyuncu 3'}: {hand.totals.p3}</Text>
                                                <Text style={styles.handScoreText}>{selectedGame.players?.p4 || 'Oyuncu 4'}: {hand.totals.p4}</Text>
                                            </View>
                                        ) : (
                                            <View>
                                                <Text style={styles.handScoreText}>{selectedGame.player1Name || 'Oyuncu 1'}: {hand.totals.p1}</Text>
                                                <Text style={styles.handScoreText}>{selectedGame.player2Name || 'Oyuncu 2'}: {hand.totals.p2}</Text>
                                            </View>
                                        )}
                                    </View>
                                ))
                            ) : (
                                <Text style={styles.noDetailsText}>Bu oyun için detaylı geçmiş bulunamadı.</Text>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        );
    };

    const renderHistoryItem = (game, index, isModal = false) => {
        const date = new Date(game.timestamp).toLocaleDateString('tr-TR');
        const time = new Date(game.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

        // Determine opponent name for Paired Game
        let opponentName = null;
        if (activeTab === 'paired') {
            opponentName = game.player2Name || 'Oyuncu 2';
        }

        let scoreDisplay = null;
        if (activeTab === 'single') {
            // Always use the detailed view, falling back to defaults if players data is missing
            const p1Name = game.players?.p1 || name || 'Siz'; // Use profile name as fallback for P1
            const p2Name = game.players?.p2 || 'Oyuncu 2';
            const p3Name = game.players?.p3 || 'Oyuncu 3';
            const p4Name = game.players?.p4 || 'Oyuncu 4';

            scoreDisplay = (
                <View>
                    <Text style={styles.scoreRowText}>{p1Name}: {game.scores[0]}</Text>
                    <Text style={styles.scoreRowText}>{p2Name}: {game.scores[1]}</Text>
                    <Text style={styles.scoreRowText}>{p3Name}: {game.scores[2]}</Text>
                    <Text style={styles.scoreRowText}>{p4Name}: {game.scores[3]}</Text>
                </View>
            );
        } else {
            // Paired Game
            scoreDisplay = (
                <View>
                    <Text style={styles.scoreRowText}>{game.player1Name || 'Oyuncu 1'}: {game.score1}</Text>
                    <Text style={styles.scoreRowText}>{game.player2Name || 'Oyuncu 2'}: {game.score2}</Text>
                </View>
            );
        }

        return (
            <TouchableOpacity key={index} style={styles.historyItem} onPress={() => setSelectedGame(game)}>
                <View style={styles.historyHeader}>
                    <Text style={styles.historyDate}>{date} - {time}</Text>
                    {!isModal && (
                        <TouchableOpacity onPress={() => deleteGame(index)} style={styles.deleteButton}>
                            <MaterialIcons name="delete" size={24} color="#999" />
                        </TouchableOpacity>
                    )}
                </View>
                <View style={styles.historyRow}>
                    <Text style={styles.historyWinner}>Kazanan: {game.winner}</Text>
                </View>
                <View style={styles.historyDetails}>
                    {scoreDisplay}

                    {activeTab === 'paired' && (
                        <>
                            {game.player1Name && (
                                <View style={styles.partnerActionContainer}>
                                    <Text style={styles.partnerName}>Takım 1: {game.player1Name}</Text>
                                    {!savedPartners.includes(game.player1Name) && (
                                        <TouchableOpacity style={styles.addPartnerButton} onPress={() => savePartner(game.player1Name)}>
                                            <Text style={styles.addPartnerButtonText}>+ Eş Ekle</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )}
                            {opponentName && (
                                <View style={styles.partnerActionContainer}>
                                    <Text style={styles.partnerName}>Takım 2: {opponentName}</Text>
                                    {!savedPartners.includes(opponentName) && (
                                        <TouchableOpacity style={styles.addPartnerButton} onPress={() => savePartner(opponentName)}>
                                            <Text style={styles.addPartnerButtonText}>+ Eş Ekle</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )}
                        </>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    const currentHistory = activeTab === 'single' ? gameHistory.single : gameHistory.paired;

    // Default image if no photoUri is set
    const displayPhotoUri = photoUri || 'https://randomuser.me/api/portraits/lego/1.jpg';

    return (
        <PaperBackground>
            <SafeAreaView style={styles.safeArea}>
                <ToastNotification
                    visible={notification.visible}
                    message={notification.message}
                    type={notification.type}
                    onHide={() => setNotification(prev => ({ ...prev, visible: false }))}
                />
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Text style={styles.backButtonText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>PROFİL</Text>
                    <View style={{ width: 30 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {renderGameDetailsModal()}
                    {renderPartnerHistoryModal()}
                    {/* Profile Section */}
                    <View style={styles.profileSection}>
                        <View style={styles.imageContainer}>
                            {photoUri ? (
                                <Image source={{ uri: photoUri }} style={styles.profileImage} />
                            ) : (
                                <View style={[styles.profileImage, styles.placeholderImage]}>
                                    <Text style={styles.placeholderText}>{name ? name.charAt(0).toUpperCase() : '?'}</Text>
                                </View>
                            )}

                            {isEditing && (
                                <View style={styles.editPhotoButtons}>
                                    <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
                                        <Text style={styles.photoButtonText}>Fotoğraf Seç</Text>
                                    </TouchableOpacity>
                                    {photoUri && (
                                        <TouchableOpacity style={[styles.photoButton, styles.removeButton]} onPress={removePhoto}>
                                            <Text style={[styles.photoButtonText, styles.removeButtonText]}>Kaldır</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )}
                        </View>

                        {isEditing ? (
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>İsim:</Text>
                                <TextInput
                                    style={styles.input}
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="İsminizi girin"
                                />
                                <View style={styles.actionButtons}>
                                    <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={handleCancel}>
                                        <Text style={styles.cancelButtonText}>İptal</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.actionButton, styles.saveButton]} onPress={handleSave}>
                                        <Text style={styles.saveButtonText}>Kaydet</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <View style={styles.infoContainer}>
                                <Text style={styles.profileName}>{name || 'İsimsiz Kullanıcı'}</Text>
                                <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
                                    <Text style={styles.editButtonText}>Profili Düzenle</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>

                    {/* Partner Statistics Section */}
                    {activeTab === 'paired' && savedPartners.length > 0 && (
                        <View style={styles.statsSection}>
                            <Text style={styles.sectionTitle}>EŞ İSTATİSTİKLERİ</Text>
                            {savedPartners.map(partner => renderPartnerStatCard(partner))}
                        </View>
                    )}

                    {/* Single Game Statistics Section */}
                    {activeTab === 'single' && (
                        <View style={styles.statsSection}>
                            {renderSingleGameStatCard()}
                        </View>
                    )}

                    {/* History Section */}
                    <View style={styles.historySection}>
                        <Text style={styles.sectionTitle}>OYUN GEÇMİŞİ</Text>

                        <View style={styles.tabs}>
                            <TouchableOpacity
                                style={[styles.tab, activeTab === 'single' && styles.activeTab]}
                                onPress={() => setActiveTab('single')}
                            >
                                <Text style={[styles.tabText, activeTab === 'single' && styles.activeTabText]}>Tekli Oyun</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.tab, activeTab === 'paired' && styles.activeTab]}
                                onPress={() => setActiveTab('paired')}
                            >
                                <Text style={[styles.tabText, activeTab === 'paired' && styles.activeTabText]}>Eşli Oyun</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.historyList}>
                            {currentHistory && currentHistory.length > 0 ? (
                                currentHistory.slice().reverse().map((game, index) => renderHistoryItem(game, index))
                            ) : (
                                <Text style={styles.noHistoryText}>Henüz oyun oynanmadı.</Text>
                            )}
                        </View>
                    </View>

                    {/* Reset Profile Section */}
                    <View style={styles.resetContainer}>
                        <TouchableOpacity style={styles.resetButton} onPress={handleResetProfile}>
                            <Text style={styles.resetButtonText}>Profili Sıfırla</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </PaperBackground>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1 },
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
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        fontFamily: 'OpenSans_700Bold',
        letterSpacing: 1,
    },
    scrollContent: { padding: 20 },
    profileSection: {
        alignItems: 'center',
        marginBottom: 30,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        borderStyle: 'dashed',
    },
    imageContainer: {
        alignItems: 'center',
        marginBottom: 15,
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: '#fff',
        marginBottom: 10,
        backgroundColor: '#ddd',
    },
    placeholderImage: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#e1e1e1',
    },
    placeholderText: {
        fontSize: 50,
        fontWeight: 'bold',
        color: '#888',
    },
    editPhotoButtons: {
        flexDirection: 'row',
        marginTop: 10,
    },
    photoButton: {
        backgroundColor: '#4a90e2',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 15,
        marginHorizontal: 5,
    },
    removeButton: {
        backgroundColor: '#e74c3c',
    },
    photoButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    removeButtonText: {
        color: '#fff',
    },
    infoContainer: {
        alignItems: 'center',
        width: '100%',
    },
    profileName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        fontFamily: 'OpenSans_700Bold',
    },
    editButton: {
        borderWidth: 1,
        borderColor: '#4a90e2',
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
    },
    editButtonText: {
        color: '#4a90e2',
        fontWeight: 'bold',
    },
    inputContainer: {
        width: '100%',
        alignItems: 'center',
    },
    label: {
        fontSize: 14,
        color: '#555',
        marginBottom: 5,
        fontWeight: 'bold',
        alignSelf: 'flex-start',
        marginLeft: '10%',
    },
    input: {
        borderWidth: 1,
        borderColor: '#999',
        borderRadius: 8,
        padding: 10,
        fontSize: 16,
        backgroundColor: 'rgba(255,255,255,0.5)',
        fontFamily: 'OpenSans_400Regular',
        width: '80%',
        marginBottom: 20,
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '80%',
    },
    actionButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 20,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    saveButton: {
        backgroundColor: '#2ecc71',
    },
    cancelButton: {
        backgroundColor: '#95a5a6',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    cancelButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    statsSection: {
        marginBottom: 20,
    },
    statCard: {
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderRadius: 10,
        padding: 15,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#eee',
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 5,
    },
    statTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    removeStatText: {
        fontSize: 18,
        color: '#999',
        padding: 5,
    },
    statBody: {
        paddingHorizontal: 5,
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    statLabel: {
        color: '#666',
        fontSize: 14,
    },
    statValue: {
        fontWeight: 'bold',
        color: '#333',
        fontSize: 14,
    },
    statFooter: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statPercentageLabel: {
        fontWeight: 'bold',
        color: '#333',
    },
    statPercentageValue: {
        fontWeight: 'bold',
        color: '#2ecc71',
        fontSize: 16,
    },
    historySection: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        textAlign: 'center',
    },
    tabs: {
        flexDirection: 'row',
        marginBottom: 15,
        backgroundColor: '#ddd',
        borderRadius: 10,
        padding: 2,
    },
    tab: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
    },
    tabText: {
        color: '#555',
        fontWeight: 'bold',
    },
    activeTabText: {
        color: '#333',
    },
    historyList: {
        marginTop: 5,
    },
    historyItem: {
        backgroundColor: 'rgba(255,255,255,0.6)',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#eee',
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    deleteButton: {
        padding: 5,
    },
    deleteButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    historyRow: {
        marginBottom: 5,
    },
    historyDate: {
        fontSize: 12,
        color: '#888',
    },
    historyWinner: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#2ecc71',
    },
    historyDetails: {
        marginTop: 5,
    },
    historyScore: {
        fontSize: 16,
        color: '#333',
        fontFamily: 'OpenSans_400Regular',
    },
    scoreRowText: {
        fontSize: 14,
        color: '#333',
        fontFamily: 'OpenSans_400Regular',
        marginBottom: 2,
    },
    partnerActionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    partnerName: {
        fontSize: 14,
        color: '#555',
        fontStyle: 'italic',
    },
    addPartnerButton: {
        backgroundColor: '#4a90e2',
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 12,
    },
    addPartnerButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    noHistoryText: {
        textAlign: 'center',
        color: '#888',
        fontStyle: 'italic',
        marginTop: 20,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        width: '90%',
        maxHeight: '80%',
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 20,
        elevation: 5,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 10,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    closeButton: {
        padding: 5,
    },
    closeButtonText: {
        fontSize: 20,
        color: '#999',
    },
    modalBody: {
        flexGrow: 0,
    },
    handItem: {
        backgroundColor: '#f9f9f9',
        padding: 10,
        borderRadius: 8,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#eee',
    },
    handTitle: {
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#555',
    },
    handScoreText: {
        fontSize: 14,
        color: '#333',
        fontFamily: 'OpenSans_400Regular',
    },
    noDetailsText: {
        textAlign: 'center',
        color: '#999',
        fontStyle: 'italic',
        marginTop: 20,
    },
    summaryContainer: {
        backgroundColor: '#f0f8ff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#d1e9ff',
    },
    summaryTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#007bff',
        marginBottom: 10,
        textAlign: 'center',
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    summaryLabel: {
        fontSize: 14,
        color: '#555',
        fontWeight: '600',
    },
    summaryValue: {
        fontSize: 14,
        color: '#333',
        fontWeight: 'bold',
    },
    resetContainer: {
        marginTop: 30,
        marginBottom: 20,
        alignItems: 'center',
    },
    resetButton: {
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: '#e74c3c',
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
    },
    resetButtonText: {
        color: '#e74c3c',
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default Profile;

