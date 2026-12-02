import { getLocale } from "../i18n";
import type { Locale } from "../i18n";

const en = {
  title: "A little help.",
  titleEnd: "A way across.",
  intro: "Choose the help you need. See what you can contribute to get there.",
  notMoney: "Time, never money.",
  yourSide: "Where you are",
  yourHours: "Your available hours",
  held: "{hours} FH held in other exchanges",
  destination: "Where you want to go",
  choose: "Choose your destination",
  chooseHint: "Real offers from people in your community.",
  search: "Find a skill",
  noMatches: "No matching offers.",
  noMatchesHint: "Try another skill or clear your search.",
  clearSearch: "Clear search",
  noOffers: "Your destination is still taking shape.",
  noOffersHint:
    "There are no eligible offers yet. Share a skill to help the community begin.",
  allOffers: "Explore offers",
  change: "Change destination",
  chooseFirst: "Every bridge starts somewhere.",
  chooseFirstBody:
    "Pick an offer to see the hours you need and a route through available tasks.",
  selected: "Selected destination",
  by: "With {name}",
  minutes: "{count} min",
  gap: "Hours to earn",
  targetCost: "Destination cost",
  ready: "You can reach this from here.",
  readyBody:
    "Your available hours cover this offer. Choose a time and request the exchange.",
  earn: "Your route is taking shape.",
  earnBody:
    "Complete these tasks in order. After each result is approved, its hours become yours.",
  shortfall: "Part of the bridge is still missing.",
  shortfallBody:
    "The available tasks do not cover the full gap yet. You would still need {hours} FH.",
  review: "This route is paused for review.",
  reviewBody: "The fund needs a check before we can recommend earning from it.",
  tasks: "{count} tasks",
  task: "1 task",
  routeTime: "Total task time",
  routeEarn: "After approved results",
  taskRoute: "Your contribution route",
  openTarget: "Arrange this exchange",
  openFirst: "See the first task",
  viewTask: "View task",
  seeTasks: "Explore community tasks",
  activeTask: "Finish the task you already started.",
  activeTaskBody:
    "You can hold one community task at a time. Its reward is not available until the result is approved.",
  continueTask: "Continue your task",
  oneAtATime: "One task at a time. Two independent approvals for every result.",
  noReservation:
    "This route does not reserve tasks or offers. Availability is checked again when you act.",
  partialSearch:
    "This is a route through the available search set; a shorter combination may exist.",
  bridgeLabel:
    "{balance} FH available. Destination costs {cost} FH. {gap} FH still to earn.",
  routeGuide: "Your contribution is the crossing.",
  firstFoundations: "First, give the fund something real to stand on.",
  taskFoundations: "The backing is there. Now it needs a task.",
  fundNeedsReview: "The fund needs a human check.",
  earningStarted: "Your first crossing is already underway.",
  tasksOpen: "The next step is real work.",
  founderStep:
    "A founder pledges a real session. A different moderator reviews it.",
  taskStep: "An approved task reserves hours against that backing.",
  approveStep: "Two founders check the result before any hours are credited.",
  launchTitle: "How the first hours appear",
  communityTasks: "Community tasks",
  offerSession: "Offer a session",
  moderation: "Open moderation",
  fundTitle: "What holds this bridge up?",
  backing: "Real service backing",
  obligations: "Fund obligations",
  reserved: "Reserved for tasks",
  headroom: "Available for new tasks",
  fundHint:
    "The fund is backed by approved founder sessions. It is not a cash balance or free signup credit.",
  contributionTitle: "What comes easily to you?",
  contributionBody:
    "You don’t need a grand talent. Describe something you can actually help someone do.",
  skills: "Your skills and experience",
  skillsPlaceholder:
    "I can explain spreadsheet formulas, practise a language, or help someone prepare a presentation…",
  sessionTime: "Time you can give",
  findContribution: "Find my contribution",
  thinking: "Thinking it through",
  aiHint: "AI drafts. You decide. Nothing is published or transferred here.",
  aiPrivacy:
    "Your description is sent to Anthropic. Leave out private information.",
  draftTitle: "This could be your contribution.",
  draftReady: "A draft, ready for your judgement.",
  reviewDraft: "Review my offer",
  describeMore: "A little more detail",
  refine: "Refine this idea",
  boundaries: "Keep the scope clear",
  noDraft: "Let’s make the scope clearer first.",
  manual: "Write my own offer",
  saved:
    "Your offer is under review. Approved offers help more people find a way across.",
  refresh: "Refresh availability",
  loading: "Checking the path ahead",
  currentTaskStatus: "Your current task",
  catalogLimited:
    "Showing the first {count} eligible offers. More may be available in Explore.",
};
type Copy = Record<keyof typeof en, string>;
export const bridgeCopy: Record<Locale, Copy> = {
  en,
  kk: {
    title: "Аз ғана көмек.",
    titleEnd: "Алға апарар жол.",
    intro:
      "Қажет көмегіңді таңда. Оған жету үшін қандай үлес қоса алатыныңды көр.",
    notMoney: "Ақша емес, уақыт.",
    yourSide: "Қазір тұрған жерің",
    yourHours: "Қолжетімді сағаттарың",
    held: "Басқа алмасуларда {hours} FH резервте",
    destination: "Барғың келетін жер",
    choose: "Мақсатыңды таңда",
    chooseHint: "Қауымдастық мүшелерінің нақты ұсыныстары.",
    search: "Дағды іздеу",
    noMatches: "Сәйкес ұсыныс жоқ.",
    noMatchesHint: "Басқа дағдыны ізде немесе іздеуді тазала.",
    clearSearch: "Іздеуді тазалау",
    noOffers: "Мақсатыңа жол әлі қалыптасып жатыр.",
    noOffersHint:
      "Әзірге қолжетімді ұсыныс жоқ. Қауымдастықты бастау үшін өз дағдыңды ұсын.",
    allOffers: "Ұсыныстарды көру",
    change: "Мақсатты өзгерту",
    chooseFirst: "Әр көпір бір жерден басталады.",
    chooseFirstBody:
      "Қажет сағаттар мен қолжетімді тапсырмалар арқылы өтетін жолды көру үшін ұсынысты таңда.",
    selected: "Таңдалған мақсат",
    by: "{name} көмектеседі",
    minutes: "{count} мин",
    gap: "Жинау керек сағат",
    targetCost: "Мақсаттың құны",
    ready: "Бұл мақсатқа жете аласың.",
    readyBody:
      "Қолжетімді сағаттарың бұл ұсынысқа жетеді. Уақытты таңдап, алмасуды сұра.",
    earn: "Жолың қалыптасып келеді.",
    earnBody:
      "Тапсырмаларды ретімен орында. Әр нәтиже мақұлданған соң сағаттар саған түседі.",
    shortfall: "Көпірдің бір бөлігі әлі жетіспейді.",
    shortfallBody:
      "Қолжетімді тапсырмалар толық жетпейді. Тағы {hours} FH керек болады.",
    review: "Бұл жол тексеру үшін тоқтатылды.",
    reviewBody: "Қор арқылы сағат жинауды ұсынбас бұрын оны тексеру қажет.",
    tasks: "{count} тапсырма",
    task: "1 тапсырма",
    routeTime: "Тапсырмаларға жалпы уақыт",
    routeEarn: "Нәтижелер мақұлданған соң",
    taskRoute: "Сенің үлес қосу жолың",
    openTarget: "Осы алмасуды келісу",
    openFirst: "Алғашқы тапсырманы көру",
    viewTask: "Тапсырманы көру",
    seeTasks: "Қауымдастық тапсырмаларын көру",
    activeTask: "Басталған тапсырмаңды аяқта.",
    activeTaskBody:
      "Бір уақытта бір қауымдастық тапсырмасын алуға болады. Нәтиже мақұлданғанша оның сыйақысы қолжетімсіз.",
    continueTask: "Тапсырманы жалғастыру",
    oneAtATime: "Бір уақытта бір тапсырма. Әр нәтиже үшін екі тәуелсіз растау.",
    noReservation:
      "Бұл жол тапсырмалар мен ұсыныстарды резервтемейді. Әрекет жасағанда қолжетімділік қайта тексеріледі.",
    partialSearch:
      "Бұл — іздеу аясындағы қолжетімді жол. Қысқарақ нұсқа болуы мүмкін.",
    bridgeLabel:
      "{balance} FH қолжетімді. Мақсат құны {cost} FH. Тағы {gap} FH жинау керек.",
    routeGuide: "Қосқан үлесің — өткелің.",
    firstFoundations: "Алдымен қордың нақты негізін қалайық.",
    taskFoundations: "Қамтамасыз ету бар. Енді тапсырма қажет.",
    fundNeedsReview: "Қорды адам тексеруі керек.",
    earningStarted: "Алғашқы өткелің басталып кетті.",
    tasksOpen: "Келесі қадам — нақты жұмыс.",
    founderStep:
      "Негізін қалаушы нақты сеансын кепілге береді. Басқа модератор оны тексереді.",
    taskStep:
      "Мақұлданған тапсырма осы кепілге сүйеніп сағаттарды резервтейді.",
    approveStep:
      "Сағаттар түспес бұрын нәтижені екі негізін қалаушы тексереді.",
    launchTitle: "Алғашқы сағаттар қалай пайда болады",
    communityTasks: "Қауымдастық тапсырмалары",
    offerSession: "Сеанс ұсыну",
    moderation: "Модерацияны ашу",
    fundTitle: "Бұл көпірдің тірегі не?",
    backing: "Нақты қызметтермен қамтамасыз ету",
    obligations: "Қор міндеттемелері",
    reserved: "Тапсырмаларға резервтелген",
    headroom: "Жаңа тапсырмаларға қолжетімді",
    fundHint:
      "Қор мақұлданған негізін қалаушы сеанстарына сүйенеді. Бұл ақша балансы да, тіркелгені үшін сыйлық та емес.",
    contributionTitle: "Саған не оңай беріледі?",
    contributionBody:
      "Ерекше талант міндетті емес. Біреуге нақты не істеуге көмектесе алатыныңды жаз.",
    skills: "Дағдыларың мен тәжірибең",
    skillsPlaceholder:
      "Кестедегі формулаларды түсіндіре аламын, тіл жаттықтыруға немесе презентация дайындауға көмектесемін…",
    sessionTime: "Бөле алатын уақытың",
    findContribution: "Менің үлесімді табу",
    thinking: "Ойланып жатырмыз",
    aiHint:
      "ЖИ жоба жасайды. Шешімді сен қабылдайсың. Мұнда ештеңе жарияланбайды не аударылмайды.",
    aiPrivacy: "Сипаттамаң Anthropic-ке жіберіледі. Жеке деректерді қоспа.",
    draftTitle: "Бұл сенің үлесің болуы мүмкін.",
    draftReady: "Өзің бағалайтын жоба дайын.",
    reviewDraft: "Ұсынысымды қарау",
    describeMore: "Тағы біраз мәлімет",
    refine: "Идеяны нақтылау",
    boundaries: "Көмек шегін нақты ұста",
    noDraft: "Алдымен көмек шегін нақтылайық.",
    manual: "Ұсынысты өзім жазамын",
    saved:
      "Ұсынысың тексеруде. Мақұлданған ұсыныстар көбірек адамға жол табуға көмектеседі.",
    refresh: "Қолжетімділікті жаңарту",
    loading: "Алдағы жолды тексеріп жатырмыз",
    currentTaskStatus: "Қазіргі тапсырмаң",
    catalogLimited:
      "Алғашқы {count} қолжетімді ұсыныс көрсетілген. Көмек іздеу бөлімінде басқа ұсыныстар болуы мүмкін.",
  },
  ru: {
    title: "Немного помощи.",
    titleEnd: "Путь на другую сторону.",
    intro: "Выбери нужную помощь. Посмотри, какой вклад поможет к ней прийти.",
    notMoney: "Время, а не деньги.",
    yourSide: "Где ты сейчас",
    yourHours: "Твои доступные часы",
    held: "{hours} FH в резерве других обменов",
    destination: "Куда хочешь прийти",
    choose: "Выбери свою цель",
    chooseHint: "Настоящие предложения людей из сообщества.",
    search: "Найти навык",
    noMatches: "Подходящих предложений нет.",
    noMatchesHint: "Попробуй другой навык или очисти поиск.",
    clearSearch: "Очистить поиск",
    noOffers: "Твоя цель ещё обретает форму.",
    noOffersHint:
      "Пока нет доступных предложений. Поделись своим навыком, чтобы помочь сообществу начать.",
    allOffers: "Смотреть предложения",
    change: "Изменить цель",
    chooseFirst: "Любой мост с чего-то начинается.",
    chooseFirstBody:
      "Выбери предложение, чтобы увидеть нужные часы и путь через доступные задания.",
    selected: "Выбранная цель",
    by: "Поможет {name}",
    minutes: "{count} мин",
    gap: "Осталось заработать",
    targetCost: "Стоимость цели",
    ready: "Ты уже можешь туда добраться.",
    readyBody:
      "Доступных часов хватает на это предложение. Выбери время и запроси обмен.",
    earn: "Твой путь складывается.",
    earnBody:
      "Выполняй задания по порядку. После проверки каждого результата его часы станут твоими.",
    shortfall: "Части моста пока не хватает.",
    shortfallBody:
      "Доступные задания пока не покрывают всю разницу. Ещё понадобится {hours} FH.",
    review: "Этот путь приостановлен для проверки.",
    reviewBody:
      "Сначала нужно проверить фонд, чтобы рекомендовать задания за его счёт.",
    tasks: "Заданий: {count}",
    task: "1 задание",
    routeTime: "Общее время заданий",
    routeEarn: "После проверки результатов",
    taskRoute: "Твой путь вклада",
    openTarget: "Договориться об обмене",
    openFirst: "Посмотреть первое задание",
    viewTask: "Открыть задание",
    seeTasks: "Смотреть задания сообщества",
    activeTask: "Сначала заверши уже начатое задание.",
    activeTaskBody:
      "Одновременно можно взять одно задание сообщества. Его награда недоступна до проверки результата.",
    continueTask: "Продолжить задание",
    oneAtATime:
      "По одному заданию. Два независимых подтверждения каждого результата.",
    noReservation:
      "Этот маршрут не резервирует задания или услуги. Доступность проверяется снова при действии.",
    partialSearch:
      "Это путь среди рассмотренных заданий; может существовать более короткая комбинация.",
    bridgeLabel:
      "Доступно {balance} FH. Цель стоит {cost} FH. Осталось заработать {gap} FH.",
    routeGuide: "Твой вклад становится переходом.",
    firstFoundations: "Сначала нужен настоящий фундамент фонда.",
    taskFoundations: "Обеспечение есть. Теперь нужно задание.",
    fundNeedsReview: "Фонду нужна проверка человека.",
    earningStarted: "Твой первый переход уже начался.",
    tasksOpen: "Следующий шаг — настоящее дело.",
    founderStep:
      "Основатель передаёт реальный сеанс в обеспечение. Другой модератор проверяет его.",
    taskStep: "Одобренное задание резервирует часы за счёт этого обеспечения.",
    approveStep:
      "Два основателя проверяют результат, прежде чем начисляются часы.",
    launchTitle: "Откуда берутся первые часы",
    communityTasks: "Задания сообщества",
    offerSession: "Предложить сеанс",
    moderation: "Открыть модерацию",
    fundTitle: "На чём держится этот мост?",
    backing: "Обеспечение реальными услугами",
    obligations: "Обязательства фонда",
    reserved: "В резерве для заданий",
    headroom: "Доступно для новых заданий",
    fundHint:
      "Фонд обеспечен одобренными сеансами основателей. Это не денежный баланс и не бонус за регистрацию.",
    contributionTitle: "Что тебе даётся легко?",
    contributionBody:
      "Большой талант не обязателен. Расскажи, что ты действительно можешь помочь человеку сделать.",
    skills: "Твои навыки и опыт",
    skillsPlaceholder:
      "Могу объяснить формулы в таблицах, попрактиковать язык или помочь подготовить презентацию…",
    sessionTime: "Время, которое можешь уделить",
    findContribution: "Найти мой вклад",
    thinking: "Обдумываем",
    aiHint:
      "ИИ делает черновик. Решение за тобой. Здесь ничего не публикуется и не переводится.",
    aiPrivacy: "Твоё описание передаётся Anthropic. Не добавляй личные данные.",
    draftTitle: "Это может стать твоим вкладом.",
    draftReady: "Черновик готов к твоей оценке.",
    reviewDraft: "Проверить предложение",
    describeMore: "Ещё немного деталей",
    refine: "Уточнить идею",
    boundaries: "Обозначь границы помощи",
    noDraft: "Сначала уточним границы помощи.",
    manual: "Написать предложение самому",
    saved:
      "Предложение на проверке. Одобренные услуги помогают другим людям найти свой путь.",
    refresh: "Обновить доступность",
    loading: "Проверяем путь впереди",
    currentTaskStatus: "Твоё текущее задание",
    catalogLimited:
      "Показаны первые {count} доступных предложений. Другие могут быть в общем каталоге.",
  },
};
export function bt(
  key: keyof Copy,
  values: Record<string, string | number> = {},
) {
  return Object.entries(values).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
    bridgeCopy[getLocale()][key],
  );
}
