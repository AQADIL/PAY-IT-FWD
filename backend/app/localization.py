from contextvars import ContextVar


SUPPORTED_LANGUAGES = ('en', 'kk', 'ru')
LANGUAGE_NAMES = {'en': 'English', 'kk': 'Kazakh', 'ru': 'Russian'}
current_language: ContextVar[str] = ContextVar('request_language', default='en')

# Exact system-message aliases keep stored user text outside the translation boundary.
MESSAGES = {
    'Минуты — заявленная длительность работы. Ожидание проверки и согласование времени в расчёт не входят.': ('Minutes are the stated work duration. Review waiting time and scheduling are not included.', 'Минуттар — көрсетілген жұмыс ұзақтығы. Тексеруді күту мен уақытты келісу есепке кірмейді.'),
    'Фонд требует проверки. Новые часы не предлагаются до устранения расхождения.': ('The fund needs review. New earning routes are paused until the discrepancy is resolved.', 'Қорды тексеру қажет. Сәйкессіздік жойылғанша жаңа сағат табу жолдары ұсынылмайды.'),
    'Сначала завершите текущее задание. Оно не считается заработанными часами до двух подтверждений.': ('Finish your current task first. Its hours are not earned until two founders approve the result.', 'Алдымен ағымдағы тапсырманы аяқтаңыз. Нәтижені екі негізін қалаушы мақұлдамайынша сағаттар табыс болып саналмайды.'),
    'Первые часы начинаются с услуги основателя: другой модератор одобряет её как вклад в фонд.': ('The first hours start with a founder’s service pledge, approved by an independent moderator.', 'Алғашқы сағаттар негізін қалаушының қызмет үлесінен басталады. Оны тәуелсіз модератор мақұлдайды.'),
    'Открытые задания уже обеспечены фондом. Часы начисляются после результата и двух одобрений.': ('Open tasks already have fund backing. Hours are credited after completion and two approvals.', 'Ашық тапсырмалар қор арқылы қамтамасыз етілген. Сағаттар нәтиже мен екі мақұлдаудан кейін есептеледі.'),
    'Открытых заданий пока нет. Основатели могут добавить их в пределах свободного обеспечения фонда.': ('There are no open tasks yet. Founders can add them within the fund’s available backing.', 'Ашық тапсырмалар әлі жоқ. Негізін қалаушылар оларды қордың бос қамтамасыз етуі шегінде қоса алады.'),
    'Это расчёт по текущему каталогу, а не бронь. Задания и услуги могут стать недоступны.': ('This is a calculation from the current catalogue, not a reservation. Tasks and services may become unavailable.', 'Бұл ағымдағы каталог бойынша есеп, бронь емес. Тапсырмалар мен қызметтер кейін қолжетімсіз болуы мүмкін.'),
    'FH начисляются только после выполнения задания и одобрения двух разных основателей. Будущий доход ещё нельзя тратить.': ('FH are credited only after completion and approval by two distinct founders. Future earnings cannot be spent yet.', 'FH тапсырма орындалып, екі бөлек негізін қалаушы мақұлдағаннан кейін ғана есептеледі. Болашақ табысты әзірге жұмсауға болмайды.'),
    'Задания выполняются последовательно: одновременно можно принять только одно. План не подтверждает ваши навыки.': ('Tasks are sequential: you can claim only one at a time. This plan does not verify your skills.', 'Тапсырмалар кезекпен орындалады: бір уақытта тек біреуін қабылдауға болады. Бұл жоспар дағдыларыңызды растамайды.'),
    'Сначала минимизируется общее время выполнения, затем лишние FH. Если часов недостаточно, показан наименьший достижимый остаток.': ('The calculation minimizes total work time, then excess FH. If coverage is impossible, it shows the smallest achievable shortfall.', 'Есеп алдымен жалпы жұмыс уақытын, содан кейін артық FH мөлшерін азайтады. Сағат жетпесе, мүмкін болатын ең аз тапшылық көрсетіледі.'),
    'Поиск ограничен первыми 200 открытыми заданиями и 100 FH. Оптимальность относится только к рассмотренным вариантам.': ('Search is limited to the first 200 open tasks and 100 FH. The optimum applies only to the options considered.', 'Іздеу алғашқы 200 ашық тапсырмамен және 100 FH мөлшерімен шектелген. Оңтайлы нәтиже тек қаралған нұсқаларға қатысты.'),
    'Не удалось проверить черновик услуги. Уточните навык и попробуйте снова.': ('The service draft could not be validated. Clarify your skill and try again.', 'Қызмет жобасын тексеру мүмкін болмады. Дағдыңызды нақтылап, қайталап көріңіз.'),
    'Источник запроса не разрешён': ('This request origin is not allowed.', 'Сұрау жіберілген сайтқа рұқсат жоқ.'),
    'Запрос слишком большой': ('The request is too large.', 'Сұрау көлемі тым үлкен.'),
    'Действие конфликтует с текущими данными. Обновите страницу.': ('The data has changed. Refresh the page and try again.', 'Деректер өзгерді. Бетті жаңартып, қайталап көріңіз.'),
    'База данных временно недоступна. Повторите действие.': ('The database is temporarily unavailable. Please try again.', 'Дерекқор уақытша қолжетімсіз. Қайталап көріңіз.'),
    'Этот адрес уже зарегистрирован': ('This email address is already registered.', 'Бұл электрондық пошта бұрын тіркелген.'),
    'Почта или пароль не совпадают': ('The email or password is incorrect.', 'Электрондық пошта немесе құпиясөз қате.'),
    'Услуги фонда добавляет основатель': ('Only a founder can pledge a service to the fund.', 'Қорға қызметті тек негізін қалаушы ұсына алады.'),
    'Укажите город для встречи в общественном месте': ('Enter a city for a meeting in a public place.', 'Қоғамдық жерде кездесу үшін қаланы көрсетіңіз.'),
    'Обмен не найден': ('Exchange not found.', 'Алмасу табылмады.'),
    'Этот обмен доступен только участникам': ('Only the participants can access this exchange.', 'Бұл алмасу тек қатысушыларына қолжетімді.'),
    'Предложение недоступно': ('This offer is unavailable.', 'Бұл ұсыныс қолжетімсіз.'),
    'Выберите предложение другого участника': ('Choose another member’s offer.', 'Басқа қатысушының ұсынысын таңдаңыз.'),
    'Обмен между этими аккаунтами ограничен': ('Exchanges between these accounts are restricted.', 'Бұл аккаунттар арасындағы алмасуға шектеу қойылған.'),
    'Выберите время в будущем': ('Choose a future time.', 'Алдағы уақытты таңдаңыз.'),
    'Выберите дату в ближайшие 180 дней': ('Choose a date within the next 180 days.', 'Келесі 180 күн ішіндегі күнді таңдаңыз.'),
    'Обязательство фонда по этому предложению уже выполнено': ('This fund pledge has already been fulfilled.', 'Бұл ұсыныс бойынша қор алдындағы міндеттеме орындалған.'),
    'Этот вклад основателя уже зарезервирован другим участником': ('Another member has already reserved this founder’s pledge.', 'Негізін қалаушының бұл үлесін басқа қатысушы брондаған.'),
    'Недостаточно доступных FH. Сначала выполните задание сообщества.': ('You do not have enough available FH. Complete a community task first.', 'Қолжетімді FH жеткіліксіз. Алдымен қауымдастық тапсырмасын орындаңыз.'),
    'Новый исполнитель завершает свой первый обмен': ('This new provider is still completing their first exchange.', 'Жаңа орындаушы алғашқы алмасуын аяқтап жатыр.'),
    'Это время пересекается с другим обменом участника': ('This time overlaps with another exchange for one of the participants.', 'Бұл уақыт қатысушының басқа алмасуымен сәйкес келеді.'),
    'Обмен уже закрыт': ('This exchange is already closed.', 'Бұл алмасу жабылған.'),
    'Принять запрос может исполнитель до начала обмена': ('Only the provider can accept a request before the exchange starts.', 'Алмасу басталғанға дейін сұрауды тек орындаушы қабылдай алады.'),
    'Время запроса истекло. Согласуйте новую встречу.': ('The request has expired. Agree on a new meeting time.', 'Сұраудың мерзімі аяқталды. Жаңа кездесу уақытын келісіңіз.'),
    'Сначала дождитесь принятия запроса': ('Wait for the provider to accept the request first.', 'Алдымен орындаушының сұрауды қабылдауын күтіңіз.'),
    'Начало можно подтвердить за 15 минут до встречи': ('You can confirm the start from 15 minutes before the meeting.', 'Басталуын кездесуге 15 минут қалғанда растауға болады.'),
    'Оба участника должны подтвердить начало обмена': ('Both participants must confirm that the exchange has started.', 'Алмасудың басталғанын екі қатысушы да растауы керек.'),
    'Обмен уже передан на независимое рассмотрение': ('This exchange is already awaiting independent review.', 'Бұл алмасу тәуелсіз қарауға жіберілген.'),
    'Опишите обстоятельства отмены, минимум 10 символов': ('Explain the cancellation in at least 10 characters.', 'Бас тарту себебін кемінде 10 таңбамен жазыңыз.'),
    'Опишите ситуацию, минимум 10 символов': ('Describe the situation in at least 10 characters.', 'Жағдайды кемінде 10 таңбамен сипаттаңыз.'),
    'Сообщить о неявке можно через 15 минут после назначенного времени': ('You can report a no-show 15 minutes after the scheduled time.', 'Келмегені туралы белгіленген уақыттан 15 минут өткен соң хабарлауға болады.'),
    'Для начавшегося обмена откройте спор': ('Open a dispute for an exchange that has already started.', 'Басталған алмасу бойынша дау ашыңыз.'),
    'Переписка с этим участником заблокирована. Доказательства можно передать модератору.': ('Messages with this member are blocked. You can send evidence to a moderator.', 'Бұл қатысушымен хат алмасу бұғатталған. Дәлелдерді модераторға жіберуге болады.'),
    'Доказательства принимает модератор открытого спора': ('Evidence can be submitted when a dispute is open.', 'Дәлелдерді ашық дау бойынша жіберуге болады.'),
    'Отзыв доступен после завершённого обмена': ('You can leave a review after the exchange is settled.', 'Алмасу аяқталғаннан кейін пікір қалдыруға болады.'),
    'Вы уже оставили отзыв': ('You have already left a review.', 'Сіз пікір қалдырғансыз.'),
    'Апелляция доступна после решения по обмену': ('You can appeal after the exchange has been settled.', 'Алмасу бойынша шешім шыққаннан кейін апелляция беруге болады.'),
    'Семидневный срок апелляции истёк': ('The seven-day appeal period has ended.', 'Апелляция берудің жеті күндік мерзімі аяқталды.'),
    'Опишите основание апелляции, минимум 10 символов': ('Explain your appeal in at least 10 characters.', 'Апелляция негізін кемінде 10 таңбамен жазыңыз.'),
    'Апелляция по этому обмену уже зарегистрирована': ('An appeal for this exchange has already been filed.', 'Бұл алмасу бойынша апелляция тіркелген.'),
    'Задание не найдено': ('Task not found.', 'Тапсырма табылмады.'),
    'Задание недоступно для принятия': ('This task cannot be claimed.', 'Бұл тапсырманы қабылдау мүмкін емес.'),
    'Сначала завершите текущее задание сообщества': ('Finish your current community task first.', 'Алдымен ағымдағы қауымдастық тапсырмасын аяқтаңыз.'),
    'Ваше задание не найдено': ('Your task was not found.', 'Сіздің тапсырмаңыз табылмады.'),
    'Результат уже передан на проверку': ('The result has already been submitted for review.', 'Нәтиже тексеруге жіберілген.'),
    'После сдачи результат рассматривают основатели': ('After submission, the founders review the result.', 'Жіберілген нәтижені негізін қалаушылар тексереді.'),
    'Предложение не найдено': ('Offer not found.', 'Ұсыныс табылмады.'),
    'Своё предложение должен проверить другой модератор': ('Another moderator must review your own offer.', 'Өз ұсынысыңызды басқа модератор тексеруі керек.'),
    'Предложение уже рассмотрено': ('This offer has already been reviewed.', 'Бұл ұсыныс тексерілген.'),
    'Для продвинутого навыка нужен пример работы': ('An advanced skill claim needs a work sample.', 'Жоғары деңгейдегі дағды үшін жұмыс үлгісі қажет.'),
    'Спор рассматривает независимый модератор': ('An independent moderator must resolve the dispute.', 'Дауды тәуелсіз модератор қарауы керек.'),
    'Этот обмен не ожидает решения': ('This exchange is not awaiting a decision.', 'Бұл алмасу шешім күтуде емес.'),
    'Недостаточно обеспечения. Сначала добавьте вклад основателя и получите независимое одобрение.': ('There is not enough backing. Add a founder’s service pledge and obtain independent approval first.', 'Қамтамасыз ету жеткіліксіз. Алдымен негізін қалаушының қызмет үлесін қосып, тәуелсіз мақұлдау алыңыз.'),
    'Апелляция не ожидает решения': ('This appeal is not awaiting a decision.', 'Бұл апелляция шешім күтуде емес.'),
    'Апелляцию рассматривает другой независимый модератор': ('A different independent moderator must review the appeal.', 'Апелляцияны басқа тәуелсіз модератор қарауы керек.'),
    'Сумма должна быть в пределах стоимости обмена': ('The amount must be within the exchange price.', 'Сома алмасу құнынан аспауы керек.'),
    'Для увеличения выплаты недостаточно доступных FH заказчика. Решение пока не применено.': ('The customer does not have enough available FH to increase the payment. The decision has not been applied.', 'Төлемді арттыруға тапсырыс берушінің қолжетімді FH мөлшері жеткіліксіз. Шешім әлі қолданылған жоқ.'),
    'Для возврата недостаточно доступных FH исполнителя. Апелляция остаётся открытой.': ('The provider does not have enough available FH for the refund. The appeal remains open.', 'Қайтаруға орындаушының қолжетімді FH мөлшері жеткіліксіз. Апелляция ашық қалады.'),
    'Для корректировки требуется свободное обеспечение фонда': ('This adjustment requires unreserved fund backing.', 'Бұл түзету үшін қордың бос қамтамасыз етуі қажет.'),
    'Свой результат подтверждать нельзя': ('You cannot approve your own result.', 'Өз нәтижеңізді мақұлдай алмайсыз.'),
    'Сначала участник должен сдать результат': ('The member must submit their result first.', 'Алдымен қатысушы нәтижесін жіберуі керек.'),
    'Резерв фонда требует проверки': ('The fund reserve needs to be checked.', 'Қор резервін тексеру қажет.'),
    'Задание не ожидает проверки': ('This task is not awaiting review.', 'Бұл тапсырма тексеруді күтуде емес.'),
    'Свой результат проверять нельзя': ('You cannot review your own result.', 'Өз нәтижеңізді тексере алмайсыз.'),
    'Можно закрыть только свободное задание': ('Only an unclaimed task can be closed.', 'Тек қабылданбаған тапсырманы жабуға болады.'),
    'Участник не найден': ('Member not found.', 'Қатысушы табылмады.'),
    'Эта операция доступна только для другого обычного участника': ('This action is only available for another ordinary member.', 'Бұл әрекет тек басқа қарапайым қатысушыға қатысты қолжетімді.'),
    'Выберите другого участника': ('Choose another member.', 'Басқа қатысушыны таңдаңыз.'),
    'Слишком много попыток. Подождите минуту.': ('Too many attempts. Please wait a minute.', 'Әрекет саны тым көп. Бір минут күтіңіз.'),
    'Войдите в аккаунт': ('Sign in to your account.', 'Аккаунтыңызға кіріңіз.'),
    'Сессия изменилась. Обновите страницу и повторите действие.': ('Your session has changed. Refresh the page and try again.', 'Сессияңыз өзгерді. Бетті жаңартып, әрекетті қайталаңыз.'),
    'Нужны права модератора': ('Moderator access is required.', 'Модератор құқығы қажет.'),
    'Нужны права основателя': ('Founder access is required.', 'Негізін қалаушы құқығы қажет.'),
    'Новые обмены временно ограничены. Обратитесь к модератору.': ('New exchanges are temporarily restricted. Contact a moderator.', 'Жаңа алмасуларға уақытша шектеу қойылған. Модераторға хабарласыңыз.'),
    'Этот идентификатор уже использован для другого действия': ('This request identifier has already been used for a different action.', 'Бұл сұрау идентификаторы басқа әрекет үшін қолданылған.'),
    'Сумма должна быть в пределах зарезервированной стоимости': ('The amount must be within the reserved price.', 'Сома резервтелген құннан аспауы керек.'),
    'Резерв требует проверки администратором': ('An administrator needs to check this reserve.', 'Бұл резервті әкімші тексеруі керек.'),
    'Обеспечение фонда требует проверки': ('The fund backing needs to be checked.', 'Қордың қамтамасыз етуін тексеру қажет.'),
    'Проверьте адрес почты': ('Enter a valid email address.', 'Дұрыс электрондық пошта мекенжайын енгізіңіз.'),
    'Добавьте обычную ссылку http или https без пароля': ('Use an HTTP or HTTPS link without embedded credentials.', 'Ішінде құпиясөзі жоқ HTTP немесе HTTPS сілтемесін енгізіңіз.'),
    'Укажите время с часовым поясом': ('Include a time zone with the date and time.', 'Күн мен уақыттың сағат белдеуін көрсетіңіз.'),
    'Продолжительность должна быть от 15 до 480 минут с шагом 15 минут': ('Duration must be 15–480 minutes in 15-minute steps.', 'Ұзақтық 15 минуттық қадаммен 15–480 минут болуы керек.'),
    'Оценки нагрузки должны быть от 0 до 2': ('Workload scores must be between 0 and 2.', 'Жүктеме бағасы 0 мен 2 аралығында болуы керек.'),
    'ИИ ещё не настроен. Укажите ключ и модель Claude на сервере.': ('AI is not configured yet. Set the Claude key and model on the server.', 'ЖИ әлі бапталмаған. Серверде Claude кілті мен моделін орнатыңыз.'),
    'Предыдущий запрос ещё выполняется. Дождитесь ответа.': ('Your previous request is still running. Wait for its response.', 'Алдыңғы сұрауыңыз әлі орындалып жатыр. Жауабын күтіңіз.'),
    'Слишком много обращений к ИИ. Повторите через минуту.': ('Too many AI requests. Try again in a minute.', 'ЖИ сұраулары тым көп. Бір минуттан кейін қайталаңыз.'),
    'ИИ сейчас занят. Повторите через несколько секунд.': ('AI is busy. Try again in a few seconds.', 'ЖИ қазір бос емес. Бірнеше секундтан кейін қайталаңыз.'),
    'Ключ Claude отклонён. Администратору нужно проверить настройку API.': ('Claude rejected the API key. An administrator needs to check the configuration.', 'Claude API кілтін қабылдамады. Әкімші баптауларды тексеруі керек.'),
    'Claude временно ограничил запросы. Попробуйте позже.': ('Claude has temporarily limited requests. Try again later.', 'Claude сұрауларға уақытша шектеу қойды. Кейінірек қайталаңыз.'),
    'Claude не успел ответить. Попробуйте ещё раз.': ('Claude did not respond in time. Please try again.', 'Claude уақытында жауап бермеді. Қайталап көріңіз.'),
    'Нет связи с Claude. Проверьте подключение сервера.': ('Cannot connect to Claude. Check the server connection.', 'Claude қызметіне қосылу мүмкін емес. Сервер байланысын тексеріңіз.'),
    'Claude не смог обработать запрос. Проверьте модель и доступ к API.': ('Claude could not process the request. Check the model and API access.', 'Claude сұрауды өңдей алмады. Модель мен API қолжетімділігін тексеріңіз.'),
    'В запросе слишком много условий. Уточните одну ближайшую цель.': ('The request has too many conditions. Focus on one immediate goal.', 'Сұрауда шарт тым көп. Ең жақын бір мақсатты нақтылаңыз.'),
    'План оказался слишком сложным. Уточните одну ближайшую цель.': ('The plan is too complex. Focus on one immediate goal.', 'Жоспар тым күрделі. Ең жақын бір мақсатты нақтылаңыз.'),
    'Не удалось проверить план. Уточните цель и попробуйте ещё раз.': ('The plan could not be verified. Clarify your goal and try again.', 'Жоспарды тексеру мүмкін болмады. Мақсатыңызды нақтылап, қайталаңыз.'),
    'Действия аккаунта приостановлены. Обратитесь к модератору.': ('Account actions are suspended. Contact a moderator.', 'Аккаунт әрекеттері тоқтатылған. Модераторға хабарласыңыз.'),
    'Не удалось проверить предложенную оценку. Попробуйте уточнить описание.': ('The proposed quote could not be verified. Try clarifying the description.', 'Ұсынылған бағаны тексеру мүмкін болмады. Сипаттаманы нақтылап көріңіз.'),
    'Предложение одобрено модератором. Навыки требуют отдельной проверки.': ('A moderator approved the offer. Skills still require separate verification.', 'Ұсынысты модератор мақұлдаған. Дағдылар бөлек тексеруді қажет етеді.'),
    'Завершение и подтверждение двух разных основателей': ('Completion and approval by two distinct founders', 'Орындау және екі бөлек негізін қалаушының мақұлдауы'),
    'Найдено услуг': ('Services found', 'Табылған қызметтер'),
    'Найдено заданий': ('Tasks found', 'Табылған тапсырмалар'),
    'Проверены условия услуги': ('Service terms checked', 'Қызмет шарттары тексерілді'),
    'Проверены доступные FH и профиль': ('Available FH and profile checked', 'Қолжетімді FH мен профиль тексерілді'),
    'Для всех предложенных услуг не хватает {amount} FH.': ('You need another {amount} FH for all the proposed services.', 'Барлық ұсынылған қызмет үшін тағы {amount} FH қажет.'),
    'Доход от заданий появится после выполнения и двух подтверждений. Будущие услуги пока не забронированы.': ('Task earnings arrive after completion and two approvals. Future services have not been booked.', 'Тапсырма табысы орындалғаннан және екі рет мақұлданғаннан кейін түседі. Болашақ қызметтер әлі брондалмаған.'),
    'Условия, навыки и время нужно согласовать с исполнителем. План не создаёт бронь и не переводит FH.': ('Agree on scope, skills and timing with the provider. This plan does not book services or transfer FH.', 'Шарттарды, дағдыларды және уақытты орындаушымен келісіңіз. Бұл жоспар қызметті брондамайды және FH аудармайды.'),
    'Проверьте входные поля, доступность и реальные ID. Повторите поиск или укажите ограничение в плане.': ('Check the fields, availability and actual IDs. Search again or state the limitation in the plan.', 'Өрістерді, қолжетімділікті және нақты ID мәндерін тексеріңіз. Іздеуді қайталаңыз немесе жоспардағы шектеуді көрсетіңіз.'),
    'Для проверенного ответа вызовите find_offers, затем submit_plan. Текст без структурированного плана не может быть сохранён.': ('Call find_offers and then submit_plan for a verified answer. Text without a structured plan cannot be saved.', 'Тексерілген жауап үшін find_offers, содан кейін submit_plan шақырыңыз. Құрылымды жоспарсыз мәтінді сақтау мүмкін емес.'),
    'Обучение': ('Learning', 'Оқу'),
    'Языки': ('Languages', 'Тілдер'),
    'Дизайн и творчество': ('Design and creativity', 'Дизайн және шығармашылық'),
    'Цифровая помощь': ('Digital help', 'Цифрлық көмек'),
    'Карьера': ('Career', 'Мансап'),
    'Помощь по хозяйству': ('Household help', 'Тұрмыстық көмек'),
    'Готовка': ('Cooking', 'Ас дайындау'),
    'Перевозка и хранение': ('Moving and storage', 'Тасымалдау және сақтау'),
    'Мелкий ремонт': ('Small repairs', 'Шағын жөндеу'),
    'Отдых и самочувствие': ('Rest and wellbeing', 'Демалыс және жай-күй'),
    'Проверьте поле {field}: {message}': ('Check {field}: {message}', '{field} өрісін тексеріңіз: {message}'),
    'Обязательное поле': ('This field is required.', 'Бұл өріс міндетті.'),
    'Лишнее поле не допускается': ('This additional field is not allowed.', 'Бұл қосымша өріске рұқсат жоқ.'),
    'Введите не менее {min_length} символов': ('Enter at least {min_length} characters.', 'Кемінде {min_length} таңба енгізіңіз.'),
    'Введите не более {max_length} символов': ('Enter no more than {max_length} characters.', '{max_length} таңбадан артық енгізбеңіз.'),
    'Введите целое число': ('Enter a whole number.', 'Бүтін сан енгізіңіз.'),
    'Значение должно быть не меньше {ge}': ('The value must be at least {ge}.', 'Мән {ge} шамасынан кем болмауы керек.'),
    'Значение должно быть не больше {le}': ('The value must be at most {le}.', 'Мән {le} шамасынан аспауы керек.'),
    'Значение должно быть кратно {multiple_of}': ('The value must be a multiple of {multiple_of}.', 'Мән {multiple_of} санына еселік болуы керек.'),
    'Выберите допустимое значение': ('Choose a valid value.', 'Рұқсат етілген мәнді таңдаңыз.'),
    'Укажите корректные дату и время': ('Enter a valid date and time.', 'Дұрыс күн мен уақытты енгізіңіз.'),
    'Неверный формат запроса': ('The request format is invalid.', 'Сұрау пішімі қате.'),
    'Проверьте значение': ('Check this value.', 'Бұл мәнді тексеріңіз.'),
    'Not Found': ('Not found.', 'Табылмады.'),
    'Method Not Allowed': ('This request method is not allowed.', 'Бұл сұрау әдісіне рұқсат жоқ.'),
    'Internal Server Error': ('An unexpected error occurred. Please try again.', 'Күтпеген қате орын алды. Қайталап көріңіз.'),
    'Срок выполнения истёк без сдачи результата. Задание снова доступно.': ('The deadline passed without a submission. The task is available again.', 'Нәтиже жіберілмей, орындау мерзімі аяқталды. Тапсырма қайта қолжетімді.'),
    'Исполнитель вернул задание в сообщество': ('The member returned the task to the community.', 'Орындаушы тапсырманы қауымдастыққа қайтарды.'),
    'Стоимость зарезервирована до решения по обмену': ('The price is held until the exchange is settled.', 'Алмасу бойынша шешім шыққанға дейін құны резервке алынды.'),
    'Участник подтвердил начало': ('A participant confirmed the start.', 'Қатысушы басталғанын растады.'),
    'Ожидается подтверждение второго участника': ('Waiting for the other participant’s confirmation.', 'Екінші қатысушының растауы күтілуде.'),
    'Отмена до начала работы': ('Cancelled before work started.', 'Жұмыс басталмай тұрып бас тартылды.'),
    'Запрос не был принят до начала встречи': ('The request was not accepted before the meeting.', 'Кездесу басталғанға дейін сұрау қабылданбады.'),
    'Второе подтверждение не получено в течение 48 часов': ('The second confirmation was not received within 48 hours.', '48 сағат ішінде екінші растау алынбады.'),
    'Срок обмена прошёл; требуется проверить результат и вернуть или перевести резерв': ('The exchange time has passed. The result and held FH need to be reviewed.', 'Алмасу уақыты өтті. Нәтиже мен резервтегі FH мөлшерін тексеру қажет.'),
    'Замечание проверяющего: ': ('Reviewer feedback: ', 'Тексерушінің ескертуі: '),
}

RUSSIAN_DEFAULTS = {'Not Found': 'Не найдено', 'Method Not Allowed': 'Метод запроса не разрешён',
                    'Internal Server Error': 'Произошла ошибка. Повторите действие.'}

FIELD_NAMES = {
    'name': ('name', 'аты', 'имя'), 'email': ('email', 'электрондық пошта', 'почта'),
    'password': ('password', 'құпиясөз', 'пароль'), 'minutes': ('duration', 'ұзақтық', 'продолжительность'),
    'skill': ('skill level', 'дағды деңгейі', 'уровень навыка'), 'mental': ('mental effort', 'ой жүктемесі', 'умственная нагрузка'),
    'physical': ('physical effort', 'дене жүктемесі', 'физическая нагрузка'), 'description': ('description', 'сипаттама', 'описание'),
    'title': ('title', 'атауы', 'название'), 'text': ('text', 'мәтін', 'текст'), 'reason': ('reason', 'себеп', 'причина'),
    'rating': ('rating', 'баға', 'оценка'), 'scheduled_at': ('meeting time', 'кездесу уақыты', 'время встречи'),
    'adult_confirmed': ('age confirmation', 'жасты растау', 'подтверждение возраста'),
    'evidence_url': ('work sample link', 'жұмыс үлгісінің сілтемесі', 'ссылка на пример работы'),
    'provider_fh': ('payment amount', 'төлем сомасы', 'сумма выплаты'), 'goal': ('goal', 'мақсат', 'цель'),
    'skills': ('skills', 'дағдылар', 'навыки'), 'category': ('category', 'санат', 'категория'),
    'city': ('city', 'қала', 'город'), 'evidence': ('evidence', 'дәлел', 'доказательства'),
    'bio': ('about you', 'өзіңіз туралы', 'о себе'), 'availability': ('availability', 'бос уақыт', 'доступное время'),
    'mode': ('meeting format', 'кездесу форматы', 'формат встречи'), 'deadline': ('deadline', 'мерзім', 'срок'),
    'request': ('request', 'сұрау', 'запрос'), 'offer_id': ('offer', 'ұсыныс', 'предложение'),
    'idempotency_key': ('request identifier', 'сұрау идентификаторы', 'идентификатор запроса'),
    'action': ('action', 'әрекет', 'действие'), 'suspended': ('restriction', 'шектеу', 'ограничение'),
    'founder_backed': ('fund pledge', 'қорға үлес', 'вклад в фонд'), 'blocked_id': ('member', 'қатысушы', 'участник'),
    'approve': ('approval', 'мақұлдау', 'одобрение'),
}

SYSTEM_EVENT_TEXT = {
    'requested': 'Стоимость зарезервирована до решения по обмену',
    'start': 'Участник подтвердил начало',
    'complete': 'Ожидается подтверждение второго участника',
}


def event_text(action: str, text: str, actor_id: str | None) -> str:
    return t(text) if actor_id is None or SYSTEM_EVENT_TEXT.get(action) == text else text


def negotiate_language(header: str | None) -> str:
    choices = []
    for index, item in enumerate((header or '').split(',')[:30]):
        parts = item.strip().lower().split(';')
        language = parts[0].split('-')[0]
        quality = 1.0
        for parameter in parts[1:]:
            if parameter.strip().startswith('q='):
                try:
                    quality = float(parameter.strip()[2:])
                except ValueError:
                    quality = 0
        if language == '*':
            language = 'en'
        if language in SUPPORTED_LANGUAGES and 0 < quality <= 1:
            choices.append((quality, -index, language))
    return max(choices)[2] if choices else 'en'


def t(source: str, language: str | None = None, **values) -> str:
    language = language or current_language.get()
    pair = MESSAGES.get(source)
    if language == 'ru':
        translated = RUSSIAN_DEFAULTS.get(source, source)
    elif pair:
        translated = pair[1 if language == 'kk' else 0]
    else:
        translated = source
    return translated.format(**values) if values else translated


def validation_message(error: dict) -> str:
    kind = error['type']
    context = error.get('ctx', {})
    templates = {
        'missing': 'Обязательное поле', 'extra_forbidden': 'Лишнее поле не допускается',
        'string_too_short': 'Введите не менее {min_length} символов', 'string_too_long': 'Введите не более {max_length} символов',
        'int_parsing': 'Введите целое число', 'int_type': 'Введите целое число', 'int_from_float': 'Введите целое число',
        'greater_than_equal': 'Значение должно быть не меньше {ge}', 'less_than_equal': 'Значение должно быть не больше {le}',
        'multiple_of': 'Значение должно быть кратно {multiple_of}', 'literal_error': 'Выберите допустимое значение',
        'json_invalid': 'Неверный формат запроса', 'string_pattern_mismatch': 'Неверный формат запроса',
    }
    if kind == 'value_error' and str(context.get('error')) in MESSAGES:
        message = t(str(context['error']))
    elif kind.startswith('datetime'):
        message = t('Укажите корректные дату и время')
    else:
        message = t(templates.get(kind, 'Проверьте значение'), **context)
    location = [str(part) for part in error['loc'] if part not in ('body', 'query')]
    field = location[-1] if location else 'request'
    labels = FIELD_NAMES.get(field)
    if labels:
        field = labels[SUPPORTED_LANGUAGES.index(current_language.get())]
    return t('Проверьте поле {field}: {message}', field=field, message=message)
