import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import common from './locales/ru/common.json';
import auth from './locales/ru/auth.json';
import profile from './locales/ru/profile.json';
import cloud from './locales/ru/cloud.json';
import questionnaire from './locales/ru/questionnaire.json';
import calendar from './locales/ru/calendar.json';
import notifications from './locales/ru/notifications.json';
import ideas from './locales/ru/ideas.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      ru: {
        common,
        auth,
        profile,
        cloud,
        questionnaire,
        calendar,
        notifications,
        ideas,
      },
    },

    lng: 'ru',
    fallbackLng: 'ru',

    defaultNS: 'common',

    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
