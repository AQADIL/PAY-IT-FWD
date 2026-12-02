import type { Locale } from "../i18n";
type Copy = {
  how: string;
  trust: string;
  login: string;
  join: string;
  hero: string[];
  intro: string;
  scroll: string;
  mascotAlt: string;
  storyTitle: string[];
  storyIntro: string;
  steps: { verb: string; title: string; body: string; note: string }[];
  quoteTitle: string[];
  quoteIntro: string;
  minutes: string;
  skill: string;
  effort: string;
  levels: string[];
  effortLevels: string[];
  result: string;
  rate: string;
  quoteNote: string;
  pending: string;
  retry: string;
  planTitle: string[];
  planBody: string;
  planAction: string;
  planAlt: string;
  trustTitle: string;
  safeguards: { title: string; body: string }[];
  closing: string[];
  closingBody: string;
  footer: string;
  adults: string;
  unit: string;
};
export const landingCopy: Record<Locale, Copy> = {
  en: {
    how: "How it works",
    trust: "The ground rules",
    login: "Log in",
    join: "Start exchanging",
    hero: ["Trade help.", "Pay in", "hours."],
    intro:
      "Give someone a hand. Earn Forward Hours. Use them for the help you need, from someone else.",
    scroll: "Follow an hour",
    mascotAlt: "Fwd passes a time token to another member of the community",
    storyTitle: ["A little of your time.", "A way forward for someone."],
    storyIntro:
      "You don’t have to swap skills with the same person. Your hours travel through the community.",
    steps: [
      {
        verb: "Give",
        title: "Start with what you know.",
        body: "Offer a skill, define the result and agree on a time. A language conversation, a design review, help with a spreadsheet.",
        note: "A clear task. An agreed price.",
      },
      {
        verb: "Earn",
        title: "Good work becomes time.",
        body: "The other person’s hours are reserved for your exchange. Both of you confirm the result before those hours reach your wallet.",
        note: "Two confirmations. One transfer.",
      },
      {
        verb: "Forward",
        title: "Get a hand with your next step.",
        body: "Spend your earned hours on another member’s help. The person you helped doesn’t have to be the person who helps you.",
        note: "Different people. The same hours.",
      },
    ],
    quoteTitle: ["Time has value.", "See how we count it."],
    quoteIntro:
      "Duration, skill and effort shape the price. Try a calculation before you join.",
    minutes: "Session length",
    skill: "Skill level",
    effort: "Effort required",
    levels: ["Everyday", "Practised", "Specialist"],
    effortLevels: ["Light", "Focused", "Demanding"],
    result: "Forward Hours",
    rate: "FH per hour",
    quoteNote:
      "An estimate, not a booking. Rates are provisional; a moderator reviews published offers. Effort uses the higher of mental and physical demand.",
    pending: "Calculating…",
    retry: "Try again",
    planTitle: ["A goal in mind?", "Find your way there."],
    planBody:
      "Tell the AI what you need. It checks real offers, your skills and your balance to suggest a practical next step. If there’s no match, it says so.",
    planAction: "Build my plan",
    planAlt: "Fwd reads a map and works out the next step",
    trustTitle: "Help feels better with clear boundaries.",
    safeguards: [
      {
        title: "Know what you’re agreeing to.",
        body: "The scope, duration and FH price are saved before an exchange. New offers go through human review. A profile is not an identity or qualification check.",
      },
      {
        title: "Hours wait until the work is confirmed.",
        body: "A booking reserves the agreed hours. They transfer after both people confirm completion. A missing confirmation goes to review; silence does not approve payment.",
      },
      {
        title: "A no-show is a case to review.",
        body: "Report a no-show or a problem, attach private evidence and ask a moderator to review it. Neither an AI decision nor a single accusation determines the outcome. Decisions can be appealed.",
      },
      {
        title: "Start small. Meet safely.",
        body: "For adults exchanging everyday help online or in public and shared spaces, from cooking to simple repairs. Wellbeing support is non-medical. Medical treatment, legal services, gas, high-voltage and emergency work are excluded. Block unwanted contact and report problems.",
      },
    ],
    closing: ["Someone needs", "what you know."],
    closingBody: "Your first exchange starts with one useful skill.",
    footer: "Good goes forward.",
    adults: "18+ · Community pilot",
    unit: "min",
  },
  kk: {
    how: "Қалай жұмыс істейді",
    trust: "Ортақ ережелер",
    login: "Кіру",
    join: "Алмасуды бастау",
    hero: ["Көмек алмас.", "Уақытпен", "төле."],
    intro:
      "Біреуге көмектесіп, Forward Hours жина. Сол сағаттарды басқа қатысушының көмегіне жұмса.",
    scroll: "Сағаттың жолын көр",
    mascotAlt: "Fwd уақыт белгісін қауымдастықтың басқа мүшесіне беріп жатыр",
    storyTitle: ["Сенің аз ғана уақытың.", "Біреуге жаңа мүмкіндік."],
    storyIntro:
      "Бір адаммен ғана алмасу міндетті емес. Сағаттарың бүкіл қауымдастықта қолданылады.",
    steps: [
      {
        verb: "Көмектес",
        title: "Қолыңнан келетіннен баста.",
        body: "Дағдыңды ұсын, нәтижені анықта, уақытты келіс. Тілдік тәжірибе, дизайнға пікір немесе кестемен жұмыс.",
        note: "Нақты міндет. Келісілген баға.",
      },
      {
        verb: "Жина",
        title: "Пайдалы еңбек — жаңа сағаттар.",
        body: "Тапсырыс берушінің сағаттары алмасуға сақталады. Нәтижені екеуің де растаған соң сағаттар әмияныңа түседі.",
        note: "Екі растау. Бір аударым.",
      },
      {
        verb: "Жалғастыр",
        title: "Келесі қадамыңа көмек тап.",
        body: "Жиналған сағаттарды басқа қатысушының көмегіне жұмса. Сен көмектескен адамнан жауап күту міндетті емес.",
        note: "Әртүрлі адамдар. Сол сағаттар.",
      },
    ],
    quoteTitle: ["Уақыт құнды.", "Бағасын бірге есептейік."],
    quoteIntro:
      "Баға ұзақтыққа, дағдыға және күш-жігерге байланысты. Тіркелмей-ақ есептеп көр.",
    minutes: "Сессия ұзақтығы",
    skill: "Дағды деңгейі",
    effort: "Қажетті күш-жігер",
    levels: ["Күнделікті", "Тәжірибелі", "Маман"],
    effortLevels: ["Жеңіл", "Зейін қажет", "Күрделі"],
    result: "Forward Hours",
    rate: "сағатына FH",
    quoteNote:
      "Бұл — бронь емес, алдын ала есеп. Коэффициенттер сынақ кезеңінде; ұсынысты модератор тексереді. Күш-жігер үшін ой және дене жүктемесінің үлкені алынады.",
    pending: "Есептелуде…",
    retry: "Қайталау",
    planTitle: ["Мақсатың бар ма?", "Оған жол табайық."],
    planBody:
      "ЖИ-ге не қажет екенін айт. Ол нақты ұсыныстарды, дағдыларыңды және балансыңды қарап, келесі қадамды ұсынады. Сәйкес ұсыныс болмаса, ашық айтады.",
    planAction: "Жоспар құру",
    planAlt: "Fwd картаға қарап, келесі қадамды жоспарлап отыр",
    trustTitle: "Айқын ережелермен көмектесу оңай.",
    safeguards: [
      {
        title: "Не туралы келіскеніңді біл.",
        body: "Міндет, ұзақтық және FH бағасы алдын ала сақталады. Жаңа ұсынысты адам тексереді. Профиль жеке басын немесе біліктілігін растауға тең емес.",
      },
      {
        title: "Сағаттар растауды күтеді.",
        body: "Бронь келісілген сағаттарды сақтайды. Екі тарап жұмысты растаған соң ғана аударылады. Растау жетіспесе, мәселе қарауға жіберіледі; үнсіздік төлемге келісім емес.",
      },
      {
        title: "Келмей қалу — қаралатын жағдай.",
        body: "Келмей қалу немесе мәселе туралы хабарла, жеке дәлелдерді қосып, модератордың қарауын сұра. ЖИ шешімі де, бір адамның айыбы да нәтижені жалғыз анықтамайды. Шешімге шағым беруге болады.",
      },
      {
        title: "Шағын істен баста. Қауіпсіз кездес.",
        body: "Ересектер онлайн, қоғамдық немесе ортақ кеңістікте күнделікті көмекпен алмасады: тамақ дайындаудан шағын жөндеуге дейін. Әл-ауқат қолдауы медициналық емес. Емдеу, заңгерлік қызмет, газ, жоғары кернеу және шұғыл жұмыстарға болмайды. Қажетсіз байланысты бұғаттап, мәселені хабарла.",
      },
    ],
    closing: ["Сенің білімің", "біреуге қажет."],
    closingBody: "Алғашқы алмасу бір пайдалы дағдыдан басталады.",
    footer: "Жақсылық жалғасады.",
    adults: "18+ · Қауымдастық пилоты",
    unit: "мин",
  },
  ru: {
    how: "Как это работает",
    trust: "Правила обмена",
    login: "Войти",
    join: "Начать обмен",
    hero: ["Обменяй помощь.", "Заплати", "временем."],
    intro:
      "Помоги человеку. Заработай Forward Hours. Потрать их на нужную тебе помощь другого участника.",
    scroll: "Проследить путь часа",
    mascotAlt: "Fwd передаёт частицу времени другому участнику сообщества",
    storyTitle: ["Немного твоего времени.", "Чей-то шаг вперёд."],
    storyIntro:
      "Необязательно обмениваться навыками с одним человеком. Твои часы работают во всём сообществе.",
    steps: [
      {
        verb: "Помоги",
        title: "Начни с того, что умеешь.",
        body: "Предложи навык, определи результат и договорись о времени. Языковая практика, разбор дизайна, помощь с таблицей.",
        note: "Понятная задача. Согласованная цена.",
      },
      {
        verb: "Получи",
        title: "Полезное дело становится временем.",
        body: "Часы заказчика резервируются для вашего обмена. Когда вы оба подтвердите результат, часы поступят в твой кошелёк.",
        note: "Два подтверждения. Один перевод.",
      },
      {
        verb: "Передай",
        title: "Найди помощь для следующего шага.",
        body: "Потрать заработанные часы на помощь другого участника. Тебе необязательно ждать ответной услуги от того, кому помог ты.",
        note: "Разные люди. Те же часы.",
      },
    ],
    quoteTitle: ["Время ценно.", "Вот как мы его считаем."],
    quoteIntro:
      "Цена зависит от длительности, навыка и нагрузки. Попробуй расчёт до регистрации.",
    minutes: "Длительность",
    skill: "Уровень навыка",
    effort: "Нагрузка",
    levels: ["Повседневный", "С опытом", "Специалист"],
    effortLevels: ["Лёгкая", "Средняя", "Высокая"],
    result: "Forward Hours",
    rate: "FH в час",
    quoteNote:
      "Это расчёт, а не бронирование. Коэффициенты предварительные; предложение проверяет модератор. Для нагрузки берётся большая из умственной и физической оценок.",
    pending: "Считаем…",
    retry: "Повторить",
    planTitle: ["Есть цель?", "Найдём путь к ней."],
    planBody:
      "Расскажи ИИ, какая помощь нужна. Он проверит реальные предложения, твои навыки и баланс, чтобы предложить следующий шаг. Если совпадения нет — так и скажет.",
    planAction: "Составить мой план",
    planAlt: "Fwd изучает карту и планирует следующий шаг",
    trustTitle: "Помогать легче, когда правила ясны.",
    safeguards: [
      {
        title: "Знай, на что соглашаешься.",
        body: "Задача, длительность и цена в FH сохраняются до обмена. Новые предложения проверяет человек. Профиль не означает проверку личности или квалификации.",
      },
      {
        title: "Часы ждут подтверждения результата.",
        body: "Бронирование резервирует согласованные часы. Перевод происходит после подтверждения обеих сторон. Если подтверждения нет, случай отправляется на рассмотрение; молчание не означает согласие на оплату.",
      },
      {
        title: "Неявка — повод разобраться.",
        body: "Сообщи о неявке или проблеме, приложи приватные доказательства и запроси разбор модератора. Ни решение ИИ, ни одно обвинение не определяют исход. Решение можно обжаловать.",
      },
      {
        title: "Начинай с малого. Встречайся безопасно.",
        body: "Взрослые обмениваются повседневной помощью онлайн, в общественных и общих пространствах: от готовки до мелкого ремонта. Поддержка благополучия — немедицинская. Лечение, юридические услуги, газ, высокое напряжение и экстренные работы исключены. Блокируй нежелательные контакты и сообщай о проблемах.",
      },
    ],
    closing: ["Кому-то нужно", "то, что умеешь ты."],
    closingBody: "Первый обмен начинается с одного полезного навыка.",
    footer: "Хорошее идёт дальше.",
    adults: "18+ · Пилот сообщества",
    unit: "мин",
  },
};
