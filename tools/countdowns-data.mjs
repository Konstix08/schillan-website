/*
 * Countdown overview ("How many days until …?"): the occasions per language and
 * every translated string. Rendered by tools/countdown-pages.mjs, which is
 * called from tools/build-i18n.mjs.
 *
 * A local holiday exists only in its own language. The slug is the occasion's
 * anchor on the overview, its embed key and its former URL, so don't change it.
 *
 * rule:  { fixed: [month, day] }            same date every year
 *        { easter: offsetDays }             relative to Western Easter Sunday
 *        { nth: [month, weekday, n] }       n-th weekday of a month (n = -1: last), weekday 0 = Sunday
 *        { firstAdvent: true }              Sunday between 27 Nov and 3 Dec
 *        { blackFriday: true }              the day after US Thanksgiving
 *        { frMothersDay: true }             last Sunday of May, or 1st of June when that is Pentecost
 *        { season: 0..3 }                   March equinox, June solstice, September equinox, December solstice
 */

export const COUNTRY = {
  en: { tz: 'America/New_York', locale: 'en-US' },
  de: { tz: 'Europe/Berlin', locale: 'de-DE' },
  es: { tz: 'Europe/Madrid', locale: 'es-ES' },
  fr: { tz: 'Europe/Paris', locale: 'fr-FR' },
  ja: { tz: 'Asia/Tokyo', locale: 'ja-JP' },
  it: { tz: 'Europe/Rome', locale: 'it-IT' },
  pt: { tz: 'Europe/Lisbon', locale: 'pt-PT' },
};

const MOTHERS = { en: { nth: [5, 0, 2] }, de: { nth: [5, 0, 2] }, es: { nth: [5, 0, 1] }, fr: { frMothersDay: true }, ja: { nth: [5, 0, 2] }, it: { nth: [5, 0, 2] }, pt: { nth: [5, 0, 1] } };
const FATHERS = { en: { nth: [6, 0, 3] }, de: { easter: 39 }, es: { fixed: [3, 19] }, fr: { nth: [6, 0, 3] }, ja: { nth: [6, 0, 3] }, it: { fixed: [3, 19] }, pt: { fixed: [3, 19] } };

export const EVENTS = [
  // ---------------------------------------------------------------- shared
  {
    id: 'christmas', emoji: '🎄', rule: { fixed: [12, 25] },
    langs: {
      en: { slug: 'days-until-christmas', name: 'Christmas', q: 'How many days until Christmas?',
        about: 'Christmas Day is on 25 December every year. It is a federal holiday in the United States, and for many families the countdown starts the day after Thanksgiving.' },
      de: { slug: 'tage-bis-weihnachten', name: 'Weihnachten', q: 'Wie viele Tage bis Weihnachten?',
        about: 'Der erste Weihnachtsfeiertag ist jedes Jahr am 25. Dezember, der zweite am 26. Dezember. Die Bescherung ist in Deutschland meist schon an Heiligabend, dem 24. Dezember.' },
      es: { slug: 'dias-para-navidad', name: 'Navidad', q: '¿Cuántos días faltan para Navidad?',
        about: 'El día de Navidad es el 25 de diciembre de cada año y es festivo nacional. La cena familiar suele ser la víspera, en Nochebuena.' },
      fr: { slug: 'jours-avant-noel', name: 'Noël', q: 'Combien de jours avant Noël ?',
        about: "Noël tombe chaque année le 25 décembre, un jour férié en France. Le réveillon se fête la veille au soir, le 24 décembre." },
      ja: { slug: 'days-until-christmas', name: 'クリスマス', q: 'クリスマスまであと何日?',
        about: 'クリスマスは毎年12月25日です。日本では祝日ではありませんが、前日のクリスマスイブ(12月24日)とあわせて街がにぎわいます。' },
      it: { slug: 'giorni-a-natale', name: 'Natale', q: 'Quanti giorni mancano a Natale?',
        about: 'Natale è il 25 dicembre di ogni anno ed è giorno festivo in Italia, così come Santo Stefano il 26 dicembre.' },
      pt: { slug: 'dias-para-o-natal', name: 'Natal', q: 'Quantos dias faltam para o Natal?',
        about: 'O dia de Natal é a 25 de dezembro de cada ano e é feriado nacional. Em Portugal, a Consoada junta a família na noite de 24 de dezembro.' },
    },
  },
  {
    id: 'christmas-eve', emoji: '🎁', rule: { fixed: [12, 24] },
    langs: {
      en: { slug: 'days-until-christmas-eve', name: 'Christmas Eve', q: 'How many days until Christmas Eve?',
        about: 'Christmas Eve is on 24 December, the evening before Christmas Day. Many families open one present, go to a candlelight service or leave cookies out for Santa.' },
      de: { slug: 'tage-bis-heiligabend', name: 'Heiligabend', q: 'Wie viele Tage bis Heiligabend?',
        about: 'Heiligabend ist jedes Jahr am 24. Dezember. In Deutschland ist an diesem Abend die Bescherung; Geschäfte schließen meist am frühen Nachmittag.' },
      es: { slug: 'dias-para-nochebuena', name: 'Nochebuena', q: '¿Cuántos días faltan para Nochebuena?',
        about: 'Nochebuena es el 24 de diciembre, la noche antes de Navidad, cuando muchas familias se reúnen para la cena más importante del año.' },
      fr: { slug: 'jours-avant-le-reveillon-de-noel', name: 'Réveillon de Noël', q: 'Combien de jours avant le réveillon de Noël ?',
        about: "Le réveillon de Noël a lieu le soir du 24 décembre, veille de Noël : c'est souvent le moment du grand repas en famille." },
      ja: { slug: 'days-until-christmas-eve', name: 'クリスマスイブ', q: 'クリスマスイブまであと何日?',
        about: 'クリスマスイブは毎年12月24日。日本では恋人や家族と過ごす特別な夜として定着しています。' },
      it: { slug: 'giorni-alla-vigilia-di-natale', name: 'Vigilia di Natale', q: 'Quanti giorni mancano alla Vigilia di Natale?',
        about: 'La Vigilia di Natale è il 24 dicembre: in molte famiglie italiane si festeggia con il cenone e si aspetta la mezzanotte.' },
      pt: { slug: 'dias-para-a-vespera-de-natal', name: 'Véspera de Natal', q: 'Quantos dias faltam para a Véspera de Natal?',
        about: 'A Véspera de Natal é a 24 de dezembro. É a noite da Consoada, com bacalhau, doces de Natal e, para muitos, a Missa do Galo.' },
    },
  },
  {
    id: 'new-years-eve', emoji: '🎆', rule: { fixed: [12, 31] },
    langs: {
      en: { slug: 'days-until-new-years-eve', name: "New Year's Eve", q: "How many days until New Year's Eve?",
        about: "New Year's Eve is on 31 December, the last day of the year. The countdown to midnight ends with fireworks and the Times Square ball drop." },
      de: { slug: 'tage-bis-silvester', name: 'Silvester', q: 'Wie viele Tage bis Silvester?',
        about: 'Silvester ist jedes Jahr am 31. Dezember. Um Mitternacht wird das neue Jahr mit Feuerwerk und Sekt begrüßt.' },
      es: { slug: 'dias-para-nochevieja', name: 'Nochevieja', q: '¿Cuántos días faltan para Nochevieja?',
        about: 'Nochevieja es el 31 de diciembre. En España se despide el año comiendo las doce uvas con las campanadas de medianoche.' },
      fr: { slug: 'jours-avant-la-saint-sylvestre', name: 'Saint-Sylvestre', q: 'Combien de jours avant la Saint-Sylvestre ?',
        about: "La Saint-Sylvestre, le 31 décembre, est le dernier jour de l'année : on fête le réveillon et le passage à la nouvelle année à minuit." },
      ja: { slug: 'days-until-omisoka', name: '大晦日', q: '大晦日まであと何日?',
        about: '大晦日は毎年12月31日。年越しそばを食べ、除夜の鐘を聞きながら新しい年を迎えます。' },
      it: { slug: 'giorni-a-san-silvestro', name: 'San Silvestro', q: 'Quanti giorni mancano a San Silvestro?',
        about: "San Silvestro è il 31 dicembre, l'ultimo giorno dell'anno: si festeggia con il cenone e il brindisi di mezzanotte." },
      pt: { slug: 'dias-para-a-passagem-de-ano', name: 'Passagem de Ano', q: 'Quantos dias faltam para a Passagem de Ano?',
        about: 'A Passagem de Ano é na noite de 31 de dezembro. Em Portugal, comem-se doze passas à meia-noite, uma por cada desejo.' },
    },
  },
  {
    id: 'new-year', emoji: '🥂', rule: { fixed: [1, 1] },
    langs: {
      en: { slug: 'days-until-new-year', name: "New Year's Day", q: 'How many days until New Year?',
        about: "New Year's Day is on 1 January and is a federal holiday in the United States." },
      de: { slug: 'tage-bis-neujahr', name: 'Neujahr', q: 'Wie viele Tage bis Neujahr?',
        about: 'Neujahr ist der 1. Januar und in ganz Deutschland ein gesetzlicher Feiertag.' },
      es: { slug: 'dias-para-ano-nuevo', name: 'Año Nuevo', q: '¿Cuántos días faltan para Año Nuevo?',
        about: 'El día de Año Nuevo es el 1 de enero y es festivo nacional en España.' },
      fr: { slug: 'jours-avant-le-nouvel-an', name: 'Nouvel An', q: 'Combien de jours avant le Nouvel An ?',
        about: "Le jour de l'An, le 1er janvier, ouvre la nouvelle année. C'est un jour férié en France." },
      ja: { slug: 'days-until-new-year', name: '元日', q: 'お正月(元日)まであと何日?',
        about: '元日は1月1日で、国民の祝日です。初詣やおせち料理で新しい年を祝います。' },
      it: { slug: 'giorni-a-capodanno', name: 'Capodanno', q: 'Quanti giorni mancano a Capodanno?',
        about: "Capodanno è il 1° gennaio, primo giorno dell'anno e giorno festivo in Italia." },
      pt: { slug: 'dias-para-o-ano-novo', name: 'Ano Novo', q: 'Quantos dias faltam para o Ano Novo?',
        about: 'O dia de Ano Novo é a 1 de janeiro e é feriado nacional em Portugal.' },
    },
  },
  {
    id: 'easter', emoji: '🐣', rule: { easter: 0 },
    langs: {
      en: { slug: 'days-until-easter', name: 'Easter', q: 'How many days until Easter?',
        about: 'Easter Sunday moves every year: it is the first Sunday after the first full moon on or after 21 March, so it falls between 22 March and 25 April.' },
      de: { slug: 'tage-bis-ostern', name: 'Ostern', q: 'Wie viele Tage bis Ostern?',
        about: 'Ostersonntag ist der erste Sonntag nach dem ersten Frühlingsvollmond und liegt deshalb zwischen dem 22. März und dem 25. April. Karfreitag und Ostermontag sind gesetzliche Feiertage.' },
      es: { slug: 'dias-para-pascua', name: 'Pascua', q: '¿Cuántos días faltan para Pascua?',
        about: 'El Domingo de Pascua cambia cada año: es el primer domingo tras la primera luna llena de primavera, entre el 22 de marzo y el 25 de abril.' },
      fr: { slug: 'jours-avant-paques', name: 'Pâques', q: 'Combien de jours avant Pâques ?',
        about: "Le dimanche de Pâques change chaque année : c'est le premier dimanche après la première pleine lune du printemps. Le lundi de Pâques est férié en France." },
      ja: { slug: 'days-until-easter', name: 'イースター', q: 'イースター(復活祭)まであと何日?',
        about: 'イースター(復活祭)は春分の日の後の最初の満月の次の日曜日で、毎年日付が変わります。' },
      it: { slug: 'giorni-a-pasqua', name: 'Pasqua', q: 'Quanti giorni mancano a Pasqua?',
        about: 'La domenica di Pasqua cambia ogni anno: è la prima domenica dopo il primo plenilunio di primavera. Il lunedì dell\'Angelo (Pasquetta) è festivo.' },
      pt: { slug: 'dias-para-a-pascoa', name: 'Páscoa', q: 'Quantos dias faltam para a Páscoa?',
        about: 'O Domingo de Páscoa muda todos os anos: é o primeiro domingo depois da primeira lua cheia da primavera. A Sexta-feira Santa é feriado nacional.' },
    },
  },
  {
    id: 'halloween', emoji: '🎃', rule: { fixed: [10, 31] },
    langs: {
      en: { slug: 'days-until-halloween', name: 'Halloween', q: 'How many days until Halloween?',
        about: 'Halloween is on 31 October every year: costumes, jack-o\'-lanterns and trick-or-treating after dark.' },
      de: { slug: 'tage-bis-halloween', name: 'Halloween', q: 'Wie viele Tage bis Halloween?',
        about: 'Halloween ist jedes Jahr am 31. Oktober. Am selben Tag ist in mehreren Bundesländern Reformationstag, ein gesetzlicher Feiertag.' },
      es: { slug: 'dias-para-halloween', name: 'Halloween', q: '¿Cuántos días faltan para Halloween?',
        about: 'Halloween es el 31 de octubre, la víspera del Día de Todos los Santos, que sí es festivo el 1 de noviembre.' },
      fr: { slug: 'jours-avant-halloween', name: 'Halloween', q: 'Combien de jours avant Halloween ?',
        about: "Halloween a lieu chaque année le 31 octobre, la veille de la Toussaint." },
      ja: { slug: 'days-until-halloween', name: 'ハロウィン', q: 'ハロウィンまであと何日?',
        about: 'ハロウィンは毎年10月31日。仮装したり、かぼちゃのお菓子を楽しんだりするイベントです。' },
      it: { slug: 'giorni-ad-halloween', name: 'Halloween', q: 'Quanti giorni mancano ad Halloween?',
        about: 'Halloween è il 31 ottobre, la sera prima di Ognissanti, che invece è festivo il 1° novembre.' },
      pt: { slug: 'dias-para-o-halloween', name: 'Halloween', q: 'Quantos dias faltam para o Halloween?',
        about: 'O Halloween é a 31 de outubro, véspera do Dia de Todos-os-Santos, que é feriado a 1 de novembro.' },
    },
  },
  {
    id: 'valentines', emoji: '💘', rule: { fixed: [2, 14] },
    langs: {
      en: { slug: 'days-until-valentines-day', name: "Valentine's Day", q: "How many days until Valentine's Day?",
        about: "Valentine's Day is on 14 February every year." },
      de: { slug: 'tage-bis-valentinstag', name: 'Valentinstag', q: 'Wie viele Tage bis Valentinstag?',
        about: 'Valentinstag ist jedes Jahr am 14. Februar, der Tag der Verliebten.' },
      es: { slug: 'dias-para-san-valentin', name: 'San Valentín', q: '¿Cuántos días faltan para San Valentín?',
        about: 'San Valentín, el día de los enamorados, es el 14 de febrero de cada año.' },
      fr: { slug: 'jours-avant-la-saint-valentin', name: 'Saint-Valentin', q: 'Combien de jours avant la Saint-Valentin ?',
        about: 'La Saint-Valentin, la fête des amoureux, a lieu chaque année le 14 février.' },
      ja: { slug: 'days-until-valentines-day', name: 'バレンタインデー', q: 'バレンタインデーまであと何日?',
        about: 'バレンタインデーは毎年2月14日。日本ではチョコレートを贈る日として知られ、1か月後の3月14日はホワイトデーです。' },
      it: { slug: 'giorni-a-san-valentino', name: 'San Valentino', q: 'Quanti giorni mancano a San Valentino?',
        about: 'San Valentino, la festa degli innamorati, è il 14 febbraio di ogni anno.' },
      pt: { slug: 'dias-para-o-dia-dos-namorados', name: 'Dia dos Namorados', q: 'Quantos dias faltam para o Dia dos Namorados?',
        about: 'Em Portugal, o Dia dos Namorados (Dia de São Valentim) é a 14 de fevereiro de cada ano.' },
    },
  },
  {
    id: 'mothers-day', emoji: '💐', rule: MOTHERS,
    langs: {
      en: { slug: 'days-until-mothers-day', name: "Mother's Day", q: "How many days until Mother's Day?",
        about: "In the United States, Mother's Day is the second Sunday in May." },
      de: { slug: 'tage-bis-muttertag', name: 'Muttertag', q: 'Wie viele Tage bis Muttertag?',
        about: 'Muttertag ist in Deutschland immer am zweiten Sonntag im Mai.' },
      es: { slug: 'dias-para-el-dia-de-la-madre', name: 'Día de la Madre', q: '¿Cuántos días faltan para el Día de la Madre?',
        about: 'En España, el Día de la Madre se celebra el primer domingo de mayo.' },
      fr: { slug: 'jours-avant-la-fete-des-meres', name: 'Fête des Mères', q: 'Combien de jours avant la fête des Mères ?',
        about: "En France, la fête des Mères est le dernier dimanche de mai, sauf quand il coïncide avec la Pentecôte : elle passe alors au premier dimanche de juin." },
      ja: { slug: 'days-until-mothers-day', name: '母の日', q: '母の日まであと何日?',
        about: '日本の母の日は5月の第2日曜日。カーネーションを贈るのが定番です。' },
      it: { slug: 'giorni-alla-festa-della-mamma', name: 'Festa della mamma', q: 'Quanti giorni mancano alla festa della mamma?',
        about: 'In Italia la festa della mamma si celebra la seconda domenica di maggio.' },
      pt: { slug: 'dias-para-o-dia-da-mae', name: 'Dia da Mãe', q: 'Quantos dias faltam para o Dia da Mãe?',
        about: 'Em Portugal, o Dia da Mãe celebra-se no primeiro domingo de maio.' },
    },
  },
  {
    id: 'fathers-day', emoji: '👔', rule: FATHERS,
    langs: {
      en: { slug: 'days-until-fathers-day', name: "Father's Day", q: "How many days until Father's Day?",
        about: "In the United States, Father's Day is the third Sunday in June." },
      de: { slug: 'tage-bis-vatertag', name: 'Vatertag', q: 'Wie viele Tage bis Vatertag?',
        about: 'Vatertag fällt in Deutschland auf Christi Himmelfahrt, 39 Tage nach Ostersonntag und damit immer auf einen Donnerstag.' },
      es: { slug: 'dias-para-el-dia-del-padre', name: 'Día del Padre', q: '¿Cuántos días faltan para el Día del Padre?',
        about: 'En España, el Día del Padre es el 19 de marzo, día de San José.' },
      fr: { slug: 'jours-avant-la-fete-des-peres', name: 'Fête des Pères', q: 'Combien de jours avant la fête des Pères ?',
        about: 'En France, la fête des Pères est le troisième dimanche de juin.' },
      ja: { slug: 'days-until-fathers-day', name: '父の日', q: '父の日まであと何日?',
        about: '日本の父の日は6月の第3日曜日です。' },
      it: { slug: 'giorni-alla-festa-del-papa', name: 'Festa del papà', q: 'Quanti giorni mancano alla festa del papà?',
        about: 'In Italia la festa del papà è il 19 marzo, giorno di San Giuseppe.' },
      pt: { slug: 'dias-para-o-dia-do-pai', name: 'Dia do Pai', q: 'Quantos dias faltam para o Dia do Pai?',
        about: 'Em Portugal, o Dia do Pai é a 19 de março, dia de São José.' },
    },
  },
  {
    id: 'spring', emoji: '🌷', rule: { season: 0 },
    langs: {
      en: { slug: 'days-until-spring', name: 'First day of spring', q: 'How many days until spring?',
        about: 'Astronomical spring begins at the March equinox, on 19, 20 or 21 March, when day and night are about equally long.' },
      de: { slug: 'tage-bis-fruehling', name: 'Frühlingsanfang', q: 'Wie viele Tage bis Frühlingsanfang?',
        about: 'Der astronomische Frühling beginnt mit der Tagundnachtgleiche im März, meist am 20. März. Der meteorologische Frühling startet schon am 1. März.' },
      es: { slug: 'dias-para-la-primavera', name: 'Inicio de la primavera', q: '¿Cuántos días faltan para la primavera?',
        about: 'La primavera astronómica empieza con el equinoccio de marzo, normalmente el 20 o 21 de marzo.' },
      fr: { slug: 'jours-avant-le-printemps', name: 'Début du printemps', q: 'Combien de jours avant le printemps ?',
        about: "Le printemps astronomique commence à l'équinoxe de mars, généralement le 20 mars." },
      ja: { slug: 'days-until-spring', name: '春分の日', q: '春分の日まであと何日?',
        about: '春分の日は昼と夜の長さがほぼ同じになる日で、毎年3月20日ごろ。天文学的な春の始まりです。' },
      it: { slug: 'giorni-alla-primavera', name: 'Inizio della primavera', q: 'Quanti giorni mancano alla primavera?',
        about: "La primavera astronomica inizia con l'equinozio di marzo, di solito il 20 marzo." },
      pt: { slug: 'dias-para-a-primavera', name: 'Início da primavera', q: 'Quantos dias faltam para a primavera?',
        about: 'A primavera astronómica começa com o equinócio de março, normalmente a 20 de março.' },
    },
  },
  {
    id: 'summer', emoji: '☀️', rule: { season: 1 },
    langs: {
      en: { slug: 'days-until-summer', name: 'First day of summer', q: 'How many days until summer?',
        about: 'Astronomical summer begins at the June solstice, on 20 or 21 June: the longest day of the year in the Northern Hemisphere.' },
      de: { slug: 'tage-bis-sommer', name: 'Sommeranfang', q: 'Wie viele Tage bis Sommeranfang?',
        about: 'Der astronomische Sommer beginnt mit der Sommersonnenwende am 20. oder 21. Juni, dem längsten Tag des Jahres.' },
      es: { slug: 'dias-para-el-verano', name: 'Inicio del verano', q: '¿Cuántos días faltan para el verano?',
        about: 'El verano astronómico empieza con el solsticio de junio, el 20 o 21 de junio, el día más largo del año.' },
      fr: { slug: 'jours-avant-l-ete', name: "Début de l'été", q: "Combien de jours avant l'été ?",
        about: "L'été astronomique commence au solstice de juin, le 20 ou le 21 juin, le jour le plus long de l'année." },
      ja: { slug: 'days-until-summer', name: '夏至', q: '夏至まであと何日?',
        about: '夏至は一年で最も昼が長い日で、毎年6月21日ごろです。' },
      it: { slug: 'giorni-all-estate', name: "Inizio dell'estate", q: "Quanti giorni mancano all'estate?",
        about: "L'estate astronomica inizia con il solstizio di giugno, il 20 o 21 giugno, il giorno più lungo dell'anno." },
      pt: { slug: 'dias-para-o-verao', name: 'Início do verão', q: 'Quantos dias faltam para o verão?',
        about: 'O verão astronómico começa com o solstício de junho, a 20 ou 21 de junho, o dia mais longo do ano.' },
    },
  },
  {
    id: 'autumn', emoji: '🍂', rule: { season: 2 },
    langs: {
      en: { slug: 'days-until-fall', name: 'First day of fall', q: 'How many days until fall?',
        about: 'Astronomical fall begins at the September equinox, on 22 or 23 September.' },
      de: { slug: 'tage-bis-herbst', name: 'Herbstanfang', q: 'Wie viele Tage bis Herbstanfang?',
        about: 'Der astronomische Herbst beginnt mit der Tagundnachtgleiche im September, am 22. oder 23. September.' },
      es: { slug: 'dias-para-el-otono', name: 'Inicio del otoño', q: '¿Cuántos días faltan para el otoño?',
        about: 'El otoño astronómico empieza con el equinoccio de septiembre, el 22 o 23 de septiembre.' },
      fr: { slug: 'jours-avant-l-automne', name: "Début de l'automne", q: "Combien de jours avant l'automne ?",
        about: "L'automne astronomique commence à l'équinoxe de septembre, le 22 ou le 23 septembre." },
      ja: { slug: 'days-until-autumn', name: '秋分の日', q: '秋分の日まであと何日?',
        about: '秋分の日は昼と夜の長さがほぼ同じになる日で、毎年9月23日ごろ。国民の祝日です。' },
      it: { slug: 'giorni-all-autunno', name: "Inizio dell'autunno", q: "Quanti giorni mancano all'autunno?",
        about: "L'autunno astronomico inizia con l'equinozio di settembre, il 22 o 23 settembre." },
      pt: { slug: 'dias-para-o-outono', name: 'Início do outono', q: 'Quantos dias faltam para o outono?',
        about: 'O outono astronómico começa com o equinócio de setembro, a 22 ou 23 de setembro.' },
    },
  },
  {
    id: 'winter', emoji: '❄️', rule: { season: 3 },
    langs: {
      en: { slug: 'days-until-winter', name: 'First day of winter', q: 'How many days until winter?',
        about: 'Astronomical winter begins at the December solstice, on 21 or 22 December: the shortest day of the year in the Northern Hemisphere.' },
      de: { slug: 'tage-bis-winter', name: 'Winteranfang', q: 'Wie viele Tage bis Winteranfang?',
        about: 'Der astronomische Winter beginnt mit der Wintersonnenwende am 21. oder 22. Dezember, dem kürzesten Tag des Jahres.' },
      es: { slug: 'dias-para-el-invierno', name: 'Inicio del invierno', q: '¿Cuántos días faltan para el invierno?',
        about: 'El invierno astronómico empieza con el solsticio de diciembre, el 21 o 22 de diciembre, el día más corto del año.' },
      fr: { slug: 'jours-avant-l-hiver', name: "Début de l'hiver", q: "Combien de jours avant l'hiver ?",
        about: "L'hiver astronomique commence au solstice de décembre, le 21 ou le 22 décembre, le jour le plus court de l'année." },
      ja: { slug: 'days-until-winter', name: '冬至', q: '冬至まであと何日?',
        about: '冬至は一年で最も昼が短い日で、毎年12月22日ごろ。ゆず湯に入り、かぼちゃを食べる風習があります。' },
      it: { slug: 'giorni-all-inverno', name: "Inizio dell'inverno", q: "Quanti giorni mancano all'inverno?",
        about: "L'inverno astronomico inizia con il solstizio di dicembre, il 21 o 22 dicembre, il giorno più corto dell'anno." },
      pt: { slug: 'dias-para-o-inverno', name: 'Início do inverno', q: 'Quantos dias faltam para o inverno?',
        about: 'O inverno astronómico começa com o solstício de dezembro, a 21 ou 22 de dezembro, o dia mais curto do ano.' },
    },
  },
  {
    id: 'black-friday', emoji: '🛍️', rule: { blackFriday: true },
    langs: {
      en: { slug: 'days-until-black-friday', name: 'Black Friday', q: 'How many days until Black Friday?',
        about: 'Black Friday is the day after Thanksgiving, so always the Friday after the fourth Thursday in November.' },
      de: { slug: 'tage-bis-black-friday', name: 'Black Friday', q: 'Wie viele Tage bis Black Friday?',
        about: 'Black Friday ist der Freitag nach dem US-Feiertag Thanksgiving, also immer der Freitag nach dem vierten Donnerstag im November.' },
      es: { slug: 'dias-para-black-friday', name: 'Black Friday', q: '¿Cuántos días faltan para Black Friday?',
        about: 'Black Friday es el viernes después de Acción de Gracias en Estados Unidos: el viernes siguiente al cuarto jueves de noviembre.' },
      fr: { slug: 'jours-avant-le-black-friday', name: 'Black Friday', q: 'Combien de jours avant le Black Friday ?',
        about: "Le Black Friday est le vendredi qui suit Thanksgiving aux États-Unis, soit le vendredi après le quatrième jeudi de novembre." },
      ja: { slug: 'days-until-black-friday', name: 'ブラックフライデー', q: 'ブラックフライデーまであと何日?',
        about: 'ブラックフライデーはアメリカの感謝祭(11月第4木曜日)の翌日の金曜日。日本でもセールの日として定着しています。' },
      it: { slug: 'giorni-al-black-friday', name: 'Black Friday', q: 'Quanti giorni mancano al Black Friday?',
        about: 'Il Black Friday è il venerdì dopo il Ringraziamento americano, cioè il venerdì successivo al quarto giovedì di novembre.' },
      pt: { slug: 'dias-para-a-black-friday', name: 'Black Friday', q: 'Quantos dias faltam para a Black Friday?',
        about: 'A Black Friday é a sexta-feira a seguir ao Dia de Ação de Graças americano, ou seja, depois da quarta quinta-feira de novembro.' },
    },
  },

  // ---------------------------------------------------------------- English (US)
  { id: 'thanksgiving', emoji: '🦃', rule: { nth: [11, 4, 4] }, langs: {
    en: { slug: 'days-until-thanksgiving', name: 'Thanksgiving', q: 'How many days until Thanksgiving?',
      about: 'Thanksgiving is on the fourth Thursday in November and is a federal holiday in the United States.' } } },
  { id: 'independence-day', emoji: '🇺🇸', rule: { fixed: [7, 4] }, langs: {
    en: { slug: 'days-until-4th-of-july', name: 'Fourth of July', q: 'How many days until the 4th of July?',
      about: 'Independence Day is on 4 July every year, celebrating the Declaration of Independence of 1776 with parades and fireworks.' } } },
  { id: 'st-patricks-day', emoji: '☘️', rule: { fixed: [3, 17] }, langs: {
    en: { slug: 'days-until-st-patricks-day', name: "St. Patrick's Day", q: "How many days until St. Patrick's Day?",
      about: "St. Patrick's Day is on 17 March every year, with parades and plenty of green." } } },
  { id: 'memorial-day', emoji: '🎖️', rule: { nth: [5, 1, -1] }, langs: {
    en: { slug: 'days-until-memorial-day', name: 'Memorial Day', q: 'How many days until Memorial Day?',
      about: 'Memorial Day is the last Monday in May. It honors those who died serving in the US military and marks the unofficial start of summer.' } } },
  { id: 'labor-day', emoji: '🛠️', rule: { nth: [9, 1, 1] }, langs: {
    en: { slug: 'days-until-labor-day', name: 'Labor Day', q: 'How many days until Labor Day?',
      about: 'Labor Day is the first Monday in September and a federal holiday that marks the unofficial end of summer.' } } },

  // ---------------------------------------------------------------- German
  { id: 'nikolaus', emoji: '🥾', rule: { fixed: [12, 6] }, langs: {
    de: { slug: 'tage-bis-nikolaus', name: 'Nikolaus', q: 'Wie viele Tage bis Nikolaus?',
      about: 'Nikolaus ist am 6. Dezember. Am Abend davor stellen Kinder ihre geputzten Stiefel vor die Tür.' } } },
  { id: 'sankt-martin', emoji: '🏮', rule: { fixed: [11, 11] }, langs: {
    de: { slug: 'tage-bis-sankt-martin', name: 'Sankt Martin', q: 'Wie viele Tage bis Sankt Martin?',
      about: 'Sankt Martin ist am 11. November. Rund um den Tag ziehen Kinder mit Laternen durch die Straßen.' } } },
  { id: 'erster-advent', emoji: '🕯️', rule: { firstAdvent: true }, langs: {
    de: { slug: 'tage-bis-zum-ersten-advent', name: '1. Advent', q: 'Wie viele Tage bis zum 1. Advent?',
      about: 'Der erste Advent ist der vierte Sonntag vor Weihnachten und liegt immer zwischen dem 27. November und dem 3. Dezember.' } } },
  { id: 'rosenmontag', emoji: '🎭', rule: { easter: -48 }, langs: {
    de: { slug: 'tage-bis-rosenmontag', name: 'Rosenmontag', q: 'Wie viele Tage bis Rosenmontag?',
      about: 'Rosenmontag ist 48 Tage vor Ostersonntag, der Höhepunkt des Karnevals mit den großen Umzügen in Köln, Düsseldorf und Mainz.' } } },
  { id: 'pfingsten', emoji: '🕊️', rule: { easter: 49 }, langs: {
    de: { slug: 'tage-bis-pfingsten', name: 'Pfingsten', q: 'Wie viele Tage bis Pfingsten?',
      about: 'Pfingstsonntag ist 49 Tage nach Ostersonntag; der Pfingstmontag danach ist ein gesetzlicher Feiertag.' } } },
  { id: 'tag-der-deutschen-einheit', emoji: '🇩🇪', rule: { fixed: [10, 3] }, langs: {
    de: { slug: 'tage-bis-tag-der-deutschen-einheit', name: 'Tag der Deutschen Einheit', q: 'Wie viele Tage bis zum Tag der Deutschen Einheit?',
      about: 'Der Tag der Deutschen Einheit am 3. Oktober erinnert an die Wiedervereinigung 1990 und ist der Nationalfeiertag.' } } },

  // ---------------------------------------------------------------- Spanish
  { id: 'reyes', emoji: '👑', rule: { fixed: [1, 6] }, langs: {
    es: { slug: 'dias-para-reyes', name: 'Día de Reyes', q: '¿Cuántos días faltan para Reyes?',
      about: 'El Día de Reyes es el 6 de enero. La noche anterior, los Reyes Magos traen los regalos y se celebra la cabalgata.' } } },
  { id: 'semana-santa', emoji: '✝️', rule: { easter: -7 }, langs: {
    es: { slug: 'dias-para-semana-santa', name: 'Semana Santa', q: '¿Cuántos días faltan para Semana Santa?',
      about: 'La Semana Santa empieza el Domingo de Ramos, una semana antes del Domingo de Pascua. El Viernes Santo es festivo nacional.' } } },
  { id: 'san-juan', emoji: '🔥', rule: { fixed: [6, 24] }, langs: {
    es: { slug: 'dias-para-san-juan', name: 'San Juan', q: '¿Cuántos días faltan para San Juan?',
      about: 'San Juan es el 24 de junio. La noche anterior se celebran hogueras y fiestas en la playa, sobre todo en el Mediterráneo.' } } },
  { id: 'hispanidad', emoji: '🇪🇸', rule: { fixed: [10, 12] }, langs: {
    es: { slug: 'dias-para-el-dia-de-la-hispanidad', name: 'Día de la Hispanidad', q: '¿Cuántos días faltan para el Día de la Hispanidad?',
      about: 'La Fiesta Nacional de España, el Día de la Hispanidad, es el 12 de octubre.' } } },
  { id: 'san-fermin', emoji: '🐂', rule: { fixed: [7, 6] }, langs: {
    es: { slug: 'dias-para-san-fermin', name: 'San Fermín', q: '¿Cuántos días faltan para San Fermín?',
      about: 'Los Sanfermines de Pamplona empiezan cada 6 de julio a mediodía con el chupinazo y duran hasta el 14 de julio.' } } },

  // ---------------------------------------------------------------- French
  { id: 'fete-nationale', emoji: '🇫🇷', rule: { fixed: [7, 14] }, langs: {
    fr: { slug: 'jours-avant-le-14-juillet', name: '14 Juillet', q: 'Combien de jours avant le 14 Juillet ?',
      about: 'Le 14 Juillet est la fête nationale française : défilé sur les Champs-Élysées le matin, feux d\'artifice le soir.' } } },
  { id: 'chandeleur', emoji: '🥞', rule: { fixed: [2, 2] }, langs: {
    fr: { slug: 'jours-avant-la-chandeleur', name: 'Chandeleur', q: 'Combien de jours avant la Chandeleur ?',
      about: 'La Chandeleur a lieu chaque année le 2 février : on y fait sauter les crêpes.' } } },
  { id: 'fete-de-la-musique', emoji: '🎶', rule: { fixed: [6, 21] }, langs: {
    fr: { slug: 'jours-avant-la-fete-de-la-musique', name: 'Fête de la musique', q: 'Combien de jours avant la fête de la musique ?',
      about: 'La fête de la musique a lieu chaque 21 juin depuis 1982, avec des concerts gratuits partout en France.' } } },
  { id: 'toussaint', emoji: '🕯️', rule: { fixed: [11, 1] }, langs: {
    fr: { slug: 'jours-avant-la-toussaint', name: 'Toussaint', q: 'Combien de jours avant la Toussaint ?',
      about: 'La Toussaint, le 1er novembre, est un jour férié en France ; elle donne aussi son nom aux vacances scolaires d\'automne.' } } },
  { id: 'epiphanie', emoji: '👑', rule: { fixed: [1, 6] }, langs: {
    fr: { slug: 'jours-avant-l-epiphanie', name: 'Épiphanie', q: "Combien de jours avant l'Épiphanie ?",
      about: "L'Épiphanie tombe le 6 janvier ; en France, elle est souvent fêtée le premier dimanche de janvier avec la galette des rois." } } },

  // ---------------------------------------------------------------- Japanese
  { id: 'golden-week', emoji: '🎏', rule: { fixed: [4, 29] }, langs: {
    ja: { slug: 'days-until-golden-week', name: 'ゴールデンウィーク', q: 'ゴールデンウィークまであと何日?',
      about: 'ゴールデンウィークは4月29日の昭和の日から5月5日のこどもの日まで、祝日が続く大型連休です。' } } },
  { id: 'hinamatsuri', emoji: '🎎', rule: { fixed: [3, 3] }, langs: {
    ja: { slug: 'days-until-hinamatsuri', name: 'ひな祭り', q: 'ひな祭りまであと何日?',
      about: 'ひな祭り(桃の節句)は3月3日。女の子の健やかな成長を願い、ひな人形を飾ります。' } } },
  { id: 'white-day', emoji: '🍬', rule: { fixed: [3, 14] }, langs: {
    ja: { slug: 'days-until-white-day', name: 'ホワイトデー', q: 'ホワイトデーまであと何日?',
      about: 'ホワイトデーは3月14日。バレンタインデーのお返しを贈る日です。' } } },
  { id: 'tanabata', emoji: '🎋', rule: { fixed: [7, 7] }, langs: {
    ja: { slug: 'days-until-tanabata', name: '七夕', q: '七夕まであと何日?',
      about: '七夕は7月7日。短冊に願いごとを書いて笹に飾ります。' } } },
  { id: 'obon', emoji: '🏮', rule: { fixed: [8, 13] }, langs: {
    ja: { slug: 'days-until-obon', name: 'お盆', q: 'お盆まであと何日?',
      about: 'お盆は多くの地域で8月13日から16日まで。祝日ではありませんが、帰省や夏休みの時期です。' } } },

  // ---------------------------------------------------------------- Italian
  { id: 'ferragosto', emoji: '🏖️', rule: { fixed: [8, 15] }, langs: {
    it: { slug: 'giorni-a-ferragosto', name: 'Ferragosto', q: 'Quanti giorni mancano a Ferragosto?',
      about: "Ferragosto è il 15 agosto, festa dell'Assunzione e cuore delle vacanze estive italiane." } } },
  { id: 'befana', emoji: '🧹', rule: { fixed: [1, 6] }, langs: {
    it: { slug: 'giorni-alla-befana', name: 'Befana', q: 'Quanti giorni mancano alla Befana?',
      about: "L'Epifania è il 6 gennaio: nella notte la Befana riempie le calze dei bambini. \"L'Epifania tutte le feste porta via.\"" } } },
  { id: 'festa-della-repubblica', emoji: '🇮🇹', rule: { fixed: [6, 2] }, langs: {
    it: { slug: 'giorni-alla-festa-della-repubblica', name: 'Festa della Repubblica', q: 'Quanti giorni mancano alla Festa della Repubblica?',
      about: 'La Festa della Repubblica è il 2 giugno e ricorda il referendum del 1946, con la parata ai Fori Imperiali a Roma.' } } },
  { id: 'carnevale', emoji: '🎭', rule: { easter: -47 }, langs: {
    it: { slug: 'giorni-a-carnevale', name: 'Carnevale', q: 'Quanti giorni mancano a Carnevale?',
      about: 'Il Martedì grasso, ultimo giorno di Carnevale, cade 47 giorni prima di Pasqua. Venezia e Viareggio ospitano i carnevali più famosi.' } } },
  { id: 'liberazione', emoji: '🌹', rule: { fixed: [4, 25] }, langs: {
    it: { slug: 'giorni-al-25-aprile', name: 'Festa della Liberazione', q: 'Quanti giorni mancano al 25 aprile?',
      about: 'Il 25 aprile è la Festa della Liberazione, che ricorda la fine dell\'occupazione nazifascista nel 1945.' } } },

  // ---------------------------------------------------------------- Portuguese (Portugal)
  { id: 'santo-antonio', emoji: '🐟', rule: { fixed: [6, 13] }, langs: {
    pt: { slug: 'dias-para-o-santo-antonio', name: 'Santo António', q: 'Quantos dias faltam para o Santo António?',
      about: 'O Santo António é a 13 de junho e é feriado municipal em Lisboa. Na noite de 12 para 13 há marchas populares e sardinhas assadas.' } } },
  { id: 'dia-de-portugal', emoji: '🇵🇹', rule: { fixed: [6, 10] }, langs: {
    pt: { slug: 'dias-para-o-dia-de-portugal', name: 'Dia de Portugal', q: 'Quantos dias faltam para o Dia de Portugal?',
      about: 'O Dia de Portugal, de Camões e das Comunidades Portuguesas é a 10 de junho.' } } },
  { id: 'carnaval-pt', emoji: '🎭', rule: { easter: -47 }, langs: {
    pt: { slug: 'dias-para-o-carnaval', name: 'Carnaval', q: 'Quantos dias faltam para o Carnaval?',
      about: 'A terça-feira de Carnaval é 47 dias antes da Páscoa. Não é feriado obrigatório, mas costuma ser dada tolerância de ponto.' } } },
  { id: '25-de-abril', emoji: '🌹', rule: { fixed: [4, 25] }, langs: {
    pt: { slug: 'dias-para-o-25-de-abril', name: '25 de Abril', q: 'Quantos dias faltam para o 25 de Abril?',
      about: 'O 25 de Abril, Dia da Liberdade, assinala a Revolução dos Cravos de 1974.' } } },
  { id: 'dia-de-reis', emoji: '👑', rule: { fixed: [1, 6] }, langs: {
    pt: { slug: 'dias-para-o-dia-de-reis', name: 'Dia de Reis', q: 'Quantos dias faltam para o Dia de Reis?',
      about: 'O Dia de Reis é a 6 de janeiro, dia de comer bolo-rei e de cantar as Janeiras.' } } },
];

// Paths of the per-language overview ("all countdowns") and calculator pages.
export const HUB_PATH = { en: '/cndwn/countdowns/', de: '/cndwn/de/countdowns/', es: '/cndwn/es/countdowns/', fr: '/cndwn/fr/countdowns/', ja: '/cndwn/ja/countdowns/', it: '/cndwn/it/countdowns/', pt: '/cndwn/pt/countdowns/' };
export const CALC_PATH = { en: '/cndwn/days-calculator/', de: '/cndwn/de/tage-rechner/', es: '/cndwn/es/calculadora-de-dias/', fr: '/cndwn/fr/calculateur-de-jours/', ja: '/cndwn/ja/days-calculator/', it: '/cndwn/it/calcolatore-di-giorni/', pt: '/cndwn/pt/calculadora-de-dias/' };

// UI strings. {x} placeholders are filled in by the renderer.
export const UI = {
  en: {
    day: 'day', days: 'days', until: 'until {date}', today: "It's today! 🎉",
    datesH: 'Dates for the coming years', 
    ctaH: 'Keep this countdown on your Home Screen',
    ctaP: 'CNDWN shows your countdowns as widgets on the Home Screen, Lock Screen and StandBy, and live in the Dynamic Island. Every feature is free: no ads, no in-app purchases.',
    getApp: 'Get CNDWN free',
    faqH: 'Frequently asked questions',
    byCndwn: 'countdown by CNDWN',
    calcLink: 'Days calculator',
    hubTitle: 'How many days until…? Live countdowns', hubH1: 'How many days until…?', hubDesc: 'Live countdowns to Christmas, Easter, Halloween, the seasons and more, with the exact dates for the coming years.', hubLead: 'Live countdowns to the holidays and moments of the year, sorted by what comes next.', hubBreadcrumb: 'Countdowns',
  },
  de: {
    day: 'Tag', days: 'Tage', until: 'bis {date}', today: 'Heute ist es so weit! 🎉',
    datesH: 'Termine der nächsten Jahre', 
    ctaH: 'Diesen Countdown auf den Home-Bildschirm',
    ctaP: 'CNDWN zeigt deine Countdowns als Widgets auf Home-Bildschirm, Sperrbildschirm und StandBy und live in der Dynamic Island. Alle Funktionen gratis: keine Werbung, keine In-App-Käufe.',
    getApp: 'CNDWN gratis laden',
    faqH: 'Häufige Fragen',
    byCndwn: 'Countdown von CNDWN',
    calcLink: 'Tage-Rechner',
    hubTitle: 'Wie viele Tage bis …? Live-Countdowns', hubH1: 'Wie viele Tage bis …?', hubDesc: 'Live-Countdowns bis Weihnachten, Ostern, Silvester, Nikolaus, zu den Jahreszeiten und mehr, mit den genauen Terminen der nächsten Jahre.', hubLead: 'Live-Countdowns zu den Feiertagen und Momenten des Jahres, sortiert nach dem, was als Nächstes kommt.', hubBreadcrumb: 'Countdowns',
  },
  es: {
    day: 'día', days: 'días', until: 'hasta el {date}', today: '¡Es hoy! 🎉',
    datesH: 'Fechas de los próximos años', 
    ctaH: 'Lleva esta cuenta atrás en tu pantalla de inicio',
    ctaP: 'CNDWN muestra tus cuentas atrás como widgets en la pantalla de inicio, la de bloqueo y StandBy, y en directo en la Dynamic Island. Todo gratis: sin anuncios ni compras dentro de la app.',
    getApp: 'Descarga CNDWN gratis',
    faqH: 'Preguntas frecuentes',
    byCndwn: 'cuenta atrás de CNDWN',
    calcLink: 'Calculadora de días',
    hubTitle: '¿Cuántos días faltan para…? Cuentas atrás en directo', hubH1: '¿Cuántos días faltan para…?', hubDesc: 'Cuentas atrás en directo para Navidad, Nochevieja, Reyes, Semana Santa, las estaciones y más, con las fechas exactas de los próximos años.', hubLead: 'Cuentas atrás en directo para las fiestas y momentos del año, ordenadas por lo que llega antes.', hubBreadcrumb: 'Cuentas atrás',
  },
  fr: {
    day: 'jour', days: 'jours', until: "jusqu'au {date}", today: "C'est aujourd'hui ! 🎉",
    datesH: 'Dates des prochaines années', 
    ctaH: "Gardez ce compte à rebours sur votre écran d'accueil",
    ctaP: "CNDWN affiche vos comptes à rebours en widgets sur l'écran d'accueil, l'écran verrouillé et StandBy, et en direct dans la Dynamic Island. Tout est gratuit : ni publicité ni achats intégrés.",
    getApp: 'Télécharger CNDWN gratuitement',
    faqH: 'Questions fréquentes',
    byCndwn: 'compte à rebours par CNDWN',
    calcLink: 'Calculateur de jours',
    hubTitle: 'Combien de jours avant… ? Comptes à rebours en direct', hubH1: 'Combien de jours avant… ?', hubDesc: 'Comptes à rebours en direct avant Noël, le Nouvel An, Pâques, le 14 Juillet, les saisons et plus, avec les dates exactes des prochaines années.', hubLead: "Comptes à rebours en direct avant les fêtes et moments de l'année, triés par ordre d'arrivée.", hubBreadcrumb: 'Comptes à rebours',
  },
  ja: {
    day: '日', days: '日', until: '{date}まで', today: '今日です!🎉',
    datesH: '今後の日付', 
    ctaH: 'このカウントダウンをホーム画面に',
    ctaP: 'CNDWNなら、カウントダウンをホーム画面・ロック画面・StandByのウィジェットやDynamic Islandのライブ表示で確認できます。全機能無料、広告もApp内課金もありません。',
    getApp: 'CNDWNを無料で入手',
    faqH: 'よくある質問',
    byCndwn: 'カウントダウン by CNDWN',
    calcLink: '日数計算',
    hubTitle: 'あと何日?リアルタイムのカウントダウン', hubH1: 'あと何日?', hubDesc: 'クリスマス、お正月、ゴールデンウィーク、お盆、季節の節目までのカウントダウンと、今後の正確な日付。', hubLead: '一年の行事や祝日までのリアルタイムのカウントダウン。近い順に並んでいます。', hubBreadcrumb: 'カウントダウン',
  },
  it: {
    day: 'giorno', days: 'giorni', until: 'fino a {date}', today: 'È oggi! 🎉',
    datesH: 'Date dei prossimi anni', 
    ctaH: 'Tieni questo conto alla rovescia sulla schermata Home',
    ctaP: 'CNDWN mostra i tuoi conti alla rovescia come widget sulla schermata Home, di Blocco e StandBy, e in diretta nella Dynamic Island. Tutto gratis: niente pubblicità né acquisti in-app.',
    getApp: 'Scarica CNDWN gratis',
    faqH: 'Domande frequenti',
    byCndwn: 'conto alla rovescia di CNDWN',
    calcLink: 'Calcolatore di giorni',
    hubTitle: 'Quanti giorni mancano a…? Conti alla rovescia in diretta', hubH1: 'Quanti giorni mancano a…?', hubDesc: 'Conti alla rovescia in diretta per Natale, Capodanno, Pasqua, Ferragosto, le stagioni e altro, con le date esatte dei prossimi anni.', hubLead: "Conti alla rovescia in diretta per le feste e i momenti dell'anno, in ordine di arrivo.", hubBreadcrumb: 'Conti alla rovescia',
  },
  pt: {
    day: 'dia', days: 'dias', until: 'até {date}', today: 'É hoje! 🎉',
    datesH: 'Datas dos próximos anos', 
    ctaH: 'Tem esta contagem no ecrã principal',
    ctaP: 'O CNDWN mostra as tuas contagens como widgets no ecrã principal, no ecrã bloqueado e no StandBy, e em direto na Dynamic Island. Tudo grátis: sem anúncios nem compras na app.',
    getApp: 'Descarregar o CNDWN grátis',
    faqH: 'Perguntas frequentes',
    byCndwn: 'contagem do CNDWN',
    calcLink: 'Calculadora de dias',
    hubTitle: 'Quantos dias faltam para…? Contagens em direto', hubH1: 'Quantos dias faltam para…?', hubDesc: 'Contagens em direto para o Natal, o Ano Novo, a Páscoa, o Santo António, as estações e mais, com as datas exatas dos próximos anos.', hubLead: 'Contagens em direto para as festas e momentos do ano, ordenadas pelo que vem primeiro.', hubBreadcrumb: 'Contagens',
  },
};

// The days calculator page.
export const CALC = {
  en: {
    title: 'Days calculator: days until a date and days between dates', h1: 'Days calculator',
    desc: 'Count the days until or since any date, or the days between two dates, in days, weeks and months. Free, private, nothing to install.',
    lead: 'Pick a date to see how many days are left, or compare two dates.',
    untilH: 'Days until or since a date', dateLabel: 'Date', betweenH: 'Days between two dates', fromLabel: 'From', toLabel: 'To',
    resUntil: '{n} days until {date}', resSince: '{n} days since {date}', resToday: 'That is today.',
    resBetween: '{n} days', resWeeks: '{w} weeks and {d} days', resMonths: 'about {m} months',
    howH: 'How the days are counted', how: 'The calculator counts calendar days in your own time zone, from midnight to midnight. The days between two dates include the start date but not the end date, the same way you count nights in a hotel.',
    faq: [
      ['How many days until a date?', 'Enter the date above: the calculator shows the number of days left, counted from today in your time zone. For a countdown that stays on your Home Screen, add the date to CNDWN.'],
      ['How do I count the days between two dates?', 'Enter a start and an end date. The result counts each midnight in between, so from Monday to the next Monday is 7 days.'],
    ],
    breadcrumb: 'Days calculator',
  },
  de: {
    title: 'Tage-Rechner: Tage bis zu einem Datum und zwischen zwei Daten', h1: 'Tage-Rechner',
    desc: 'Berechne die Tage bis oder seit einem Datum oder zwischen zwei Daten, in Tagen, Wochen und Monaten. Kostenlos, privat, ohne Installation.',
    lead: 'Wähle ein Datum und sieh, wie viele Tage noch übrig sind, oder vergleiche zwei Daten.',
    untilH: 'Tage bis oder seit einem Datum', dateLabel: 'Datum', betweenH: 'Tage zwischen zwei Daten', fromLabel: 'Von', toLabel: 'Bis',
    resUntil: 'noch {n} Tage bis {date}', resSince: '{n} Tage seit {date}', resToday: 'Das ist heute.',
    resBetween: '{n} Tage', resWeeks: '{w} Wochen und {d} Tage', resMonths: 'etwa {m} Monate',
    howH: 'So wird gezählt', how: 'Der Rechner zählt Kalendertage in deiner eigenen Zeitzone, von Mitternacht zu Mitternacht. Bei zwei Daten zählt der Starttag mit, der Endtag nicht, so wie Übernachtungen im Hotel.',
    faq: [
      ['Wie viele Tage sind es bis zu einem Datum?', 'Gib oben das Datum ein: Der Rechner zeigt, wie viele Tage ab heute in deiner Zeitzone noch übrig sind. Für einen Countdown auf dem Home-Bildschirm trag das Datum in CNDWN ein.'],
      ['Wie zähle ich die Tage zwischen zwei Daten?', 'Gib Start- und Enddatum ein. Gezählt wird jede Mitternacht dazwischen, von Montag bis zum nächsten Montag sind es also 7 Tage.'],
    ],
    breadcrumb: 'Tage-Rechner',
  },
  es: {
    title: 'Calculadora de días: días hasta una fecha y entre dos fechas', h1: 'Calculadora de días',
    desc: 'Calcula los días que faltan o han pasado desde una fecha, o los días entre dos fechas, en días, semanas y meses. Gratis y sin instalar nada.',
    lead: 'Elige una fecha para ver cuántos días faltan, o compara dos fechas.',
    untilH: 'Días hasta o desde una fecha', dateLabel: 'Fecha', betweenH: 'Días entre dos fechas', fromLabel: 'Desde', toLabel: 'Hasta',
    resUntil: 'Faltan {n} días para el {date}', resSince: 'Han pasado {n} días desde el {date}', resToday: 'Es hoy.',
    resBetween: '{n} días', resWeeks: '{w} semanas y {d} días', resMonths: 'unos {m} meses',
    howH: 'Cómo se cuentan los días', how: 'La calculadora cuenta días naturales en tu zona horaria, de medianoche a medianoche. Entre dos fechas cuenta el día de inicio pero no el de fin, igual que las noches de hotel.',
    faq: [
      ['¿Cuántos días faltan para una fecha?', 'Introduce la fecha arriba: la calculadora muestra los días que faltan desde hoy en tu zona horaria. Para tener la cuenta atrás en la pantalla de inicio, añade la fecha a CNDWN.'],
      ['¿Cómo cuento los días entre dos fechas?', 'Introduce una fecha de inicio y otra de fin. Se cuenta cada medianoche entre ambas, así que de lunes al lunes siguiente hay 7 días.'],
    ],
    breadcrumb: 'Calculadora de días',
  },
  fr: {
    title: 'Calculateur de jours : jours avant une date et entre deux dates', h1: 'Calculateur de jours',
    desc: "Calculez le nombre de jours avant ou depuis une date, ou entre deux dates, en jours, semaines et mois. Gratuit, sans rien installer.",
    lead: 'Choisissez une date pour voir combien de jours il reste, ou comparez deux dates.',
    untilH: 'Jours avant ou depuis une date', dateLabel: 'Date', betweenH: 'Jours entre deux dates', fromLabel: 'Du', toLabel: 'Au',
    resUntil: 'Encore {n} jours avant le {date}', resSince: '{n} jours depuis le {date}', resToday: "C'est aujourd'hui.",
    resBetween: '{n} jours', resWeeks: '{w} semaines et {d} jours', resMonths: 'environ {m} mois',
    howH: 'Comment les jours sont comptés', how: "Le calculateur compte les jours calendaires dans votre fuseau horaire, de minuit à minuit. Entre deux dates, le jour de début est compté mais pas celui de fin, comme les nuits à l'hôtel.",
    faq: [
      ['Combien de jours avant une date ?', "Saisissez la date ci-dessus : le calculateur affiche le nombre de jours restants à partir d'aujourd'hui dans votre fuseau horaire. Pour un compte à rebours sur l'écran d'accueil, ajoutez la date dans CNDWN."],
      ['Comment compter les jours entre deux dates ?', "Saisissez une date de début et une date de fin. Chaque minuit entre les deux est compté : du lundi au lundi suivant, il y a donc 7 jours."],
    ],
    breadcrumb: 'Calculateur de jours',
  },
  ja: {
    title: '日数計算:指定日まで・2つの日付の間の日数', h1: '日数計算',
    desc: '指定した日まであと何日か、何日経ったか、2つの日付の間が何日かを日・週・月で計算。無料、インストール不要。',
    lead: '日付を選ぶと残りの日数がわかります。2つの日付の比較もできます。',
    untilH: '指定日まで・指定日からの日数', dateLabel: '日付', betweenH: '2つの日付の間の日数', fromLabel: '開始日', toLabel: '終了日',
    resUntil: '{date}まであと{n}日', resSince: '{date}から{n}日経過', resToday: '今日です。',
    resBetween: '{n}日', resWeeks: '{w}週と{d}日', resMonths: '約{m}か月',
    howH: '日数の数え方', how: 'お使いの端末のタイムゾーンで、午前0時から午前0時までを1日として数えます。2つの日付の間では、開始日は含み、終了日は含みません(ホテルの宿泊数と同じ数え方です)。',
    faq: [
      ['指定した日まであと何日?', '上に日付を入力すると、今日からの残り日数が表示されます。ホーム画面でカウントダウンしたいときは、その日付をCNDWNに追加しましょう。'],
      ['2つの日付の間の日数の数え方は?', '開始日と終了日を入力してください。間にある午前0時を数えるので、月曜日から次の月曜日までは7日です。'],
    ],
    breadcrumb: '日数計算',
  },
  it: {
    title: 'Calcolatore di giorni: giorni a una data e tra due date', h1: 'Calcolatore di giorni',
    desc: 'Calcola quanti giorni mancano a una data o sono passati, oppure i giorni tra due date, in giorni, settimane e mesi. Gratis, senza installare nulla.',
    lead: 'Scegli una data per vedere quanti giorni mancano, oppure confronta due date.',
    untilH: 'Giorni a una data o da una data', dateLabel: 'Data', betweenH: 'Giorni tra due date', fromLabel: 'Dal', toLabel: 'Al',
    resUntil: 'Mancano {n} giorni al {date}', resSince: 'Sono passati {n} giorni dal {date}', resToday: 'È oggi.',
    resBetween: '{n} giorni', resWeeks: '{w} settimane e {d} giorni', resMonths: 'circa {m} mesi',
    howH: 'Come vengono contati i giorni', how: "Il calcolatore conta i giorni di calendario nel tuo fuso orario, da mezzanotte a mezzanotte. Tra due date conta il giorno di inizio ma non quello di fine, come le notti in albergo.",
    faq: [
      ['Quanti giorni mancano a una data?', 'Inserisci la data qui sopra: il calcolatore mostra i giorni che mancano da oggi nel tuo fuso orario. Per avere il conto alla rovescia sulla schermata Home, aggiungi la data a CNDWN.'],
      ['Come conto i giorni tra due date?', 'Inserisci una data di inizio e una di fine. Viene contata ogni mezzanotte in mezzo, quindi da lunedì al lunedì successivo ci sono 7 giorni.'],
    ],
    breadcrumb: 'Calcolatore di giorni',
  },
  pt: {
    title: 'Calculadora de dias: dias até uma data e entre duas datas', h1: 'Calculadora de dias',
    desc: 'Calcula quantos dias faltam ou passaram desde uma data, ou os dias entre duas datas, em dias, semanas e meses. Grátis, sem instalar nada.',
    lead: 'Escolhe uma data para ver quantos dias faltam, ou compara duas datas.',
    untilH: 'Dias até ou desde uma data', dateLabel: 'Data', betweenH: 'Dias entre duas datas', fromLabel: 'De', toLabel: 'Até',
    resUntil: 'Faltam {n} dias para {date}', resSince: 'Passaram {n} dias desde {date}', resToday: 'É hoje.',
    resBetween: '{n} dias', resWeeks: '{w} semanas e {d} dias', resMonths: 'cerca de {m} meses',
    howH: 'Como os dias são contados', how: 'A calculadora conta dias de calendário no teu fuso horário, de meia-noite a meia-noite. Entre duas datas conta o dia de início mas não o de fim, tal como as noites num hotel.',
    faq: [
      ['Quantos dias faltam para uma data?', 'Introduz a data acima: a calculadora mostra os dias que faltam a partir de hoje no teu fuso horário. Para teres a contagem no ecrã principal, adiciona a data ao CNDWN.'],
      ['Como conto os dias entre duas datas?', 'Introduz uma data de início e uma de fim. Conta-se cada meia-noite entre as duas, por isso de segunda a segunda seguinte são 7 dias.'],
    ],
    breadcrumb: 'Calculadora de dias',
  },
};
