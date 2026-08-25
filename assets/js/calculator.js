/**
 * Real-Time Calculator & Spec Data for Volvo Excavators
 */

const EXCAVATORS = {
    'volvo-ec60': {
        id: 'volvo-ec60',
        name: 'Volvo EC60 Compact',
        type: 'Mini Gusenitsali',
        dailyRate: 1500000,
        hourlyRate: 180000,
        tonnage: 6,
        bucket: '0.25 m³',
        power: '55 HP',
        depth: '3.8 m',
        selfPropelled: false,
        image: 'assets/images/volvo_ec60.png'
    },
    'volvo-ew145': {
        id: 'volvo-ew145',
        name: 'Volvo EW145 Wheeled',
        type: 'G\'ildirakli',
        dailyRate: 2800000,
        hourlyRate: 330000,
        tonnage: 15,
        bucket: '0.75 m³',
        power: '140 HP',
        depth: '4.8 m',
        selfPropelled: true,
        image: 'assets/images/volvo_wheeled.png'
    },
    'volvo-ew160e': {
        id: 'volvo-ew160e',
        name: 'Volvo EW160E Industrial',
        type: 'G\'ildirakli',
        dailyRate: 3200000,
        hourlyRate: 380000,
        tonnage: 17,
        bucket: '0.85 m³',
        power: '154 HP',
        depth: '5.2 m',
        selfPropelled: true,
        image: 'assets/images/volvo_wheeled.png'
    },
    'volvo-ec210': {
        id: 'volvo-ec210',
        name: 'Volvo EC210 Prime',
        type: 'Gusenitsali',
        dailyRate: 3600000,
        hourlyRate: 420000,
        tonnage: 21,
        bucket: '1.10 m³',
        power: '165 HP',
        depth: '6.7 m',
        selfPropelled: false,
        image: 'assets/images/volvo_crawler.png'
    },
    'volvo-ec220d': {
        id: 'volvo-ec220d',
        name: 'Volvo EC220D Heavy',
        type: 'Gusenitsali',
        dailyRate: 4000000,
        hourlyRate: 460000,
        tonnage: 23,
        bucket: '1.25 m³',
        power: '174 HP',
        depth: '6.9 m',
        selfPropelled: false,
        image: 'assets/images/volvo_crawler.png'
    },
    'volvo-ec300': {
        id: 'volvo-ec300',
        name: 'Volvo EC300 Mining',
        type: 'Og\'ir Gusenitsali',
        dailyRate: 5500000,
        hourlyRate: 650000,
        tonnage: 30,
        bucket: '1.60 m³',
        power: '230 HP',
        depth: '7.3 m',
        selfPropelled: false,
        image: 'assets/images/volvo_crawler.png'
    },
    'volvo-ec480': {
        id: 'volvo-ec480',
        name: 'Volvo EC480 Heavy Mining',
        type: 'Kanyer Ekskavator',
        dailyRate: 8500000,
        hourlyRate: 980000,
        tonnage: 50,
        bucket: '2.80 m³',
        power: '375 HP',
        depth: '9.2 m',
        selfPropelled: false,
        image: 'assets/images/volvo_crawler.png'
    }
};

let currentCalc = {
    modelId: 'volvo-ec210',
    days: 5,
    distance: 25,
    rateType: 'daily',
    withOperator: true,
    withFuel: false
};

function formatUZS(num) {
    return new Intl.NumberFormat('uz-UZ').format(Math.round(num));
}

/**
 * Main Calculator Update Function
 */
function updateCalculatorUI() {
    const modelSelect = document.getElementById('calc-model');
    const daysInput = document.getElementById('calc-days');
    const daysVal = document.getElementById('calc-days-val');
    const distInput = document.getElementById('calc-dist');
    const distVal = document.getElementById('calc-dist-val');
    const rateTypeSelect = document.getElementById('calc-rate-type');
    const fuelCheckbox = document.getElementById('calc-fuel');

    if (modelSelect) currentCalc.modelId = modelSelect.value || 'volvo-ec210';
    if (daysInput) {
        currentCalc.days = parseInt(daysInput.value) || 1;
        if (daysVal) daysVal.innerText = currentCalc.days + (currentCalc.rateType === 'hourly' ? ' soat' : ' kun');
    }
    if (distInput) {
        currentCalc.distance = parseInt(distInput.value) || 0;
        if (distVal) distVal.innerText = currentCalc.distance + ' km';
    }
    if (rateTypeSelect) currentCalc.rateType = rateTypeSelect.value;
    if (fuelCheckbox) currentCalc.withFuel = fuelCheckbox.checked;

    const model = EXCAVATORS[currentCalc.modelId] || EXCAVATORS['volvo-ec210'];

    // Base equipment cost calculation
    let baseRate = (currentCalc.rateType === 'hourly') ? model.hourlyRate : model.dailyRate;
    let rawEquipmentTotal = baseRate * currentCalc.days;

    // Fuel cost if checked
    let fuelTotal = 0;
    if (currentCalc.withFuel) {
        fuelTotal = (currentCalc.rateType === 'hourly') ? (187500 * currentCalc.days) : (1500000 * currentCalc.days);
    }

    // Logistics calculation logic
    let logisticsFee = 0;
    let needTrailer = false;

    if (model.selfPropelled && currentCalc.distance <= 15) {
        logisticsFee = currentCalc.distance * 15000;
        needTrailer = false;
    } else {
        needTrailer = true;
        let baseTralFee = 600000 + (model.tonnage * 20000);
        let perKmFee = 22000 + (model.tonnage * 500);
        logisticsFee = baseTralFee + (currentCalc.distance * perKmFee);
    }

    // Period discount calculation
    let discountPercent = 0;
    if (currentCalc.rateType === 'daily') {
        if (currentCalc.days >= 30) discountPercent = 20;
        else if (currentCalc.days >= 15) discountPercent = 12;
        else if (currentCalc.days >= 7) discountPercent = 5;
    }

    let equipmentDiscounted = rawEquipmentTotal * (1 - discountPercent / 100);
    let grandTotal = equipmentDiscounted + fuelTotal + logisticsFee;

    // Update DOM displays
    const elEquipPrice = document.getElementById('calc-equip-price');
    const elLogisticsFee = document.getElementById('calc-logistics-fee');
    const elDiscount = document.getElementById('calc-discount');
    const elTotal = document.getElementById('calc-total');
    const elTrailerNotice = document.getElementById('calc-trailer-notice');
    const elModelImg = document.getElementById('calc-model-img');
    const elModelSpecs = document.getElementById('calc-model-specs');

    if (elEquipPrice) elEquipPrice.innerText = formatUZS(rawEquipmentTotal + fuelTotal) + ' UZS';
    if (elLogisticsFee) elLogisticsFee.innerText = formatUZS(logisticsFee) + ' UZS';
    if (elDiscount) elDiscount.innerText = discountPercent > 0 ? `-${discountPercent}% (${formatUZS(rawEquipmentTotal * discountPercent / 100)} UZS)` : '0%';
    if (elTotal) elTotal.innerText = formatUZS(grandTotal) + ' UZS';

    if (elModelImg) elModelImg.src = model.image;
    if (elModelSpecs) {
        elModelSpecs.innerHTML = `
            <div class="grid grid-cols-3 gap-2 text-center text-xs font-mono-spec">
                <div class="bg-surface-container p-2 rounded">
                    <span class="text-on-surface-variant block">Vazni</span>
                    <span class="font-bold text-on-surface">${model.tonnage} t</span>
                </div>
                <div class="bg-surface-container p-2 rounded">
                    <span class="text-on-surface-variant block">Paqir</span>
                    <span class="font-bold text-on-surface">${model.bucket}</span>
                </div>
                <div class="bg-surface-container p-2 rounded">
                    <span class="text-on-surface-variant block">Quvvat</span>
                    <span class="font-bold text-on-surface">${model.power}</span>
                </div>
            </div>
        `;
    }

    if (elTrailerNotice) {
        if (needTrailer) {
            elTrailerNotice.className = "p-3 bg-primary-fixed border border-primary-container rounded text-sm text-on-primary-container flex items-center gap-2 mt-3";
            elTrailerNotice.innerHTML = `
                <span class="material-symbols-outlined text-primary text-xl">local_shipping</span>
                <div>
                    <strong>Lowbed Tral Talab Qilinadi!</strong> ${model.name} (${model.tonnage}t) maxsus og'ir yuk trali bilan tashiladi.
                </div>
            `;
        } else {
            elTrailerNotice.className = "p-3 bg-surface-container border border-surface-container-high rounded text-sm text-on-surface-variant flex items-center gap-2 mt-3";
            elTrailerNotice.innerHTML = `
                <span class="material-symbols-outlined text-green-600 text-xl">check_circle</span>
                <div>
                    <strong>Mustaqil harakat!</strong> Masofa 15km dan kam bo'lgani uchun g'ildirakli texnika o'zi borishi mumkin.
                </div>
            `;
        }
    }

    // Attach computed quote payload to button
    const sendBtn = document.getElementById('calc-send-telegram');
    if (sendBtn) {
        sendBtn.onclick = () => {
            openOrderModalWithQuote({
                modelName: model.name,
                type: model.type,
                days: currentCalc.days,
                rateType: currentCalc.rateType === 'hourly' ? 'soat' : 'kun',
                distance: currentCalc.distance,
                needTrailer: needTrailer,
                withOperator: true,
                withFuel: currentCalc.withFuel,
                dailyRateFormatted: formatUZS(baseRate),
                logisticsFeeFormatted: formatUZS(logisticsFee),
                discountPercent: discountPercent,
                totalPriceFormatted: formatUZS(grandTotal)
            });
        };
    }
}

/**
 * Open Modal Dialog with Pre-filled Quote Data
 */
let pendingQuoteData = null;

function openOrderModalWithQuote(quoteData) {
    pendingQuoteData = quoteData;
    let modal = document.getElementById('order-modal');
    if (!modal) {
        createOrderModal();
        modal = document.getElementById('order-modal');
    }
    
    document.getElementById('modal-summary-model').innerText = quoteData.modelName;
    document.getElementById('modal-summary-days').innerText = `${quoteData.days} ${quoteData.rateType}`;
    document.getElementById('modal-summary-total').innerText = quoteData.totalPriceFormatted + ' UZS';
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        document.getElementById('modal-client-phone')?.focus();
    }, 100);
}

function createOrderModal() {
    const modal = document.createElement('div');
    modal.id = 'order-modal';
    modal.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 hidden';
    modal.innerHTML = `
        <div class="bg-surface-container-lowest border-2 border-primary-container rounded-lg max-w-lg w-full p-6 hard-shadow-dark relative animate-bounceIn">
            <button onclick="closeAllModals()" class="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface font-bold text-xl">✕</button>
            <h3 class="font-headline-sm text-2xl font-bold text-on-surface mb-1">Buyurtmani Tasdiqlash</h3>
            <p class="text-xs text-on-surface-variant mb-4">Hisoblangan smetangiz to'g'ridan-to'g'ri Telegram botimizga yuboriladi:</p>

            <div class="bg-surface-container p-4 rounded mb-4 text-xs font-mono-spec border border-outline-variant space-y-1.5">
                <div class="flex justify-between"><span>Texnika:</span><strong id="modal-summary-model" class="text-on-surface">-</strong></div>
                <div class="flex justify-between"><span>Muddati:</span><strong id="modal-summary-days" class="text-on-surface">-</strong></div>
                <div class="flex justify-between border-t border-outline-variant pt-1.5 text-sm"><span class="text-primary font-bold">Jami narx:</span><strong id="modal-summary-total" class="text-primary font-bold">-</strong></div>
            </div>

            <form onsubmit="handleModalOrderSubmit(event)" class="space-y-4">
                <div>
                    <label class="block text-xs font-mono-spec text-on-surface-variant mb-1 font-bold">Ismingiz / Kompaniya</label>
                    <input type="text" id="modal-client-name" placeholder="Masalan: Sardor" class="w-full border border-outline-variant rounded p-3 text-sm bg-surface">
                </div>
                <div>
                    <label class="block text-xs font-mono-spec text-on-surface-variant mb-1 font-bold">Telefon Raqamingiz (Bog'lanish uchun)</label>
                    <input type="tel" id="modal-client-phone" placeholder="+998 90 123 45 67" class="w-full border border-outline-variant rounded p-3 text-sm bg-surface font-mono-spec">
                </div>
                <div>
                    <label class="block text-xs font-mono-spec text-on-surface-variant mb-1 font-bold">Obyekt Joylashuvi (Viloyat / Tuman)</label>
                    <input type="text" id="modal-client-location" placeholder="Masalan: Toshkent vil., Chirchiq sh." class="w-full border border-outline-variant rounded p-3 text-sm bg-surface">
                </div>
                
                <div class="flex flex-col gap-2 pt-2">
                    <button type="submit" id="modal-submit-btn" class="w-full bg-primary-container text-[#1a1a1a] font-bold uppercase py-4 rounded hover:bg-primary-fixed-dim transition-colors hard-shadow-dark flex items-center justify-center gap-2 text-sm tracking-wider">
                        <span class="material-symbols-outlined">send</span> Telegram Botga Yuborish
                    </button>
                    <button type="button" onclick="instantSendQuoteToTelegram()" class="w-full bg-surface-container border border-outline-variant text-on-surface font-bold uppercase py-2.5 rounded hover:bg-outline-variant transition-colors text-xs flex items-center justify-center gap-2">
                        <span class="material-symbols-outlined text-sm">flash_on</span> Tezkor Yuborish (Telefon raqamsiz)
                    </button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
}

async function handleModalOrderSubmit(e) {
    if (e) e.preventDefault();
    if (!pendingQuoteData) {
        showToast('Iltimos, smeta tanlang!', 'error');
        return;
    }

    const nameVal = document.getElementById('modal-client-name')?.value?.trim();
    const phoneVal = document.getElementById('modal-client-phone')?.value?.trim();
    const locationVal = document.getElementById('modal-client-location')?.value?.trim();

    pendingQuoteData.clientName = nameVal || 'Mijoz';
    pendingQuoteData.clientPhone = phoneVal || 'Telefon ko\'rsatilmadi';
    pendingQuoteData.location = locationVal || 'Ko\'rsatilmadi';

    const btn = document.getElementById('modal-submit-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="material-symbols-outlined animate-spin">refresh</span> Telegramga Yuborilmoqda...';
    }

    const ok = await submitCalculatorQuote(pendingQuoteData);
    
    if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<span class="material-symbols-outlined">send</span> Telegram Botga Yuborish';
    }

    if (ok) {
        closeAllModals();
        showSuccessModal('Buyurtmangiz Telegram botimizga kelib tushdi! Operatorimiz 5 daqiqa ichida siz bilan bog\'lanadi.');
    }
}

async function instantSendQuoteToTelegram() {
    if (!pendingQuoteData) return;
    pendingQuoteData.clientName = 'Tezkor Mijoz (Web Portal)';
    pendingQuoteData.clientPhone = 'Veb-saytdan tezkor so\'rov';
    pendingQuoteData.location = 'Kalkulyator bloki';
    
    const ok = await submitCalculatorQuote(pendingQuoteData);
    if (ok) {
        closeAllModals();
        showSuccessModal('Smetangiz Telegram botga yuborildi!');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateCalculatorUI();
});
