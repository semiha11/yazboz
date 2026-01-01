# 🎲 Yazboz - Oyun Skor Takip Uygulaması

<p align="center">
  <img src="./assets/icon.png" alt="Yazboz Logo" width="120" height="120">
</p>

<p align="center">
  <strong>Mobil oyun skor takip uygulaması</strong><br>
  Tekli ve eşli oyun modları ile kolay puan takibi
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.81.5-61DAFB?logo=react" alt="React Native">
  <img src="https://img.shields.io/badge/Expo-54.0-000020?logo=expo" alt="Expo">
  <img src="https://img.shields.io/badge/Platform-iOS%20%7C%20Android%20%7C%20Web-lightgrey" alt="Platform">
</p>

---

## 📖 Hakkında

**Yazboz**, masa oyunları (özellikle Okey, 101 vb.) için tasarlanmış modern ve kullanımı kolay bir skor takip uygulamasıdır. Kağıt-kalem yerine dijital bir deneyim sunarak oyun skorlarınızı kolayca yönetmenizi sağlar.

## 📱 Ekran Görüntüleri

<p align="center">
  <img src="./docs/IMG_8707.PNG" width="180" alt="Ana Ekran">
  <img src="./docs/IMG_8708.PNG" width="180" alt="Oyun Seçimi">
  <img src="./docs/IMG_8709.PNG" width="180" alt="Tekli Oyun">
  <img src="./docs/IMG_8710.PNG" width="180" alt="Eşli Oyun">
  <img src="./docs/IMG_8711.PNG" width="180" alt="Profil">
</p>

## ✨ Özellikler

- 👤 **Tekli Oyun Modu** - 4 kişilik bireysel oyunlar için
- 👥 **Eşli Oyun Modu** - 2 takımlı, ortak puanlı oyunlar için
- 📊 **Anlık Skor Takibi** - Gerçek zamanlı puan hesaplama
- 👤 **Profil Yönetimi** - Kişiselleştirilmiş kullanıcı profilleri
- 🔊 **Ses Efektleri** - Etkileşimli ses bildirimleri
- 📱 **Modern Arayüz** - Kağıt dokusu temalı şık tasarım

## 🚀 Kurulum

### Gereksinimler

- Node.js (v18 veya üzeri)
- npm veya yarn
- Expo CLI
- iOS Simulator (macOS) veya Android Emulator

### Adımlar

1. **Projeyi klonlayın:**
   ```bash
   git clone https://github.com/kullaniciadi/yazboz.git
   cd yazboz
   ```

2. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **Uygulamayı başlatın:**
   ```bash
   npm start
   ```

4. **Platformunuzu seçin:**
   ```bash
   # iOS için
   npm run ios
   
   # Android için
   npm run android
   
   # Web için
   npm run web
   ```

## 📁 Proje Yapısı

```
yazboz/
├── App.js                 # Ana uygulama bileşeni
├── app.json              # Expo yapılandırması
├── package.json          # Bağımlılıklar
├── assets/               # Görseller ve ikonlar
│   ├── icon.png
│   ├── splash-icon.png
│   └── ...
└── src/
    ├── components/       # Yeniden kullanılabilir bileşenler
    ├── constants/        # Sabit değerler
    ├── screens/          # Uygulama ekranları
    │   ├── GameSelection.js
    │   ├── SingleGame.js
    │   ├── PairedGame.js
    │   └── Profile.js
    ├── styles/           # Stil dosyaları
    └── utils/            # Yardımcı fonksiyonlar
        └── SoundUtils.js
```

## 🎮 Kullanım

1. **Uygulamayı açın** ve profilinizi oluşturun
2. **Oyun türü seçin:**
   - **Tekli Oyun:** 4 oyuncu, herkes kendi puanını toplar
   - **Eşli Oyun:** 2 takım, ortak puanlama sistemi
3. **Puanları girin** ve oyun bittiğinde sonuçları görüntüleyin

## 🛠️ Teknolojiler

| Teknoloji | Açıklama |
|-----------|----------|
| [React Native](https://reactnative.dev/) | Mobil uygulama geliştirme framework'ü |
| [Expo](https://expo.dev/) | React Native geliştirme platformu |
| [React Navigation](https://reactnavigation.org/) | Ekran navigasyonu |
| [Expo AV](https://docs.expo.dev/versions/latest/sdk/av/) | Ses efektleri |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Yerel veri depolama |

## 📄 Lisans

Bu proje MIT Lisansı altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

Katkılarınızı memnuniyetle karşılıyoruz! Lütfen bir pull request göndermeden önce issue açın.

1. Projeyi fork edin
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`)
4. Branch'inizi push edin (`git push origin feature/yeni-ozellik`)
5. Pull Request açın

---

<p align="center">
  Made with ❤️ by Semih Ağokmen
</p>
