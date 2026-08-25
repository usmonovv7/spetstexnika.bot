/**
 * Telegram Bot API Integration for Volvo Excavator Rental Platform
 * Bot Token: 8617867629:AAELbL41SCBj2GSVOM-2x6uWvWb1FMrFhow
 * Target Chat/User ID: 5891762482
 */

const TELEGRAM_CONFIG = {
    botToken: '8617867629:AAELbL41SCBj2GSVOM-2x6uWvWb1FMrFhow',
    chatId: '5891762482'
};

function escapeHTML(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

/**
 * Send HTML formatted message to Telegram Bot with fallback retry
 * @param {string} textMessage - HTML formatted message string
 * @returns {Promise<boolean>}
 */
async function sendTelegramMessage(textMessage) {
    const endpoint = `https://api.telegram.org/bot${TELEGRAM_CONFIG.botToken}/sendMessage`;
    
    // Attempt 1: Send with HTML parse mode
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CONFIG.chatId,
                text: textMessage,
                parse_mode: 'HTML'
            })
        });

        const data = await response.json();
        if (data.ok) {
            showToast('✅ Buyurtmangiz Telegram botga muvaffaqiyatli yuborildi!', 'success');
            return true;
        } else {
            console.warn('Telegram HTML parse warning, retrying plain text:', data);
            
            // Attempt 2: Strip HTML tags and send as Plain Text if HTML parsing failed
            const plainText = textMessage.replace(/<[^>]*>/g, '');
            const fallbackResp = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: TELEGRAM_CONFIG.chatId,
                    text: plainText
                })
            });

            const fallbackData = await fallbackResp.json();
            if (fallbackData.ok) {
                showToast('✅ Buyurtmangiz Telegram botga yuborildi!', 'success');
                return true;
            } else {
                console.error('Telegram API error:', fallbackData);
                showToast('⚠️ Telegramga yuborishda xatolik: ' + (fallbackData.description || ''), 'error');
                return false;
            }
        }
    } catch (err) {
        console.error('Network error sending Telegram message:', err);
        showToast('⚠️ Tarmoq xatoligi! Iltimos qayta urinib ko\'ring.', 'error');
        return false;
    }
}

/**
 * Toast Notification Helper
 */
function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    if (type === 'error') {
        toast.style.borderLeftColor = '#ba1a1a';
    }

    toast.innerHTML = `
        <span class="material-symbols-outlined">${type === 'error' ? 'error' : 'check_circle'}</span>
        <div class="font-medium text-sm">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4500);
}

/**
 * Send Quick Search / Consultation Form
 */
async function submitQuickForm(event) {
    if (event) event.preventDefault();
    
    const nameInput = document.getElementById('quick-name');
    const phoneInput = document.getElementById('quick-phone');
    const typeInput = document.getElementById('quick-type');
    const commentInput = document.getElementById('quick-comment');

    const name = nameInput ? nameInput.value.trim() : 'Mijoz';
    const phone = phoneInput ? phoneInput.value.trim() : 'Kiritilmagan';
    const type = typeInput ? typeInput.value : 'Barchasi';
    const comment = commentInput ? commentInput.value.trim() : '-';

    if (!phone || phone.length < 5) {
        showToast('Iltimos, telefon raqamingizni kiriting!', 'error');
        return;
    }

    const message = `
🚜 <b>TEZKOR MASLAHAT SO'ROVI</b>
━━━━━━━━━━━━━━━━━━━━━━
👤 <b>Ism:</b> ${escapeHTML(name)}
📱 <b>Telefon:</b> ${escapeHTML(phone)}
🛠 <b>Texnika turi:</b> ${escapeHTML(type)}
📝 <b>Izoh:</b> ${escapeHTML(comment)}
⏰ <b>Sana:</b> ${new Date().toLocaleString('uz-UZ')}
🌐 <b>Manbaa:</b> Volvo Rent Web Portal
    `.trim();

    const btn = event ? event.target.querySelector('button[type="submit"]') : null;
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="material-symbols-outlined animate-spin">refresh</span> Yuborilmoqda...';
    }

    const success = await sendTelegramMessage(message);

    if (btn) {
        btn.disabled = false;
        btn.innerHTML = 'Maslahat Olish';
    }

    if (success) {
        if (nameInput) nameInput.value = '';
        if (phoneInput) phoneInput.value = '';
        if (commentInput) commentInput.value = '';
        closeAllModals();
        showSuccessModal('Rahmat! Tez orada siz bilan bog\'lanamiz.');
    }
}

/**
 * Send Full Rental Calculator Quote to Telegram
 */
async function submitCalculatorQuote(quoteData) {
    const message = `
💰 <b>HISOB-KITOB BUYURTMASI (KALKULYATOR)</b>
━━━━━━━━━━━━━━━━━━━━━━
🚜 <b>Model:</b> ${escapeHTML(quoteData.modelName)} (${escapeHTML(quoteData.type)})
📅 <b>Muddati:</b> ${quoteData.days} kun (${quoteData.rateType})
🚚 <b>Yetkazish masofasi:</b> ${quoteData.distance} km
🚛 <b>Tral xizmati:</b> ${quoteData.needTrailer ? 'HA (Lowbed Tral)' : 'YO\'Q (O\'zi boradi)'}
👨‍✈️ <b>Operator:</b> ${quoteData.withOperator ? 'Operator bilan' : 'Operatorsiz'}
⛽️ <b>Yoqilg'i:</b> ${quoteData.withFuel ? 'Yoqilg\'i bilan' : 'Yoqilg\'isiz'}
--------------------------------------
💵 <b>Kunlik stavka:</b> ${quoteData.dailyRateFormatted} UZS
🚚 <b>Logistika narxi:</b> ${quoteData.logisticsFeeFormatted} UZS
🏷 <b>Chegirma:</b> ${quoteData.discountPercent}%
💰 <b>JAMI SMETA:</b> <b>${quoteData.totalPriceFormatted} UZS</b>
━━━━━━━━━━━━━━━━━━━━━━
👤 <b>Mijoz nomi:</b> ${escapeHTML(quoteData.clientName || 'Kiritilmagan')}
📱 <b>Telefon:</b> ${escapeHTML(quoteData.clientPhone || 'Kiritilmagan')}
📍 <b>Obyekt manzili:</b> ${escapeHTML(quoteData.location || 'Kiritilmagan')}
    `.trim();

    return await sendTelegramMessage(message);
}

/**
 * Send Heavy Logistics Booking Request
 */
async function submitLogisticsBooking(event) {
    if (event) event.preventDefault();

    const fromCity = document.getElementById('log-from')?.value || 'Toshkent';
    const toCity = document.getElementById('log-to')?.value || 'Samarqand';
    const weight = document.getElementById('log-weight')?.value || '30t';
    const equipment = document.getElementById('log-equipment')?.value || 'Ekskavator';
    const phone = document.getElementById('log-phone')?.value || '';
    const name = document.getElementById('log-name')?.value || 'Mijoz';

    if (!phone || phone.length < 5) {
        showToast('Iltimos, telefon raqamingizni kiriting!', 'error');
        return;
    }

    const message = `
🚚 <b>OG'IR YUK TASHISH (LOGISTIKA) BUYURTMASI</b>
━━━━━━━━━━━━━━━━━━━━━━
📍 <b>Yo'nalish:</b> ${escapeHTML(fromCity)} ➔ ${escapeHTML(toCity)}
🚜 <b>Yuk turi:</b> ${escapeHTML(equipment)}
⚖️ <b>Vazni / Og'irligi:</b> ${escapeHTML(weight)}
👤 <b>Buyurtmachi:</b> ${escapeHTML(name)}
📱 <b>Telefon:</b> ${escapeHTML(phone)}
⏰ <b>Vaqti:</b> ${new Date().toLocaleString('uz-UZ')}
    `.trim();

    const btn = event ? event.target.querySelector('button[type="submit"]') : null;
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = 'Yuborilmoqda...';
    }

    const success = await sendTelegramMessage(message);

    if (btn) {
        btn.disabled = false;
        btn.innerHTML = 'Tral Buyurtma Qilish';
    }

    if (success) {
        showSuccessModal('Logistika so\'rovingiz qabul qilindi. Operatorimiz Marshrut va Tral narxini aniqlashtirib qo\'ng\'iroq qiladi!');
    }
}

/**
 * Modal Dialog Helpers
 */
function showSuccessModal(customText) {
    let modal = document.getElementById('success-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'success-modal';
        modal.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4';
        modal.innerHTML = `
            <div class="bg-surface-container-lowest border-2 border-primary-container p-8 rounded-lg max-w-md w-full text-center hard-shadow-dark relative animate-bounceIn">
                <div class="w-16 h-16 bg-primary-container text-on-surface rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
                    ✓
                </div>
                <h3 class="font-headline-sm text-2xl font-bold text-on-surface mb-2">Buyurtma Qabul Qilindi!</h3>
                <p id="success-modal-text" class="text-on-surface-variant font-body-md mb-6">${customText || 'Tez orada operatorimiz siz bilan bog\'lanadi.'}</p>
                <button onclick="closeAllModals()" class="w-full bg-[#1a1a1a] text-white font-bold uppercase py-3 rounded hover:bg-primary hover:text-white transition-colors">
                    Tushunarli
                </button>
            </div>
        `;
        document.body.appendChild(modal);
    } else {
        document.getElementById('success-modal-text').innerText = customText;
        modal.classList.remove('hidden');
    }
}

function closeAllModals() {
    const modals = document.querySelectorAll('[id$="-modal"]');
    modals.forEach(m => m.classList.add('hidden'));
}
