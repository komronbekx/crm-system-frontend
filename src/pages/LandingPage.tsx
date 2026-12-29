import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  Headphones,
  Layers,
  Globe,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Menu,
  X,
  Zap,
  Phone,
  Send,
} from "lucide-react";
import { FlagIcon } from "@/components/layout/LanguageSwitcher";
import { apiClient } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { formatUzPhone, normalizeUzPhone } from "@/lib/phone";

type Lang = "uz" | "ru" | "en";
type BillingCycle = "monthly" | "yearly";
type PlanKey = "start" | "pro" | "business";

interface PlanConfig {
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

interface CompareRow {
  topic: Record<Lang, string>;
  before: Record<Lang, string>;
  after: Record<Lang, string>;
}

interface FaqItem {
  q: Record<Lang, string>;
  a: Record<Lang, string>;
}

const PLANS: PlanConfig[] = [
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

const COMPARE_ROWS: CompareRow[] = [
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

const FAQS: FaqItem[] = [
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

function formatUzs(amount: number): string {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function LandingPage() {
  const navigate = useNavigate();
  const { user, demoLogin, logout } = useAuth();

  const [lang, setLang] = useState<Lang>("uz");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const langLabels: Record<Lang, string> = {
    uz: "O'zbekcha",
    ru: "Русский",
    en: "English",
  };

  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [demoLoading, setDemoLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [centerName, setCenterName] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [branchesCount, setBranchesCount] = useState("1");
  const [selectedPlan, setSelectedPlan] = useState<PlanKey>("pro");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const t = useMemo(() => {
    const dict = {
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
        modalDesc:
          "Оставьте контакты — мы свяжемся по телефону или в Telegram.",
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
    return dict[lang];
  }, [lang]);

  const metrics = useMemo(
    () => [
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
    ],
    [],
  );

  const featureCards = useMemo(
    () => [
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
    ],
    [],
  );

  const onboardingSteps = useMemo(
    () => [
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
    ],
    [],
  );

  const handleDemoLogin = async () => {
    setDemoError(null);
    setDemoLoading(true);
    try {
      await demoLogin();
      navigate("/dashboard");
    } catch {
      setDemoError(t.demoErr);
    } finally {
      setDemoLoading(false);
    }
  };

  const openModalWithPlan = (plan: PlanKey) => {
    setSelectedPlan(plan);
    setSubmitSuccess(false);
    setSubmitError(null);
    setModalOpen(true);
  };

  const handleSubmitRequest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiClient.post("/public/demo-requests/", {
        name: fullName.trim(),
        center_name: centerName.trim(),
        phone_number: normalizeUzPhone(phone),
        plan: `${selectedPlan} (${billing})`,
        comment: comment.trim(),
      });
      setSubmitSuccess(true);
      setCenterName("");
      setFullName("");
      setPhone("+998 ");
      setComment("");
    } catch {
      setSubmitError(t.submitErr);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 antialiased selection:bg-white/20 selection:text-white">
      {/* Ambient background glow + subtle grid */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-44 left-1/2 h-[560px] w-[980px] -translate-x-1/2 rounded-full bg-indigo-500/18 blur-[130px]" />
        <div className="absolute right-[-140px] top-[34%] h-[420px] w-[420px] rounded-full bg-sky-400/10 blur-[120px]" />
        <div className="absolute bottom-[-130px] left-[-110px] h-[390px] w-[390px] rounded-full bg-violet-500/12 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto max-w-7xl">
          <div className="flex h-16 items-center justify-between gap-4 rounded-2xl border border-white/[0.1] bg-[#0a0d14]/78 px-4 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl sm:rounded-full sm:px-5">
            <Link
              to="/"
              onClick={() => {
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex shrink-0 items-center gap-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-950 shadow-[0_6px_18px_-4px_rgba(255,255,255,0.35)]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="font-['Onest'] text-base font-bold tracking-tight text-white">
                  Edulo
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                  Platform
                </div>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 whitespace-nowrap text-sm text-slate-300 lg:flex">
              <a
                href="#compare"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navCompare}
              </a>
              <a
                href="#features"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navFeatures}
              </a>
              <a
                href="#how"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navHow}
              </a>
              <a
                href="#pricing"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navPricing}
              </a>
              <a
                href="#faq"
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                {t.navFaq}
              </a>
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <div className="relative hidden sm:block" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold uppercase text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1]"
                >
                  <FlagIcon lang={lang} />
                  <span>{lang}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
                      langMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {langMenuOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-[22px] border border-white/12 bg-[#0d111a]/95 p-1.5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
                    {(["uz", "ru", "en"] as Lang[]).map((code) => {
                      const active = lang === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setLang(code);
                            setLangMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                            active
                              ? "bg-white text-slate-950"
                              : "text-slate-300 hover:bg-white/[0.08] hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <FlagIcon lang={code} />
                            <span>{langLabels[code]}</span>
                          </span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <span className="hidden h-5 w-px bg-white/12 sm:block" />

              <button
                type="button"
                onClick={() => {
                  if (user) {
                    logout();
                  }
                  navigate("/login");
                }}
                className="cursor-pointer whitespace-nowrap rounded-full border border-white/12 bg-white/[0.05] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
              >
                {t.login}
              </button>

              <button
                type="button"
                onClick={() => openModalWithPlan("pro")}
                className="hidden cursor-pointer whitespace-nowrap rounded-full bg-white px-4.5 py-2 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_-8px_rgba(255,255,255,0.4)] transition hover:bg-slate-100 sm:inline-flex"
              >
                {t.requestBtn}
              </button>

              <button
                type="button"
                aria-label="Menu"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="absolute left-3 right-3 top-full mt-2 rounded-[24px] border border-white/12 bg-[#0d111a]/95 p-3 shadow-[0_28px_70px_-16px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:left-6 sm:right-6 lg:hidden">
              <nav className="flex flex-col gap-0.5 text-sm font-medium text-slate-200">
                {[
                  { href: "#compare", label: t.navCompare },
                  { href: "#features", label: t.navFeatures },
                  { href: "#how", label: t.navHow },
                  { href: "#pricing", label: t.navPricing },
                  { href: "#faq", label: t.navFaq },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-2xl px-4 py-2.5 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3 sm:hidden">
                <div className="grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1 text-xs font-semibold">
                  {(["uz", "ru", "en"] as Lang[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 uppercase transition ${
                        lang === code
                          ? "bg-white text-slate-950 shadow-sm"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <FlagIcon lang={code} />
                      <span>{code}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openModalWithPlan("pro");
                  }}
                  className="w-full cursor-pointer rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-950 shadow-[0_8px_24px_-8px_rgba(255,255,255,0.4)] transition hover:bg-slate-100"
                >
                  {t.requestBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20 lg:px-8">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>{t.badge}</span>
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl font-['Onest'] text-4xl font-bold leading-[1.1] tracking-[-0.035em] text-white sm:text-5xl lg:text-[62px]">
            {t.heroTitle1}{" "}
            <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-cyan-200 bg-clip-text text-transparent">
              {t.heroTitle2}
            </span>{" "}
            {t.heroTitle3}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            {t.heroDesc}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_12px_34px_-10px_rgba(255,255,255,0.45)] transition hover:bg-slate-100 disabled:opacity-70 sm:w-auto"
            >
              {demoLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.demoLoadingText}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t.tryDemo}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => openModalWithPlan("pro")}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition hover:border-white/30 hover:bg-white/[0.12] sm:w-auto"
            >
              <span>{t.requestBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {demoError && (
            <p className="mx-auto mt-4 max-w-md rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200 backdrop-blur">
              {demoError}
            </p>
          )}

          {/* Trust bar */}
          <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-cyan-300" />
              {t.trust1}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-indigo-300" />
              {t.trust2}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-emerald-300" />
              {t.trust3}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-violet-300" />
              {t.trust4}
            </span>
          </div>

          {/* Single crisp hero preview */}
          <div className="relative mx-auto mt-12 max-w-6xl">
            <div className="pointer-events-none absolute -inset-3 rounded-[36px] bg-gradient-to-r from-indigo-500/20 via-sky-400/12 to-violet-500/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-[28px] border border-white/12 bg-[#0a0e1a] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
                </div>
                <div className="rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-1 font-mono text-[11px] text-slate-400">
                  api.edulo.uz/dashboard
                </div>
                <div className="w-10" />
              </div>
              <img
                src="/screenshots/dashboard.jpg"
                alt="Edulo Dashboard"
                className="block h-auto w-full"
                loading="eager"
              />
            </div>
          </div>

          {/* Quick highlight strip */}
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-4 lg:grid-cols-4">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.value}
                  className="rounded-[24px] border border-white/[0.08] bg-white/[0.03] px-5 py-4 text-left backdrop-blur-xl transition hover:border-white/15 hover:bg-white/[0.05]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-['Onest'] text-2xl font-bold text-white tabular-nums sm:text-3xl">
                      {m.value}
                    </span>
                    <Icon className={`h-5 w-5 ${m.color}`} />
                  </div>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                    {m.label[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Side-by-side Before / After comparison */}
        <section
          id="compare"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300">
              {t.compareKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.compareTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.compareDesc}
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* Before card */}
            <div className="rounded-[28px] border border-rose-500/20 bg-gradient-to-b from-rose-500/[0.06] to-white/[0.02] p-6 backdrop-blur-xl sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1 text-xs font-semibold text-rose-300">
                <X className="h-3.5 w-3.5" />
                <span>{t.colBefore}</span>
              </div>

              <ul className="mt-6 space-y-5">
                {COMPARE_ROWS.map((row) => (
                  <li key={row.topic.en} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
                      <X className="h-3 w-3" />
                    </span>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-rose-300/90">
                        {row.topic[lang]}
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-300">
                        {row.before[lang]}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* After card */}
            <div className="rounded-[28px] border border-emerald-500/25 bg-gradient-to-b from-emerald-500/[0.08] to-white/[0.02] p-6 shadow-xl shadow-emerald-500/5 backdrop-blur-xl sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Check className="h-3.5 w-3.5" />
                <span>{t.colAfter}</span>
              </div>

              <ul className="mt-6 space-y-5">
                {COMPARE_ROWS.map((row) => (
                  <li key={row.topic.en} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <Check className="h-3 w-3" />
                    </span>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                        {row.topic[lang]}
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-200">
                        {row.after[lang]}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section
          id="features"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
              {t.featuresKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.featuresTitle}
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title.en}
                  className="group rounded-[26px] border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.055]"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border ${card.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-['Onest'] text-lg font-semibold text-white">
                    {card.title[lang]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {card.desc[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Realistic 4-Step Onboarding Timeline */}
        <section
          id="how"
          className="scroll-mt-24 mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300">
              {t.howKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.howTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.howDesc}
            </p>
          </div>

          <div className="relative mt-12">
            {/* Vertical connector line */}
            <div className="absolute bottom-6 left-[27px] top-6 hidden w-px bg-gradient-to-b from-white/30 via-white/15 to-transparent sm:block" />

            <div className="space-y-4">
              {onboardingSteps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="relative flex flex-col gap-4 rounded-[26px] border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.05] sm:flex-row sm:items-start sm:gap-6 sm:p-6"
                  >
                    <div className="relative z-10 flex shrink-0 items-center gap-3 sm:flex-col sm:gap-1.5">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white shadow-lg">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="font-mono text-[11px] font-bold text-slate-500">
                        {step.num}
                      </span>
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-['Onest'] text-lg font-semibold text-white">
                          {step.title[lang]}
                        </h3>
                        <span className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-cyan-200">
                          {step.time[lang]}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {step.desc[lang]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="scroll-mt-24 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
              {t.pricingKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.pricingTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              {t.pricingDesc}
            </p>

            {/* Billing toggle */}
            <div className="mt-7 inline-flex items-center rounded-full border border-white/12 bg-white/[0.05] p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setBilling("monthly")}
                className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                  billing === "monthly"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.monthly}
              </button>
              <button
                type="button"
                onClick={() => setBilling("yearly")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                  billing === "yearly"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>{t.yearly}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    billing === "yearly"
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {t.saveBadge}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const displayPrice =
                billing === "yearly" ? plan.yearlyMonthly : plan.monthly;
              return (
                <div
                  key={plan.key}
                  className={`relative flex flex-col rounded-[28px] border p-7 backdrop-blur-xl transition ${
                    plan.popular
                      ? "border-white/30 bg-gradient-to-b from-white/[0.1] to-white/[0.03] shadow-[0_24px_70px_-20px_rgba(99,102,241,0.3)]"
                      : "border-white/[0.08] bg-white/[0.03] hover:border-white/20"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 right-6 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-slate-950 shadow-lg">
                      {t.popular}
                    </span>
                  )}

                  <h3 className="font-['Onest'] text-xl font-bold text-white">
                    {plan.name[lang]}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {plan.subtitle[lang]}
                  </p>

                  <div className="mt-6 min-h-[112px]">
                    {billing === "yearly" ? (
                      <>
                        <div className="text-sm font-medium text-slate-500 line-through tabular-nums">
                          {formatUzs(plan.monthly)} {t.perMonth}
                        </div>
                        <div className="mt-0.5 flex items-baseline gap-1.5">
                          <span className="font-['Onest'] text-4xl font-bold tracking-tight text-white tabular-nums">
                            {formatUzs(displayPrice)}
                          </span>
                          <span className="text-sm text-slate-400">
                            {t.perMonth}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-300 tabular-nums">
                          {t.yearlyTotalPrefix}{" "}
                          <span className="font-semibold text-white">
                            {formatUzs(plan.yearlyTotal)}
                          </span>{" "}
                          {t.yearlyTotalSuffix}
                        </p>
                        <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 tabular-nums">
                          <Check className="h-3 w-3" />
                          <span>
                            {t.yearlySavePrefix} {formatUzs(plan.yearlySavings)}{" "}
                            so‘m ({t.saveBadge})
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-baseline gap-1.5 pt-2">
                          <span className="font-['Onest'] text-4xl font-bold tracking-tight text-white tabular-nums">
                            {formatUzs(displayPrice)}
                          </span>
                          <span className="text-sm text-slate-400">
                            {t.perMonth}
                          </span>
                        </div>
                        <p className="mt-2.5 text-xs text-slate-400">
                          {t.monthlyNote}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="my-5 h-px w-full bg-white/[0.08]" />

                  <ul className="flex-1 space-y-3 text-sm text-slate-300">
                    {plan.features[lang].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => openModalWithPlan(plan.key)}
                    className={`mt-7 w-full cursor-pointer rounded-full py-3 text-sm font-semibold transition ${
                      plan.popular
                        ? "bg-white text-slate-950 shadow-[0_10px_28px_-8px_rgba(255,255,255,0.4)] hover:bg-slate-100"
                        : "border border-white/12 bg-white/[0.06] text-white hover:border-white/25 hover:bg-white/[0.12]"
                    }`}
                  >
                    {t.choosePlan}
                  </button>
                </div>
              );
            })}
          </div>

          {billing === "monthly" && (
            <p className="mt-6 text-center text-xs text-slate-400">
              {t.yearlyHint}
            </p>
          )}
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="scroll-mt-24 mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
              {t.faqKicker}
            </p>
            <h2 className="mt-2 font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.faqTitle}
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q.en}
                  className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition hover:border-white/18"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-white sm:text-base"
                  >
                    <span>{item.q[lang]}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                        isOpen ? "rotate-180 text-white" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.06] px-6 py-4 text-sm leading-relaxed text-slate-400">
                      {item.a[lang]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Telegram Channel Banner */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[28px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-slate-950 shadow-md">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-['Onest'] text-lg font-bold tracking-[-0.02em] text-white sm:text-xl">
                  {lang === "ru"
                    ? "Официальный канал Edulo"
                    : lang === "en"
                      ? "Official Edulo channel"
                      : "Edulo rasmiy Telegram kanali"}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {lang === "ru"
                    ? "Обновления платформы, инструкции и важные новости — без спама."
                    : lang === "en"
                      ? "Platform updates, guides, and important news — no spam."
                      : "Platforma yangilanishlari, qo'llanmalar va muhim xabarlar."}
                </p>
              </div>
            </div>

            <a
              href="https://t.me/edulo_uz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.07] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.14] sm:w-auto"
            >
              <Send className="h-4 w-4 text-cyan-300" />
              <span>
                {lang === "ru"
                  ? "Перейти в канал"
                  : lang === "en"
                    ? "Open channel"
                    : "Kanalga o'tish"}
              </span>
            </a>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[32px] border border-white/12 bg-gradient-to-br from-indigo-500/18 via-white/[0.04] to-cyan-400/12 px-6 py-12 text-center backdrop-blur-2xl sm:px-12 sm:py-16">
            <h2 className="mx-auto max-w-2xl font-['Onest'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.ctaTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {t.ctaDesc}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={demoLoading}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_12px_34px_-10px_rgba(255,255,255,0.45)] transition hover:bg-slate-100 disabled:opacity-70 sm:w-auto"
              >
                {demoLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
                <span>{t.tryDemo}</span>
              </button>
              <button
                type="button"
                onClick={() => openModalWithPlan("pro")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/[0.14] sm:w-auto"
              >
                <span>{t.requestBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#050810]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 text-xs text-slate-400 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
                <GraduationCap className="h-4.5 w-4.5 text-white" />
              </div>
              <div className="leading-tight">
                <div className="font-['Onest'] text-sm font-bold tracking-tight text-white">
                  Edulo
                </div>
                <div className="text-[11px] text-slate-500">{t.footerCopy}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href="https://t.me/edulo_uz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                <Send className="h-3.5 w-3.5 text-cyan-300" />
                <span>@edulo_uz</span>
              </a>
              <a
                href="tel:+998999357779"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 tabular-nums text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-300" />
                <span>+998 99 935 77 79</span>
              </a>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-3.5 py-1.5 text-slate-400">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span>Du–Ju, 09:00–18:00</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <a href="#compare" className="transition hover:text-white">
                {t.navCompare}
              </a>
              <a href="#features" className="transition hover:text-white">
                {t.navFeatures}
              </a>
              <a href="#pricing" className="transition hover:text-white">
                {t.navPricing}
              </a>
              <Link
                to={user ? "/dashboard" : "/login"}
                className="transition hover:text-white"
              >
                {user ? t.cabinet : t.login}
              </Link>
              <Link to="/privacy" className="transition hover:text-white">
                Maxfiylik siyosati
              </Link>
              <Link to="/terms" className="transition hover:text-white">
                Foydalanish shartlari
              </Link>
              <Link to="/cookies" className="transition hover:text-white">
                Cookie siyosati
              </Link>
            </div>
            <span className="text-[11px] text-slate-500">
              Toshkent, O'zbekiston
            </span>
          </div>
        </div>
      </footer>

      {/* Request Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-[28px] border border-white/[0.12] bg-[#0b1020]/95 p-6 shadow-2xl shadow-black/60 backdrop-blur-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-['Onest'] text-xl font-bold tracking-tight text-white">
                  {t.modalTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {t.modalDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-slate-400 transition hover:border-white/20 hover:bg-white/[0.1] hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="mt-6 rounded-[22px] border border-emerald-400/25 bg-emerald-500/10 p-6 text-center backdrop-blur-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/20 text-emerald-300">
                  <Check className="h-6 w-6" />
                </div>
                <h4 className="mt-3 font-['Onest'] text-lg font-bold text-white">
                  {t.sentTitle}
                </h4>
                <p className="mt-1 text-sm text-emerald-100/80">{t.sentDesc}</p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="mt-5 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                >
                  {t.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.fCenter}
                    </label>
                    <input
                      type="text"
                      required
                      value={centerName}
                      onChange={(e) => setCenterName(e.target.value)}
                      className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.fName}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.fPhone}
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      placeholder="+998 90 123 45 67"
                      maxLength={17}
                      required
                      value={phone}
                      onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                      className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm tabular-nums text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.fBranches}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={branchesCount}
                      onChange={(e) => setBranchesCount(e.target.value)}
                      className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm tabular-nums text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.fPlan}
                    </label>
                    <select
                      value={selectedPlan}
                      onChange={(e) =>
                        setSelectedPlan(e.target.value as PlanKey)
                      }
                      className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10 [&>option]:bg-[#0b1020] [&>option]:text-white"
                    >
                      <option value="start">Start</option>
                      <option value="pro">Pro</option>
                      <option value="business">Business</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      {t.fBilling}
                    </label>
                    <select
                      value={billing}
                      onChange={(e) =>
                        setBilling(e.target.value as BillingCycle)
                      }
                      className="w-full rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10 [&>option]:bg-[#0b1020] [&>option]:text-white"
                    >
                      <option value="monthly">{t.monthly}</option>
                      <option value="yearly">{t.yearly} (-20%)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    {t.fComment}
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full resize-none rounded-2xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition outline-none focus:border-white/30 focus:bg-white/[0.07] focus:ring-2 focus:ring-white/10"
                  />
                </div>

                {submitError && (
                  <p className="rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-white/10 transition hover:bg-slate-100 active:scale-[0.99] disabled:opacity-70"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{submitting ? t.sendingBtn : t.sendBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default LandingPage;
