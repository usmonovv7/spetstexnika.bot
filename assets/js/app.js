/**
 * Main Application Script for Volvo Excavator Platform
 * Handles Mobile Nav, Language Switching, Spec Drawers, Catalog Filters
 */

const I18N = {
    UZ: {
        equipment: "Texnikalar",
        logistics: "Logistika",
        about: "Biz haqimizda",
        rentNow: "Ijaraga olish",
        searchTitle: "Ekskavator Izlash",
        heroTitle: "Professional Volvo Ekskavatorlari Ijarasi",
        heroSubtitle: "O'zbekiston bo'ylab eng ishonchli va quvvatli texnikalar. Og'ir sanoat va qurilish uchun yuqori unumdorlik.",
        catalogTitle: "Ekskavatorlar Katalogi",
        all: "Barchasi",
        wheeled: "G'ildirakli",
        crawler: "Gusenitsali",
        mini: "Mini-ekskavatorlar"
    },
    RU: {
        equipment: "Техника",
        logistics: "Логистика",
        about: "О нас",
        rentNow: "Арендовать",
        searchTitle: "Поиск экскаватора",
        heroTitle: "Аренда профессиональных экскаваторов Volvo",
        heroSubtitle: "Надежная и мощная спецтехника по всему Узбекистану. Высокая производительность для строительства и промышленности.",
        catalogTitle: "Каталог Экскаваторов",
        all: "Все",
        wheeled: "Колесные",
        crawler: "Гусеничные",
        mini: "Мини-экскаваторы"
    },
    EN: {
        equipment: "Equipment",
        logistics: "Logistics",
        about: "About Us",
        rentNow: "Rent Now",
        searchTitle: "Search Equipment",
        heroTitle: "Professional Volvo Excavator Rental Platform",
        heroSubtitle: "Reliable and high-power heavy machinery across Uzbekistan. Premium performance for mining & civil engineering.",
        catalogTitle: "Excavator Catalog",
        all: "All",
        wheeled: "Wheeled",
        crawler: "Crawler",
        mini: "Mini Excavators"
    }
};

let currentLang = localStorage.getItem('volvo_rent_lang') || 'UZ';

function setLanguage(lang) {
    if (!I18N[lang]) lang = 'UZ';
    currentLang = lang;
    localStorage.setItem('volvo_rent_lang', lang);

    document.querySelectorAll('.lang-btn-text').forEach(el => el.innerText = lang);

    // Apply translations where data-i18n is defined
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (I18N[lang][key]) {
            el.innerText = I18N[lang][key];
        }
    });

    showToast(`Til o'zgartirildi: ${lang}`, 'info');
}

/**
 * Filter Equipment Catalog Items
 */
function filterCatalog(category, btnElement) {
    const cards = document.querySelectorAll('.equipment-card');
    
    if (btnElement) {
        document.querySelectorAll('.filter-tab-btn').forEach(btn => {
            btn.classList.remove('bg-primary-container', 'text-on-surface', 'font-bold');
            btn.classList.add('bg-surface-container-high', 'text-on-surface-variant');
        });
        btnElement.classList.remove('bg-surface-container-high', 'text-on-surface-variant');
        btnElement.classList.add('bg-primary-container', 'text-on-surface', 'font-bold');
    }

    cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (category === 'all' || cat === category) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

/**
 * Mobile Drawer Menu
 */
function toggleMobileMenu() {
    const drawer = document.getElementById('mobile-drawer');
    if (drawer) {
        drawer.classList.toggle('hidden');
    }
}

/**
 * Spec Modal Drawer
 */
function showSpecModal(modelId) {
    const model = EXCAVATORS[modelId];
    if (!model) return;

    let modal = document.getElementById('spec-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'spec-modal';
        modal.className = 'fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4';
        modal.innerHTML = `
            <div class="bg-surface-container-lowest border-2 border-primary-container rounded-lg max-w-2xl w-full p-6 hard-shadow-dark relative max-h-[90vh] overflow-y-auto">
                <button onclick="closeAllModals()" class="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface font-bold text-2xl">✕</button>
                
                <div class="flex flex-col md:flex-row gap-6 mb-6">
                    <img id="spec-img" src="" class="w-full md:w-1/2 h-56 object-cover rounded border border-outline-variant">
                    <div>
                        <span id="spec-badge" class="inline-block bg-primary-container text-on-surface font-mono-spec text-xs px-2 py-1 rounded mb-2 font-bold"></span>
                        <h3 id="spec-title" class="font-headline-sm text-2xl font-bold text-on-surface"></h3>
                        <p id="spec-desc" class="text-sm text-on-surface-variant mt-2 mb-4">Shahar va sanoat obyektlarida eng yuqori samaradorlik ko'rsatadigan Volvo ekskavatori.</p>
                        <div class="text-2xl font-bold text-primary font-mono-spec"><span id="spec-price"></span> UZS <span class="text-xs text-on-surface-variant">/ kun</span></div>
                    </div>
                </div>

                <h4 class="font-bold text-on-surface mb-3 uppercase text-sm border-b border-surface-container-highest pb-2 font-mono-spec">Texnik Xarakteristikasi (Data Sheet)</h4>
                
                <div class="grid grid-cols-2 gap-4 font-mono-spec text-sm mb-6">
                    <div class="bg-surface-container p-3 rounded">
                        <span class="text-on-surface-variant block text-xs">Og'irligi (Tonnaj)</span>
                        <strong id="spec-tonnage" class="text-on-surface text-base"></strong>
                    </div>
                    <div class="bg-surface-container p-3 rounded">
                        <span class="text-on-surface-variant block text-xs">Kovush Hajmi</span>
                        <strong id="spec-bucket" class="text-on-surface text-base"></strong>
                    </div>
                    <div class="bg-surface-container p-3 rounded">
                        <span class="text-on-surface-variant block text-xs">Dvigatel Quvvati</span>
                        <strong id="spec-power" class="text-on-surface text-base"></strong>
                    </div>
                    <div class="bg-surface-container p-3 rounded">
                        <span class="text-on-surface-variant block text-xs">Kavlash Chuqurligi</span>
                        <strong id="spec-depth" class="text-on-surface text-base"></strong>
                    </div>
                </div>

                <div class="flex gap-4">
                    <button onclick="quickRentModel('${modelId}')" class="flex-1 bg-primary-container text-[#1a1a1a] font-bold uppercase py-4 rounded hover:bg-primary-fixed-dim transition-colors hard-shadow-dark text-center">
                        Ijaraga Olish
                    </button>
                    <button onclick="closeAllModals()" class="px-6 border border-outline-variant font-bold uppercase text-on-surface hover:bg-surface-container rounded">
                        Yopish
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    document.getElementById('spec-img').src = model.image;
    document.getElementById('spec-badge').innerText = model.type;
    document.getElementById('spec-title').innerText = model.name;
    document.getElementById('spec-price').innerText = formatUZS(model.dailyRate);
    document.getElementById('spec-tonnage').innerText = model.tonnage + ' Tonna';
    document.getElementById('spec-bucket').innerText = model.bucket;
    document.getElementById('spec-power').innerText = model.power;
    document.getElementById('spec-depth').innerText = model.depth;

    modal.classList.remove('hidden');
}

function quickRentModel(modelId) {
    closeAllModals();
    const modelSelect = document.getElementById('calc-model');
    if (modelSelect) {
        modelSelect.value = modelId;
        updateCalculatorUI();
        document.getElementById('kalkulyator-section')?.scrollIntoView({ behavior: 'smooth' });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Restore language preference
    setLanguage(currentLang);
});
