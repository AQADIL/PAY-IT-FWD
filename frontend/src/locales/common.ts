import { getLocale } from "../i18n";

export const commonCopy = {
  en: {
    requestFailed: "Could not save this change. Try again.",
    networkError: "Connection lost. Check your connection and try again.",
    unknownTime: "Time to be agreed",
    invalidFields: "Check the highlighted fields and try again.",
  },
  kk: {
    requestFailed: "Өзгерісті сақтай алмадық. Қайта көр.",
    networkError: "Байланыс үзілді. Интернетті тексеріп, қайта көр.",
    unknownTime: "Уақыт келісіледі",
    invalidFields: "Белгіленген өрістерді тексеріп, қайта көр.",
  },
  ru: {
    requestFailed: "Не удалось сохранить изменение. Попробуй ещё раз.",
    networkError: "Нет соединения. Проверь интернет и попробуй ещё раз.",
    unknownTime: "Время уточняется",
    invalidFields: "Проверь отмеченные поля и попробуй ещё раз.",
  },
} as const;

const statuses: Record<string, { en: string; kk: string; ru: string }> = {
  pending: { en: "Under review", kk: "Тексеруде", ru: "На проверке" },
  approved: { en: "Published", kk: "Жарияланды", ru: "Опубликовано" },
  rejected: { en: "Changes needed", kk: "Түзету қажет", ru: "Нужны изменения" },
  requested: {
    en: "Awaiting a reply",
    kk: "Жауап күтілуде",
    ru: "Ожидает ответа",
  },
  confirmed: { en: "Agreed", kk: "Келісілді", ru: "Согласовано" },
  in_progress: { en: "In progress", kk: "Орындалуда", ru: "В процессе" },
  awaiting_confirmation: {
    en: "Awaiting confirmation",
    kk: "Растау күтілуде",
    ru: "Ожидает подтверждения",
  },
  completed: { en: "Completed", kk: "Аяқталды", ru: "Завершено" },
  cancelled: { en: "Cancelled", kk: "Бас тартылды", ru: "Отменено" },
  disputed: { en: "In review", kk: "Қаралуда", ru: "На рассмотрении" },
  review: { en: "In review", kk: "Қаралуда", ru: "На рассмотрении" },
  submitted: {
    en: "Result under review",
    kk: "Нәтиже тексерілуде",
    ru: "Результат на проверке",
  },
  claimed: { en: "Taken", kk: "Алынды", ru: "В работе" },
  open: { en: "Available", kk: "Алуға болады", ru: "Можно взять" },
  available: { en: "Available", kk: "Алуға болады", ru: "Можно взять" },
  paid: { en: "Hours credited", kk: "Сағаттар түсті", ru: "Часы начислены" },
  resolved: {
    en: "Decision made",
    kk: "Шешім қабылданды",
    ru: "Решение принято",
  },
  closed: { en: "Closed", kk: "Жабылды", ru: "Закрыто" },
  partially_settled: {
    en: "Partially paid",
    kk: "Ішінара төленді",
    ru: "Частичная оплата",
  },
};

export const statusLabel = (value: string) =>
  statuses[value]?.[getLocale()] || value;
