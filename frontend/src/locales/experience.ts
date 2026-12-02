import type { Locale } from "../i18n";

type ExperienceCopy = {
  faqNav: string;
  title: string[];
  intro: string;
  scroll: string;
  chapters: { verb: string; title: string; body: string; note: string }[];
  bridgeTitle: string[];
  bridgeBody: string;
  bridgeAction: string;
  faqTitle: string;
  faqIntro: string;
  questions: { question: string; answer: string }[];
  categoryQuestion: string;
  categoryAnswer: string;
};

export const experienceCopy: Record<Locale, ExperienceCopy> = {
  en: {
    faqNav: "FAQ",
    title: ["Your time.", "Someone’s next step."],
    intro:
      "Follow the sand. See where your first hours come from — and where they can go.",
    scroll: "Scroll to pass it forward",
    chapters: [
      {
        verb: "Start",
        title: "Zero hours. Plenty to give.",
        body: "Everyone starts with a zero balance. Founders pledge real services to back a limited pool of community work. No sign-up money is invented.",
        note: "First, a promise of real help.",
      },
      {
        verb: "Contribute",
        title: "Turn something you know into help.",
        body: "Complete an available community task to earn your first hours. Or offer your own skill to a member who already has FH.",
        note: "Time Bridge finds an available route.",
      },
      {
        verb: "Confirm",
        title: "Useful work becomes your next step.",
        body: "A community task needs two independent founder approvals. A member-to-member exchange needs both people to confirm completion before reserved hours move.",
        note: "A finished task. A recorded transfer.",
      },
      {
        verb: "Forward",
        title: "Help comes back. From someone new.",
        body: "Use earned FH for another member’s service. You don’t need a perfect one-to-one swap. The next person can pass those same hours forward.",
        note: "Earned by helping. Spent on help.",
      },
    ],
    bridgeTitle: ["Need help.", "Have no hours?"],
    bridgeBody:
      "Choose a service in Time Bridge. It works out the gap and finds available community tasks that could cover it. No tasks available? You’ll see that, along with how the first-hour fund is backed.",
    bridgeAction: "Find my first hours",
    faqTitle: "Before your first exchange.",
    faqIntro: "The questions worth asking.",
    questions: [
      {
        question: "Where do the very first hours come from?",
        answer:
          "Founders pledge services that a moderator approves as backing. The community can then fund tasks within that backing and the configured pilot ceiling. Completed tasks receive two independent founder approvals before FH reaches a member. An empty fund cannot pay a task.",
      },
      {
        question: "Is FH money? Can I buy it or cash it out?",
        answer:
          "No. Forward Hours are internal service credits in this pilot. You earn them by helping and use them for help. There is no cash deposit, withdrawal, interest or conversion into tenge. Joining gives you no debt and no free balance.",
      },
      {
        question: "How can I get help when my balance is zero?",
        answer:
          "Time Bridge compares a service’s real price with your available hours. It suggests a combination of currently open community tasks when one exists. Earnings are conditional on completing the work and receiving approvals; a suggested route does not reserve tasks or guarantee income. You can also publish a skill offer.",
      },
      {
        question: "What if someone does not show up?",
        answer:
          "After the scheduled start and a 15-minute grace period, you can report a no-show. Reserved hours stay protected while a moderator reviews the case and private evidence. A report alone never pays one side. If completion is left unconfirmed for 48 hours, it goes to review.",
      },
      {
        question: "What if someone exaggerates their skills?",
        answer:
          "New offers go through human moderation. Agree on a small, concrete result before booking and keep evidence of the work. Report a mismatch for review. Profiles and AI suggestions are not qualifications or identity verification.",
      },
      {
        question: "What does the AI actually do?",
        answer:
          "It searches real services, helps plan a goal and turns your description of a skill into an editable offer draft. The server checks prices and references. AI cannot issue FH, confirm work, certify a person or settle a dispute.",
      },
    ],
    categoryQuestion: "What kinds of help can I exchange?",
    categoryAnswer:
      "Cooking in a shared kitchen, packing for a move, organising household items, simple repairs, learning and non-medical wellbeing. Meet online or in public and shared spaces. Medical treatment, gas and high-voltage work are excluded. Availability depends on offers published by members.",
  },
  ru: {
    faqNav: "Вопросы",
    title: ["Твоё время.", "Чей-то шаг вперёд."],
    intro:
      "Следи за песком: откуда берутся первые часы и куда они идут дальше.",
    scroll: "Прокрути — передай дальше",
    chapters: [
      {
        verb: "Начни",
        title: "Ноль часов. Есть чем помочь.",
        body: "Все начинают с нулевого баланса. Основатели обещают реальные услуги, которые обеспечивают ограниченный фонд заданий. За регистрацию часы не появляются.",
        note: "Сначала — обязательство помочь.",
      },
      {
        verb: "Помоги",
        title: "Преврати своё умение в помощь.",
        body: "Выполни доступное задание сообщества и заработай первые часы. Или предложи свой навык участнику, у которого уже есть FH.",
        note: "«Мост времени» найдёт доступный путь.",
      },
      {
        verb: "Подтверди",
        title: "Полезная работа открывает следующий шаг.",
        body: "Задание сообщества подтверждают два независимых основателя. При обмене между участниками оба подтверждают результат — только тогда зарезервированные часы переводятся.",
        note: "Готовая работа. Записанный перевод.",
      },
      {
        verb: "Передай",
        title: "Помощь возвращается. От другого человека.",
        body: "Потрать заработанные FH на услугу другого участника. Не нужно искать идеальную пару для бартера. Тот, кому ты заплатил, тоже сможет передать часы дальше.",
        note: "Заработал помощью. Потратил на помощь.",
      },
    ],
    bridgeTitle: ["Нужна помощь.", "Часов пока нет?"],
    bridgeBody:
      "Выбери услугу в «Мосте времени». Он посчитает, сколько не хватает, и подберёт доступные задания сообщества. Если заданий нет — покажет это честно, вместе с обеспечением фонда первых часов.",
    bridgeAction: "Найти первые часы",
    faqTitle: "До первого обмена.",
    faqIntro: "Вопросы, которые стоит задать.",
    questions: [
      {
        question: "Откуда берутся самые первые часы?",
        answer:
          "Основатели предлагают услуги в обеспечение фонда, модератор их одобряет. Фонд оплачивает задания только в пределах этого обеспечения и установленного лимита пилота. Результат задания подтверждают два независимых основателя, затем участник получает FH. Пустой фонд не может оплатить задание.",
      },
      {
        question: "FH — это деньги? Их можно купить или вывести?",
        answer:
          "Нет. Forward Hours — внутренние единицы оплаты услуг в этом пилоте. Их зарабатывают помощью и тратят на помощь. Пополнения деньгами, вывода, процентов и обмена на тенге нет. При регистрации не возникает ни долг, ни бесплатный баланс.",
      },
      {
        question: "Как получить помощь с нулевым балансом?",
        answer:
          "«Мост времени» сравнивает реальную цену услуги с доступными часами и, если возможно, подбирает открытые задания сообщества. Часы появятся только после выполнения и подтверждений. Рекомендация не резервирует задания и не гарантирует доход. Ещё можно опубликовать своё предложение помощи.",
      },
      {
        question: "Что будет, если человек не придёт?",
        answer:
          "Через 15 минут после назначенного начала можно сообщить о неявке. Часы остаются в резерве, пока модератор изучает случай и приватные доказательства. Одной жалобы недостаточно для выплаты. Если завершение не подтверждено 48 часов, обмен отправляется на разбор.",
      },
      {
        question: "А если человек соврал о навыках?",
        answer:
          "Новые предложения проверяет модератор. До бронирования договорись о небольшом конкретном результате и сохрани доказательства работы. При несоответствии запроси разбор. Профиль и рекомендация ИИ не подтверждают личность или квалификацию.",
      },
      {
        question: "Что на самом деле делает ИИ?",
        answer:
          "Ищет реальные услуги, помогает составить план и превращает описание твоего навыка в редактируемый черновик предложения. Сервер проверяет цены и ссылки на услуги. ИИ не выпускает FH, не подтверждает работу, не сертифицирует людей и не решает споры.",
      },
    ],
    categoryQuestion: "Какой помощью можно обмениваться?",
    categoryAnswer:
      "Готовка на общей кухне, упаковка вещей для переезда, организация быта, мелкий ремонт, обучение и немедицинские практики благополучия. Встречи проходят онлайн, в общественных или общих пространствах. Лечение, работа с газом и высоким напряжением исключены. Наличие услуг зависит от предложений участников.",
  },
  kk: {
    faqNav: "Сұрақтар",
    title: ["Сенің уақытың.", "Біреудің келесі қадамы."],
    intro:
      "Құмның қозғалысын бақыла: алғашқы сағаттар қайдан пайда болады және қайда барады.",
    scroll: "Төмен жылжытып, әрі қарай бер",
    chapters: [
      {
        verb: "Баста",
        title: "Сағат нөл. Көмек бере аласың.",
        body: "Барлығы нөлдік баланстан бастайды. Құрылтайшылар нақты қызметтерін ұсынып, қауымдастық тапсырмаларының шектеулі қорын қамтамасыз етеді. Тіркелгенде тегін сағат берілмейді.",
        note: "Алдымен — нақты көмек міндеттемесі.",
      },
      {
        verb: "Көмектес",
        title: "Білгеніңді пайдалы көмекке айналдыр.",
        body: "Қауымдастықтың қолжетімді тапсырмасын орындап, алғашқы сағаттарыңды жина. Немесе FH бар қатысушыға өз дағдыңды ұсын.",
        note: "«Уақыт көпірі» қолжетімді жолды табады.",
      },
      {
        verb: "Раста",
        title: "Пайдалы еңбек келесі қадамға жол ашады.",
        body: "Қауымдастық тапсырмасын екі тәуелсіз құрылтайшы мақұлдайды. Қатысушылар арасындағы алмасуда нәтижені екі жақ та растағаннан кейін ғана резервтегі сағаттар аударылады.",
        note: "Аяқталған жұмыс. Тіркелген аударым.",
      },
      {
        verb: "Жалғастыр",
        title: "Көмек басқа адамнан оралады.",
        body: "Жинаған FH-ты басқа қатысушының қызметіне жұмса. Дәл өзіңе сай айырбас жұбын іздеу міндетті емес. Келесі адам да сол сағаттарды әрі қарай қолдана алады.",
        note: "Көмектесіп жина. Көмекке жұмса.",
      },
    ],
    bridgeTitle: ["Көмек керек.", "Сағат әлі жоқ па?"],
    bridgeBody:
      "«Уақыт көпірінде» қызметті таңда. Ол жетпейтін сағаттарды есептеп, қауымдастықтың қолжетімді тапсырмаларын ұсынады. Тапсырма болмаса, оны да, алғашқы сағаттар қорының қамтамасыз етілуін де ашық көрсетеді.",
    bridgeAction: "Алғашқы сағаттарды табу",
    faqTitle: "Алғашқы алмасуға дейін.",
    faqIntro: "Сұрауға тұрарлық сұрақтар.",
    questions: [
      {
        question: "Ең алғашқы сағаттар қайдан пайда болады?",
        answer:
          "Құрылтайшылар қорға қамтамасыз ету ретінде қызметтерін ұсынады, оларды модератор мақұлдайды. Қор тек сол қамтамасыз ету мен пилоттың белгіленген шегі аясында тапсырмаларға ақы бөледі. Нәтижені екі тәуелсіз құрылтайшы растаған соң қатысушы FH алады. Бос қор тапсырманы төлей алмайды.",
      },
      {
        question: "FH ақша ма? Сатып алуға немесе шешіп алуға бола ма?",
        answer:
          "Жоқ. Forward Hours — осы пилотта қызметтерге арналған ішкі есеп бірлігі. Оларды көмектесу арқылы жинап, көмекке жұмсайсың. Ақшамен толтыру, шешіп алу, пайыз немесе теңгеге айырбастау жоқ. Тіркелгенде қарыз да, тегін баланс та пайда болмайды.",
      },
      {
        question: "Нөлдік баланспен қалай көмек алуға болады?",
        answer:
          "«Уақыт көпірі» қызметтің нақты бағасын қолжетімді сағаттарыңмен салыстырады. Мүмкін болса, ашық қауымдастық тапсырмаларын ұсынады. Сағаттар жұмыс орындалып, мақұлданған соң ғана түседі. Ұсынылған жол тапсырманы резервтемейді және табысқа кепілдік бермейді. Өз көмегіңді де жариялай аласың.",
      },
      {
        question: "Адам келмей қалса не болады?",
        answer:
          "Белгіленген басталу уақытынан 15 минут өткен соң келмегенін хабарлауға болады. Модератор жағдай мен жеке дәлелдерді қарағанша сағаттар резервте қалады. Бір шағым төлемге жеткіліксіз. Аяқталуы 48 сағат бойы расталмаса, алмасу тексеруге жіберіледі.",
      },
      {
        question: "Адам дағдыларын асыра көрсетсе ше?",
        answer:
          "Жаңа ұсыныстарды модератор тексереді. Броньдамас бұрын шағын, нақты нәтижені келісіп, жұмыс дәлелдерін сақта. Сәйкессіздік болса, тексеруді сұра. Профиль мен ЖИ ұсынысы жеке басын немесе біліктілігін растамайды.",
      },
      {
        question: "ЖИ нақты не істейді?",
        answer:
          "Нақты қызметтерді іздейді, мақсатқа жоспар құрады және дағдың туралы сипаттаманы өңдеуге болатын ұсыныс жобасына айналдырады. Сервер бағалар мен қызмет сілтемелерін тексереді. ЖИ FH шығармайды, жұмысты растамайды, адамдарды сертификаттамайды және дауды шешпейді.",
      },
    ],
    categoryQuestion: "Қандай көмекпен алмасуға болады?",
    categoryAnswer:
      "Ортақ асүйде тамақ дайындау, көшуге заттарды жинау, тұрмыстық заттарды реттеу, шағын жөндеу, оқу және медициналық емес әл-ауқат дағдылары. Кездесулер онлайн, қоғамдық немесе ортақ кеңістікте өтеді. Емдеу, газ және жоғары кернеумен жұмыс істеуге болмайды. Қызметтердің қолжетімділігі қатысушылардың ұсыныстарына байланысты.",
  },
};
