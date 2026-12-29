#!/usr/bin/env node
/*
 * CNDWN i18n static-site generator.
 *
 * Reads the multilingual templates in tools/templates/ and emits one clean
 * single-language HTML page per language, each at its own URL with correct
 * canonical + hreflang tags (proper multilingual SEO). Run after editing a
 * template:
 *
 *   npm install cheerio        # once
 *   node tools/build-i18n.mjs  # regenerates every page below, plus sitemap.xml
 *
 * Outputs one page per (page type, language) pair — the language sets live in
 * LANGS and the URL for each pair in the *Path maps below:
 *
 *   languages:  en (at the bare path) + de, es, fr, ja, it, pt (under /<lang>/)
 *   page types: home, landing, privacy, bestApp, widgetGuide, widgetHowTo,
 *               liveActivities, vacationCountdown, icloudSync, weddingCountdown,
 *               comparison
 *
 *   e.g. /  /de/  /pt/ … and /cndwn/privacy/  /cndwn/de/privacy/  /cndwn/pt/privacy/ …
 */
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { buildCountdownPages, countdownScripts, nextCountdowns } from './countdown-pages.mjs';
import { HUB_PATH, CALC_PATH } from './countdowns-data.mjs';
import { NEWS_PATH, RELEASES } from './whats-new-data.mjs';
import { buildNews, latestNews, CURRENT } from './whats-new.mjs';

const ROOT = path.resolve(fileURLToPath(import.meta.url), '..', '..');
const SITE = 'https://schillan.com';
const LANGS = ['en', 'de', 'es', 'fr', 'ja', 'it', 'pt'];
const OG_LOCALE = { en: 'en_US', de: 'de_DE', es: 'es_ES', fr: 'fr_FR', ja: 'ja_JP', it: 'it_IT', pt: 'pt_PT' };
const AUTONYM = { en: 'English', de: 'Deutsch', es: 'Español', fr: 'Français', ja: '日本語', it: 'Italiano', pt: 'Português' };
// The homepage and the CNDWN section are separate products sharing one
// domain, so each remembers its own language preference.
const STORAGE_KEY = { home: 'schillan-lang' };
const DEFAULT_STORAGE_KEY = 'cndwn-lang';

const landingPath = { en: '/cndwn/', de: '/cndwn/de/', es: '/cndwn/es/', fr: '/cndwn/fr/', ja: '/cndwn/ja/', it: '/cndwn/it/', pt: '/cndwn/pt/' };
const privacyPath = { en: '/cndwn/privacy/', de: '/cndwn/de/privacy/', es: '/cndwn/es/privacy/', fr: '/cndwn/fr/privacy/', ja: '/cndwn/ja/privacy/', it: '/cndwn/it/privacy/', pt: '/cndwn/pt/privacy/' };
const bestAppPath = { en: '/cndwn/best-countdown-app-iphone/', de: '/cndwn/de/best-countdown-app-iphone/', es: '/cndwn/es/best-countdown-app-iphone/', fr: '/cndwn/fr/best-countdown-app-iphone/', ja: '/cndwn/ja/best-countdown-app-iphone/', it: '/cndwn/it/best-countdown-app-iphone/', pt: '/cndwn/pt/best-countdown-app-iphone/' };
const widgetGuidePath = { en: '/cndwn/countdown-widget-ios/', de: '/cndwn/de/countdown-widget-ios/', es: '/cndwn/es/countdown-widget-ios/', fr: '/cndwn/fr/countdown-widget-ios/', ja: '/cndwn/ja/countdown-widget-ios/', it: '/cndwn/it/countdown-widget-ios/', pt: '/cndwn/pt/countdown-widget-ios/' };
const widgetHowToPath = { en: '/cndwn/how-to-add-countdown-widget/', de: '/cndwn/de/how-to-add-countdown-widget/', es: '/cndwn/es/how-to-add-countdown-widget/', fr: '/cndwn/fr/how-to-add-countdown-widget/', ja: '/cndwn/ja/how-to-add-countdown-widget/', it: '/cndwn/it/how-to-add-countdown-widget/', pt: '/cndwn/pt/how-to-add-countdown-widget/' };
const liveActivitiesPath = { en: '/cndwn/countdown-live-activities/', de: '/cndwn/de/countdown-live-activities/', es: '/cndwn/es/countdown-live-activities/', fr: '/cndwn/fr/countdown-live-activities/', ja: '/cndwn/ja/countdown-live-activities/', it: '/cndwn/it/countdown-live-activities/', pt: '/cndwn/pt/countdown-live-activities/' };
const vacationCountdownPath = { en: '/cndwn/vacation-countdown/', de: '/cndwn/de/vacation-countdown/', es: '/cndwn/es/vacation-countdown/', fr: '/cndwn/fr/vacation-countdown/', ja: '/cndwn/ja/vacation-countdown/', it: '/cndwn/it/vacation-countdown/', pt: '/cndwn/pt/vacation-countdown/' };
const icloudSyncPath = { en: '/cndwn/countdown-icloud-sync/', de: '/cndwn/de/countdown-icloud-sync/', es: '/cndwn/es/countdown-icloud-sync/', fr: '/cndwn/fr/countdown-icloud-sync/', ja: '/cndwn/ja/countdown-icloud-sync/', it: '/cndwn/it/countdown-icloud-sync/', pt: '/cndwn/pt/countdown-icloud-sync/' };
const comparisonPath = { en: '/cndwn/countdown-app-comparison/', de: '/cndwn/de/countdown-app-comparison/', es: '/cndwn/es/countdown-app-comparison/', fr: '/cndwn/fr/countdown-app-comparison/', ja: '/cndwn/ja/countdown-app-comparison/', it: '/cndwn/it/countdown-app-comparison/', pt: '/cndwn/pt/countdown-app-comparison/' };
const weddingCountdownPath = { en: '/cndwn/wedding-countdown/', de: '/cndwn/de/wedding-countdown/', es: '/cndwn/es/wedding-countdown/', fr: '/cndwn/fr/wedding-countdown/', ja: '/cndwn/ja/wedding-countdown/', it: '/cndwn/it/wedding-countdown/', pt: '/cndwn/pt/wedding-countdown/' };
// The app's localized App Store titles (apps.apple.com/<country>/app/id6455257754),
// used as the SoftwareApplication alternateName so it matches the store listing.
const APP_STORE_NAME = {
  en: 'CNDWN – Countdown Timer Widget', de: 'CNDWN – Countdown Timer Widget', es: 'CNDWN – Cuenta Regresiva',
  fr: 'CNDWN – Compte à rebours', ja: 'CNDWN – Countdown Timer Widget', it: 'CNDWN – Conto alla Rovescia',
  pt: 'CNDWN – Contagem Regressiva',
};
// App Store rating summed over every App Store country (refresh with
// `node tools/app-store-rating.mjs`). Templates show it via the {{RATING}},
// {{RATING_COUNT}} and {{RATING_DATE}} tokens, formatted per language.
const APP_RATING = { value: 4.6, count: 63, asOf: '2026-10' };
const homePath = { en: '/', de: '/de/', es: '/es/', fr: '/fr/', ja: '/ja/', it: '/it/', pt: '/pt/' };
const pathFor = {
  landing: landingPath, privacy: privacyPath, bestApp: bestAppPath, widgetGuide: widgetGuidePath,
  widgetHowTo: widgetHowToPath, liveActivities: liveActivitiesPath, vacationCountdown: vacationCountdownPath,
  icloudSync: icloudSyncPath, weddingCountdown: weddingCountdownPath, comparison: comparisonPath, home: homePath,
};

const META = {
  landing: {
    en: {
      title: "CNDWN — Countdown & Countup App for iPhone & Mac",
      desc: "Track birthdays, trips and deadlines with widgets, Live Activities and iCloud sync. Every feature free — no ads, no trackers.",
      ogTitle: 'CNDWN — Beautiful Countdown & Countup App for Apple Devices',
      ogDesc: 'Count down (and up) to what matters with progress bars, gorgeous widgets, Live Activities, iCloud sync and total privacy. For iPhone, iPad, Mac and Apple Watch. Every feature free.',
      howTo: {
        name: 'How to create a countdown in CNDWN',
        steps: [
          { name: 'Add an event', text: 'Type a title and pick a date, or import an event straight from Calendar or Reminders.' },
          { name: 'Make it yours', text: 'Add an emoji, pick a custom color and choose a countdown, countup or progress bar.' },
          { name: 'Watch it tick', text: 'Pin a widget to your Home or Lock Screen and watch every day count down, even in the Dynamic Island.' },
        ],
      },
    },
    de: {
      title: "CNDWN — Countdown-App für iPhone, iPad & Mac",
      desc: "Zähle herunter zu Geburtstagen und Reisen — mit Widgets, Live-Aktivitäten und iCloud-Sync. Alle Funktionen gratis, keine Werbung.",
      ogTitle: 'CNDWN — Schöne Countdown- & Countup-App für Apple-Geräte',
      ogDesc: 'Zähle herunter (und hinauf) zu allem, was zählt – mit Fortschrittsbalken, schönen Widgets, Live-Aktivitäten, iCloud-Sync und voller Privatsphäre. Für iPhone, iPad, Mac und Apple Watch. Alle Funktionen gratis.',
      howTo: {
        name: 'So erstellst du einen Countdown in CNDWN',
        steps: [
          { name: 'Ereignis hinzufügen', text: 'Titel eingeben und Datum wählen — oder ein Ereignis direkt aus Kalender oder Erinnerungen importieren.' },
          { name: 'Mach es persönlich', text: 'Emoji hinzufügen, eigene Farbe wählen und zwischen Countdown, Countup oder Fortschrittsbalken entscheiden.' },
          { name: 'Sieh ihm beim Ticken zu', text: 'Hefte ein Widget an Home- oder Sperrbildschirm und zähl jeden Tag herunter — sogar in der Dynamic Island.' },
        ],
      },
    },
    es: {
      title: "CNDWN — App de cuenta atrás para iPhone y Mac",
      desc: "Cuenta atrás hacia cumpleaños y viajes con widgets, actividades en vivo y sincronización iCloud. Todo gratis, sin anuncios.",
      ogTitle: 'CNDWN — Bonita app de cuenta atrás y adelante para dispositivos Apple',
      ogDesc: 'Cuenta atrás (y adelante) hacia lo que importa: barras de progreso, bonitos widgets, actividades en vivo, sincronización con iCloud y total privacidad. Para iPhone, iPad, Mac y Apple Watch. Todo gratis.',
      howTo: {
        name: 'Cómo crear una cuenta atrás en CNDWN',
        steps: [
          { name: 'Añade un evento', text: 'Escribe un título y elige una fecha, o importa un evento desde Calendario o Recordatorios.' },
          { name: 'Hazlo tuyo', text: 'Añade un emoji, elige un color y decide entre cuenta atrás, adelante o barra de progreso.' },
          { name: 'Míralo avanzar', text: 'Fija un widget en tu pantalla de inicio o bloqueo y ve pasar cada día — incluso en la Dynamic Island.' },
        ],
      },
    },
    fr: {
      title: "CNDWN — App de compte à rebours pour iPhone et Mac",
      desc: "Comptez les jours avant anniversaires et voyages avec widgets, Activités en direct et iCloud. Toutes les fonctions gratuites.",
      ogTitle: "CNDWN — Belle app de compte à rebours pour appareils Apple",
      ogDesc: "Compte à rebours (et compteur de jours) vers ce qui compte, avec barres de progression, superbes widgets, Activités en direct, synchronisation iCloud et confidentialité totale. Pour iPhone, iPad, Mac et Apple Watch. Toutes les fonctions gratuites.",
      howTo: {
        name: "Comment créer un compte à rebours dans CNDWN",
        steps: [
          { name: "Ajoutez un événement", text: "Saisissez un titre et choisissez une date, ou importez un événement directement depuis Calendrier ou Rappels." },
          { name: "Personnalisez-le", text: "Ajoutez un emoji, choisissez une couleur personnalisée et optez pour un compte à rebours, un compteur de jours ou une barre de progression." },
          { name: "Regardez-le défiler", text: "Épinglez un widget sur votre écran d'accueil ou verrouillé et regardez chaque jour défiler — même dans la Dynamic Island." },
        ],
      },
    },
    ja: {
      title: "CNDWN — カウントダウンアプリ",
      desc: "誕生日や旅行までをウィジェットとライブアクティビティでカウントダウン。全機能無料、広告なし。",
      ogTitle: "CNDWN — Apple製デバイス向けの美しいカウントダウンアプリ",
      ogDesc: "プログレスバー、美しいウィジェット、ライブアクティビティ、iCloud同期、完全なプライバシーで大切な瞬間までカウントダウン(&カウントアップ)。iPhone・iPad・Mac・Apple Watch対応。すべての機能が無料。",
      howTo: {
        name: "CNDWNでカウントダウンを作成する方法",
        steps: [
          { name: "イベントを追加", text: "タイトルを入力して日付を選ぶか、カレンダーやリマインダーからイベントを直接インポートします。" },
          { name: "自分好みにカスタマイズ", text: "絵文字を追加し、好きな色を選んで、カウントダウン、カウントアップ、プログレスバーから選択します。" },
          { name: "カウントを見守る", text: "ウィジェットをホーム画面やロック画面に配置すれば、Dynamic Islandでも毎日のカウントを確認できます。" },
        ],
      },
    },
    it: {
      title: "CNDWN — App di conto alla rovescia per iPhone e Mac",
      desc: "Conto alla rovescia per compleanni e viaggi con widget, Attività Live e sync iCloud. Tutte le funzioni gratuite, senza pubblicità.",
      ogTitle: "CNDWN — Bella app di conto alla rovescia per dispositivi Apple",
      ogDesc: "Conto alla rovescia (e in avanti) verso ciò che conta, con barre di progresso, widget bellissimi, Attività Live, sincronizzazione iCloud e privacy totale. Per iPhone, iPad, Mac e Apple Watch. Tutte le funzioni gratuite.",
      howTo: {
        name: "Come creare un conto alla rovescia in CNDWN",
        steps: [
          { name: "Aggiungi un evento", text: "Scrivi un titolo e scegli una data, oppure importa un evento direttamente da Calendario o Promemoria." },
          { name: "Personalizzalo", text: "Aggiungi un'emoji, scegli un colore personalizzato e opta per conto alla rovescia, conteggio giorni o barra di progresso." },
          { name: "Guardalo scorrere", text: "Fissa un widget sulla schermata Home o di Blocco e guarda ogni giorno passare — anche nella Dynamic Island." },
        ],
      },
    },
    pt: {
      title: "CNDWN — App de contagem decrescente para iPhone e Mac",
      desc: "Contagem decrescente para aniversários e viagens com widgets, Atividades em Direto e sincronização iCloud. Tudo gratuito, sem publicidade.",
      ogTitle: "CNDWN — Bela app de contagem decrescente para dispositivos Apple",
      ogDesc: "Conta o tempo até (e desde) o que importa, com barras de progresso, widgets bonitos, Atividades em Direto, sincronização iCloud e privacidade total. Para iPhone, iPad, Mac e Apple Watch. Todas as funcionalidades gratuitas.",
      howTo: {
        name: "Como criar uma contagem decrescente no CNDWN",
        steps: [
          { name: "Adiciona um evento", text: "Escreve um título e escolhe uma data, ou importa um evento diretamente do Calendário ou dos Lembretes." },
          { name: "Torna-a tua", text: "Adiciona um emoji, escolhe uma cor personalizada e opta por contagem decrescente, crescente ou barra de progresso." },
          { name: "Vê-a a avançar", text: "Fixa um widget no ecrã principal ou bloqueado e vê os dias a passar — até na Dynamic Island." },
        ],
      },
    },
  },
  privacy: {
    en: {
      title: "CNDWN — Privacy Policy",
      desc: "Privacy Policy for the CNDWN countdown app (GDPR). No ads, no trackers — your countdowns stay on your device and in your own iCloud.",
    },
    de: {
      title: "CNDWN — Datenschutzerklärung",
      desc: "Datenschutzerklärung der Countdown-App CNDWN (DSGVO). Keine Werbung, keine Tracker – deine Countdowns bleiben auf deinem Gerät und in deiner iCloud.",
    },
    es: {
      title: "CNDWN — Política de Privacidad",
      desc: "Política de privacidad de CNDWN (RGPD). Sin anuncios ni rastreadores: tus cuentas atrás quedan en tu dispositivo y tu iCloud.",
    },
    fr: {
      title: "CNDWN — Politique de confidentialité",
      desc: "Politique de confidentialité de CNDWN (RGPD). Aucune publicité ni tracker : vos comptes à rebours restent sur votre appareil et votre iCloud.",
    },
    ja: {
      title: "CNDWN — プライバシーポリシー",
      desc: "カウントダウンアプリCNDWNのプライバシーポリシー(GDPR準拠)。広告なし、トラッキングなし — あなたのカウントダウンはあなたの端末とあなた自身のiCloudの中だけに留まります。",
    },
    it: {
      title: "CNDWN — Informativa sulla privacy",
      desc: "Informativa sulla privacy di CNDWN (GDPR). Nessuna pubblicità né tracciamento: i tuoi conti restano sul dispositivo e nel tuo iCloud.",
    },
    pt: {
      title: "CNDWN — Política de Privacidade",
      desc: "Política de Privacidade do CNDWN (RGPD). Sem publicidade nem rastreadores: as tuas contagens ficam no teu dispositivo e na tua iCloud.",
    },
  },
  bestApp: {
    en: {
      title: "Best Free Countdown App for iPhone (2026 Guide) — CNDWN",
      desc: "What to look for in the best iPhone countdown app — privacy, widgets, Live Activities, iCloud sync — and why CNDWN includes every feature free.",
      breadcrumbName: 'Best Countdown App for iPhone',
    },
    de: {
      title: "Beste kostenlose Countdown-App fürs iPhone (2026) — CNDWN",
      desc: "Worauf es bei der besten Countdown-App fürs iPhone ankommt — Datenschutz, Widgets, Live-Aktivitäten, iCloud-Sync — und warum CNDWN alles gratis bietet.",
      breadcrumbName: 'Beste Countdown-App für iPhone',
    },
    es: {
      title: "Mejor app de cuenta atrás gratis para iPhone (2026) — CNDWN",
      desc: "Qué buscar en la mejor app de cuenta atrás para iPhone — privacidad, widgets, actividades en vivo, iCloud — y por qué CNDWN lo ofrece todo gratis.",
      breadcrumbName: 'Mejor app de cuenta atrás para iPhone',
    },
    fr: {
      title: "Meilleure app de compte à rebours gratuite (2026) — CNDWN",
      desc: "Ce qu'il faut chercher dans la meilleure app de compte à rebours iPhone — confidentialité, widgets, Activités en direct — et pourquoi CNDWN est gratuite.",
      breadcrumbName: "Meilleure app de compte à rebours pour iPhone",
    },
    ja: {
      title: "iPhone最強の無料カウントダウンアプリ — CNDWN",
      desc: "プライバシー、ウィジェット、ライブアクティビティ、iCloud同期など、iPhone向けカウントダウンアプリの選び方とCNDWNが無料な理由。",
      breadcrumbName: "iPhone向け最高のカウントダウンアプリ",
    },
    it: {
      title: "Migliore app di conto alla rovescia gratis (2026) — CNDWN",
      desc: "Cosa cercare nella migliore app di conto alla rovescia per iPhone — privacy, widget, Attività Live — e perché CNDWN è gratis al 100%.",
      breadcrumbName: "Migliore app di conto alla rovescia per iPhone",
    },
    pt: {
      title: "Melhor app de contagem decrescente grátis (2026) — CNDWN",
      desc: "O que procurar na melhor app de contagem decrescente para iPhone — privacidade, widgets, Atividades em Direto — e porque o CNDWN é grátis a 100%.",
      breadcrumbName: "Melhor app de contagem decrescente para iPhone",
    },
  },
  widgetGuide: {
    en: {
      title: "Countdown Widgets for iPhone: Home, Lock & StandBy — CNDWN",
      desc: "A guide to iOS countdown widgets — Home Screen, Lock Screen, StandBy and Live Activities — and how to set one up with CNDWN, free for iPhone.",
      breadcrumbName: 'Countdown Widgets for iOS',
    },
    de: {
      title: "Countdown-Widgets fürs iPhone: Home & StandBy — CNDWN",
      desc: "Ein Leitfaden zu Countdown-Widgets unter iOS: Home-, Sperrbildschirm und StandBy, Live-Aktivitäten und Dynamic Island — mit CNDWN einrichten.",
      breadcrumbName: 'Countdown-Widgets für iOS',
    },
    es: {
      title: "Widgets de cuenta atrás para iPhone: inicio y StandBy — CNDWN",
      desc: "Guía de widgets de cuenta atrás en iOS: inicio, bloqueo, StandBy, actividades en vivo y Dynamic Island — cómo configurarlos con CNDWN.",
      breadcrumbName: 'Widgets de cuenta atrás para iOS',
    },
    fr: {
      title: "Widgets de compte à rebours : accueil et StandBy — CNDWN",
      desc: "Guide des widgets de compte à rebours iOS : accueil, verrouillé, StandBy, Activités en direct et Dynamic Island — avec CNDWN.",
      breadcrumbName: "Widgets de compte à rebours pour iOS",
    },
    ja: {
      title: "iPhoneカウントダウンウィジェットガイド — CNDWN",
      desc: "ホーム画面・ロック画面・StandByウィジェットとライブアクティビティの使い方、CNDWNでの設定方法。",
      breadcrumbName: "iOS向けカウントダウンウィジェット",
    },
    it: {
      title: "Widget di conto alla rovescia iPhone: Home e StandBy — CNDWN",
      desc: "Guida ai widget di conto alla rovescia su iOS: Home, Blocco, StandBy, Attività Live e Dynamic Island — come configurarli con CNDWN.",
      breadcrumbName: "Widget di conto alla rovescia per iOS",
    },
    pt: {
      title: "Widgets de contagem decrescente iPhone: ecrã e StandBy — CNDWN",
      desc: "Guia dos widgets de contagem decrescente no iOS: ecrã principal, ecrã bloqueado, StandBy, Atividades em Direto e Dynamic Island — como configurá-los com o CNDWN.",
      breadcrumbName: "Widgets de contagem decrescente para iOS",
    },
  },
  widgetHowTo: {
    en: {
      title: "How to Add a Countdown Widget on iPhone — CNDWN",
      desc: "A simple step-by-step guide to adding a CNDWN countdown widget to your iPhone Home Screen, Lock Screen or StandBy.",
      breadcrumbName: 'How to Add a Countdown Widget',
      howTo: {
        name: 'How to add a countdown widget on iPhone',
        steps: [
          { name: 'Download CNDWN', text: 'Get CNDWN for free from the App Store and open it.' },
          { name: 'Create a countdown', text: 'Tap +, add a title and pick a date — or import an event straight from Calendar or Reminders.' },
          { name: 'Long-press your Home Screen', text: 'Touch and hold any empty area of your Home Screen until the icons start to jiggle.' },
          { name: 'Tap the + button', text: 'Tap the + in the top corner to open the widget gallery.' },
          { name: 'Search for CNDWN', text: 'Type "CNDWN" in the search bar and select it from the results.' },
          { name: 'Choose a size and add it', text: 'Swipe to pick small, medium or large, then tap Add Widget. Tap Done to finish.' },
        ],
      },
    },
    de: {
      title: "So fügst du ein Countdown-Widget aufs iPhone hinzu — CNDWN",
      desc: "Schritt-für-Schritt-Anleitung: Countdown-Widget von CNDWN auf Home-Bildschirm, Sperrbildschirm oder StandBy hinzufügen.",
      breadcrumbName: 'Countdown-Widget hinzufügen',
      howTo: {
        name: 'So fügst du ein Countdown-Widget auf dem iPhone hinzu',
        steps: [
          { name: 'CNDWN herunterladen', text: 'Lade CNDWN kostenlos aus dem App Store und öffne es.' },
          { name: 'Erstelle einen Countdown', text: 'Tippe auf +, gib einen Titel ein und wähle ein Datum — oder importiere ein Ereignis direkt aus Kalender oder Erinnerungen.' },
          { name: 'Halte deinen Home-Bildschirm gedrückt', text: 'Berühre und halte eine leere Stelle auf dem Home-Bildschirm, bis die Symbole wackeln.' },
          { name: 'Tippe auf die Schaltfläche +', text: 'Tippe oben in der Ecke auf +, um die Widget-Galerie zu öffnen.' },
          { name: 'Suche nach CNDWN', text: 'Gib "CNDWN" in die Suchleiste ein und wähle es aus den Ergebnissen aus.' },
          { name: 'Wähle eine Größe und füge es hinzu', text: 'Wische, um klein, mittel oder groß zu wählen, und tippe dann auf Widget hinzufügen. Tippe auf Fertig.' },
        ],
      },
    },
    es: {
      title: "Cómo añadir un widget de cuenta atrás en iPhone — CNDWN",
      desc: "Guía paso a paso para añadir un widget de cuenta atrás de CNDWN a tu pantalla de inicio, bloqueo o StandBy.",
      breadcrumbName: 'Cómo añadir un widget de cuenta atrás',
      howTo: {
        name: 'Cómo añadir un widget de cuenta atrás en iPhone',
        steps: [
          { name: 'Descarga CNDWN', text: 'Consigue CNDWN gratis en la App Store y ábrelo.' },
          { name: 'Crea una cuenta atrás', text: 'Toca +, añade un título y elige una fecha — o importa un evento desde Calendario o Recordatorios.' },
          { name: 'Mantén pulsada tu pantalla de inicio', text: 'Toca y mantén pulsada una zona vacía de tu pantalla de inicio hasta que los iconos empiecen a moverse.' },
          { name: 'Toca el botón +', text: 'Toca el + en la esquina superior para abrir la galería de widgets.' },
          { name: 'Busca CNDWN', text: 'Escribe "CNDWN" en la barra de búsqueda y selecciónalo entre los resultados.' },
          { name: 'Elige un tamaño y añádelo', text: 'Desliza para elegir pequeño, mediano o grande, y toca Añadir widget. Toca Listo.' },
        ],
      },
    },
    fr: {
      title: "Comment ajouter un widget de compte à rebours iPhone — CNDWN",
      desc: "Guide étape par étape pour ajouter un widget de compte à rebours CNDWN à l'écran d'accueil, verrouillé ou StandBy.",
      breadcrumbName: "Comment ajouter un widget de compte à rebours",
      howTo: {
        name: "Comment ajouter un widget de compte à rebours sur iPhone",
        steps: [
          { name: "Téléchargez CNDWN", text: "Obtenez CNDWN gratuitement sur l'App Store et ouvrez-le." },
          { name: "Créez un compte à rebours", text: "Appuyez sur +, ajoutez un titre et choisissez une date — ou importez un événement directement depuis Calendrier ou Rappels." },
          { name: "Appuyez longuement sur votre écran d'accueil", text: "Touchez et maintenez une zone vide de votre écran d'accueil jusqu'à ce que les icônes se mettent à trembler." },
          { name: "Appuyez sur le bouton +", text: "Appuyez sur le + dans le coin supérieur pour ouvrir la galerie de widgets." },
          { name: "Recherchez CNDWN", text: "Tapez « CNDWN » dans la barre de recherche et sélectionnez-le parmi les résultats." },
          { name: "Choisissez une taille et ajoutez-le", text: "Faites glisser pour choisir petit, moyen ou grand, puis appuyez sur Ajouter le widget. Appuyez sur Terminé." },
        ],
      },
    },
    ja: {
      title: "iPhoneにカウントダウンウィジェットを追加 — CNDWN",
      desc: "CNDWNのカウントダウンウィジェットをホーム画面・ロック画面・StandByに追加する手順。",
      breadcrumbName: "カウントダウンウィジェットの追加方法",
      howTo: {
        name: "iPhoneでカウントダウンウィジェットを追加する方法",
        steps: [
          { name: "CNDWNをダウンロード", text: "App StoreからCNDWNを無料で入手して開きます。" },
          { name: "カウントダウンを作成", text: "+をタップしてタイトルを入力し、日付を選択します — またはカレンダーやリマインダーからイベントを直接インポートします。" },
          { name: "ホーム画面を長押し", text: "アイコンが揺れ始めるまで、ホーム画面の空いている場所を長押しします。" },
          { name: "+ボタンをタップ", text: "画面上部の+をタップしてウィジェットギャラリーを開きます。" },
          { name: "CNDWNを検索", text: "検索バーに「CNDWN」と入力し、結果から選択します。" },
          { name: "サイズを選んで追加", text: "スワイプして小・中・大から選び、ウィジェットを追加をタップします。最後に完了をタップします。" },
        ],
      },
    },
    it: {
      title: "Come aggiungere un widget di conto alla rovescia — CNDWN",
      desc: "Guida passo dopo passo per aggiungere un widget di conto alla rovescia CNDWN su Home, Blocco o StandBy.",
      breadcrumbName: "Come aggiungere un widget di conto alla rovescia",
      howTo: {
        name: "Come aggiungere un widget di conto alla rovescia su iPhone",
        steps: [
          { name: "Scarica CNDWN", text: "Ottieni CNDWN gratis dall'App Store e aprilo." },
          { name: "Crea un conto alla rovescia", text: "Tocca +, aggiungi un titolo e scegli una data — oppure importa un evento direttamente da Calendario o Promemoria." },
          { name: "Tieni premuto sulla schermata Home", text: "Tocca e tieni premuta un'area vuota della schermata Home finché le icone non iniziano a tremolare." },
          { name: "Tocca il pulsante +", text: "Tocca il + nell'angolo superiore per aprire la galleria dei widget." },
          { name: "Cerca CNDWN", text: "Digita \"CNDWN\" nella barra di ricerca e selezionalo tra i risultati." },
          { name: "Scegli una dimensione e aggiungilo", text: "Scorri per scegliere piccolo, medio o grande, poi tocca Aggiungi widget. Tocca Fine." },
        ],
      },
    },
    pt: {
      title: "Como adicionar um widget de contagem no iPhone — CNDWN",
      desc: "Guia passo a passo para adicionar um widget de contagem decrescente do CNDWN ao ecrã principal, ao ecrã bloqueado ou ao StandBy.",
      breadcrumbName: "Como adicionar um widget de contagem decrescente",
      howTo: {
        name: "Como adicionar um widget de contagem decrescente no iPhone",
        steps: [
          { name: "Descarrega o CNDWN", text: "Obtém o CNDWN gratuitamente na App Store e abre-o." },
          { name: "Cria uma contagem decrescente", text: "Toca em +, adiciona um título e escolhe uma data — ou importa um evento diretamente do Calendário ou dos Lembretes." },
          { name: "Toca e mantém premido o ecrã principal", text: "Toca e mantém premida uma zona vazia do teu ecrã principal até os ícones começarem a tremer." },
          { name: "Toca no botão +", text: "Toca no + no canto superior para abrir a galeria de widgets." },
          { name: "Procura CNDWN", text: "Escreve \"CNDWN\" na barra de pesquisa e seleciona-o nos resultados." },
          { name: "Escolhe um tamanho e adiciona-o", text: "Desliza para escolher pequeno, médio ou grande e toca em Adicionar widget. Toca em Concluído." },
        ],
      },
    },
  },
  liveActivities: {
    en: {
      title: "How to Add a Countdown Live Activity on iPhone — CNDWN",
      desc: "How to turn on Live Activities and start a real-time countdown on your iPhone Lock Screen and in the Dynamic Island with CNDWN.",
      breadcrumbName: 'Countdown Live Activities',
      howTo: {
        name: 'How to add a countdown Live Activity on iPhone',
        steps: [
          { name: 'Check your iOS version', text: 'Make sure your iPhone is running iOS 16.1 or later — Live Activities require it.' },
          { name: 'Turn on Live Activities for CNDWN', text: 'Open Settings, scroll to CNDWN and make sure Live Activities is switched on.' },
          { name: 'Open a countdown in CNDWN', text: 'Open the app and select the countdown you want to follow live.' },
          { name: 'Start the Live Activity', text: 'Tap Start Live Activity on the countdown. It will appear right away.' },
          { name: 'Lock your phone to see it', text: 'Lock your iPhone to see the live countdown on the Lock Screen, and in the Dynamic Island if your model has one.' },
        ],
      },
    },
    de: {
      title: "Countdown-Live-Aktivität aufs iPhone hinzufügen — CNDWN",
      desc: "So schaltest du Live-Aktivitäten ein und startest einen Countdown in Echtzeit auf dem Sperrbildschirm und in der Dynamic Island mit CNDWN.",
      breadcrumbName: 'Countdown-Live-Aktivitäten',
      howTo: {
        name: 'So fügst du eine Countdown-Live-Aktivität auf dem iPhone hinzu',
        steps: [
          { name: 'Prüfe deine iOS-Version', text: 'Stelle sicher, dass dein iPhone mit iOS 16.1 oder neuer läuft — das ist Voraussetzung für Live-Aktivitäten.' },
          { name: 'Aktiviere Live-Aktivitäten für CNDWN', text: 'Öffne Einstellungen, gehe zu CNDWN und stelle sicher, dass Live-Aktivitäten aktiviert ist.' },
          { name: 'Öffne einen Countdown in CNDWN', text: 'Öffne die App und wähle den Countdown, den du live verfolgen möchtest.' },
          { name: 'Starte die Live-Aktivität', text: 'Tippe beim Countdown auf Live-Aktivität starten. Sie erscheint sofort.' },
          { name: 'Sperre dein Handy, um sie zu sehen', text: 'Sperre dein iPhone, um den Live-Countdown auf dem Sperrbildschirm zu sehen — und in der Dynamic Island, falls dein Modell eine hat.' },
        ],
      },
    },
    es: {
      title: "Actividad en vivo de cuenta atrás en iPhone — CNDWN",
      desc: "Cómo activar las actividades en vivo e iniciar una cuenta atrás en tiempo real en la pantalla de bloqueo y la Dynamic Island de tu iPhone con CNDWN.",
      breadcrumbName: 'Actividades en vivo de cuenta atrás',
      howTo: {
        name: 'Cómo añadir una actividad en vivo de cuenta atrás en iPhone',
        steps: [
          { name: 'Comprueba tu versión de iOS', text: 'Asegúrate de que tu iPhone tiene iOS 16.1 o posterior — es un requisito para las actividades en vivo.' },
          { name: 'Activa las actividades en vivo para CNDWN', text: 'Abre Ajustes, ve a CNDWN y comprueba que las actividades en vivo estén activadas.' },
          { name: 'Abre una cuenta atrás en CNDWN', text: 'Abre la app y elige la cuenta atrás que quieres seguir en vivo.' },
          { name: 'Inicia la actividad en vivo', text: 'Toca Iniciar actividad en vivo en la cuenta atrás. Aparecerá al instante.' },
          { name: 'Bloquea tu teléfono para verla', text: 'Bloquea tu iPhone para ver la cuenta atrás en vivo en la pantalla de bloqueo, y en la Dynamic Island si tu modelo la tiene.' },
        ],
      },
    },
    fr: {
      title: "Activité en direct de compte à rebours iPhone — CNDWN",
      desc: "Comment activer les Activités en direct et démarrer un compte à rebours en temps réel avec CNDWN.",
      breadcrumbName: "Activités en direct de compte à rebours",
      howTo: {
        name: "Comment ajouter une Activité en direct de compte à rebours sur iPhone",
        steps: [
          { name: "Vérifiez votre version d'iOS", text: "Assurez-vous que votre iPhone utilise iOS 16.1 ou une version ultérieure — c'est nécessaire pour les Activités en direct." },
          { name: "Activez les Activités en direct pour CNDWN", text: "Ouvrez Réglages, faites défiler jusqu'à CNDWN et vérifiez que les Activités en direct sont activées." },
          { name: "Ouvrez un compte à rebours dans CNDWN", text: "Ouvrez l'app et sélectionnez le compte à rebours que vous voulez suivre en direct." },
          { name: "Démarrez l'Activité en direct", text: "Appuyez sur Démarrer l'Activité en direct sur le compte à rebours. Elle apparaît aussitôt." },
          { name: "Verrouillez votre téléphone pour la voir", text: "Verrouillez votre iPhone pour voir le compte à rebours en direct sur l'écran verrouillé, et dans la Dynamic Island si votre modèle en dispose." },
        ],
      },
    },
    ja: {
      title: "iPhoneでライブアクティビティを追加 — CNDWN",
      desc: "CNDWNを使ってライブアクティビティをオンにし、iPhoneのロック画面とDynamic Islandでリアルタイムのカウントダウンを開始する方法。",
      breadcrumbName: "カウントダウンのライブアクティビティ",
      howTo: {
        name: "iPhoneでカウントダウンのライブアクティビティを追加する方法",
        steps: [
          { name: "iOSのバージョンを確認", text: "iPhoneがiOS 16.1以降であることを確認してください — ライブアクティビティにはこれが必要です。" },
          { name: "CNDWNのライブアクティビティをオンにする", text: "設定を開き、CNDWNまでスクロールして、ライブアクティビティがオンになっていることを確認します。" },
          { name: "CNDWNでカウントダウンを開く", text: "アプリを開き、ライブで追跡したいカウントダウンを選択します。" },
          { name: "ライブアクティビティを開始", text: "カウントダウン画面で「ライブアクティビティを開始」をタップします。すぐに表示されます。" },
          { name: "画面をロックして確認", text: "iPhoneをロックすると、ロック画面でライブカウントダウンを確認できます。対応機種ではDynamic Islandでも表示されます。" },
        ],
      },
    },
    it: {
      title: "Attività Live di conto alla rovescia su iPhone — CNDWN",
      desc: "Come attivare le Attività Live e avviare un conto alla rovescia in tempo reale sulla schermata di Blocco e nella Dynamic Island del tuo iPhone con CNDWN.",
      breadcrumbName: "Attività Live di conto alla rovescia",
      howTo: {
        name: "Come aggiungere un'Attività Live di conto alla rovescia su iPhone",
        steps: [
          { name: "Controlla la versione di iOS", text: "Assicurati che il tuo iPhone abbia iOS 16.1 o versioni successive — è richiesto per le Attività Live." },
          { name: "Attiva le Attività Live per CNDWN", text: "Apri Impostazioni, scorri fino a CNDWN e verifica che le Attività Live siano attivate." },
          { name: "Apri un conto alla rovescia in CNDWN", text: "Apri l'app e seleziona il conto alla rovescia che vuoi seguire in tempo reale." },
          { name: "Avvia l'Attività Live", text: "Tocca Avvia Attività Live sul conto alla rovescia. Comparirà subito." },
          { name: "Blocca il telefono per vederla", text: "Blocca il tuo iPhone per vedere il conto alla rovescia live sulla schermata di Blocco, e nella Dynamic Island se il tuo modello ce l'ha." },
        ],
      },
    },
    pt: {
      title: "Atividade em Direto de contagem no iPhone — CNDWN",
      desc: "Como ativar as Atividades em Direto e iniciar uma contagem decrescente em tempo real no ecrã bloqueado e na Dynamic Island do teu iPhone com o CNDWN.",
      breadcrumbName: "Atividades em Direto de contagem decrescente",
      howTo: {
        name: "Como adicionar uma Atividade em Direto de contagem decrescente no iPhone",
        steps: [
          { name: "Verifica a tua versão do iOS", text: "Certifica-te de que o teu iPhone tem o iOS 16.1 ou posterior — é necessário para as Atividades em Direto." },
          { name: "Ativa as Atividades em Direto para o CNDWN", text: "Abre as Definições, desce até CNDWN e certifica-te de que as Atividades em Direto estão ativadas." },
          { name: "Abre uma contagem decrescente no CNDWN", text: "Abre a app e seleciona a contagem decrescente que queres seguir em direto." },
          { name: "Inicia a Atividade em Direto", text: "Toca em Iniciar Atividade em Direto na contagem decrescente. Aparece de imediato." },
          { name: "Bloqueia o telefone para a ver", text: "Bloqueia o teu iPhone para ver a contagem em direto no ecrã bloqueado e, se o teu modelo a tiver, na Dynamic Island." },
        ],
      },
    },
  },
  vacationCountdown: {
    en: {
      title: "Vacation Countdown: Count Down to Your Next Trip — CNDWN",
      desc: "How to set up a vacation or trip countdown with CNDWN — add your departure date, pin a widget and share it with your travel companions.",
      breadcrumbName: 'Vacation & Trip Countdown',
    },
    de: {
      title: "Urlaubs-Countdown: Zähl herunter zu deiner Reise — CNDWN",
      desc: "So richtest du einen Urlaubs-Countdown mit CNDWN ein — Abreisedatum hinzufügen, Widget anheften, mit Reisebegleitern teilen.",
      breadcrumbName: 'Urlaubs- & Reise-Countdown',
    },
    es: {
      title: "Cuenta atrás de vacaciones: tu próximo viaje — CNDWN",
      desc: "Cómo configurar una cuenta atrás de vacaciones o viaje con CNDWN — añade tu fecha de salida, fija un widget y compártela con tus compañeros de viaje.",
      breadcrumbName: 'Cuenta atrás de vacaciones y viajes',
    },
    fr: {
      title: "Compte à rebours de vacances : votre prochain voyage — CNDWN",
      desc: "Comment configurer un compte à rebours de vacances avec CNDWN — date de départ, widget et partage avec vos compagnons de voyage.",
      breadcrumbName: "Compte à rebours de vacances et de voyage",
    },
    ja: {
      title: "旅行カウントダウン — CNDWN",
      desc: "CNDWNで旅行や休暇のカウントダウンを設定する方法 — 出発日を追加し、ウィジェットを配置して、旅の仲間と共有しましょう。",
      breadcrumbName: "旅行・休暇カウントダウン",
    },
    it: {
      title: "Conto alla rovescia per vacanze: prossimo viaggio — CNDWN",
      desc: "Come impostare un conto alla rovescia per le vacanze con CNDWN — data di partenza, widget e condivisione con i compagni di viaggio.",
      breadcrumbName: "Conto alla rovescia per vacanze e viaggi",
    },
    pt: {
      title: "Contagem decrescente de férias: a próxima viagem — CNDWN",
      desc: "Como configurar uma contagem decrescente de férias ou viagem com o CNDWN — data de partida, widget e partilha com os companheiros de viagem.",
      breadcrumbName: "Contagem decrescente de férias e viagens",
    },
  },
  icloudSync: {
    en: {
      title: "Sync Countdowns Across iPhone, iPad, Mac & Watch — CNDWN",
      desc: "How to sync your countdowns automatically across iPhone, iPad, Mac and Apple Watch with CNDWN and your own private iCloud account.",
      breadcrumbName: 'Sync Countdowns Across Devices',
      howTo: {
        name: 'How to sync countdowns across iPhone, iPad, Mac and Apple Watch',
        steps: [
          { name: 'Turn on iCloud on each device', text: 'Open Settings, tap your name, then iCloud, and make sure iCloud Drive is turned on.' },
          { name: 'Sign in with the same Apple ID everywhere', text: 'Use the same Apple ID on your iPhone, iPad, Mac and Apple Watch.' },
          { name: 'Open CNDWN on each device', text: 'Install CNDWN and open it — your countdowns appear automatically, no setup needed.' },
          { name: 'Use Handoff to pick up where you left off', text: 'Start editing a countdown on your iPhone and continue instantly on your iPad or Mac.' },
        ],
      },
    },
    de: {
      title: "Countdowns auf iPhone, iPad, Mac & Watch syncen — CNDWN",
      desc: "So synchronisierst du deine Countdowns automatisch auf iPhone, iPad, Mac und Apple Watch mit CNDWN und deiner eigenen privaten iCloud.",
      breadcrumbName: 'Countdowns geräteübergreifend synchronisieren',
      howTo: {
        name: 'So synchronisierst du Countdowns auf iPhone, iPad, Mac und Apple Watch',
        steps: [
          { name: 'Aktiviere iCloud auf jedem Gerät', text: 'Öffne Einstellungen, tippe auf deinen Namen und dann auf iCloud, und stelle sicher, dass iCloud-Drive aktiviert ist.' },
          { name: 'Melde dich überall mit derselben Apple-ID an', text: 'Nutze auf iPhone, iPad, Mac und Apple Watch dieselbe Apple-ID.' },
          { name: 'Öffne CNDWN auf jedem Gerät', text: 'Installiere CNDWN und öffne es — deine Countdowns erscheinen automatisch, ohne weitere Einrichtung.' },
          { name: 'Mach mit Handoff nahtlos weiter', text: 'Beginne die Bearbeitung eines Countdowns auf deinem iPhone und mach sofort auf iPad oder Mac weiter.' },
        ],
      },
    },
    es: {
      title: "Sincroniza cuentas atrás en iPhone, iPad, Mac y Watch — CNDWN",
      desc: "Cómo sincronizar automáticamente tus cuentas atrás en iPhone, iPad, Mac y Apple Watch con CNDWN y tu propia cuenta privada de iCloud.",
      breadcrumbName: 'Sincronizar cuentas atrás entre dispositivos',
      howTo: {
        name: 'Cómo sincronizar cuentas atrás en iPhone, iPad, Mac y Apple Watch',
        steps: [
          { name: 'Activa iCloud en cada dispositivo', text: 'Abre Ajustes, toca tu nombre y luego iCloud, y comprueba que iCloud Drive esté activado.' },
          { name: 'Inicia sesión con el mismo Apple ID en todos lados', text: 'Usa el mismo Apple ID en tu iPhone, iPad, Mac y Apple Watch.' },
          { name: 'Abre CNDWN en cada dispositivo', text: 'Instala CNDWN y ábrelo — tus cuentas atrás aparecen automáticamente, sin configuración adicional.' },
          { name: 'Usa Handoff para continuar donde lo dejaste', text: 'Empieza a editar una cuenta atrás en tu iPhone y continúa al instante en tu iPad o Mac.' },
        ],
      },
    },
    fr: {
      title: "Synchroniser les comptes à rebours entre appareils — CNDWN",
      desc: "Comment synchroniser automatiquement vos comptes à rebours sur iPhone, iPad, Mac et Apple Watch avec CNDWN et votre propre compte iCloud privé.",
      breadcrumbName: "Synchroniser les comptes à rebours entre appareils",
      howTo: {
        name: "Comment synchroniser des comptes à rebours sur iPhone, iPad, Mac et Apple Watch",
        steps: [
          { name: "Activez iCloud sur chaque appareil", text: "Ouvrez Réglages, appuyez sur votre nom, puis iCloud, et assurez-vous qu'iCloud Drive est activé." },
          { name: "Connectez-vous avec le même identifiant Apple partout", text: "Utilisez le même identifiant Apple sur votre iPhone, iPad, Mac et Apple Watch." },
          { name: "Ouvrez CNDWN sur chaque appareil", text: "Installez CNDWN et ouvrez-le — vos comptes à rebours apparaissent automatiquement, sans configuration." },
          { name: "Utilisez Handoff pour reprendre là où vous en étiez", text: "Commencez à modifier un compte à rebours sur votre iPhone et continuez instantanément sur votre iPad ou Mac." },
        ],
      },
    },
    ja: {
      title: "デバイス間でカウントダウンを同期 — CNDWN",
      desc: "CNDWNとあなた自身のプライベートなiCloudアカウントを使って、iPhone、iPad、Mac、Apple Watch間でカウントダウンを自動的に同期する方法。",
      breadcrumbName: "デバイス間でカウントダウンを同期",
      howTo: {
        name: "iPhone、iPad、Mac、Apple Watchでカウントダウンを同期する方法",
        steps: [
          { name: "各デバイスでiCloudをオンにする", text: "設定を開き、自分の名前をタップしてからiCloudをタップし、iCloud Driveがオンになっていることを確認します。" },
          { name: "すべてのデバイスで同じApple IDでサインイン", text: "iPhone、iPad、Mac、Apple Watchで同じApple IDを使用します。" },
          { name: "各デバイスでCNDWNを開く", text: "CNDWNをインストールして開くと、カウントダウンが自動的に表示されます。設定は不要です。" },
          { name: "Handoffで続きから再開", text: "iPhoneでカウントダウンの編集を始めれば、iPadやMacですぐに続きを編集できます。" },
        ],
      },
    },
    it: {
      title: "Sincronizzare i conti alla rovescia tra i dispositivi — CNDWN",
      desc: "Come sincronizzare automaticamente i tuoi conti alla rovescia su iPhone, iPad, Mac e Apple Watch con CNDWN e il tuo account iCloud personale.",
      breadcrumbName: "Sincronizzare i conti alla rovescia tra dispositivi",
      howTo: {
        name: "Come sincronizzare i conti alla rovescia su iPhone, iPad, Mac e Apple Watch",
        steps: [
          { name: "Attiva iCloud su ogni dispositivo", text: "Apri Impostazioni, tocca il tuo nome, poi iCloud, e assicurati che iCloud Drive sia attivato." },
          { name: "Accedi con lo stesso Apple ID ovunque", text: "Usa lo stesso Apple ID su iPhone, iPad, Mac e Apple Watch." },
          { name: "Apri CNDWN su ogni dispositivo", text: "Installa CNDWN e aprilo — i tuoi conti alla rovescia compaiono automaticamente, senza configurazione." },
          { name: "Usa Handoff per riprendere da dove eri rimasto", text: "Inizia a modificare un conto alla rovescia sul tuo iPhone e continua subito su iPad o Mac." },
        ],
      },
    },
    pt: {
      title: "Sincronizar contagens entre os teus dispositivos — CNDWN",
      desc: "Como sincronizar automaticamente as tuas contagens em iPhone, iPad, Mac e Apple Watch com o CNDWN e a tua própria conta iCloud privada.",
      breadcrumbName: "Sincronizar contagens entre dispositivos",
      howTo: {
        name: "Como sincronizar contagens decrescentes em iPhone, iPad, Mac e Apple Watch",
        steps: [
          { name: "Ativa a iCloud em cada dispositivo", text: "Abre as Definições, toca no teu nome, depois em iCloud, e certifica-te de que o iCloud Drive está ativado." },
          { name: "Inicia sessão com o mesmo Apple ID em todos", text: "Usa o mesmo Apple ID no teu iPhone, iPad, Mac e Apple Watch." },
          { name: "Abre o CNDWN em cada dispositivo", text: "Instala o CNDWN e abre-o — as tuas contagens aparecem automaticamente, sem qualquer configuração." },
          { name: "Usa o Handoff para continuar onde ficaste", text: "Começa a editar uma contagem no teu iPhone e continua de imediato no iPad ou no Mac." },
        ],
      },
    },
  },
  weddingCountdown: {
    en: {
      title: "Wedding Countdown: Count Down to Your Big Day — CNDWN",
      desc: "How to set up a wedding countdown with CNDWN — custom colors, a progress bar and sharing with your partner and wedding party.",
      breadcrumbName: 'Wedding Countdown',
    },
    de: {
      title: "Hochzeits-Countdown: Zähl herunter zur Hochzeit — CNDWN",
      desc: "So richtest du einen Hochzeits-Countdown mit CNDWN ein — eigene Farben, Fortschrittsbalken und Teilen mit Partner und Gästen.",
      breadcrumbName: 'Hochzeits-Countdown',
    },
    es: {
      title: "Cuenta atrás de boda: los días hasta tu boda — CNDWN",
      desc: "Cómo configurar una cuenta atrás de boda con CNDWN — colores personalizados, barra de progreso y compartir con tu pareja e invitados.",
      breadcrumbName: 'Cuenta atrás de boda',
    },
    fr: {
      title: "Compte à rebours de mariage : votre grand jour — CNDWN",
      desc: "Comment configurer un compte à rebours de mariage avec CNDWN — couleurs personnalisées, barre de progression et partage avec vos proches.",
      breadcrumbName: "Compte à rebours de mariage",
    },
    ja: {
      title: "結婚式カウントダウン — CNDWN",
      desc: "CNDWNで結婚式のカウントダウンを設定する方法 — カスタムカラー、婚約から結婚式までのプログレスバー、パートナーや友人との共有機能。",
      breadcrumbName: "結婚式カウントダウン",
    },
    it: {
      title: "Conto alla rovescia per il matrimonio — CNDWN",
      desc: "Come impostare un conto alla rovescia per il matrimonio con CNDWN — colori personalizzati, barra di progresso e condivisione con partner e invitati.",
      breadcrumbName: "Conto alla rovescia per il matrimonio",
    },
    pt: {
      title: "Contagem decrescente para o casamento — CNDWN",
      desc: "Como configurar uma contagem decrescente para o casamento com o CNDWN — cores personalizadas, barra de progresso e partilha com o par e os convidados.",
      breadcrumbName: "Contagem decrescente para o casamento",
    },
  },
  comparison: {
    en: {
      title: "CNDWN vs NanoCount vs Countdown vs Countdown Star (2026)",
      desc: "Which countdown app is really free? Widgets, iCloud sync, ads and in-app purchases compared across four iPhone apps, checked on the App Store.",
      breadcrumbName: "Countdown app comparison",
    },
    de: {
      title: "CNDWN vs. NanoCount vs. Countdown vs. Countdown Star (2026)",
      desc: "Welche Countdown-App ist wirklich gratis? Widgets, iCloud-Sync, Werbung und In-App-Käufe von vier iPhone-Apps im Vergleich.",
      breadcrumbName: "Countdown-Apps im Vergleich",
    },
    es: {
      title: "CNDWN vs NanoCount vs Countdown vs Countdown Star (2026)",
      desc: "¿Qué app de cuenta atrás es realmente gratis? Widgets, iCloud, anuncios y compras dentro de la app de cuatro apps para iPhone, comparados.",
      breadcrumbName: "Comparativa de apps de cuenta atrás",
    },
    fr: {
      title: "CNDWN vs NanoCount vs Countdown vs Countdown Star (2026)",
      desc: "Quelle app de compte à rebours est vraiment gratuite ? Widgets, iCloud, publicité et achats intégrés de quatre apps iPhone comparés.",
      breadcrumbName: "Comparatif d'apps de compte à rebours",
    },
    ja: {
      title: "CNDWN・NanoCount・Countdown・Countdown Star 比較(2026)",
      desc: "本当に無料のカウントダウンアプリは?iPhone向け4アプリのウィジェット、iCloud同期、広告、App内課金をApp Storeで確認して比較。",
      breadcrumbName: "カウントダウンアプリ比較",
    },
    it: {
      title: "CNDWN vs NanoCount vs Countdown vs Countdown Star (2026)",
      desc: "Quale app di conto alla rovescia è davvero gratuita? Widget, iCloud, pubblicità e acquisti in-app di quattro app per iPhone a confronto.",
      breadcrumbName: "Confronto app di conto alla rovescia",
    },
    pt: {
      title: "CNDWN vs NanoCount vs Countdown vs Countdown Star (2026)",
      desc: "Qual app de contagem decrescente é mesmo gratuita? Widgets, iCloud, anúncios e compras na app de quatro apps para iPhone comparados.",
      breadcrumbName: "Comparação de apps de contagem decrescente",
    },
  },
  home: {
    en: {
      title: "Schillan — Indie Apple App Studio (Konstantin Schillhahn)",
      desc: "One-person studio making privacy-first Apple apps: CNDWN countdown app and TerraGuessr geography game. No ads, no trackers.",
      ogTitle: 'Schillan — Indie Apple App Developer (Konstantin Schillhahn)',
      ogDesc: 'Privacy-first apps for iPhone, iPad, Mac and Apple Watch, built by one person. Maker of CNDWN and TerraGuessr. No ads, no trackers.',
    },
    de: {
      title: "Schillan — Indie-App-Studio von Konstantin Schillhahn",
      desc: "Ein-Personen-Studio für datenschutzfreundliche Apple-Apps: die Countdown-App CNDWN und das Geografie-Spiel TerraGuessr. Keine Werbung, keine Tracker.",
      ogTitle: 'Schillan — Indie Apple-App-Entwickler (Konstantin Schillhahn)',
      ogDesc: 'Datenschutzfreundliche Apps für iPhone, iPad, Mac und Apple Watch, entwickelt von einer Person. Macher von CNDWN und TerraGuessr. Keine Werbung, keine Tracker.',
    },
    es: {
      title: "Schillan — Estudio indie de apps para Apple",
      desc: "Estudio de una persona: apps para Apple centradas en la privacidad. Creador de CNDWN y TerraGuessr. Sin anuncios, sin rastreadores.",
      ogTitle: 'Schillan — Desarrollador indie de apps para Apple (Konstantin Schillhahn)',
      ogDesc: 'Apps centradas en la privacidad para iPhone, iPad, Mac y Apple Watch, creadas por una sola persona. Creador de CNDWN y TerraGuessr. Sin anuncios, sin rastreadores.',
    },
    fr: {
      title: "Schillan — Studio indie d'apps Apple",
      desc: "Studio d'une seule personne : applications Apple respectueuses de la vie privée. Créateur de CNDWN et TerraGuessr. Aucune publicité, aucun tracker.",
      ogTitle: "Schillan — Développeur indépendant d'apps Apple (Konstantin Schillhahn)",
      ogDesc: "Des applications respectueuses de la vie privée pour iPhone, iPad, Mac et Apple Watch, conçues par une seule personne. Créateur de CNDWN et TerraGuessr. Aucune publicité, aucun tracker.",
    },
    ja: {
      title: "Schillan — Apple向けアプリ開発者",
      desc: "個人開発者によるプライバシー重視のAppleアプリ。CNDWNとTerraGuessrを開発。広告なし、トラッキングなし。",
      ogTitle: "Schillan — インディーApple開発者(Konstantin Schillhahn)",
      ogDesc: "一人で開発する、iPhone、iPad、Mac、Apple Watch向けのプライバシー重視のアプリ。CNDWNとTerraGuessrの開発者。広告なし、トラッキングなし。",
    },
    it: {
      title: "Schillan — Studio indie di app Apple",
      desc: "Studio individuale di app Apple orientate alla privacy. Creatore di CNDWN e TerraGuessr. Nessuna pubblicità, nessun tracciamento.",
      ogTitle: "Schillan — Sviluppatore indie di app Apple (Konstantin Schillhahn)",
      ogDesc: "App orientate alla privacy per iPhone, iPad, Mac e Apple Watch, create da una sola persona. Creatore di CNDWN e TerraGuessr. Nessuna pubblicità, nessun tracciamento.",
    },
    pt: {
      title: "Schillan — Estúdio indie de apps Apple",
      desc: "Estúdio individual de apps Apple que respeitam a privacidade. Criador do CNDWN e do TerraGuessr. Sem publicidade, sem rastreadores.",
      ogTitle: "Schillan — Desenvolvedor indie de apps Apple (Konstantin Schillhahn)",
      ogDesc: "Apps que respeitam a privacidade para iPhone, iPad, Mac e Apple Watch, criadas por uma só pessoa. Criador do CNDWN e do TerraGuessr. Sem publicidade, sem rastreadores.",
    },
  },
};

// Per page type: sitemap fields, and lastmod doubles as the page's dateModified.
const SITEMAP_META = {
  home: { lastmod: '2026-12-29', changefreq: 'monthly', priority: 1.0, prioritySecondary: 0.9, image: 'https://schillan.com/og-image.png' },
  landing: { lastmod: '2026-12-29', changefreq: 'monthly', priority: 0.9, prioritySecondary: 0.8, image: 'https://schillan.com/cndwn/og-image.png' },
  privacy: { lastmod: '2026-06-25', changefreq: 'yearly', priority: 0.5, prioritySecondary: 0.5 },
  bestApp: { lastmod: '2026-10-23', changefreq: 'monthly', priority: 0.8, prioritySecondary: 0.7 },
  widgetGuide: { lastmod: '2026-07-07', changefreq: 'monthly', priority: 0.8, prioritySecondary: 0.7 },
  widgetHowTo: { lastmod: '2026-07-08', changefreq: 'monthly', priority: 0.7, prioritySecondary: 0.6 },
  liveActivities: { lastmod: '2026-07-08', changefreq: 'monthly', priority: 0.7, prioritySecondary: 0.6 },
  vacationCountdown: { lastmod: '2026-07-08', changefreq: 'monthly', priority: 0.6, prioritySecondary: 0.5 },
  icloudSync: { lastmod: '2026-10-23', changefreq: 'monthly', priority: 0.6, prioritySecondary: 0.5 },
  weddingCountdown: { lastmod: '2026-07-08', changefreq: 'monthly', priority: 0.6, prioritySecondary: 0.5 },
  comparison: { lastmod: '2026-10-23', changefreq: 'monthly', priority: 0.8, prioritySecondary: 0.7 },
  // countdown pages, overview and days calculator (tools/countdown-pages.mjs)
  countdown: { lastmod: '2026-10-23', changefreq: 'monthly' },
  countdownHub: { lastmod: '2026-10-23', changefreq: 'weekly' },
  daysCalculator: { lastmod: '2026-10-23', changefreq: 'monthly' },
  // what's new (tools/whats-new.mjs); each article carries its own date
  news: { lastmod: RELEASES.map(r => r.updated).sort().at(-1), changefreq: 'weekly' },
  newsArticle: { changefreq: 'monthly' },
};

// One entity graph shared by every page: the same @ids for the studio, its
// founder, the website and the app, so search engines and AI assistants see
// one consistent set of facts no matter which page they read.
const ORG_ID = SITE + '/#organization';
const FOUNDER_ID = SITE + '/#founder';
const WEBSITE_ID = SITE + '/#website';
const APP_ID = SITE + '/cndwn/#app';
const APP_STORE_URL = 'https://apps.apple.com/app/id6455257754';
const DEVELOPER_URL = 'https://apps.apple.com/developer/konstantin-schillhahn/id1672847616';

function entityGraph(type, lang, meta, canonical) {
  const graph = [
    {
      '@type': 'Organization', '@id': ORG_ID, name: 'Schillan', url: SITE + '/',
      description: 'Schillan is the one-person indie studio of Konstantin Schillhahn, building privacy-first apps for Apple platforms.',
      founder: { '@id': FOUNDER_ID },
    },
    { '@type': 'Person', '@id': FOUNDER_ID, name: 'Konstantin Schillhahn', url: SITE + '/', sameAs: [DEVELOPER_URL] },
    { '@type': 'WebSite', '@id': WEBSITE_ID, name: 'Schillan', url: SITE + '/', publisher: { '@id': ORG_ID } },
  ];
  // the landing page carries the full SoftwareApplication; other CNDWN pages reference a compact copy
  if (type !== 'home' && type !== 'landing') {
    graph.push({
      '@type': 'SoftwareApplication', '@id': APP_ID, name: 'CNDWN', alternateName: APP_STORE_NAME[lang],
      applicationCategory: 'LifestyleApplication', operatingSystem: 'iOS 18.0 or later, iPadOS, macOS, watchOS, tvOS, visionOS',
      url: SITE + landingPath[lang], sameAs: [APP_STORE_URL],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@id': FOUNDER_ID }, publisher: { '@id': ORG_ID },
    });
  }
  graph.push({
    '@type': 'WebPage', '@id': canonical + '#webpage', url: canonical, name: meta.title, description: meta.desc,
    inLanguage: lang, dateModified: meta.modified || SITEMAP_META[type].lastmod, isPartOf: { '@id': WEBSITE_ID },
    ...(type === 'home' ? { about: { '@id': ORG_ID } } : { about: { '@id': APP_ID } }),
  });
  return { '@context': 'https://schema.org', '@graph': graph };
}

function absUrl(type, lang) { return SITE + pathFor[type][lang]; }

function rewriteAssetAttr(val) {
  if (!val) return val;
  if (val.startsWith('../img/')) return '/cndwn/img/' + val.slice('../img/'.length);
  if (val.startsWith('img/')) return '/cndwn/img/' + val.slice('img/'.length);
  return val;
}

function normText(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

function fillTokens(html, lang) {
  const value = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(APP_RATING.value);
  const date = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(APP_RATING.asOf + '-01T00:00:00Z'));
  return html.replaceAll('{{RATING}}', value)
    .replaceAll('{{RATING_COUNT}}', String(APP_RATING.count))
    .replaceAll('{{RATING_DATE}}', date);
}

function langSwitchScript(storageKey) {
  // Deliberately does NOT auto-redirect based on navigator.language: search
  // engines render pages statelessly (no persisted localStorage across
  // crawls), so a first-load redirect-by-detected-language fires on every
  // single crawl of every non-English URL and gets that URL classified as
  // "page with redirect" instead of indexed. Each URL must stand on its own;
  // hreflang already tells search engines which URL matches which language.
  return `
<script>
(function () {
  var KEY = '${storageKey}';
  var sw = document.querySelector('.lang-switch');
  if (!sw) return;

  document.addEventListener('click', function (e) {
    if (sw.open && !sw.contains(e.target)) sw.open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') sw.open = false;
  });
  sw.querySelectorAll('.lang-menu a[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem(KEY, a.getAttribute('data-lang')); } catch (e) {}
    });
  });
})();
</script>`;
}

const TEMPLATE_FILES = {
  landing: 'landing.html',
  privacy: 'privacy.html',
  bestApp: 'best-countdown-app.html',
  widgetGuide: 'countdown-widget-ios.html',
  widgetHowTo: 'how-to-add-countdown-widget.html',
  liveActivities: 'countdown-live-activities.html',
  vacationCountdown: 'vacation-countdown.html',
  icloudSync: 'countdown-icloud-sync.html',
  weddingCountdown: 'wedding-countdown.html',
  comparison: 'countdown-app-comparison.html',
  home: 'home.html',
};
// One hand-written stylesheet for every page; the content hash busts caches when it changes.
const CSS_HREF = '/css/site.css?v=' + crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(ROOT, 'css', 'site.css'))).digest('hex').slice(0, 8);
const HEAD_ASSETS = '<link rel="preload" href="/fonts/schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>\n'
  + `<link rel="stylesheet" href="${CSS_HREF}">`;

function build(type, lang) {
  const tplFile = path.join(ROOT, 'tools', 'templates', TEMPLATE_FILES[type]);
  const $ = cheerio.load(fillTokens(fs.readFileSync(tplFile, 'utf8'), lang), { decodeEntities: false });
  const meta = META[type][lang];
  const canonical = absUrl(type, lang);
  const targets = pathFor[type];

  // 0. stylesheet + font preload
  $('link[rel="stylesheet"]').replaceWith(HEAD_ASSETS);

  // 1. document language
  $('html').attr('lang', lang);
  $('body').removeAttr('data-lang');

  // 2. strip to a single language (remove other-language content nodes in <body>)
  $('body [lang]').each((_, el) => {
    const l = $(el).attr('lang');
    if (LANGS.includes(l) && l !== lang) $(el).remove();
  });

  // 3. drop the client-side switcher script
  $('script').each((_, el) => { if (($(el).html() || '').includes('data-set-lang')) $(el).remove(); });

  // 4. rewrite internal links to the correct language path
  for (const t of Object.keys(pathFor)) {
    $(`a[href="${pathFor[t].en}"]`).attr('href', pathFor[t][lang]);
  }
  $(`a[href="${HUB_PATH.en}"]`).attr('href', HUB_PATH[lang]);
  $(`a[href="${CALC_PATH.en}"]`).attr('href', CALC_PATH[lang]);
  $(`a[href="${NEWS_PATH.en}"]`).attr('href', NEWS_PATH[lang]);
  $('#latest-news').html(latestNews(lang, 4));
  if ($('#popular-countdowns').length) {
    $('#popular-countdowns').html(nextCountdowns(lang, 8).join('') + '\n  ');
    $('body').append(countdownScripts(lang));
  }
  $('a[href^="/cndwn/#"]').each((_, el) => {
    const h = $(el).attr('href');
    $(el).attr('href', landingPath[lang] + h.slice('/cndwn/'.length));
  });

  // 5. root-absolute asset paths (work from any subdirectory depth)
  $('[src]').each((_, el) => $(el).attr('src', rewriteAssetAttr($(el).attr('src'))));
  $('[href]').each((_, el) => {
    const h = $(el).attr('href');
    if (h && (h.startsWith('img/') || h.startsWith('../img/'))) $(el).attr('href', rewriteAssetAttr(h));
  });

  // 6. language switcher dropdown (real links) — built AFTER link rewrites so
  //    its absolute /cndwn/… targets are not themselves rewritten
  const menuLinks = LANGS.map(l =>
    `<a href="${targets[l]}" data-lang="${l}"${l === lang ? ' class="active" aria-current="page"' : ''}>${AUTONYM[l]}</a>`
  ).join('\n          ');
  $('.lang-switch').html(
    `\n        <summary aria-label="Change language"><span data-lang-label>${lang.toUpperCase()}</span></summary>\n` +
    `        <div class="lang-menu">\n          ${menuLinks}\n        </div>\n      `
  );

  // 7. head: title, description, robots, canonical, hreflang, Open Graph
  $('title').text(meta.title);
  $('meta[name="description"]').attr('content', meta.desc);
  $('meta[name="robots"]').attr('content', 'index, follow, max-image-preview:large');
  $('link[rel="canonical"]').attr('href', canonical);

  $('link[rel="alternate"][hreflang]').remove();
  const hreflangs = [...LANGS.map(l => [l, absUrl(type, l)]), ['x-default', absUrl(type, 'en')]]
    .map(([hl, href]) => `<link rel="alternate" hreflang="${hl}" href="${href}">`).join('\n');
  $('link[rel="canonical"]').after('\n' + hreflangs);

  setOG($, 'og:url', canonical);
  setOG($, 'og:locale', OG_LOCALE[lang]);
  $('meta[property="og:locale:alternate"]').remove();
  LANGS.filter(l => l !== lang).forEach(l =>
    $('meta[property="og:locale"]').after(`\n<meta property="og:locale:alternate" content="${OG_LOCALE[l]}">`));
  if ($('meta[property="og:title"]').length) {
    setOG($, 'og:title', meta.ogTitle || meta.title);
    setOG($, 'og:description', meta.ogDesc || meta.desc);
    setMetaName($, 'twitter:title', meta.ogTitle || meta.title);
    setMetaName($, 'twitter:description', meta.ogDesc || meta.desc);
  }

  // 8. JSON-LD rebuilt in the page language from the stripped DOM
  rebuildJsonLd($, type, lang, meta, canonical);

  // 9. language-switch behavior: closes the dropdown on outside click/Escape,
  //    remembers an explicit pick, and — on a first visit with no stored
  //    preference — redirects once to the language matching the device.
  if ($('.lang-switch').length) $('body').append(langSwitchScript(STORAGE_KEY[type] || DEFAULT_STORAGE_KEY));

  let html = $.html();
  if (!/^<!doctype/i.test(html.trimStart())) html = '<!DOCTYPE html>\n' + html;
  return html;
}

function setOG($, prop, content) {
  const el = $(`meta[property="${prop}"]`);
  if (el.length) el.attr('content', content);
}
function setMetaName($, name, content) {
  const el = $(`meta[name="${name}"]`);
  if (el.length) el.attr('content', content);
}

function rebuildJsonLd($, type, lang, meta, canonical) {
  const scripts = $('script[type="application/ld+json"]').toArray();
  const featureList = $('.features .feature h3').map((_, el) => normText($(el).text())).get();
  const faq = $('.faq details').map((_, el) => ({
    q: normText($(el).find('summary').text()),
    a: normText($(el).find('p').text()),
  })).get();

  for (const s of scripts) {
    let data;
    try { data = JSON.parse($(s).text()); } catch { continue; }
    if (data['@type'] === 'SoftwareApplication') {
      data['@id'] = APP_ID;
      data.alternateName = APP_STORE_NAME[lang];
      data.sameAs = [APP_STORE_URL];
      data.author = { '@id': FOUNDER_ID };
      data.publisher = { '@id': ORG_ID };
      data.description = meta.desc;
      data.url = canonical;
      data.inLanguage = lang;
      data.softwareVersion = CURRENT.version;
      data.dateModified = CURRENT.released;
      data.releaseNotes = SITE + NEWS_PATH[lang];
      if (featureList.length) data.featureList = featureList;
    } else if (data['@type'] === 'FAQPage') {
      if (faq.length) data.mainEntity = faq.map(f => ({
        '@type': 'Question', name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      }));
    } else if (data['@type'] === 'WebPage'
      || (type === 'home' && ['Organization', 'WebSite'].includes(data['@type']))) {
      // superseded by the shared entity graph appended below
      $(s).remove();
      continue;
    } else if (data['@type'] === 'BreadcrumbList') {
      data.itemListElement = type === 'landing'
        ? [
          { '@type': 'ListItem', position: 1, name: 'Schillan', item: SITE + homePath[lang] },
          { '@type': 'ListItem', position: 2, name: 'CNDWN', item: canonical },
        ]
        : [
          { '@type': 'ListItem', position: 1, name: 'CNDWN', item: SITE + landingPath[lang] },
          { '@type': 'ListItem', position: 2, name: meta.breadcrumbName, item: canonical },
        ];
    } else if (data['@type'] === 'HowTo' && meta.howTo) {
      data.name = meta.howTo.name;
      data.step = meta.howTo.steps.map(s => ({ '@type': 'HowToStep', name: s.name, text: s.text }));
    } else if (data['@type'] === 'ItemList' && type === 'home') {
      data.itemListElement = [
        {
          '@type': 'ListItem', position: 1,
          item: { '@type': 'SoftwareApplication', '@id': APP_ID, name: 'CNDWN', url: SITE + landingPath[lang], applicationCategory: 'LifestyleApplication' },
        },
        {
          '@type': 'ListItem', position: 2,
          item: { '@type': 'SoftwareApplication', name: 'TerraGuessr', url: SITE + '/terraguessr/', applicationCategory: 'GameApplication' },
        },
      ];
    }
    $(s).text('\n' + JSON.stringify(data, null, 2) + '\n');
  }

  $('head').append(
    '<script type="application/ld+json">\n' + JSON.stringify(entityGraph(type, lang, meta, canonical), null, 2) + '\n</script>\n');
}

// One output per (type, lang): the destination file is always <path>/index.html,
// except the bare-domain home path ('/', '/de/', ...) which maps to <path>index.html.
const OUTPUTS = [];
for (const type of Object.keys(TEMPLATE_FILES)) {
  for (const lang of LANGS) {
    const urlPath = pathFor[type][lang]; // e.g. '/cndwn/fr/privacy/' or '/fr/' or '/'
    const out = urlPath.replace(/^\//, '') + 'index.html';
    OUTPUTS.push([type, lang, out]);
  }
}

for (const [type, lang, out] of OUTPUTS) {
  const html = build(type, lang);
  const dest = path.join(ROOT, out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html, 'utf8');
  console.log(`✓ ${out}  (${type}/${lang})`);
}
console.log(`Done. Regenerated ${OUTPUTS.length} pages from tools/templates/.`);

// ---- countdown pages, overview, days calculator and embed widget ----
const countdowns = buildCountdownPages({ SITE, HEAD_ASSETS, OG_LOCALE, entityGraph, langSwitchScript });
for (const p of countdowns.pages) {
  const dest = path.join(ROOT, p.path.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, p.html, 'utf8');
}
fs.mkdirSync(path.join(ROOT, 'cndwn', 'embed'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'cndwn', 'embed', 'index.html'), countdowns.embedHtml, 'utf8');
console.log(`✓ ${countdowns.pages.length} countdown pages + cndwn/embed/index.html`);

// ---- what's new: overview, one article per version, feeds, llms.txt section ----
const news = buildNews({ SITE, HEAD_ASSETS, OG_LOCALE, entityGraph, langSwitchScript });
for (const f of news.files) {
  const dest = path.join(ROOT, f.file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, f.content, 'utf8');
}
const llmsFile = path.join(ROOT, 'llms.txt');
const llms = fs.readFileSync(llmsFile, 'utf8');
const llmsSection = /## What's new in CNDWN\n[\s\S]*?(?=\n## )/;
if (!llmsSection.test(llms)) throw new Error("llms.txt needs a \"## What's new in CNDWN\" section");
fs.writeFileSync(llmsFile, llms.replace(llmsSection, () => news.llms), 'utf8');
console.log(`✓ ${news.pages.length} what's new pages + feeds + llms.txt section`);

// The two hand-edited pages only need the current stylesheet URL.
for (const file of ['terraguessr/index.html', 'cndwn/share/index.html']) {
  const dest = path.join(ROOT, file);
  fs.writeFileSync(dest, fs.readFileSync(dest, 'utf8').replace(/\/css\/site\.css(\?v=\w+)?/, CSS_HREF), 'utf8');
}

// ---- sitemap.xml: generated from the same pathFor/LANGS data so every URL
// cluster always lists a full, reciprocal set of hreflang alternates. ----

function sitemapUrlBlock(type, lang) {
  const m = SITEMAP_META[type];
  const loc = absUrl(type, lang);
  const alternates = [...LANGS.map(l => [l, absUrl(type, l)]), ['x-default', absUrl(type, 'en')]]
    .map(([hl, href]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${href}"/>`).join('\n');
  const image = m.image ? `\n    <image:image><image:loc>${m.image}</image:loc></image:image>` : '';
  const priority = (lang === 'en' ? m.priority : m.prioritySecondary).toFixed(1);
  return `  <url>\n    <loc>${loc}</loc>\n${alternates}${image}\n    <lastmod>${m.lastmod}</lastmod>\n    <changefreq>${m.changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

const sitemapUrls = [];
for (const type of Object.keys(TEMPLATE_FILES)) {
  for (const lang of LANGS) sitemapUrls.push(sitemapUrlBlock(type, lang));
}
for (const p of [...countdowns.pages, ...news.pages]) {
  const type = p.type;
  const alts = Object.entries(p.alternates);
  const links = alts.length > 1
    ? [...alts, ['x-default', p.alternates.en || alts[0][1]]].map(([hl, href]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${SITE}${href}"/>`).join('\n') + '\n'
    : '';
  sitemapUrls.push(`  <url>\n    <loc>${SITE}${p.path}</loc>\n${links}    <lastmod>${p.modified || SITEMAP_META[type].lastmod}</lastmod>\n    <changefreq>${SITEMAP_META[type].changefreq}</changefreq>\n    <priority>${p.priority.toFixed(1)}</priority>\n  </url>`);
}
// TerraGuessr is a separate product outside this i18n system — kept as a single static entry.
sitemapUrls.push(
  `  <url>\n    <loc>https://schillan.com/terraguessr/</loc>\n` +
  `    <image:image><image:loc>https://schillan.com/terraguessr/img/app-icon.jpg</image:loc></image:image>\n` +
  `    <lastmod>2026-07-08</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
);

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
  `        xmlns:xhtml="http://www.w3.org/1999/xhtml"\n` +
  `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n\n` +
  sitemapUrls.join('\n\n') + '\n\n</urlset>\n';

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`✓ sitemap.xml  (${sitemapUrls.length} urls)`);
