/**
 * Texts of the low-level UI components (form labels, password field, search box,
 * error and loading states). Used by the admin and by the sign-in screens, so they
 * live outside both dictionaries.
 */
import { defineMessages } from "@/i18n/admin/core";

export const uiMessages = defineMessages(
  {
    optional: "(optional)",
    showPassword: "Show password",
    hidePassword: "Hide password",
    search: "Search…",
    clearSearch: "Clear search",
    all: "All",
    loading: "Loading…",
    confirm: "Confirm",
    cancel: "Cancel",
    errorTitle: "Something went wrong",
    errorDescription: "We couldn't load this content. Please try again.",
    tryAgain: "Try again",
    close: "Close",
    resetFilters: "Reset filters",
  },
  {
    ru: {
      optional: "(необязательно)",
      showPassword: "Показать пароль",
      hidePassword: "Скрыть пароль",
      search: "Поиск…",
      clearSearch: "Очистить поиск",
      all: "Все",
      loading: "Загрузка…",
      confirm: "Подтвердить",
      cancel: "Отмена",
      errorTitle: "Что-то пошло не так",
      errorDescription: "Не удалось загрузить данные. Попробуйте ещё раз.",
      tryAgain: "Повторить",
      close: "Закрыть",
      resetFilters: "Сбросить фильтры",
    },
    tk: {
      optional: "(hökmany däl)",
      showPassword: "Açar sözüni görkezmek",
      hidePassword: "Açar sözüni gizlemek",
      search: "Gözleg…",
      clearSearch: "Gözlegi arassalamak",
      all: "Hemmesi",
      loading: "Ýüklenýär…",
      confirm: "Tassyklamak",
      cancel: "Ýatyrmak",
      errorTitle: "Näsazlyk ýüze çykdy",
      errorDescription: "Maglumatlary ýükläp bolmady. Täzeden synanyşyň.",
      tryAgain: "Täzeden synanyşmak",
      close: "Ýapmak",
      resetFilters: "Süzgüçleri arassalamak",
    },
  },
);

export type UiMessages = (typeof uiMessages)["en"];
