// ============================================================
//  ZWEI — config.js
//  ⚙️  Set YOUR_APPS_SCRIPT_URL before deploying
// ============================================================

const CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzh-at6Fe9F-yTzti42AVm9DpXXoxHOzZULY-8wlMnn6pLe5LpKOdl0vZNfeR5AlpmE/exec',
  CURRENCY: 'EGP',
  STORE_NAME: 'Zwei',
  DEFAULT_LANG: 'en',

  SIZES: ['S', 'M', 'L', 'XL', 'XXL'],

  CATEGORIES: {
    tshirts: { key: 'tshirts', subs: ['oversized', 'box_fit', 'regular'] },
    pants:   { key: 'pants',   subs: ['wide_leg', 'shorts'] }
  },

  // Delivery fees per governorate
  DELIVERY: {
    metro:            { fee: 35,  days: '1–3', label_en: 'Metro (Line 1)',        label_ar: 'مترو (الخط الأول)',     label_de: 'Metro (Linie 1)' },
    cairo:            { fee: 60,  days: '1–3', label_en: 'Cairo',                 label_ar: 'القاهرة',              label_de: 'Kairo' },
    giza:             { fee: 60,  days: '1–3', label_en: 'Giza',                  label_ar: 'الجيزة',               label_de: 'Gizeh' },
    helwan:           { fee: 65,  days: '1–3', label_en: 'Helwan',                label_ar: 'حلوان',                label_de: 'Helwan' },
    kerdasa:          { fee: 65,  days: '1–3', label_en: 'Kerdasa',               label_ar: 'كرداسة',               label_de: 'Kerdasa' },
    al_saf:           { fee: 65,  days: '1–3', label_en: 'Al Saf',                label_ar: 'الصف',                 label_de: 'Al Saf' },
    al_ayat:          { fee: 65,  days: '1–3', label_en: 'Al Ayat',               label_ar: 'العياط',               label_de: 'Al Ayat' },
    alexandria:       { fee: 70,  days: '1–3', label_en: 'Alexandria',            label_ar: 'الإسكندرية',          label_de: 'Alexandria' },
    port_said:        { fee: 70,  days: '2–4', label_en: 'Port Said',             label_ar: 'بورسعيد',              label_de: 'Port Said' },
    suez:             { fee: 70,  days: '2–4', label_en: 'Suez',                  label_ar: 'السويس',               label_de: 'Sues' },
    ismailia:         { fee: 70,  days: '2–4', label_en: 'Ismailia',              label_ar: 'الإسماعيلية',         label_de: 'Ismailia' },
    damietta:         { fee: 70,  days: '1–3', label_en: 'Damietta',              label_ar: 'دمياط',                label_de: 'Damiette' },
    gharbia:          { fee: 70,  days: '2–4', label_en: 'Gharbia',               label_ar: 'الغربية',              label_de: 'Gharbia' },
    beheira:          { fee: 70,  days: '2–4', label_en: 'Beheira',               label_ar: 'البحيرة',              label_de: 'Beheira' },
    dakahlia:         { fee: 70,  days: '2–4', label_en: 'Dakahlia',              label_ar: 'الدقهلية',             label_de: 'Dakahlia' },
    qalyubia:         { fee: 70,  days: '2–4', label_en: 'Qalyubia',              label_ar: 'القليوبية',            label_de: 'Qalyubia' },
    sharqia:          { fee: 70,  days: '2–4', label_en: 'Sharqia',               label_ar: 'الشرقية',              label_de: 'Sharqia' },
    kafr_el_sheikh:   { fee: 70,  days: '2–4', label_en: 'Kafr El Sheikh',        label_ar: 'كفر الشيخ',            label_de: 'Kafr el-Scheich' },
    monufia:          { fee: 70,  days: '2–4', label_en: 'Monufia',               label_ar: 'المنوفية',             label_de: 'Monufia' },
    fayum:            { fee: 90,  days: '3–5', label_en: 'Fayum',                 label_ar: 'الفيوم',               label_de: 'Fajum' },
    beni_suef:        { fee: 90,  days: '3–5', label_en: 'Beni Suef',             label_ar: 'بني سويف',             label_de: 'Beni Suef' },
    minya:            { fee: 90,  days: '3–5', label_en: 'Minya',                 label_ar: 'المنيا',               label_de: 'Minja' },
    assiut:           { fee: 90,  days: '3–5', label_en: 'Assiut',                label_ar: 'أسيوط',                label_de: 'Asyut' },
    sohag:            { fee: 90,  days: '3–5', label_en: 'Sohag',                 label_ar: 'سوهاج',                label_de: 'Sohag' },
    qena:             { fee: 90,  days: '3–5', label_en: 'Qena',                  label_ar: 'قنا',                  label_de: 'Kena' },
    luxor:            { fee: 90,  days: '3–5', label_en: 'Luxor',                 label_ar: 'الأقصر',               label_de: 'Luxor' },
    aswan:            { fee: 90,  days: '3–5', label_en: 'Aswan',                 label_ar: 'أسوان',                label_de: 'Assuan' },
    al_wadi_al_gadid: { fee: 100, days: '4–7', label_en: 'Al Wadi Al Gadid',      label_ar: 'الوادي الجديد',        label_de: 'Al-Wadi al-Jadid' },
    matrouh:          { fee: 100, days: '4–7', label_en: 'Matrouh',               label_ar: 'مطروح',                label_de: 'Matruh' },
    red_sea:          { fee: 100, days: '4–7', label_en: 'Red Sea',               label_ar: 'البحر الأحمر',         label_de: 'Rotes Meer' },
    north_sinai:      { fee: 130, days: '4–7', label_en: 'North Sinai',           label_ar: 'شمال سيناء',           label_de: 'Nordsinai' },
    south_sinai:      { fee: 130, days: '4–7', label_en: 'South Sinai',           label_ar: 'جنوب سيناء',           label_de: 'Südsinai' },
  }
};
