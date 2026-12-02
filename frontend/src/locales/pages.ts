import { getLocale } from "../i18n";

const copy = {
  sampleCatalogue: { en: "Sample catalogue · fictional profiles and services for exploring the app", ru: "Пример каталога · вымышленные профили и услуги для знакомства с приложением", kk: "Каталог үлгісі · қолданбаны көруге арналған ойдан шығарылған профильдер мен қызметтер" },
  catalogPagination: { en: "Catalogue pages", ru: "Страницы каталога", kk: "Каталог беттері" },
  catalogRange: { en: "{start}–{end} of {count}", ru: "{start}–{end} из {count}", kk: "{count} ішінен {start}–{end}" },
  catalogPage: { en: "{page} / {pages}", ru: "{page} / {pages}", kk: "{page} / {pages}" },
  previousPage: { en: "Previous", ru: "Назад", kk: "Артқа" },
  nextPage: { en: "Next", ru: "Далее", kk: "Келесі" },
  homeBridgeTitle: {
    en: "Build your Time Bridge",
    kk: "Уақыт көпіріңді құр",
    ru: "Построить мост времени",
  },
  homeBridgeHint: {
    en: "See how your help can fund the help you need",
    kk: "Өз көмегің қажет көмектің құнын қалай өтейтінін көр",
    ru: "Посмотри, как твоя помощь оплатит нужную тебе",
  },
  greeting: {
    en: "{name}, what’s your next move?",
    kk: "{name}, келесі қадамың қандай?",
    ru: "{name}, что сделаем дальше?",
  },
  approvalCount: {
    en: " · approvals {count}/2",
    kk: " · растаулар {count}/2",
    ru: " · подтверждений {count}/2",
  },
  settlementHint: {
    en: "From 0 to {amount} FH. The rest returns to the customer.",
    kk: "0–{amount} FH. Қалғаны тапсырыс берушіге қайтады.",
    ru: "От 0 до {amount} FH. Остаток возвращается заказчику.",
  },
  wizardProgress: {
    en: "Step {step} of 3",
    kk: "3 қадамның {step}-қадамы",
    ru: "Шаг {step} из 3",
  },
  wizardOne: {
    en: "Start with what you do well.",
    kk: "Қолыңнан келетін істен баста.",
    ru: "Начни с того, что умеешь.",
  },
  wizardOneHint: {
    en: "One useful thing. One clear result.",
    kk: "Бір пайдалы іс. Бір нақты нәтиже.",
    ru: "Одно полезное дело. Понятный результат.",
  },
  wizardTwo: {
    en: "Give your time a fair value.",
    kk: "Уақытыңды әділ бағала.",
    ru: "Дадим твоему времени честную цену.",
  },
  wizardTwoHint: {
    en: "Set the duration and effort. Your FH update as you go.",
    kk: "Ұзақтық пен еңбекті белгіле. FH бірден есептеледі.",
    ru: "Укажи время и нагрузку. FH пересчитаются сразу.",
  },
  wizardThree: {
    en: "Make it easy to say yes.",
    kk: "Келісуге ыңғайлы болсын.",
    ru: "Осталось договориться о деталях.",
  },
  wizardThreeHint: {
    en: "Choose how you’ll meet and when you’re free.",
    kk: "Қалай кездесетіндеріңді және бос уақытыңды көрсет.",
    ru: "Выбери формат и расскажи, когда тебе удобно.",
  },
  wizardBack: { en: "Back", kk: "Артқа", ru: "Назад" },
  wizardNext: { en: "Continue", kk: "Жалғастыру", ru: "Дальше" },
  wizardDone: {
    en: "Your offer is on its way.",
    kk: "Ұсынысың тексеруге кетті.",
    ru: "Твоё предложение на проверке.",
  },
  wizardClose: {
    en: "Back to the community",
    kk: "Қауымдастыққа оралу",
    ru: "Вернуться в сообщество",
  },
  wizardSummary: {
    en: "Ready for review",
    kk: "Тексеруге дайын",
    ru: "Готово к проверке",
  },
  aiUnavailable: {
    en: "Describe the result first so AI can assess the effort.",
    kk: "ЖИ еңбекті бағалау үшін алдымен нәтижені сипатта.",
    ru: "Сначала опиши результат, чтобы ИИ оценил нагрузку.",
  },
  quoteRequired: {
    en: "We need a valid estimate before you continue.",
    kk: "Жалғастыру үшін дұрыс есеп қажет.",
    ru: "Чтобы продолжить, нужен корректный расчёт.",
  },
  plannerGuide: {
    en: "A little direction goes a long way.",
    kk: "Дұрыс бағыт көп көмектеседі.",
    ru: "Начнём с понятного направления.",
  },
  skill: {
    en: "Skill",
    kk: "Дағды",
    ru: "Навык",
  },
  basicActions: {
    en: "Basic actions",
    kk: "Қарапайым әрекеттер",
    ru: "Базовые действия",
  },
  familiarTools: {
    en: "Familiar tools",
    kk: "Таныс құралдар",
    ru: "Знакомые инструменты",
  },
  advancedTechnique: {
    en: "Advanced technique",
    kk: "Күрделі әдістер",
    ru: "Продвинутая техника",
  },
  mentalEffort: {
    en: "Mental effort",
    kk: "Ой еңбегі",
    ru: "Умственная нагрузка",
  },
  routineSteps: {
    en: "Routine steps",
    kk: "Әдеттегі қадамдар",
    ru: "Обычные шаги",
  },
  decisionsAndChecks: {
    en: "Decisions and checks",
    kk: "Шешімдер мен тексерулер",
    ru: "Выбор и проверки",
  },
  complexAnalysis: {
    en: "Complex analysis",
    kk: "Күрделі талдау",
    ru: "Сложный анализ",
  },
  physicalEffort: {
    en: "Physical effort",
    kk: "Дене еңбегі",
    ru: "Физическая нагрузка",
  },
  light: {
    en: "Light",
    kk: "Жеңіл",
    ru: "Лёгкая",
  },
  moderate: {
    en: "Moderate",
    kk: "Орташа",
    ru: "Умеренная",
  },
  sustained: {
    en: "Sustained",
    kk: "Ұзақ",
    ru: "Длительная",
  },
  makeTheFirstOffer: {
    en: "Make the first offer",
    kk: "Алғашқы ұсынысты жаса",
    ru: "Помощь начинается с тебя",
  },
  offerHelp: {
    en: "Offer help",
    kk: "Көмек ұсыну",
    ru: "Предложить помощь",
  },
  noMatchingOffersYetShareASkill: {
    en: "No matching offers yet. Share a skill someone else might need.",
    kk: "Әзірге сәйкес ұсыныс жоқ. Біреуге қажет болуы мүмкін дағдыңды ұсын.",
    ru: "В сообществе пока нет подходящих предложений. Добавь свой навык — его может искать другой человек.",
  },
  tellUsYourGoalFindThePeople: {
    en: "Tell us your goal. Find the people who can help.",
    kk: "Мақсатыңды айт. Көмектесе алатын адамдарды табамыз.",
    ru: "Начни с цели. Мы найдём, чем сообщество может помочь.",
  },
  whatDoYouNeedHelpWith: {
    en: "What do you need help with?",
    kk: "Қандай көмек керек?",
    ru: "Какая помощь тебе нужна?",
  },
  forExamplePrepareForAnInterviewIn: {
    en: "For example, prepare for an interview in English",
    kk: "Мысалы, ағылшын тіліндегі сұхбатқа дайындалу",
    ru: "Например, подготовиться к собеседованию на английском",
  },
  byWhen: {
    en: "By when?",
    kk: "Қай уақытқа дейін?",
    ru: "Желаемый срок",
  },
  findingAWay: {
    en: "Finding a way",
    kk: "Жолын іздеп жатырмыз",
    ru: "Ищем варианты",
  },
  makeAPlan: {
    en: "Make a plan",
    kk: "Жоспар құру",
    ru: "Составить план",
  },
  weCheckRealOffersTasksAndYour: {
    en: "We check real offers, tasks and your available hours.",
    kk: "Нақты ұсыныстарды, тапсырмаларды және қолжетімді сағаттарды тексереміз.",
    ru: "Проверяем предложения, задания и доступные часы.",
  },
  readyToUse: {
    en: "Ready to use",
    kk: "Қолдануға болады",
    ru: "Можно использовать",
  },
  forTheHelpYouNeed: {
    en: "For the help you need.",
    kk: "Саған қажет көмекке.",
    ru: "На помощь, которая нужна тебе.",
  },
  earnYourFirstHoursByCompletingA: {
    en: "Earn your first hours by completing a community task.",
    kk: "Қауымдастық тапсырмасын орындап, алғашқы сағаттарыңды жина.",
    ru: "Первые часы можно заработать на заданиях сообщества.",
  },
  findHelp: {
    en: "Find help",
    kk: "Көмек табу",
    ru: "Найти помощь",
  },
  earnYourFirstFh: {
    en: "Earn your first FH",
    kk: "Алғашқы FH жинау",
    ru: "Заработать первые FH",
  },
  yourNextMove: {
    en: "Your next move",
    kk: "Келесі қадамың",
    ru: "Твой следующий шаг",
  },
  exploreTheCommunitysOffers: {
    en: "Explore the community’s offers",
    kk: "Қауымдастық ұсыныстарын көру",
    ru: "Посмотреть предложения сообщества",
  },
  addYourSkills: {
    en: "Add your skills",
    kk: "Дағдыларды қосу",
    ru: "Рассказать о навыках",
  },
  helpYourPlannerFindASuitableTask: {
    en: "Help your planner find a suitable task",
    kk: "Жоспарлаушыға лайық тапсырма табуға көмектес",
    ru: "Помочь агенту подобрать подходящее задание",
  },
  savedPlans: {
    en: "Saved plans",
    kk: "Сақталған жоспарлар",
    ru: "Сохранённые планы",
  },
  yourHelpPlan: {
    en: "Your help plan",
    kk: "Көмек жоспары",
    ru: "План помощи",
  },
  aWayToYourGoal: {
    en: "A way to your goal",
    kk: "Мақсатыңа апаратын жол",
    ru: "Путь к твоей цели",
  },
  view: {
    en: "View",
    kk: "Көру:",
    ru: "Посмотреть",
  },
  offer: {
    en: "offer",
    kk: "ұсыныс",
    ru: "услугу",
  },
  task: {
    en: "task",
    kk: "тапсырма",
    ru: "задание",
  },
  whatThisPlanIsBasedOn: {
    en: "What this plan is based on",
    kk: "Жоспардың негізі",
    ru: "На чём основан план",
  },
  goodPeopleUsefulSkills: {
    en: "Good people. Useful skills.",
    kk: "Жақсы адамдар. Пайдалы дағдылар.",
    ru: "Люди, которые помогут",
  },
  findASkillYouNeedArrangeAn: {
    en: "Everyday help: cooking, moving, simple repairs, learning and non-medical wellbeing.",
    kk: "Күнделікті көмек: тамақ дайындау, көшу, шағын жөндеу, оқу және медициналық емес әл-ауқат дағдылары.",
    ru: "Помощь в жизни: готовка, переезд, мелкий ремонт, обучение и немедицинские практики благополучия.",
  },
  whatHelpAreYouLookingFor: {
    en: "What help are you looking for?",
    kk: "Қандай көмек іздеп жүрсің?",
    ru: "Какую помощь ищешь?",
  },
  searchOffers: {
    en: "Search offers",
    kk: "Ұсыныстарды іздеу",
    ru: "Поиск услуг",
  },
  filterByCategory: {
    en: "Filter by category",
    kk: "Санат бойынша сүзу",
    ru: "Фильтр по категории",
  },
  all: {
    en: "All",
    kk: "Барлығы",
    ru: "Все",
  },
  online: {
    en: "Online",
    kk: "Онлайн",
    ru: "Онлайн",
  },
  inPerson: {
    en: "In person",
    kk: "Кездесу",
    ru: "Личная встреча",
  },
  min: {
    en: "min",
    kk: "мин",
    ru: "мин",
  },
  couldNotCalculateThePriceTryAgain: {
    en: "Could not calculate the price. Try again.",
    kk: "Құнын есептей алмадық. Қайта көр.",
    ru: "Не удалось рассчитать цену",
  },
  whatCanYouHelpWith: {
    en: "What can you help with?",
    kk: "Қандай көмек ұсына аласың?",
    ru: "Чем ты можешь помочь?",
  },
  yourOfferIsUnderReviewItWill: {
    en: "Your offer is under review. It will appear after approval.",
    kk: "Ұсынысың тексеруге жіберілді. Мақұлданған соң жарияланады.",
    ru: "Предложение отправлено на проверку. После одобрения оно появится в сообществе.",
  },
  nameYourOffer: {
    en: "Name your offer",
    kk: "Ұсынысыңның атауы",
    ru: "Название услуги",
  },
  forExampleReviewYourCvTogether: {
    en: "For example, review your CV together",
    kk: "Мысалы, түйіндемеңді бірге қарап шығу",
    ru: "Например, разберём твоё резюме",
  },
  whatWillTheyLeaveWith: {
    en: "What will they leave with?",
    kk: "Адам қандай нәтиже алады?",
    ru: "Что получит человек",
  },
  describeTheResultWhatIsIncludedAnd: {
    en: "Describe the result, what is included and what to prepare.",
    kk: "Нәтижені, көмекке не кіретінін және алдын ала не дайындау керегін жаз.",
    ru: "Опиши результат, что входит в помощь и что понадобится заранее.",
  },
  category: {
    en: "Category",
    kk: "Бағыт",
    ru: "Направление",
  },
  chooseOne: {
    en: "Choose one",
    kk: "Таңдау",
    ru: "Выбрать",
  },
  durationInMinutes: {
    en: "Duration in minutes",
    kk: "Ұзақтығы, минут",
    ru: "Продолжительность, минут",
  },
  readingYourTask: {
    en: "Reading your task",
    kk: "Тапсырманы талдап жатырмыз",
    ru: "Разбираем задачу",
  },
  helpMeEstimateTheEffort: {
    en: "Help me estimate the effort",
    kk: "Еңбекті бағалауға көмектес",
    ru: "Помочь оценить нагрузку",
  },
  aiSuggestionSkill: {
    en: "AI suggestion: skill",
    kk: "ЖИ ұсынысы: дағды",
    ru: "Предложение ИИ: навык",
  },
  mentalEffort2: {
    en: ", mental effort",
    kk: ", ой еңбегі",
    ru: ", умственная нагрузка",
  },
  physicalEffort2: {
    en: ", physical effort",
    kk: ", дене еңбегі",
    ru: ", физическая",
  },
  useTheseEstimates: {
    en: "Use these estimates",
    kk: "Осы бағаларды қолдану",
    ru: "Применить предложенные оценки",
  },
  theseScoresDescribeThisTaskAModerator: {
    en: "These scores describe this task. A moderator checks the calculation before publication.",
    kk: "Бұл бағалар осы тапсырмаға қатысты. Жариялаудан бұрын модератор есепті тексереді.",
    ru: "Оценки относятся к этой задаче. Модератор проверит расчёт перед публикацией.",
  },
  howWillYouMeet: {
    en: "How will you meet?",
    kk: "Қалай кездесесіңдер?",
    ru: "Формат",
  },
  inAPublicPlace: {
    en: "In a public place",
    kk: "Қоғамдық орында",
    ru: "В общественном месте",
  },
  city: {
    en: "City",
    kk: "Қала",
    ru: "Город",
  },
  whenAreYouAvailable: {
    en: "When are you available?",
    kk: "Қай уақытта боссың?",
    ru: "Когда удобно",
  },
  daysTimesAndTimeZone: {
    en: "Days, times and time zone",
    kk: "Күндер, уақыт және уақыт белдеуі",
    ru: "Дни и время, часовой пояс",
  },
  showYourWork: {
    en: "Show your work",
    kk: "Жұмыс үлгісі",
    ru: "Пример работы",
  },
  aLinkHelpsAModeratorCheckYour: {
    en: "A link helps a moderator check your skill.",
    kk: "Сілтеме модераторға дағдыңды тексеруге көмектеседі.",
    ru: "Ссылка поможет модератору проверить заявленный навык.",
  },
  linkToWorkOrPortfolio: {
    en: "Link to work or portfolio",
    kk: "Жұмысқа немесе портфолиоға сілтеме",
    ru: "Ссылка на пример или портфолио",
  },
  pledgeOneSessionToBackTheCommunity: {
    en: "Pledge one session to back the community fund. Its FH will settle the fund’s obligations.",
    kk: "Бір сеансты қауымдастық қорын қамтамасыз етуге бөлу. Оның FH сағаттары қор міндеттемелерін өтейді.",
    ru: "Передать один сеанс в обеспечение фонда. Заработанные за него FH погасят обязательства сообщества.",
  },
  yourSessionsValue: {
    en: "Your session’s value",
    kk: "Көмектің құны",
    ru: "Стоимость помощи",
  },
  fhPerHourRule: {
    en: "FH per hour · rule",
    kk: "FH / сағат · ереже",
    ru: "FH за час · правило",
  },
  sendForReview: {
    en: "Send for review",
    kk: "Тексеруге жіберу",
    ru: "Отправить на проверку",
  },
  founderPledgeThisExchangeBacksTheFund: {
    en: "Founder pledge: this exchange backs the fund for first tasks.",
    kk: "Негізін қалаушының үлесі: бұл алмасу алғашқы тапсырмалар қорын қамтамасыз етеді.",
    ru: "Вклад основателя: этот обмен поддерживает фонд первых заданий.",
  },
  rating: {
    en: "Rating",
    kk: "Баға",
    ru: "Оценка",
  },
  outOf5Reviews: {
    en: "out of 5 · reviews:",
    kk: "/ 5 · пікір саны:",
    ru: "из 5 · отзывов:",
  },
  minutes: {
    en: "minutes",
    kk: "минут",
    ru: "минут",
  },
  howThePriceIsCalculated: {
    en: "How the price is calculated",
    kk: "Құн қалай есептеледі",
    ru: "Как рассчитана стоимость",
  },
  mentalEffort3: {
    en: "· mental effort",
    kk: "· ой еңбегі",
    ru: "· умственная нагрузка",
  },
  physicalEffort3: {
    en: "· physical effort",
    kk: "· дене еңбегі",
    ru: "· физическая нагрузка",
  },
  hours1025Skill025: {
    en: "Hours × (1 + 0.25 × skill + 0.25 × the greater effort score).",
    kk: "Сағат × (1 + 0,25 × дағды + 0,25 × ең жоғары еңбек бағасы).",
    ru: "Часы × (1 + 0,25 × навык + 0,25 × большая из нагрузок).",
  },
  requestSentYourHoursAreHeldUntil: {
    en: "Request sent. Your hours are held until the exchange is confirmed.",
    kk: "Өтінім жіберілді. Алмасу расталғанша сағаттарың резервте тұрады.",
    ru: "Запрос отправлен. Часы зарезервированы до подтверждения обмена.",
  },
  suggestATime: {
    en: "Suggest a time",
    kk: "Кездесу уақытын ұсыну",
    ru: "Предложить время встречи",
  },
  available: {
    en: "Available",
    kk: "Қолжетімді",
    ru: "Доступно",
  },
  fhThisBookingWillHold: {
    en: "FH. This booking will hold",
    kk: "FH. Брондау кезінде резервке алынады:",
    ru: "FH. При бронировании резервируется",
  },
  requestAnExchange: {
    en: "Request an exchange",
    kk: "Алмасуды сұрау",
    ru: "Запросить обмен",
  },
  thisIsYourOffer: {
    en: "This is your offer.",
    kk: "Бұл сенің ұсынысың.",
    ru: "Это твоё предложение.",
  },
  yourExchanges: {
    en: "Your exchanges",
    kk: "Алмасуларың",
    ru: "Мои обмены",
  },
  plansMessagesAndProgressAllHere: {
    en: "Plans, messages and progress. All here.",
    kk: "Келісімдер, хабарлар мен орындалу барысы осында.",
    ru: "Все договорённости и сообщения — в одном месте.",
  },
  active: {
    en: "Active",
    kk: "Белсенді",
    ru: "Активные",
  },
  allExchanges: {
    en: "All exchanges",
    kk: "Барлық алмасу",
    ru: "Все обмены",
  },
  yourFirstExchangeStartsHere: {
    en: "Your first exchange starts here",
    kk: "Алғашқы алмасуың осы жерден басталады",
    ru: "Здесь появится первый обмен",
  },
  findASkillInTheCommunityOr: {
    en: "Find a skill in the community or offer your own.",
    kk: "Қауымдастықтан қажет дағдыңды тап немесе өз көмегіңді ұсын.",
    ru: "Выбери услугу в сообществе или предложи свою помощь.",
  },
  changesSaved: {
    en: "Changes saved.",
    kk: "Өзгерістер сақталды.",
    ru: "Изменения сохранены.",
  },
  exchange: {
    en: "Exchange",
    kk: "Алмасу",
    ru: "Обмен",
  },
  acceptExchange: {
    en: "Accept exchange",
    kk: "Алмасуды қабылдау",
    ru: "Принять обмен",
  },
  startConfirmed: {
    en: "Start confirmed",
    kk: "Басталуы расталды",
    ru: "Начало подтверждено",
  },
  confirmTheStart: {
    en: "Confirm the start",
    kk: "Басталуын растау",
    ru: "Подтвердить начало",
  },
  fhTransfersOnlyAfterBothPeopleConfirm: {
    en: "FH transfers only after both people confirm completion.",
    kk: "FH екі қатысушы да орындалғанын растаған соң аударылады.",
    ru: "Перевод FH произойдёт после подтверждения обеих сторон.",
  },
  waitingForTheOtherPerson: {
    en: "Waiting for the other person",
    kk: "Екінші қатысушыны күтіп жатырмыз",
    ru: "Ожидаем вторую сторону",
  },
  confirmCompletion: {
    en: "Confirm completion",
    kk: "Орындалғанын растау",
    ru: "Подтвердить выполнение",
  },
  cancelOrReportAProblem: {
    en: "Cancel or report a problem",
    kk: "Бас тарту немесе мәселе туралы хабарлау",
    ru: "Отмена или проблема",
  },
  whatHappened: {
    en: "What happened?",
    kk: "Не болды?",
    ru: "Что произошло",
  },
  cancelExchange: {
    en: "Cancel exchange",
    kk: "Алмасудан бас тарту",
    ru: "Отменить обмен",
  },
  openADispute: {
    en: "Open a dispute",
    kk: "Дау ашу",
    ru: "Открыть спор",
  },
  reportANoShow: {
    en: "Report a no-show",
    kk: "Келмегенін хабарлау",
    ru: "Сообщить о неявке",
  },
  reportANoShow15MinutesAfter: {
    en: "Report a no-show 15 minutes after the agreed time. A moderator reviews disputes.",
    kk: "Келісілген уақыттан 15 минут өткен соң келмегенін хабарлауға болады. Дауды модератор қарайды.",
    ru: "Неявку можно сообщить через 15 минут после назначенного времени. Спор рассматривает модератор.",
  },
  conversation: {
    en: "Conversation",
    kk: "Хат алмасу",
    ru: "Переписка",
  },
  participant: {
    en: "Participant",
    kk: "Қатысушы",
    ru: "Участник",
  },
  agreeOnTheDetailsHereMessagesStay: {
    en: "Agree on the details here. Messages stay with this exchange.",
    kk: "Мәліметтерді осы жерде келіс. Хабарлар осы алмасуда сақталады.",
    ru: "Уточни детали перед встречей. Переписка сохраняется в заказе.",
  },
  writeAMessage: {
    en: "Write a message",
    kk: "Хабар жазу",
    ru: "Написать сообщение",
  },
  message: {
    en: "Message",
    kk: "Хабар",
    ru: "Сообщение",
  },
  sendMessage: {
    en: "Send message",
    kk: "Хабар жіберу",
    ru: "Отправить сообщение",
  },
  reviewSavedThankYou: {
    en: "Review saved. Thank you.",
    kk: "Пікір сақталды. Рақмет!",
    ru: "Отзыв сохранён. Спасибо!",
  },
  howDidItGo: {
    en: "How did it go?",
    kk: "Көмек қалай өтті?",
    ru: "Как прошла помощь?",
  },
  reviewsBecomeVisibleAfterBothPeopleRespond: {
    en: "Reviews become visible after both people respond, or after 14 days.",
    kk: "Пікірлер екі қатысушы да жазған соң немесе 14 күннен кейін көрінеді.",
    ru: "Отзывы открываются после ответа обоих участников или через 14 дней.",
  },
  outOf5: {
    en: "out of 5",
    kk: "/ 5",
    ru: "из 5",
  },
  review: {
    en: "Review",
    kk: "Пікір",
    ru: "Отзыв",
  },
  leaveAReview: {
    en: "Leave a review",
    kk: "Пікір қалдыру",
    ru: "Оставить отзыв",
  },
  exchangeTimeline: {
    en: "Exchange timeline",
    kk: "Алмасу тарихы",
    ru: "История обмена",
  },
  yourTimeCarriedForward: {
    en: "Your time, carried forward.",
    kk: "Уақытың жалғасады.",
    ru: "Твои Forward Hours",
  },
  hoursYouEarnedByHelpingSomeone: {
    en: "Hours you earned by helping someone.",
    kk: "Біреуге көмектесіп жинаған сағаттарың.",
    ru: "Часы, заработанные настоящей помощью.",
  },
  availableToExchange: {
    en: "Available to exchange",
    kk: "Алмасуға қолжетімді",
    ru: "Доступно для обмена",
  },
  heldInExchanges: {
    en: "Held in exchanges",
    kk: "Алмасуларда резервте",
    ru: "Зарезервировано в заказах",
  },
  yourHoursAccountedFor: {
    en: "Your hours, accounted for",
    kk: "Сағаттар тарихы",
    ru: "История часов",
  },
  fhTransaction: {
    en: "FH transaction",
    kk: "FH операциясы",
    ru: "Операция FH",
  },
  yourFirstContributionIsAhead: {
    en: "Your first contribution is ahead",
    kk: "Алғашқы үлесің алда",
    ru: "Первый вклад впереди",
  },
  findATask: {
    en: "Find a task",
    kk: "Тапсырмаларды көру",
    ru: "Посмотреть задания",
  },
  earnedHoursAppearHereAfterYourHelp: {
    en: "Earned hours appear here after your help is confirmed.",
    kk: "Көмегің расталған соң жинаған сағаттарың осында көрінеді.",
    ru: "После подтверждённой помощи здесь появятся заработанные часы.",
  },
  aLittleHelpYourFirstHours: {
    en: "A little help. Your first hours.",
    kk: "Алғашқы көмек. Алғашқы сағаттар.",
    ru: "Первый вклад",
  },
  helpTheCommunityEarnYourFirstForward: {
    en: "Help the community. Earn your first Forward Hours.",
    kk: "Қауымдастыққа көмектес. Алғашқы Forward Hours жина.",
    ru: "Помоги сообществу и заработай первые Forward Hours.",
  },
  theCommunityFundPaysAfterTwoFounders: {
    en: "The community fund pays after two founders verify your result. You see the scope and value before you start.",
    kk: "Нәтижені екі негізін қалаушы тексерген соң қауымдастық қоры төлейді. Жұмыс көлемі мен құнын бастамай тұрып көресің.",
    ru: "Задания оплачиваются из фонда сообщества после проверки результата двумя основателями. До начала ты видишь объём работы и стоимость.",
  },
  newTasksWillAppearHere: {
    en: "New tasks will appear here",
    kk: "Жаңа тапсырмалар осында пайда болады",
    ru: "Новые задания появятся здесь",
  },
  foundersPublishRealTasksForTheCommunity: {
    en: "Founders publish real tasks for the community. Meanwhile, add your skills to your profile.",
    kk: "Негізін қалаушылар қауымдастықтың нақты тапсырмаларын жариялайды. Әзірге профиліңе дағдыларыңды қос.",
    ru: "Основатели публикуют конкретные задачи сообщества. Пока можно заполнить навыки в профиле.",
  },
  submitYourResultBy: {
    en: "Submit your result by",
    kk: "Нәтижені тапсыру мерзімі:",
    ru: "Передать результат до",
  },
  unsubmittedTasksThenReturnToTheCommunity: {
    en: ". Unsubmitted tasks then return to the community.",
    kk: ". Тапсырылмаған тапсырма кейін қауымдастыққа қайтарылады.",
    ru: ". Затем несданное задание возвращается в сообщество.",
  },
  takeThisTask: {
    en: "Take this task",
    kk: "Тапсырманы алу",
    ru: "Взять задание",
  },
  submitYourResult: {
    en: "Submit your result",
    kk: "Нәтижені тапсыру",
    ru: "Передать результат",
  },
  returnTaskToTheCommunity: {
    en: "Return task to the community",
    kk: "Тапсырманы қауымдастыққа қайтару",
    ru: "Вернуть задание в сообщество",
  },
  yourTaskResult: {
    en: "Your task result",
    kk: "Тапсырма нәтижесі",
    ru: "Результат задания",
  },
  yourResultIsUnderReview: {
    en: "Your result is under review.",
    kk: "Нәтиже тексеруге жіберілді.",
    ru: "Результат передан на проверку.",
  },
  whatDidYouComplete: {
    en: "What did you complete?",
    kk: "Не істедің?",
    ru: "Что сделано",
  },
  describeTheResultAndAddALink: {
    en: "Describe the result and add a link to your work if you have one.",
    kk: "Нәтижені сипаттап, бар болса жұмысыңа сілтеме қос.",
    ru: "Опиши результат и добавь ссылку на материалы, если они есть.",
  },
  sendResult: {
    en: "Send result",
    kk: "Нәтижені жіберу",
    ru: "Отправить результат",
  },
  yourProfile: {
    en: "Your profile",
    kk: "Профилің",
    ru: "Твой профиль",
  },
  letPeopleKnowWhatToComeTo: {
    en: "Let people know what to come to you for.",
    kk: "Қандай көмек ұсына алатыныңды көрсет.",
    ru: "Пусть люди знают, с чем к тебе обратиться.",
  },
  profileUpdated: {
    en: "Profile updated.",
    kk: "Профиль жаңартылды.",
    ru: "Профиль обновлён.",
  },
  name: {
    en: "Name",
    kk: "Аты",
    ru: "Имя",
  },
  whatCanYouHelpWith2: {
    en: "What can you help with?",
    kk: "Қандай көмек ұсына аласың?",
    ru: "Чем можешь помочь",
  },
  specificSkillsAndYourExperience: {
    en: "Specific skills and your experience",
    kk: "Нақты дағдыларың мен тәжірибең",
    ru: "Конкретные навыки и твой опыт",
  },
  aboutYou: {
    en: "About you",
    kk: "Өзің туралы",
    ru: "О себе",
  },
  saveProfile: {
    en: "Save profile",
    kk: "Профильді сақтау",
    ru: "Сохранить профиль",
  },
  meetSafely: {
    en: "Meet safely",
    kk: "Қауіпсіз кездесу",
    ru: "Знакомиться безопасно",
  },
  agreeOnTheResultAndMeetingPlace: {
    en: "Agree on the result, tools, physical limits and meeting place in advance. Meet online or in a public or shared space, such as a workshop or community kitchen.",
    kk: "Нәтижені, құралдарды, физикалық шектеулерді және кездесу орнын алдын ала келіс. Онлайн немесе шеберхана, ортақ асүй сияқты қоғамдық не ортақ кеңістікте кездес.",
    ru: "Заранее согласуй результат, инструменты, физические ограничения и место встречи. Встречайтесь онлайн, в общественном или общем пространстве: например, мастерской или общей кухне.",
  },
  keepAgreementsInTheExchangeChatOpen: {
    en: "Keep agreements in the exchange chat. Open a dispute from the exchange if a problem occurs.",
    kk: "Келісімдерді алмасу чатында сақта. Мәселе болса, алмасу бетінен дау аш.",
    ru: "Сохраняй договорённости в переписке заказа. При проблеме открой спор из карточки обмена.",
  },
  keepPersonalContactDetailsPasswordsAndBanking: {
    en: "Keep personal contact details, passwords and banking access private.",
    kk: "Жеке байланыс деректерін, құпиясөздер мен банк қосымшаларына қолжетімділікті берме.",
    ru: "Контактные данные, пароли и доступ к банковским приложениям остаются у владельца.",
  },
  communityTasks: {
    en: "Community tasks",
    kk: "Қауымдастық тапсырмалары",
    ru: "Задания сообщества",
  },
  openModeration: {
    en: "Open moderation",
    kk: "Модерацияны ашу",
    ru: "Открыть модерацию",
  },
  moderatorAccess: {
    en: "Moderator access",
    kk: "Модератор рұқсаты",
    ru: "Доступ для модераторов",
  },
  thisAreaIsForAuthorisedCommunityMembers: {
    en: "This area is for authorised community members.",
    kk: "Бұл бөлімге уәкілетті қауымдастық мүшелері ғана кіре алады.",
    ru: "Эта часть сообщества доступна уполномоченным участникам.",
  },
  moderation: {
    en: "Moderation",
    kk: "Модерация",
    ru: "Модерация",
  },
  createTask: {
    en: "Create task",
    kk: "Тапсырма құру",
    ru: "Создать задание",
  },
  checkTheTermsMakeDecisionsFromEvidence: {
    en: "Check the terms. Make decisions from evidence.",
    kk: "Шарттарды тексер. Шешімді дәлелге сүйеніп қабылда.",
    ru: "Проверяй условия, опирайся на доказательства.",
  },
  fundObligations: {
    en: "Fund obligations",
    kk: "Қор міндеттемелері",
    ru: "Обязательства фонда",
  },
  heldInReserve: {
    en: "Held in reserve",
    kk: "Резервте",
    ru: "В резерве",
  },
  availableForTasks: {
    en: "Available for tasks",
    kk: "Тапсырмаларға қолжетімді",
    ru: "Доступно для заданий",
  },
  backedByRealServices: {
    en: "Backed by real services:",
    kk: "Нақты қызметтермен қамтамасыз етілген:",
    ru: "Обеспечение реальными услугами:",
  },
  fhFundLimit: {
    en: "FH. Fund limit:",
    kk: "FH. Қор лимиті:",
    ru: "FH. Лимит фонда:",
  },
  fhToOpenTasksAFounderPledges: {
    en: "FH. To open tasks, a founder pledges a session and another moderator approves it.",
    kk: "FH. Тапсырма ашу үшін негізін қалаушы сеансын кепілге береді, ал басқа модератор оны мақұлдайды.",
    ru: "FH. Чтобы открыть задания, основатель предлагает свой сеанс в обеспечение, а другой модератор одобряет его.",
  },
  offers: {
    en: "Offers",
    kk: "Ұсыныстар",
    ru: "Предложения",
  },
  disputes: {
    en: "Disputes",
    kk: "Даулар",
    ru: "Споры",
  },
  appeals: {
    en: "Appeals",
    kk: "Апелляциялар",
    ru: "Апелляции",
  },
  fundTasks: {
    en: "Fund tasks",
    kk: "Қор тапсырмалары",
    ru: "Задания фонда",
  },
  allCaughtUp: {
    en: "All caught up",
    kk: "Кезек қаралды",
    ru: "Очередь разобрана",
  },
  newRequestsWillAppearHere: {
    en: "New requests will appear here.",
    kk: "Жаңа өтініштер осында пайда болады.",
    ru: "Новые обращения появятся здесь.",
  },
  review2: {
    en: "Review",
    kk: "Қарау",
    ru: "Рассмотреть",
  },
  communityTask: {
    en: "Community task",
    kk: "Қауымдастық тапсырмасы",
    ru: "Задание сообщества",
  },
  taskPublished: {
    en: "Task published.",
    kk: "Тапсырма жарияланды.",
    ru: "Задание опубликовано.",
  },
  title: {
    en: "Title",
    kk: "Атауы",
    ru: "Название",
  },
  resultAndAcceptanceCriteria: {
    en: "Result and acceptance criteria",
    kk: "Нәтиже және қабылдау өлшемдері",
    ru: "Результат и критерии приёмки",
  },
  publishTask: {
    en: "Publish task",
    kk: "Тапсырманы жариялау",
    ru: "Опубликовать задание",
  },
  review3: {
    en: "Review",
    kk: "Тексеру",
    ru: "Проверка",
  },
  minutes2: {
    en: "minutes ·",
    kk: "минут ·",
    ru: "минут ·",
  },
  backsTheFund: {
    en: " · backs the fund",
    kk: " · қорды қамтамасыз етеді",
    ru: " · обеспечение фонда",
  },
  viewWorkSample: {
    en: "View work sample",
    kk: "Жұмыс үлгісін көру",
    ru: "Посмотреть пример работы",
  },
  noResultSubmittedYet: {
    en: "No result submitted yet.",
    kk: "Нәтиже әлі тапсырылған жоқ.",
    ru: "Результат ещё не передан.",
  },
  approvals: {
    en: "Approvals:",
    kk: "Растаулар:",
    ru: "Подтверждений:",
  },
  copy2TwoDifferentFoundersMustApproveNeither: {
    en: "/2. Two different founders must approve. Neither can be the worker.",
    kk: "/2. Орындаушыдан бөлек екі түрлі негізін қалаушы растауы керек.",
    ru: "/2. Нужны два разных основателя, не исполнитель.",
  },
  yourApprovalIsAlreadyCounted: {
    en: " Your approval is already counted.",
    kk: " Сенің растауың есепке алынды.",
    ru: " Твоё подтверждение уже учтено.",
  },
  evidence: {
    en: "Evidence:",
    kk: "Дәлел:",
    ru: "Доказательство:",
  },
  decisionSaved: {
    en: "Decision saved.",
    kk: "Шешім сақталды.",
    ru: "Решение сохранено.",
  },
  decision: {
    en: "Decision",
    kk: "Шешім",
    ru: "Решение",
  },
  approve: {
    en: "Approve",
    kk: "Мақұлдау",
    ru: "Одобрить",
  },
  requestChanges: {
    en: "Request changes",
    kk: "Түзетуге қайтару",
    ru: "Вернуть на доработку",
  },
  finalAmountToTheProviderFh: {
    en: "Final amount to the provider, FH",
    kk: "Орындаушыға берілетін соңғы сома, FH",
    ru: "Итоговая сумма исполнителю, FH",
  },
  reasonForThisDecision: {
    en: "Reason for this decision",
    kk: "Шешімнің негізі",
    ru: "Основание решения",
  },
  approveResult: {
    en: "Approve result",
    kk: "Нәтижені растау",
    ru: "Подтвердить результат",
  },
  saveDecision: {
    en: "Save decision",
    kk: "Шешімді сақтау",
    ru: "Сохранить решение",
  },
  rulesAndYourData: {
    en: "Rules and your data",
    kk: "Ережелер және деректерің",
    ru: "Правила и твои данные",
  },
  anExchangeForAdults: {
    en: "An exchange for adults",
    kk: "Ересектер арасындағы алмасу",
    ru: "Обмен между взрослыми",
  },
  youMustBe18OrOlderHelp: {
    en: "You must be 18 or older. Everyday help takes place online or in public and shared spaces, including workshops, community kitchens and public collection points. Agree on the result, time and safe working limits first. Wellbeing activities are non-medical. Medical treatment, legal services, gas, high-voltage, emergency and illegal work are prohibited.",
    kk: "Қатысу үшін 18 жасқа толу керек. Күнделікті көмек онлайн, қоғамдық және ортақ кеңістікте, соның ішінде шеберханада, ортақ асүйде және қоғамдық қабылдау орындарында көрсетіледі. Нәтижені, уақытты және қауіпсіз жұмыс шегін алдын ала келіс. Әл-ауқат іс-шаралары медициналық емес. Емдеу, заңгерлік қызмет, газ, жоғары кернеу, шұғыл және заңсыз жұмыстарға тыйым салынады.",
    ru: "Участвовать можно с 18 лет. Повседневная помощь проходит онлайн, в общественных и общих пространствах: мастерских, общих кухнях и общественных пунктах передачи вещей. Заранее согласуй результат, время и безопасные границы работы. Практики благополучия — немедицинские. Лечение, юридические услуги, газ, высокое напряжение, экстренные и незаконные работы запрещены.",
  },
  howHoursWork: {
    en: "How hours work",
    kk: "Сағаттар қалай жұмыс істейді",
    ru: "Как работают часы",
  },
  forwardHoursAreInternalExchangeUnitsYou: {
    en: "Forward Hours are internal exchange units. You cannot buy or withdraw them as money. New accounts start at zero. The value depends on time, skill and effort. Pilot coefficients are community rules, not a scientific measure of work.",
    kk: "Forward Hours — ішкі алмасу бірлігі. Оларды ақшаға сатып алуға немесе шығаруға болмайды. Жаңа аккаунт нөлден басталады. Құн уақытқа, дағдыға және еңбекке байланысты. Пилоттық коэффициенттер — еңбектің ғылыми бағасы емес, қауымдастық ережесі.",
    ru: "Forward Hours — внутренняя единица обмена, без покупки и вывода в деньги. Новый аккаунт начинает с нуля. Стоимость зависит от времени, навыка и нагрузки. Коэффициенты пилотные: это правило сообщества, а не научная оценка труда.",
  },
  agreementsAndDisputes: {
    en: "Agreements and disputes",
    kk: "Келісімдер мен даулар",
    ru: "Договорённости и споры",
  },
  bookingHoldsFhBothPeopleConfirmThe: {
    en: "Booking holds FH. Both people confirm the start and completion. Cancellation before starting releases the hold. An independent moderator decides disputes. Report a no-show 15 minutes after the meeting time. You can appeal within 7 days.",
    kk: "Брондау FH сағаттарын резервтейді. Басталуын және аяқталуын екі тарап та растайды. Басталғанға дейін бас тарту резервті қайтарады. Дауды тәуелсіз модератор шешеді. Кездесу уақытынан 15 минут өткен соң келмегенін хабарлауға болады. 7 күн ішінде апелляция беруге болады.",
    ru: "При бронировании FH резервируются. Начало и выполнение подтверждают обе стороны. Отмена до начала возвращает резерв; при споре решение принимает независимый модератор. Неявку можно сообщить через 15 минут после встречи. Решение можно обжаловать в течение 7 дней.",
  },
  checkingSkills: {
    en: "Checking skills",
    kk: "Дағдыларды тексеру",
    ru: "Проверка навыков",
  },
  aModeratorReviewsTheDescriptionAndWork: {
    en: "A moderator reviews the description and work sample. This is not identity verification, insurance or a guarantee of competence. Never share passwords, documents or financial account access. Choose a public or shared meeting space and stay within the agreed task.",
    kk: "Модератор сипаттама мен жұмыс үлгісін қарайды. Бұл жеке басты растау, сақтандыру немесе біліктілік кепілі емес. Құпиясөздерді, құжаттарды және қаржы аккаунттарына қолжетімділікті берме. Қоғамдық не ортақ кеңістікті таңдап, келісілген тапсырма шегінен шықпа.",
    ru: "Модератор рассматривает описание и пример работы. Это не подтверждение личности, страховка или гарантия компетентности. Не передавай пароли, документы и доступ к финансовым аккаунтам. Выбирай общественное или общее пространство и соблюдай согласованные границы задачи.",
  },
  whatWeStore: {
    en: "What we store",
    kk: "Қандай деректер сақталады",
    ru: "Какие данные сохраняются",
  },
  weStoreYourProfileOffersExchangesMessages: {
    en: "We store your profile, offers, exchanges, messages, reviews and FH transactions. Members see public profiles and offers. Conversations are visible to both participants and moderators reviewing a case. Email is private. Sessions use cookies; your theme and language preference stay in your browser.",
    kk: "Профиль, ұсыныстар, алмасулар, хабарлар, пікірлер және FH операциялары сақталады. Қатысушылар ашық профильдер мен ұсыныстарды көреді. Хат алмасуды екі тарап пен істі қарайтын модераторлар көреді. Электрондық пошта жарияланбайды. Сессия cookie қолданады; тақырып пен тіл таңдауы браузерде сақталады.",
    ru: "Сохраняем профиль, предложения, заказы, сообщения, отзывы и операции FH. Участники видят публичную часть профиля и предложения; переписку — стороны заказа и модераторы при разборе. Электронная почта не публикуется. Вход использует cookie сессии, выбранные тема и язык хранятся в браузере.",
  },
  whenAiIsInvolved: {
    en: "When AI is involved",
    kk: "ЖИ қашан қолданылады",
    ru: "Когда подключается ИИ",
  },
  whenYouRequestAPlanOrEstimate: {
    en: "When you request a plan or estimate, the task, skills and relevant community context are sent to Anthropic. Do not include sensitive data. AI suggests options; publishing, booking and transferring always need a person’s action.",
    kk: "Жоспар не баға сұрағанда тапсырма, дағдылар және қажетті қауымдастық контексі Anthropic-ке жіберіледі. Құпия дерек қоспа. ЖИ нұсқалар ұсынады; жариялау, брондау және аудару үшін адамның әрекеті қажет.",
    ru: "При запросе плана или оценки описание задачи, навыки и необходимый контекст сообщества передаются Anthropic. Не добавляй чувствительные данные. ИИ предлагает варианты; публикация, бронирование и переводы всегда требуют действия человека.",
  },
  limitContactWithThisPerson: {
    en: "Limit contact with this person",
    kk: "Қатысушымен байланысты шектеу",
    ru: "Ограничить контакт с участником",
  },
  newExchangesWith: {
    en: "New exchanges with",
    kk: "Мына қатысушымен жаңа алмасу:",
    ru: "Новые обмены с",
  },
  willBeUnavailableCompleteTheCurrentExchange: {
    en: "will be unavailable. Complete the current exchange or ask a moderator to review it.",
    kk: "қолжетімсіз болады. Ағымдағы алмасуды аяқта немесе модераторға жібер.",
    ru: "будут недоступны. Текущий заказ нужно завершить или передать модератору.",
  },
  personBlockedYouCanUnblockThemIn: {
    en: "Person blocked. You can unblock them in your profile.",
    kk: "Қатысушы бұғатталды. Бұғаттауды профиліңнен алып тастауға болады.",
    ru: "Участник заблокирован. Снять блокировку можно в профиле.",
  },
  blockThisPerson: {
    en: "Block this person",
    kk: "Қатысушыны бұғаттау",
    ru: "Заблокировать участника",
  },
  accountControls: {
    en: "Account controls",
    kk: "Аккаунтты басқару",
    ru: "Управление аккаунтом",
  },
  unblock: {
    en: "Unblock",
    kk: "Бұғаттауды алу",
    ru: "Разблокировать",
  },
  rulesAndData: {
    en: "Rules and data",
    kk: "Ережелер мен деректер",
    ru: "Правила и данные",
  },
  signOut: {
    en: "Sign out",
    kk: "Шығу",
    ru: "Выйти из аккаунта",
  },
  appeal: {
    en: "Appeal:",
    kk: "Апелляция:",
    ru: "Апелляция:",
  },
  disagreeWithTheOutcome: {
    en: "Disagree with the outcome",
    kk: "Нәтижемен келіспеймін",
    ru: "Не согласен с результатом обмена",
  },
  youCanAppealWithin7DaysOf: {
    en: "You can appeal within 7 days of settlement. A different moderator will review it.",
    kk: "Есеп айырысудан кейін 7 күн ішінде апелляция беруге болады. Оны басқа модератор қарайды.",
    ru: "Апелляция доступна в течение 7 дней после расчёта по обмену. Её рассматривает другой модератор.",
  },
  appealSentForReview: {
    en: "Appeal sent for review.",
    kk: "Апелляция қарауға жіберілді.",
    ru: "Апелляция передана на рассмотрение.",
  },
  whatShouldBeReconsidered: {
    en: "What should be reconsidered?",
    kk: "Нені қайта қарау керек?",
    ru: "Что нужно пересмотреть",
  },
  submitAppeal: {
    en: "Submit appeal",
    kk: "Апелляция беру",
    ru: "Подать апелляцию",
  },
  shareEvidenceWithAModerator: {
    en: "Share evidence with a moderator",
    kk: "Модераторға дәлел жіберу",
    ru: "Передать доказательство модератору",
  },
  onlyYouAndAnIndependentModeratorCan: {
    en: "Only you and an independent moderator can see this message. Include facts and links to materials.",
    kk: "Бұл хабарды тек сен және тәуелсіз модератор көреді. Деректер мен материалдарға сілтемелер қос.",
    ru: "Сообщение увидят только ты и независимый модератор. Добавь факты и ссылки на материалы.",
  },
  evidenceSavedForTheModerator: {
    en: "Evidence saved for the moderator.",
    kk: "Дәлел модераторға сақталды.",
    ru: "Доказательство сохранено для модератора.",
  },
  evidence2: {
    en: "Evidence",
    kk: "Дәлел",
    ru: "Доказательство",
  },
  sendToModerator: {
    en: "Send to moderator",
    kk: "Модераторға жіберу",
    ru: "Передать модератору",
  },
  requestChangesToTheResult: {
    en: "Request changes to the result",
    kk: "Нәтижені түзетуге қайтару",
    ru: "Вернуть результат на доработку",
  },
  removeTaskAndReleaseItsHold: {
    en: "Remove task and release its hold",
    kk: "Тапсырманы алып, резервті босату",
    ru: "Снять задание и освободить резерв",
  },
  taskReturnedToTheWorker: {
    en: "Task returned to the worker.",
    kk: "Тапсырма орындаушыға қайтарылды.",
    ru: "Задание возвращено исполнителю.",
  },
  taskRemovedItsHoldIsReleased: {
    en: "Task removed. Its hold is released.",
    kk: "Тапсырма алынды. Резерв босатылды.",
    ru: "Задание снято. Резерв освобождён.",
  },
  whatNeedsToChange: {
    en: "What needs to change?",
    kk: "Нені түзету керек?",
    ru: "Что нужно исправить",
  },
  cancellationReason: {
    en: "Cancellation reason",
    kk: "Бас тарту себебі",
    ru: "Причина отмены",
  },
  removeTask: {
    en: "Remove task",
    kk: "Тапсырманы алып тастау",
    ru: "Снять задание",
  },
  accountRestrictions: {
    en: "Account restrictions",
    kk: "Аккаунт шектеулері",
    ru: "Ограничения аккаунта",
  },
  accountRestrictionsUpdated: {
    en: "Account restrictions updated.",
    kk: "Аккаунт шектеулері жаңартылды.",
    ru: "Ограничения аккаунта обновлены.",
  },
  customer: {
    en: "· customer",
    kk: "· тапсырыс беруші",
    ru: "· заказчик",
  },
  provider: {
    en: "· provider",
    kk: "· орындаушы",
    ru: "· исполнитель",
  },
  action: {
    en: "Action",
    kk: "Әрекет",
    ru: "Действие",
  },
  suspendNewExchanges: {
    en: "Suspend new exchanges",
    kk: "Жаңа алмасуларды тоқтату",
    ru: "Приостановить новые обмены",
  },
  restoreAccess: {
    en: "Restore access",
    kk: "Қолжетімділікті қалпына келтіру",
    ru: "Восстановить доступ",
  },
  reason: {
    en: "Reason",
    kk: "Негізі",
    ru: "Основание",
  },
  applyDecision: {
    en: "Apply decision",
    kk: "Шешімді қолдану",
    ru: "Применить решение",
  },
} as const;

export function p(
  key: keyof typeof copy,
  values: Record<string, string | number> = {},
) {
  return Object.entries(values).reduce<string>(
    (text, [name, value]) => text.replaceAll("{" + name + "}", String(value)),
    copy[key][getLocale()],
  );
}
