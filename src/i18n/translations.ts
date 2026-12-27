import type { Lang } from "@/context/LanguageContext";

export type { Lang };

export interface TranslationDict {
  common: {
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    add: string;
    create: string;
    close: string;
    search: string;
    loading: string;
    allBranches: string;
    allGroups: string;
    yes: string;
    no: string;
    copy: string;
    copied: string;
    pcs: string;
    currency: string;
  };
  sections: {
    main: string;
    study: string;
    manage: string;
  };
  nav: {
    dashboard: string;
    leads: string;
    students: string;
    groups: string;
    courses: string;
    attendance: string;
    finance: string;
    salaries: string;
    announcements: string;
    staff: string;
    branches: string;
    settings: string;
    portal: string;
    logout: string;
  };
  ai: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    clear: string;
    clearChat: string;
    copy: string;
    copied: string;
    noReply: string;
    error: string;
    errorReply: string;
    emptyHint: string;
    analyzeBtn: string;
    refreshBtn: string;
    insightsTitle: string;
    insightsDesc: string;
  };
}

export type TranslationSchema = TranslationDict;

export const translations: Record<Lang, TranslationDict> = {
  uz: {
    common: {
      save: "Saqlash",
      cancel: "Bekor qilish",
      edit: "Tahrirlash",
      delete: "O'chirish",
      add: "Qo'shish",
      create: "Yaratish",
      close: "Yopish",
      search: "Qidirish",
      loading: "Yuklanmoqda...",
      allBranches: "Barcha filiallar",
      allGroups: "Barcha guruhlar",
      yes: "Ha",
      no: "Yo'q",
      copy: "Nusxa olish",
      copied: "Nusxalandi",
      pcs: "ta",
      currency: "so'm",
    },
    sections: {
      main: "Asosiy",
      study: "O'quv jarayoni",
      manage: "Boshqaruv",
    },
    nav: {
      dashboard: "Dashboard",
      leads: "Lidlar",
      students: "O'quvchilar",
      groups: "Guruhlar",
      courses: "Kurslar",
      attendance: "Davomat",
      finance: "Moliya",
      salaries: "Maoshlar",
      announcements: "Xabarnomalar",
      staff: "Xodimlar",
      branches: "Filiallar",
      settings: "Sozlamalar",
      portal: "Shaxsiy kabinet",
      logout: "Chiqish",
    },
    ai: {
      title: "EduAI Yordamchi",
      subtitle: "Markaz bo'yicha aqlli tahlil va tavsiyalar",
      placeholder: "Savolingizni yozing...",
      send: "Yuborish",
      clear: "Tozalash",
      clearChat: "Suhbatni tozalash",
      copy: "Nusxalash",
      copied: "Nusxalandi",
      noReply: "Javob olinmadi. Qayta urinib ko'ring.",
      error: "AI bilan bog'lanishda xatolik yuz berdi.",
      errorReply: "Xatolik yuz berdi. Qayta urinib ko'ring.",
      emptyHint: "Markaz bo'yicha istalgan savolingizni bering...",
      analyzeBtn: "Tahlil qilish",
      refreshBtn: "Yangilash",
      insightsTitle: "AI Dashboard Tahlili",
      insightsDesc: "Markaz ko'rsatkichlari bo'yicha tezkor xulosa",
    },
  },
  ru: {
    common: {
      save: "Сохранить",
      cancel: "Отмена",
      edit: "Редактировать",
      delete: "Удалить",
      add: "Добавить",
      create: "Создать",
      close: "Закрыть",
      search: "Поиск",
      loading: "Загрузка...",
      allBranches: "Все филиалы",
      allGroups: "Все группы",
      yes: "Да",
      no: "Нет",
      copy: "Копировать",
      copied: "Скопировано",
      pcs: "шт.",
      currency: "сум",
    },
    sections: {
      main: "Основное",
      study: "Учебный процесс",
      manage: "Управление",
    },
    nav: {
      dashboard: "Дашборд",
      leads: "Лиды",
      students: "Ученики",
      groups: "Группы",
      courses: "Курсы",
      attendance: "Посещаемость",
      finance: "Финансы",
      salaries: "Зарплаты",
      announcements: "Рассылки",
      staff: "Сотрудники",
      branches: "Филиалы",
      settings: "Настройки",
      portal: "Личный кабинет",
      logout: "Выйти",
    },
    ai: {
      title: "EduAI Помощник",
      subtitle: "Умная аналитика и рекомендации по центру",
      placeholder: "Задайте вопрос...",
      send: "Отправить",
      clear: "Очистить",
      clearChat: "Очистить чат",
      copy: "Копировать",
      copied: "Скопировано",
      noReply: "Ответ не получен. Попробуйте ещё раз.",
      error: "Ошибка при обращении к AI.",
      errorReply: "Произошла ошибка. Попробуйте снова.",
      emptyHint: "Задайте любой вопрос о вашем центре...",
      analyzeBtn: "Анализировать",
      refreshBtn: "Обновить",
      insightsTitle: "AI-анализ дашборда",
      insightsDesc: "Краткая сводка по показателям центра",
    },
  },
  en: {
    common: {
      save: "Save",
      cancel: "Cancel",
      edit: "Edit",
      delete: "Delete",
      add: "Add",
      create: "Create",
      close: "Close",
      search: "Search",
      loading: "Loading...",
      allBranches: "All branches",
      allGroups: "All groups",
      yes: "Yes",
      no: "No",
      copy: "Copy",
      copied: "Copied",
      pcs: "pcs",
      currency: "UZS",
    },
    sections: {
      main: "Main",
      study: "Academics",
      manage: "Management",
    },
    nav: {
      dashboard: "Dashboard",
      leads: "Leads",
      students: "Students",
      groups: "Groups",
      courses: "Courses",
      attendance: "Attendance",
      finance: "Finance",
      salaries: "Salaries",
      announcements: "Announcements",
      staff: "Staff",
      branches: "Branches",
      settings: "Settings",
      portal: "Student Portal",
      logout: "Log out",
    },
    ai: {
      title: "EduAI Assistant",
      subtitle: "Smart analytics and recommendations for your center",
      placeholder: "Ask a question...",
      send: "Send",
      clear: "Clear",
      clearChat: "Clear chat",
      copy: "Copy",
      copied: "Copied",
      noReply: "No reply received. Please try again.",
      error: "Failed to connect to AI.",
      errorReply: "An error occurred. Please try again.",
      emptyHint: "Ask anything about your center...",
      analyzeBtn: "Analyze",
      refreshBtn: "Refresh",
      insightsTitle: "AI Dashboard Insights",
      insightsDesc: "Quick summary of your center metrics",
    },
  },
};
