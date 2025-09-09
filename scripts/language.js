let currentLanguage = 'ar';
let translations = {};

// تحميل الترجمة المحددة
async function loadLanguage(lang) {
    try {
        const response = await fetch(`translations/${lang}.json`);
        translations[lang] = await response.json();
        
        if (lang === currentLanguage) {
            applyTranslations();
        }
    } catch (error) {
        console.error(`Failed to load ${lang} translation:`, error);
    }
}

// تطبيق الترجمة الحالية على الواجهة
function applyTranslations() {
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[currentLanguage][key]) {
            if (element.tagName === 'INPUT' && element.hasAttribute('data-placeholder')) {
                element.placeholder = translations[currentLanguage][key];
            } else {
                element.textContent = translations[currentLanguage][key];
            }
        }
    });
    
    // تحديث اتجاه الصفحة
    document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLanguage;
    
    // تحديث الأزرار النشطة
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`lang-${currentLanguage}`).classList.add('active');
    
    // إعادة تحميل البيانات إذا كانت الصفحة قد تم تحميلها بالفعل
    if (typeof displayExpenses === 'function') {
        displayExpenses();
        updateSummary();
        updateCharts();
    }
}

// تغيير اللغة
function changeLanguage(lang) {
    if (lang !== currentLanguage) {
        currentLanguage = lang;
        localStorage.setItem('preferredLanguage', lang);
        
        if (translations[lang]) {
            applyTranslations();
        } else {
            loadLanguage(lang);
        }
    }
}

// تهيئة النظام متعدد اللغات
document.addEventListener('DOMContentLoaded', function() {
    // تحميل اللغة المفضلة من localStorage إن وجدت
    const savedLanguage = localStorage.getItem('preferredLanguage');
    if (savedLanguage && (savedLanguage === 'ar' || savedLanguage === 'en')) {
        currentLanguage = savedLanguage;
    }
    
    // تحميل كلا اللغتين
    loadLanguage('ar');
    loadLanguage('en');
    
    // إعداد معالجي الأحداث لأزرار تغيير اللغة
    document.getElementById('lang-ar').addEventListener('click', () => changeLanguage('ar'));
    document.getElementById('lang-en').addEventListener('click', () => changeLanguage('en'));
});