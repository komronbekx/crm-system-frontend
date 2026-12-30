import {
  Building2,
  Clock,
  CreditCard,
  FileSpreadsheet,
  Headphones,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

export type Lang = "uz" | "ru" | "en";
export type BillingCycle = "monthly" | "yearly";
export type PlanKey = "start" | "pro" | "business";

export interface PlanConfig {
  key: PlanKey;
  popular?: boolean;
  monthly: number;
  yearlyMonthly: number;
  yearlyTotal: number;
  yearlySavings: number;
  name: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  features: Record<Lang, string[]>;
}

export interface CompareRow {
  topic: Record<Lang, string>;
  before: Record<Lang, string>;
  after: Record<Lang, string>;
}

export interface FaqItem {
  q: Record<Lang, string>;
  a: Record<Lang, string>;
}

export const LANG_LABELS: Record<Lang, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};

export const PLANS: PlanConfig[] = [
  {
    key: "start",
    monthly: 290_000,
    yearlyMonthly: 230_000,
    yearlyTotal: 2_760_000,
    yearlySavings: 720_000,
    name: { uz: "Start", ru: "Start", en: "Start" },
    subtitle: {
      uz: "Yangi ochilgan kichik markazlar uchun",
      ru: "Для небольших учебных центров",
      en: "For small and new centers",
    },
    features: {
      uz: [
        "1 ta filial",
        "150 tagacha faol o‘quvchi",
        "5 tagacha xodim",
        "Lidlar, guruhlar va davomat",
        "Moliya va qarzdorlik nazorati",
      ],
      ru: [
        "1 филиал",
        "До 150 активных учеников",
        "До 5 сотрудников",
        "Лиды, группы и посещаемость",
        "Финансы и контроль долгов",
      ],
      en: [
        "1 branch",
        "Up to 150 active students",
        "Up to 5 staff members",
        "Leads, groups & attendance",
        "Finance & debt tracking",
      ],
    },
  },
  {
    key: "pro",
    popular: true,
    monthly: 590_000,
    yearlyMonthly: 470_000,
    yearlyTotal: 5_640_000,
    yearlySavings: 1_440_000,
    name: { uz: "Pro", ru: "Pro", en: "Pro" },
    subtitle: {
      uz: "O‘sib borayotgan o‘quv markazlar uchun",
      ru: "Для растущих учебных центров",
      en: "For growing education centers",
    },
    features: {
      uz: [
        "3 tagacha filial",
        "600 tagacha faol o‘quvchi",
        "Cheksiz xodimlar",
        "AI Biznes Tahlilchi va xabarlar",
        "Xabarnomalar va o‘quvchi portali",
      ],
      ru: [
        "До 3 филиалов",
        "До 600 активных учеников",
        "Безлимит сотрудников",
        "AI-аналитик и AI-сообщения",
        "Уведомления и портал ученика",
      ],
      en: [
        "Up to 3 branches",
        "Up to 600 active students",
        "Unlimited staff",
        "AI Business Analyst & drafts",
        "Announcements & student portal",
      ],
    },
  },
  {
    key: "business",
    monthly: 990_000,
    yearlyMonthly: 790_000,
    yearlyTotal: 9_480_000,
    yearlySavings: 2_400_000,
    name: { uz: "Business", ru: "Business", en: "Business" },
    subtitle: {
      uz: "Yirik tarmoq va franchayzinglar uchun",
      ru: "Для крупных сетей и франшиз",
      en: "For large networks & franchises",
    },
    features: {
      uz: [
        "Cheksiz filiallar",
        "Cheksiz o‘quvchilar",
        "Kengaytirilgan AI limiti",
        "Shaxsiy onboarding va yordam",
        "Ustuvor texnik qo‘llab-quvvatlash",
      ],
      ru: [
        "Безлимит филиалов",
        "Безлимит учеников",
        "Расширенный лимит AI",
        "Персональный онбординг",
        "Приоритетная поддержка",
      ],
      en: [
        "Unlimited branches",
        "Unlimited students",
        "Extended AI quota",
        "Dedicated onboarding",
        "Priority technical support",
      ],
    },
  },
];

export const COMPARE_ROWS: CompareRow[] = [
  {
    topic: {
      uz: "Yangi murojaatlar (lidlar)",
      ru: "Новые заявки (лиды)",
      en: "Incoming inquiries",
    },
    before: {
      uz: "Instagram yoki Telegram’dan yozgan o‘quvchiga ertasi kuni qo‘ng‘iroq qilish esdan chiqadi. Nechtasi sinov darsiga kelganini hech kim aniq bilmaydi.",
      ru: "Про заявку из Instagram или Telegram легко забыть на следующий день. Никто не знает, сколько человек дошло до пробного урока.",
      en: "Messages from Instagram or Telegram get forgotten by the next morning, and nobody knows how many showed up for a trial.",
    },
    after: {
      uz: "Har bir murojaat alohida ustunda turadi. Qaysi bosqichda ekanini darhol ko‘rasiz va sinov darsidan keyin bitta tugma bilan guruhga qo‘shasiz.",
      ru: "Каждая заявка на виду в своей колонке. Виден этап, а после пробного урока ученик переводится в группу в один клик.",
      en: "Every inquiry stays visible in its own stage, and after the trial lesson you enroll them with one click.",
    },
  },
  {
    topic: {
      uz: "Qarzdorlar va to‘lovlar",
      ru: "Должники и оплаты",
      en: "Debts & payments",
    },
    before: {
      uz: "Oy oxirida admin soatlab Excel bilan cheklarni solishtiradi: kim to‘lagan, kim yarmini bergan, naqd va karta tushumi aralashib ketadi.",
      ru: "В конце месяца админ часами сверяет Excel с чеками: путается, кто оплатил, а наличные и переводы смешиваются.",
      en: "At month-end, admins spend hours matching receipts to spreadsheets while cash and card payments get mixed together.",
    },
    after: {
      uz: "Qarzdorlik va naqd/karta nisbati avtomatik hisoblanadi. O‘sha qatordan AI yordamida xushmuomala eslatma matnini ham tayyorlaysiz.",
      ru: "Долги и доля наличных/карт считаются автоматически. Прямо из списка можно подготовить вежливое напоминание через AI.",
      en: "Balances and cash-vs-card totals calculate automatically, with ready-to-send polite reminders drafted by AI.",
    },
  },
  {
    topic: {
      uz: "Davomat va darslar",
      ru: "Посещаемость и уроки",
      en: "Attendance & lessons",
    },
    before: {
      uz: "Qog‘oz jurnalda belgilangan yo‘qlama rahbariyatga yetib bormaydi. O‘quvchi nega dars qoldirgani faqat oy oxirida bilinadi.",
      ru: "Отметки в бумажном журнале не доходят до директора. О пропусках ученика узнают слишком поздно.",
      en: "Paper registers stay in the classroom, so directors only notice attendance drops after a student leaves.",
    },
    after: {
      uz: "O‘qituvchi yo‘qlamani telefonda yoki kompyuterda belgilaydi, direktor o‘sha zahoti qaysi guruhda davomat tushganini ko‘radi.",
      ru: "Учитель отмечает присутствие с телефона или ПК, а директор сразу видит реальную посещаемость по группам.",
      en: "Teachers mark attendance from phone or desktop, and directors see drop-offs across every group immediately.",
    },
  },
  {
    topic: {
      uz: "Bir nechta filial",
      ru: "Несколько филиалов",
      en: "Multiple branches",
    },
    before: {
      uz: "Har bir filial kechqurun alohida hisobot tashlaydi. Umumiy tushum va xarajatni qo‘lda qo‘shib chiqishga to‘g‘ri keladi.",
      ru: "Каждый филиал вечером скидывает отдельный отчёт. Общую выручку и расходы приходится складывать вручную.",
      en: "Each branch sends separate evening reports, forcing you to add up totals across locations by hand.",
    },
    after: {
      uz: "Tepadan bitta tugma bilan hamma filiallarning umumiy holatini yoki har bir filialni alohida ko‘rasiz.",
      ru: "Одним переключением сверху видно общую картину по сети или показатели конкретного филиала.",
      en: "Switch between the full network overview and any individual branch from one dropdown.",
    },
  },
  {
    topic: {
      uz: "Ruxsatlar va tarix",
      ru: "Права доступа и история",
      en: "Access & history",
    },
    before: {
      uz: "Bitta Excel faylni hamma ochadi, xodim ishdan ketsa esa eski yozishmalar va o‘quvchi izohlari ham yo‘qolib ketadi.",
      ru: "Один файл открывают все, а при увольнении сотрудника пропадает история переписок и заметок по ученикам.",
      en: "Everyone edits the same spreadsheet, and when staff leave, important notes and history leave with them.",
    },
    after: {
      uz: "Har kim faqat o‘z roliga mos bo‘limni ko‘radi. Barcha tarix, to‘lovlar va izohlar markaz bazasida xavfsiz saqlanadi.",
      ru: "Каждый видит только разделы по своей роли. Вся история оплат и заметок надёжно хранится в системе.",
      en: "Each team member only accesses their role's modules, and all history stays safely inside your workspace.",
    },
  },
];

export const FAQS: FaqItem[] = [
  {
    q: {
      uz: "Jonli demoni sinash bepulmi va ro‘yxatdan o‘tish kerakmi?",
      ru: "Демо бесплатно и нужна ли регистрация?",
      en: "Is the live demo free and does it need signup?",
    },
    a: {
      uz: "Ha, to‘liq bepul. “Jonli demoni sinash” tugmasini bossangiz, faqat siz uchun alohida vaqtinchalik markaz ochiladi va tayyor ma’lumotlar bilan hamma sahifani bemalol sinashingiz mumkin.",
      ru: "Да, полностью бесплатно. При нажатии «Попробовать демо» для вас создаётся отдельный временный центр с готовыми данными.",
      en: "Yes, completely free. Clicking Try live demo spins up an isolated temporary center preloaded with sample data.",
    },
  },
  {
    q: {
      uz: "Yillik to‘lov qilsam qanday hisoblanadi?",
      ru: "Как рассчитывается годовая оплата?",
      en: "How does yearly billing work?",
    },
    a: {
      uz: "Yillik tarifda bir yillik summa bir martada to‘lanadi va oylik tarifga nisbatan 20% chegirma beriladi. Masalan, Pro tarifida oylik 590 000 so‘m o‘rniga oyiga 470 000 so‘mdan tushadi (yiliga 5 640 000 so‘m).",
      ru: "При годовой оплате вы платите сразу за 12 месяцев со скидкой 20%. Например, в тарифе Pro выходит 470 000 сум/мес вместо 590 000 (5 640 000 сум в год).",
      en: "Yearly plans are billed once for 12 months with a 20% discount. For example, Pro drops from 590,000 to 470,000 UZS/mo (5,640,000 UZS/year).",
    },
  },
  {
    q: {
      uz: "Bir nechta filialni bitta akkauntdan boshqarsa bo‘ladimi?",
      ru: "Можно ли управлять несколькими филиалами с одного аккаунта?",
      en: "Can I manage multiple branches from one account?",
    },
    a: {
      uz: "Ha. Direktor barcha filiallarning umumiy statistikasini ham, har bir filialni alohida ham tepadan bir klikda ko‘rishi mumkin.",
      ru: "Да. Директор может видеть общую статистику по всем филиалам или переключаться на любой филиал в один клик.",
      en: "Yes. Directors can switch between combined stats and any individual branch in one click.",
    },
  },
  {
    q: {
      uz: "AI Biznes Tahlilchi nimalar qila oladi?",
      ru: "Что умеет AI Бизнес-аналитик?",
      en: "What can the AI Business Analyst do?",
    },
    a: {
      uz: "AI yordamchi daromad, qarzdorlik va lidlar voronkasini tahlil qilib qisqa xulosa beradi, shuningdek qarzdorlarga va lidlarga tayyor xabar matnini yozib beradi.",
      ru: "AI-помощник анализирует доходы, долги и воронку лидов, а также готовит тексты напоминаний для должников и лидов.",
      en: "The AI assistant summarizes revenue, debt, and funnel metrics, and drafts ready-to-send reminders for debtors and leads.",
    },
  },
  {
    q: {
      uz: "Eski Excel jadvaldan ma’lumotlarni ko‘chirib berasizlarmi?",
      ru: "Поможете перенести данные из Excel?",
      en: "Can you migrate data from Excel?",
    },
    a: {
      uz: "Albatta. Ulanish vaqtida o‘quvchilar, guruhlar va kurslarni Excel’dan tizimga kiritib beramiz.",
      ru: "Конечно. При подключении мы перенесём учеников, группы и курсы из Excel.",
      en: "Yes. During onboarding we help import your students, groups, and courses from Excel.",
    },
  },
  {
    q: {
      uz: "Ma’lumotlarimiz xavfsizligi qanday ta’minlanadi?",
      ru: "Как обеспечивается безопасность данных?",
      en: "How is our data protected?",
    },
    a: {
      uz: "Har bir o‘quv markazning ma’lumotlari mantiqan to‘liq ajratilgan (multi-tenant). Xodimlar esa faqat o‘z roliga mos bo‘limlarni ko‘ra oladi.",
      ru: "Данные каждого центра полностью изолированы (multi-tenant). Сотрудники видят только разделы по своей роли.",
      en: "Each center's data is strictly isolated (multi-tenant), and staff only see modules allowed for their role.",
    },
  },
  {
    q: {
      uz: "Oylik tarifni istalgan payt o‘zgartirish yoki to‘xtatish mumkinmi?",
      ru: "Можно ли сменить или отменить месячный тариф?",
      en: "Can I change or cancel a monthly plan anytime?",
    },
    a: {
      uz: "Ha, oylik obunada uzoq muddatli shartnoma yo‘q — istalgan vaqt tarifni oshirishingiz, pasaytirishingiz yoki to‘xtatishingiz mumkin.",
      ru: "Да, на месячном тарифе нет долгосрочных обязательств — меняйте или отменяйте в любой момент.",
      en: "Yes, monthly plans have no lock-in — upgrade, downgrade, or cancel anytime.",
    },
  },
];

export const LANDING_COPY = {
  uz: {
    navCompare: "Nega Edulo",
    navFeatures: "Imkoniyatlar",
    navHow: "Qanday ishlaydi",
    navPricing: "Tariflar",
    navFaq: "Savol-javob",
    login: "Kirish",
    cabinet: "Kabinetga kirish",
    requestBtn: "Ariza qoldirish",
    badge: "O‘quv markazlar uchun zamonaviy platforma",
    heroTitle1: "O‘quv markazingizni",
    heroTitle2: "tartib va aniq raqamlar",
    heroTitle3: "bilan boshqaring",
    heroDesc:
      "Lidlar voronkasi, guruhlar, davomat, oylik to‘lovlar va qarzdorlik nazorati — barchasi bitta zamonaviy platformada. Jonli demoda hoziroq sinab ko‘ring.",
    tryDemo: "Jonli demoni sinash",
    demoLoadingText: "Demo tayyorlanmoqda...",
    trust1: "1 daqiqada jonli demo",
    trust2: "Multi-filial qo‘llab-quvvatlash",
    trust3: "AI Biznes Tahlilchi",
    trust4: "3 tilda interfeys",
    compareKicker: "Amalda nima o‘zgaradi?",
    compareTitle: "Odatiy ish jarayoni va Edulo farqi",
    compareDesc:
      "Kundalik ishlaringizda aynan qayerda vaqt va asabingiz tejalishini solishtirib ko‘ring.",
    colArea: "Bo‘lim",
    colBefore: "Excel / daftar / Telegram",
    colAfter: "Edulo bilan",
    featuresKicker: "Nega Edulo?",
    featuresTitle: "O‘quv markaz uchun kerakli hammasi tayyor",
    howKicker: "Ulanish jarayoni",
    howTitle: "Ishga tushirish qanday kechadi?",
    howDesc:
      "Shoshilmasdan, mavjud ishingizni to‘xtatmagan holda jamoangizga qulay tartibda o‘tkazamiz.",
    pricingKicker: "Shaffof narxlar",
    pricingTitle: "Markazingiz hajmiga mos tarifni tanlang",
    pricingDesc:
      "Yashirin to‘lovlarsiz. Oylik yoki yillik to‘lovni istalgan payt almashtirishingiz mumkin.",
    monthly: "Oylik",
    yearly: "Yillik",
    saveBadge: "-20%",
    perMonth: "so‘m / oy",
    monthlyNote: "Har oy to‘lanadi · istalgan payt bekor qilish mumkin",
    yearlyTotalPrefix: "Yiliga",
    yearlyTotalSuffix: "so‘m (12 oy uchun bir martalik to‘lov)",
    yearlySavePrefix: "Tejaysiz:",
    yearlyHint:
      "Yillik to‘lovni tanlasangiz, barcha tariflarda 20% chegirma olasiz.",
    popular: "Ommabop",
    choosePlan: "Tanlash",
    faqKicker: "Ko‘p beriladigan savollar",
    faqTitle: "Muhim savollarga qisqa javoblar",
    ctaTitle: "O‘quv markazingizni bugunoq yangi bosqichga olib chiqing",
    ctaDesc:
      "Hoziroq jonli demoni sinab ko‘ring yoki ariza qoldiring — biz siz bilan bog‘lanib markazingizga moslab beramiz.",
    footerCopy: "Edulo — O‘quv markazlar uchun zamonaviy boshqaruv tizimi.",
    modalTitle: "Ulanish uchun ariza",
    modalDesc:
      "Ma’lumotlaringizni qoldiring, tez orada Telegram yoki telefon orqali bog‘lanamiz.",
    fCenter: "O‘quv markaz nomi",
    fName: "Ism-familiyangiz",
    fPhone: "Telefon raqamingiz",
    fBranches: "Filiallar soni",
    fPlan: "Tarif",
    fBilling: "To‘lov davri",
    fComment: "Izoh (ixtiyoriy)",
    sendBtn: "Ariza yuborish",
    sendingBtn: "Yuborilmoqda...",
    sentTitle: "Arizangiz qabul qilindi!",
    sentDesc: "Tez orada administratorimiz siz bilan bog‘lanadi.",
    close: "Yopish",
    demoErr:
      "Demo ochishda xatolik yuz berdi. Birozdan so‘ng qayta urinib ko‘ring.",
    submitErr:
      "Arizani yuborib bo‘lmadi. Maydonlarni tekshirib qayta urinib ko‘ring.",
  },
  ru: {
    navCompare: "Почему мы",
    navFeatures: "Возможности",
    navHow: "Как работает",
    navPricing: "Тарифы",
    navFaq: "Вопросы",
    login: "Войти",
    cabinet: "В кабинет",
    requestBtn: "Оставить заявку",
    badge: "Современная платформа для учебных центров",
    heroTitle1: "Управляйте учебным центром",
    heroTitle2: "точно и без хаоса",
    heroTitle3: "в одной системе",
    heroDesc:
      "Воронка лидов, группы, посещаемость, оплаты и контроль долгов — всё в одной современной платформе. Проверьте в живом демо прямо сейчас.",
    tryDemo: "Попробовать демо",
    demoLoadingText: "Готовим демо...",
    trust1: "Живое демо за 1 минуту",
    trust2: "Поддержка филиалов",
    trust3: "AI Бизнес-аналитик",
    trust4: "Интерфейс на 3 языках",
    compareKicker: "Что меняется на практике?",
    compareTitle: "Обычный процесс и работа в Edulo",
    compareDesc:
      "Сравните, где именно ваша команда экономит время и избегает ошибок каждый день.",
    colArea: "Процесс",
    colBefore: "Excel / тетради / Telegram",
    colAfter: "С Edulo",
    featuresKicker: "Почему Edulo?",
    featuresTitle: "Всё нужное для учебного центра",
    howKicker: "Как подключаемся",
    howTitle: "Как проходит переход на систему?",
    howDesc:
      "Без спешки и остановки занятий — переводим команду в удобном для вас темпе.",
    pricingKicker: "Прозрачные цены",
    pricingTitle: "Выберите тариф под ваш центр",
    pricingDesc:
      "Без скрытых платежей. Оплачивайте помесячно или раз в год со скидкой 20%.",
    monthly: "Ежемесячно",
    yearly: "Ежегодно",
    saveBadge: "-20%",
    perMonth: "сум / мес",
    monthlyNote: "Оплата раз в месяц · отмена в любой момент",
    yearlyTotalPrefix: "За год:",
    yearlyTotalSuffix: "сум (единый платёж за 12 мес.)",
    yearlySavePrefix: "Экономия:",
    yearlyHint: "При годовой оплате действует скидка 20% на все тарифы.",
    popular: "Популярный",
    choosePlan: "Выбрать",
    faqKicker: "Частые вопросы",
    faqTitle: "Ответы на главное",
    ctaTitle: "Переведите свой учебный центр на новый уровень",
    ctaDesc:
      "Откройте живое демо или оставьте заявку — мы свяжемся и настроим систему под вас.",
    footerCopy: "Edulo — современная система управления учебными центрами.",
    modalTitle: "Заявка на подключение",
    modalDesc: "Оставьте контакты — мы свяжемся по телефону или в Telegram.",
    fCenter: "Название учебного центра",
    fName: "Ваше имя",
    fPhone: "Телефон",
    fBranches: "Количество филиалов",
    fPlan: "Тариф",
    fBilling: "Период оплаты",
    fComment: "Комментарий (необязательно)",
    sendBtn: "Отправить заявку",
    sendingBtn: "Отправляем...",
    sentTitle: "Заявка принята!",
    sentDesc: "Наш менеджер скоро с вами свяжется.",
    close: "Закрыть",
    demoErr: "Не удалось открыть демо. Попробуйте ещё раз чуть позже.",
    submitErr:
      "Не удалось отправить заявку. Проверьте поля и попробуйте снова.",
  },
  en: {
    navCompare: "Why Edulo",
    navFeatures: "Features",
    navHow: "How it works",
    navPricing: "Pricing",
    navFaq: "FAQ",
    login: "Sign in",
    cabinet: "Open dashboard",
    requestBtn: "Request access",
    badge: "Modern platform for education centers",
    heroTitle1: "Run your education center with",
    heroTitle2: "clarity and real numbers",
    heroTitle3: "in one workspace",
    heroDesc:
      "Lead pipeline, groups, attendance, monthly billing, and debt tracking unified in a fast modern CRM. Try the live interactive demo instantly.",
    tryDemo: "Try live demo",
    demoLoadingText: "Preparing demo...",
    trust1: "Instant live demo",
    trust2: "Multi-branch ready",
    trust3: "AI Business Analyst",
    trust4: "3-language UI",
    compareKicker: "What actually changes?",
    compareTitle: "Day-to-day workflow vs Edulo",
    compareDesc:
      "See where your team saves hours and stops losing track of details.",
    colArea: "Area",
    colBefore: "Excel / paper / Telegram",
    colAfter: "With Edulo",
    featuresKicker: "Why Edulo?",
    featuresTitle: "Everything your center needs to grow",
    howKicker: "Onboarding process",
    howTitle: "How getting started actually works",
    howDesc:
      "No rush and no disruption to classes — we move your team at a comfortable pace.",
    pricingKicker: "Transparent pricing",
    pricingTitle: "Pick the plan that fits your center",
    pricingDesc:
      "No hidden fees. Switch between monthly and yearly billing anytime.",
    monthly: "Monthly",
    yearly: "Yearly",
    saveBadge: "-20%",
    perMonth: "UZS / mo",
    monthlyNote: "Billed monthly · cancel anytime",
    yearlyTotalPrefix: "Total:",
    yearlyTotalSuffix: "UZS (billed once for 12 months)",
    yearlySavePrefix: "You save:",
    yearlyHint: "Switch to yearly billing to save 20% on every plan.",
    popular: "Popular",
    choosePlan: "Choose plan",
    faqKicker: "FAQ",
    faqTitle: "Answers to common questions",
    ctaTitle: "Ready to upgrade how your center operates?",
    ctaDesc:
      "Explore the live demo now or leave a request — we will configure everything for your team.",
    footerCopy: "Edulo — modern management platform for education centers.",
    modalTitle: "Request onboarding",
    modalDesc:
      "Leave your details and we will reach out shortly via phone or Telegram.",
    fCenter: "Center name",
    fName: "Full name",
    fPhone: "Phone number",
    fBranches: "Number of branches",
    fPlan: "Plan",
    fBilling: "Billing cycle",
    fComment: "Comment (optional)",
    sendBtn: "Send request",
    sendingBtn: "Sending...",
    sentTitle: "Request received!",
    sentDesc: "Our team will contact you shortly.",
    close: "Close",
    demoErr: "Could not launch demo right now. Please try again shortly.",
    submitErr:
      "Could not submit your request. Please check the fields and try again.",
  },
};

export type LandingCopy = (typeof LANDING_COPY)["uz"];

export const METRICS = [
  {
    value: "10+",
    label: {
      uz: "Barcha kerakli modullar",
      ru: "Готовых модулей",
      en: "Built-in modules",
    },
    icon: Layers,
    color: "text-indigo-400",
  },
  {
    value: "3×",
    label: {
      uz: "Tezroq to‘lov va hisobot",
      ru: "Быстрее учёт оплат",
      en: "Faster billing & reports",
    },
    icon: TrendingUp,
    color: "text-emerald-400",
  },
  {
    value: "0",
    label: {
      uz: "Yo‘qolgan yangi lidlar",
      ru: "Потерянных лидов",
      en: "Lost incoming leads",
    },
    icon: ShieldCheck,
    color: "text-cyan-400",
  },
  {
    value: "24/7",
    label: {
      uz: "AI tahlil va xabarlar",
      ru: "AI-анализ и тексты",
      en: "AI insights & drafts",
    },
    icon: Sparkles,
    color: "text-violet-400",
  },
];

export const FEATURE_CARDS = [
  {
    icon: Sparkles,
    color: "text-indigo-400 bg-indigo-500/15 border-indigo-500/30",
    title: { uz: "AI yordamchi", ru: "AI-помощник", en: "AI assistant" },
    desc: {
      uz: "Daromad va qarzdorlik bo‘yicha aqlli xulosalar hamda qarzdorlarga tayyor eslatma matnlari.",
      ru: "Умные сводки по доходам и долгам, готовые тексты напоминаний.",
      en: "Smart revenue and debt summaries plus ready-to-send reminder drafts.",
    },
  },
  {
    icon: Building2,
    color: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
    title: {
      uz: "Multi-filial tizim",
      ru: "Мультифилиальность",
      en: "Multi-branch ready",
    },
    desc: {
      uz: "Barcha filiallarni bitta oynadan boshqaring yoki keraklisini alohida filtrlash bilan ko‘ring.",
      ru: "Управляйте всеми филиалами из одного окна или по отдельности.",
      en: "Monitor all branches together or filter into any single location.",
    },
  },
  {
    icon: CreditCard,
    color: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
    title: {
      uz: "Avtomatik moliya",
      ru: "Автоматизация финансов",
      en: "Automated billing",
    },
    desc: {
      uz: "Ommaviy oylik hisob, chegirmalar, xarajatlar va real vaqtdagi qarzdorlar ro‘yxati.",
      ru: "Массовые счета, скидки, расходы и актуальный список должников.",
      en: "Bulk monthly charges, discounts, expenses, and live debtor lists.",
    },
  },
  {
    icon: Layers,
    color: "text-violet-400 bg-violet-500/15 border-violet-500/30",
    title: {
      uz: "Qulay Kanban voronka",
      ru: "Удобная Kanban-воронка",
      en: "Kanban lead pipeline",
    },
    desc: {
      uz: "Instagram va Telegram’dan kelgan lidlarni yo‘qotmasdan o‘quvchiga aylantiring.",
      ru: "Переводите заявки из Instagram и Telegram в учеников без потерь.",
      en: "Turn Instagram and Telegram leads into students without leaks.",
    },
  },
  {
    icon: ShieldCheck,
    color: "text-amber-400 bg-amber-500/15 border-amber-500/30",
    title: {
      uz: "Rollar va xavfsizlik",
      ru: "Роли и безопасность",
      en: "Role-based security",
    },
    desc: {
      uz: "Direktor, admin, o‘qituvchi va buxgalter uchun alohida ruxsatlar hamda himoyalangan baza.",
      ru: "Отдельные права доступа для каждой роли и изоляция данных.",
      en: "Scoped permissions per role with isolated multi-tenant data.",
    },
  },
  {
    icon: Zap,
    color: "text-rose-400 bg-rose-500/15 border-rose-500/30",
    title: {
      uz: "Tezkor va yengil",
      ru: "Быстрая и лёгкая",
      en: "Fast & responsive",
    },
    desc: {
      uz: "Ctrl+K global qidiruv, dark/light rejim va 5 xil rang mavzusi bilan qulay ishlang.",
      ru: "Поиск Ctrl+K, светлая/тёмная тема и 5 цветовых акцентов.",
      en: "Ctrl+K search, light/dark modes, and 5 customizable accent themes.",
    },
  },
];

export const ONBOARDING_STEPS = [
  {
    num: "01",
    time: { uz: "5–10 daqiqa", ru: "5–10 минут", en: "5–10 min" },
    icon: Clock,
    title: {
      uz: "Tizimni o‘zingiz ko‘rib chiqing",
      ru: "Посмотрите систему сами",
      en: "Explore it yourself",
    },
    desc: {
      uz: "Jonli demoda asosiy bo‘limlarni sinab ko‘rasiz yoki ariza qoldirasiz. Markazingizda qanday tartib kerakligini qisqa suhbatda aniqlashtiramiz.",
      ru: "Откройте демо и проверьте разделы или оставьте заявку. В коротком разговоре уточним задачи вашего центра.",
      en: "Try the live demo or send a short request. We hop on a quick call to learn how your center operates.",
    },
  },
  {
    num: "02",
    time: { uz: "1–2 kun", ru: "1–2 дня", en: "1–2 days" },
    icon: FileSpreadsheet,
    title: {
      uz: "Ma’lumotlaringizni tartibga keltiramiz",
      ru: "Перенесём и настроим базу",
      en: "Migrate your data cleanly",
    },
    desc: {
      uz: "Filiallar, kurslar, o‘qituvchilar va mavjud Excel jadvalingizni tekshirib, tizimga kiritib beramiz. Xatolar va takrorlar shu bosqichda tozalanadi.",
      ru: "Настроим филиалы, курсы, преподавателей и аккуратно перенесём текущую таблицу из Excel без дублей.",
      en: "We set up branches, courses, teachers, and import your existing Excel sheets while cleaning duplicates.",
    },
  },
  {
    num: "03",
    time: { uz: "1 ta uchrashuv", ru: "1 встреча", en: "1 session" },
    icon: Users,
    title: {
      uz: "Jamoa bilan qisqa amaliy dars",
      ru: "Короткое обучение команды",
      en: "Hands-on team walkthrough",
    },
    desc: {
      uz: "Administrator, o‘qituvchi va buxgalteringizga har kim o‘z bo‘limidan qanday foydalanishini real misollarda ko‘rsatamiz.",
      ru: "Покажем админам, учителям и бухгалтеру, как работать именно в их разделах на живых примерах.",
      en: "We walk admins, teachers, and accountants through their exact daily workflows with real examples.",
    },
  },
  {
    num: "04",
    time: { uz: "Doimiy", ru: "Постоянно", en: "Ongoing" },
    icon: Headphones,
    title: {
      uz: "Yoningizda bo‘lib yordam beramiz",
      ru: "Сопровождаем после запуска",
      en: "Support as you grow",
    },
    desc: {
      uz: "Dastlabki haftalarda ayniqsa yaqindan yordam beramiz. Savol tug‘ilsa yoki yangi filial qo‘shsangiz, tezda hal qilib beramiz.",
      ru: "Особенно плотно помогаем в первые недели. Появится вопрос или новый филиал — быстро подключим.",
      en: "We stay close during your first weeks and help quickly whenever questions or new branches come up.",
    },
  },
];

export function formatUzs(amount: number): string {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
