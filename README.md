# Volvo Excavator Rental Platform (Spetstexnika.bor)

![Volvo Excavator Platform](assets/images/volvo_crawler.png)

A high-performance, responsive web application for heavy machinery rental and logistics platform built for the Uzbek market. Integrated with real-time price calculators, Lowbed trailer logistics estimation, and automated Telegram Bot API notifications.

---

## 🚜 Key Features

- **Excavator Fleet Catalog**: Complete specs and data sheets for Volvo EC60, EW145, EW160E, EC210, EC220D, EC300, and EC480 mining excavators.
- **Real-Time Price Calculator**:
  - Distance-based Lowbed trailer logistics calculation (0 - 500 km).
  - Flexible rental rates (Daily / Hourly / Monthly discounts up to 20%).
  - Fuel consumption estimation and trailer requirement alert badges.
- **Telegram Bot API Integration**:
  - Direct real-time order notifications sent to target Telegram admin/chat ID.
  - Automated HTML formatting, fallback retry, and instant 1-click submission.
- **Heavy Equipment Logistics**:
  - Specialized Lowbed trailer transport rules for crawler & heavy excavators (20t - 50t).
  - Oversize load escort & state permit guidelines.
- **Industrial Pro Design System**:
  - Custom color palette featuring Volvo Yellow (`#FFB400`), Charcoal (`#1A1A1A`), and technical monospace fonts (`JetBrains Mono`).

---

## 📁 Project Structure

```
volvo_excavator_platform/
├── index.html            # Main Homepage
├── katalog.html          # Excavator Catalog & Real-Time Price Calculator
├── logistika.html        # Heavy Logistics & Trailer Transport
├── biz-haqimizda.html    # Company Profile & Fleet Standards
├── design-system.html    # Design Tokens & Component Showcase
├── assets/
│   ├── css/
│   │   └── custom.css    # Custom Industrial Pro Design System rules
│   ├── js/
│   │   ├── app.js        # Mobile Navigation, i18n UZ/RU/EN, Spec Modal
│   │   ├── calculator.js # Real-time quote calculations & modal submission
│   │   └── telegram-bot.js # Telegram Bot API POST requests & toast notifications
│   └── images/           # High-resolution machinery photos & brand logos
└── README.md
```

---

## 🚀 Quick Start

1. Clone or download this repository.
2. Open `index.html` directly in any web browser or serve via HTTP:
   ```bash
   python -m http.server 8080
   ```
3. Open `http://localhost:8080` in your browser.

---

## 🤖 Telegram Bot Configuration

The platform uses Telegram Bot API for order notifications:
- **Bot Token**: `8617867629:AAELbL41SCBj2GSVOM-2x6uWvWb1FMrFhow`
- **Target Chat ID**: `5891762482`

To customize the bot token or target admin chat ID, edit `assets/js/telegram-bot.js`:
```javascript
const TELEGRAM_CONFIG = {
    botToken: 'YOUR_TELEGRAM_BOT_TOKEN',
    chatId: 'YOUR_TELEGRAM_CHAT_ID'
};
```

---

## 🎨 Design System

Built according to the **Industrial Pro** visual guidelines:
- **Primary Accent**: `#FFB400` (Volvo Yellow)
- **Secondary / Surface Dark**: `#1A1A1A`
- **Body Font**: `Inter`
- **Specification Font**: `JetBrains Mono`

---

© 2026 Volvo Rent & Spetstexnika.bor. All rights reserved.
