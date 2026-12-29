import { ArrowLeft, GraduationCap } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";

import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";

export type LegalDocType = "privacy" | "terms" | "cookies";

interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalDoc {
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: LegalSection[];
}

const NAV_LABELS: Record<
  Lang,
  {
    back: string;
    login: string;
    privacy: string;
    terms: string;
    cookies: string;
    updated: string;
  }
> = {
  uz: {
    back: "Bosh sahifa",
    login: "Kirish",
    privacy: "Maxfiylik siyosati",
    terms: "Foydalanish shartlari",
    cookies: "Cookie siyosati",
    updated: "Oxirgi yangilanish",
  },
  ru: {
    back: "Главная",
    login: "Войти",
    privacy: "Политика конфиденциальности",
    terms: "Условия использования",
    cookies: "Политика cookie",
    updated: "Последнее обновление",
  },
  en: {
    back: "Home",
    login: "Sign in",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    cookies: "Cookie Policy",
    updated: "Last updated",
  },
};

const DOCS: Record<LegalDocType, Record<Lang, LegalDoc>> = {
  privacy: {
    uz: {
      title: "Maxfiylik siyosati",
      subtitle:
        "Edulo platformasida shaxsga doir ma'lumotlarni yig'ish, saqlash va himoya qilish tartibi.",
      updatedAt: "2026-yil 29-dekabr",
      sections: [
        {
          heading: "1. Umumiy qoidalar",
          paragraphs: [
            "Ushbu Maxfiylik siyosati Edulo o'quv markazlarini boshqarish SaaS platformasi (https://edulo.vercel.app/) foydalanuvchilarining ma'lumotlari qanday qayta ishlanishini tushuntiradi.",
            "Ma'lumotlarni qayta ishlashda O'zbekiston Respublikasining «Shaxsga doir ma'lumotlar to'g'risida»gi Qonuni (O'RQ-547) talablari hisobga olinadi.",
          ],
        },
        {
          heading: "2. Qanday ma'lumotlar yig'iladi",
          paragraphs: [
            "Platformadan foydalanish jarayonida quyidagi ma'lumotlar qayta ishlanadi:",
          ],
          bullets: [
            "Ro'yxatdan o'tish va akkaunt ma'lumotlari: ism-familiya, telefon raqami, rol (direktor, admin, buxgalter, o'qituvchi, o'quvchi) va filial.",
            "O'quv markaz faoliyatiga oid ma'lumotlar: lidlar, guruhlar, davomat, to'lovlar, xarajatlar va gamifikatsiya ballari.",
            "Telegram bildirishnomalari uchun Telegram chat ID (foydalanuvchi botga ulanganda).",
            "Umumiy texnik ko'rsatkichlar: sayt tezligi va anonim tashrif statistikasi (Vercel Analytics va Speed Insights).",
          ],
        },
        {
          heading: "3. Ma'lumotlardan foydalanish maqsadi",
          paragraphs: [
            "Yig'ilgan ma'lumotlar quyidagi maqsadlarda qo'llaniladi:",
          ],
          bullets: [
            "Edulo CRM funksiyalarini taqdim etish va foydalanuvchilarni autentifikatsiya qilish.",
            "Ota-onalar va xodimlarga Telegram orqali xabarnoma hamda hisobotlar yuborish.",
            "EduAI tahliliy yordamchisi orqali markaz ko'rsatkichlari bo'yicha javob shakllantirish.",
            "Xavfsizlikni ta'minlash, xatoliklarni bartaraf etish va interfeysni yaxshilash.",
          ],
        },
        {
          heading: "4. Ma'lumotlarni himoya qilish va uchinchi tomonlar",
          paragraphs: [
            "Ma'lumotlar shifrlangan HTTPS ulanishi orqali uzatiladi, parollar esa xeshlangan holda saqlanadi. Biz foydalanuvchilarning shaxsiy ma'lumotlarini uchinchi shaxslarga sotmaymiz.",
            "Texnik infratuzilma sifatida ishonchli bulut provayderlari (Vercel, Railway, Neon PostgreSQL va Telegram API) qo'llaniladi.",
          ],
        },
        {
          heading: "5. Foydalanuvchi huquqlari va bog'lanish",
          paragraphs: [
            "Siz o'z ma'lumotlaringizni ko'rish, tuzatish yoki o'chirishni talab qilish huquqiga egasiz. So'rovlar uchun telefon: +998 99 935 77 79 yoki Telegram kanal: https://t.me/edulo_uz.",
          ],
        },
      ],
    },
    ru: {
      title: "Политика конфиденциальности",
      subtitle:
        "Порядок сбора, хранения и защиты персональных данных на платформе Edulo.",
      updatedAt: "29 декабря 2026 г.",
      sections: [
        {
          heading: "1. Общие положения",
          paragraphs: [
            "Настоящая Политика объясняет, как SaaS-платформа управления учебными центрами Edulo (https://edulo.vercel.app/) обрабатывает данные пользователей.",
            "Обработка данных ведётся с учётом требований Закона Республики Узбекистан «О персональных данных» (ЗРУ-547).",
          ],
        },
        {
          heading: "2. Какие данные собираются",
          paragraphs: [
            "В процессе работы платформы обрабатываются следующие категории данных:",
          ],
          bullets: [
            "Данные аккаунта: ФИО, номер телефона, роль и филиал.",
            "Рабочие данные учебного центра: лиды, группы, посещаемость, платежи, расходы и баллы геймификации.",
            "Идентификатор чата Telegram (при подключении бота для уведомлений).",
            "Общие технические метрики: скорость работы и обезличенная статистика посещений (Vercel Analytics и Speed Insights).",
          ],
        },
        {
          heading: "3. Цели обработки",
          paragraphs: [
            "Данные используются исключительно для предоставления и улучшения сервиса:",
          ],
          bullets: [
            "Аутентификация и работа всех модулей Edulo CRM.",
            "Отправка уведомлений и отчётов через Telegram.",
            "Работа аналитического ассистента EduAI по данным центра.",
            "Обеспечение безопасности и исправление технических сбоев.",
          ],
        },
        {
          heading: "4. Защита данных и третьи лица",
          paragraphs: [
            "Передача данных защищена протоколом HTTPS, пароли хранятся в хешированном виде. Мы не продаём персональные данные третьим лицам.",
            "Для работы платформы используются провайдеры Vercel, Railway, Neon PostgreSQL и Telegram API.",
          ],
        },
        {
          heading: "5. Ваши права и контакты",
          paragraphs: [
            "Вы можете запросить просмотр, исправление или удаление своих данных. Поддержка: +998 99 935 77 79, Telegram: https://t.me/edulo_uz.",
          ],
        },
      ],
    },
    en: {
      title: "Privacy Policy",
      subtitle: "How Edulo collects, stores, and protects personal data.",
      updatedAt: "December 29, 2026",
      sections: [
        {
          heading: "1. Overview",
          paragraphs: [
            "This Privacy Policy explains how Edulo (https://edulo.vercel.app/), an education center management SaaS platform, handles user data.",
            "Data processing takes into account the Law of the Republic of Uzbekistan on Personal Data (ZRU-547).",
          ],
        },
        {
          heading: "2. Data We Collect",
          paragraphs: ["We process the following categories of information:"],
          bullets: [
            "Account details: full name, phone number, role, and assigned branch.",
            "Education center records: leads, groups, attendance, payments, expenses, and gamification points.",
            "Telegram chat ID when notifications are connected.",
            "Aggregate technical metrics: performance and cookieless visit counts (Vercel Analytics and Speed Insights).",
          ],
        },
        {
          heading: "3. How We Use Data",
          paragraphs: [
            "Information is used to operate, secure, and improve Edulo:",
          ],
          bullets: [
            "User authentication and core CRM functionality.",
            "Delivering Telegram notifications and parent reports.",
            "Powering EduAI analytics based on center records.",
            "Maintaining security, reliability, and product quality.",
          ],
        },
        {
          heading: "4. Security & Service Providers",
          paragraphs: [
            "All traffic is encrypted over HTTPS and passwords are stored hashed. We do not sell personal data.",
            "Infrastructure relies on Vercel, Railway, Neon PostgreSQL, and Telegram API.",
          ],
        },
        {
          heading: "5. Your Rights & Contact",
          paragraphs: [
            "You may request access, correction, or deletion of your data by contacting support at +998 99 935 77 79 or https://t.me/edulo_uz.",
          ],
        },
      ],
    },
  },
  terms: {
    uz: {
      title: "Foydalanish shartlari",
      subtitle:
        "Edulo platformasidan foydalanish qoidalari, majburiyatlar va javobgarlik chegaralari.",
      updatedAt: "2026-yil 29-dekabr",
      sections: [
        {
          heading: "1. Shartlarni qabul qilish",
          paragraphs: [
            "Edulo platformasiga kirish yoki undan foydalanish orqali siz ushbu Foydalanish shartlariga rozilik bildirasiz. Agar rozi bo'lmasangiz, platformadan foydalanishni to'xtating.",
          ],
        },
        {
          heading: "2. Akkaunt va xavfsizlik",
          paragraphs: [
            "Foydalanuvchi o'z login (telefon raqami) va parolini sir saqlashi hamda o'z akkaunti orqali bajarilgan barcha amallar uchun javobgar bo'lishi shart.",
            "Ruxsatsiz kirish aniqlansa, darhol markaz administratori yoki qo'llab-quvvatlash xizmatiga (+998 99 935 77 79) xabar bering.",
          ],
        },
        {
          heading: "3. Ruxsat etilgan foydalanish",
          paragraphs: ["Platformadan foydalanishda quyidagilar taqiqlanadi:"],
          bullets: [
            "Boshqa foydalanuvchilar yoki markazlarning ma'lumotlariga noqonuniy kirishga urinish.",
            "Tizim ishini izdan chiqaruvchi zararli kod, avtomatik so'rovlar yoki yuklama yuborish.",
            "O'zbekiston Respublikasi qonunchiligiga zid ma'lumotlarni kiritish yoki tarqatish.",
          ],
        },
        {
          heading: "4. EduAI va tahliliy tavsiyalar",
          paragraphs: [
            "EduAI orqali taqdim etiladigan javoblar va tahlillar yordamchi xarakterga ega bo'lib, yakuniy moliyaviy, huquqiy yoki boshqaruv qarorlari foydalanuvchi tomonidan tekshirilib qabul qilinadi.",
          ],
        },
        {
          heading: "5. Xizmatni yangilash va to'xtatish",
          paragraphs: [
            "Biz platforma funksiyalarini va ushbu shartlarni oldindan yoki saytda e'lon qilgan holda yangilash huquqini saqlab qolamiz. Yangilangan shartlar e'lon qilingan kundan boshlab kuchga kiradi.",
          ],
        },
      ],
    },
    ru: {
      title: "Условия использования",
      subtitle:
        "Правила использования платформы Edulo, права и обязанности сторон.",
      updatedAt: "29 декабря 2026 г.",
      sections: [
        {
          heading: "1. Принятие условий",
          paragraphs: [
            "Получая доступ к платформе Edulo или используя её, вы соглашаетесь с настоящими Условиями использования.",
          ],
        },
        {
          heading: "2. Аккаунт и безопасность",
          paragraphs: [
            "Пользователь обязан сохранять конфиденциальность логина (номера телефона) и пароля и несёт ответственность за действия в своём аккаунте.",
            "При подозрении на несанкционированный доступ немедленно сообщите администратору центра или в поддержку: +998 99 935 77 79.",
          ],
        },
        {
          heading: "3. Допустимое использование",
          paragraphs: ["Запрещается:"],
          bullets: [
            "Пытаться получить доступ к данным других центров или пользователей.",
            "Передавать вредоносный код или создавать чрезмерную нагрузку на систему.",
            "Размещать данные, нарушающие законодательство Республики Узбекистан.",
          ],
        },
        {
          heading: "4. Аналитика EduAI",
          paragraphs: [
            "Ответы EduAI носят справочный характер. Окончательные финансовые и управленческие решения принимаются пользователем самостоятельно.",
          ],
        },
        {
          heading: "5. Изменения условий",
          paragraphs: [
            "Мы можем обновлять функциональность платформы и настоящие условия. Актуальная версия всегда доступна на этой странице.",
          ],
        },
      ],
    },
    en: {
      title: "Terms of Service",
      subtitle: "Rules, responsibilities, and limitations for using Edulo.",
      updatedAt: "December 29, 2026",
      sections: [
        {
          heading: "1. Acceptance of Terms",
          paragraphs: [
            "By accessing or using Edulo, you agree to these Terms of Service. If you do not agree, please discontinue use of the platform.",
          ],
        },
        {
          heading: "2. Account Security",
          paragraphs: [
            "You are responsible for keeping your phone number and password confidential and for all activity under your account.",
            "Report any unauthorized access immediately to your center administrator or support at +998 99 935 77 79.",
          ],
        },
        {
          heading: "3. Acceptable Use",
          paragraphs: ["Users must not:"],
          bullets: [
            "Attempt unauthorized access to other users' or centers' data.",
            "Introduce malicious code or disrupt platform availability.",
            "Store or distribute content violating applicable laws.",
          ],
        },
        {
          heading: "4. EduAI Recommendations",
          paragraphs: [
            "EduAI outputs are provided as decision-support insights. Users remain responsible for verifying final financial and operational decisions.",
          ],
        },
        {
          heading: "5. Updates",
          paragraphs: [
            "We may update the platform and these terms over time. Changes take effect when posted on this page.",
          ],
        },
      ],
    },
  },
  cookies: {
    uz: {
      title: "Cookie siyosati",
      subtitle:
        "Edulo saytida brauzer xotirasi (localStorage) va texnik cookie qanday ishlatilishi haqida.",
      updatedAt: "2026-yil 29-dekabr",
      sections: [
        {
          heading: "1. Cookie va localStorage nima?",
          paragraphs: [
            "Bu — tizimga kirish holatini saqlash, interfeys tilini va mavzusini eslab qolish uchun brauzeringizda saqlanadigan kichik texnik ma'lumotlar.",
            "Edulo reklama yoki uchinchi tomon kuzatuv cookie'laridan foydalanmaydi.",
          ],
        },
        {
          heading: "2. Biz ishlatadigan texnik saqlash",
          paragraphs: [
            "Platformaning to'g'ri ishlashi uchun quyidagi elementlar ishlatiladi:",
          ],
          bullets: [
            "Autentifikatsiya sessiyasi — tizimga kirgan foydalanuvchini tanish uchun.",
            "Interfeys sozlamalari — tanlangan til (uz/ru/en), mavzu (light/dark) va ko'rinish.",
            "«Meni eslab qolish» (ixtiyoriy) — login sahifasida belgilasangiz telefon raqami saqlanadi (edulo_remembered_phone), olib tashlasangiz o'chiriladi.",
            "Vercel Analytics va Speed Insights — cookie'siz, anonim tezlik va tashrif ko'rsatkichlari.",
          ],
        },
        {
          heading: "3. Ma'lumotlarni tozalash",
          paragraphs: [
            "Istalgan vaqtda brauzer sozlamalari orqali sayt ma'lumotlari va localStorage'ni tozalashingiz mumkin.",
          ],
        },
      ],
    },
    ru: {
      title: "Политика cookie",
      subtitle:
        "Как Edulo использует хранилище браузера (localStorage) и технические данные.",
      updatedAt: "29 декабря 2026 г.",
      sections: [
        {
          heading: "1. Что такое cookie и localStorage",
          paragraphs: [
            "Это небольшие технические данные в браузере, необходимые для сохранения сессии входа, языка и темы оформления.",
            "Edulo не использует рекламные или сторонние трекинговые cookie.",
          ],
        },
        {
          heading: "2. Что именно хранится",
          paragraphs: [
            "Для корректной работы платформы используются только следующие элементы:",
          ],
          bullets: [
            "Сессия входа — для авторизации пользователя.",
            "Настройки интерфейса — выбранный язык (uz/ru/en) и тема (light/dark).",
            "«Запомнить меня» (по желанию) — при включении сохраняет номер телефона (edulo_remembered_phone), при выключении удаляет.",
            "Vercel Analytics и Speed Insights — обезличенные метрики скорости и посещаемости без cookie.",
          ],
        },
        {
          heading: "3. Управление данными",
          paragraphs: [
            "Вы можете в любой момент очистить данные сайта и localStorage в настройках вашего браузера.",
          ],
        },
      ],
    },
    en: {
      title: "Cookie Policy",
      subtitle:
        "How Edulo uses browser storage (localStorage) and technical data.",
      updatedAt: "December 29, 2026",
      sections: [
        {
          heading: "1. What Are Cookies & localStorage?",
          paragraphs: [
            "These are small pieces of technical data stored in your browser to keep you signed in and remember your interface preferences.",
            "Edulo does not use advertising or third-party tracking cookies.",
          ],
        },
        {
          heading: "2. What We Store",
          paragraphs: ["Only the following essential items are used:"],
          bullets: [
            "Authentication session — keeps you logged in securely.",
            "Interface preferences — selected language (uz/ru/en) and theme (light/dark).",
            "Keep me signed in (optional) — saves your phone number (edulo_remembered_phone) when checked and removes it when unchecked.",
            "Vercel Analytics and Speed Insights — cookieless, aggregate performance and visit metrics.",
          ],
        },
        {
          heading: "3. Clearing Storage",
          paragraphs: [
            "You can clear site data and localStorage at any time from your browser settings.",
          ],
        },
      ],
    },
  },
};

export function LegalPage({ type }: { type: LegalDocType }) {
  const { lang } = useLanguage();
  const labels = NAV_LABELS[lang];
  const doc = DOCS[type][lang];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    document.title = `${doc.title} — Edulo`;
  }, [doc.title]);

  return (
    <div
      className="min-h-screen bg-[#070b14] text-slate-100"
      style={{ fontFamily: "'Onest', 'Plus Jakarta Sans', sans-serif" }}
    >
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-slate-950">
              <GraduationCap className="h-4.5 w-4.5" />
            </div>
            <span className="text-[16px] font-bold tracking-tight text-white">
              Edulo
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <Link
              to="/login"
              className="rounded-full bg-white px-4 py-1.5 text-[13px] font-semibold text-slate-950 transition-colors hover:bg-slate-200"
            >
              {labels.login}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{labels.back}</span>
        </Link>

        <nav className="mt-6 flex flex-wrap gap-2">
          {(
            [
              { id: "privacy", to: "/privacy", label: labels.privacy },
              { id: "terms", to: "/terms", label: labels.terms },
              { id: "cookies", to: "/cookies", label: labels.cookies },
            ] as const
          ).map((item) => {
            const active = item.id === type;
            return (
              <Link
                key={item.id}
                to={item.to}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-white text-slate-950"
                    : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <article className="mt-8 rounded-[28px] border border-white/10 bg-white/[0.03] p-6 sm:p-10">
          <h1 className="text-[28px] font-bold tracking-tight text-white sm:text-[34px]">
            {doc.title}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-400">
            {doc.subtitle}
          </p>
          <p className="mt-3 text-[12px] font-medium text-slate-500">
            {labels.updated}: {doc.updatedAt}
          </p>

          <div className="mt-8 space-y-8">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-[18px] font-semibold text-white">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-slate-300">
                  {section.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc space-y-2 pl-5 text-slate-300">
                      {section.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
    </div>
  );
}
