import os
import secrets
from uuid import NAMESPACE_URL, uuid5

from sqlalchemy import select

from .auth import hash_password
from .models import CommunityTask, Fund, Offer, User
from .pricing import RULE_VERSION, price_units
from .services import FUND_LIMIT_UNITS, backing_units, lock_state


TOPICS = [
    ('learning', 'Python basics', 'Основы Python', 'Python негіздері'),
    ('learning', 'Math problem walkthrough', 'Разбор задачи по математике', 'Математика есебін түсіндіру'),
    ('learning', 'Study plan', 'Учебный план', 'Оқу жоспары'),
    ('learning', 'Presentation rehearsal', 'Репетиция презентации', 'Презентацияға дайындық'),
    ('languages', 'English conversation', 'Разговорный английский', 'Ағылшынша сөйлесу'),
    ('languages', 'Kazakh conversation', 'Разговорный казахский', 'Қазақша сөйлесу'),
    ('languages', 'Russian writing practice', 'Практика русского письма', 'Орысша жазу жаттығуы'),
    ('languages', 'Pronunciation practice', 'Практика произношения', 'Айтылым жаттығуы'),
    ('creative', 'Portfolio feedback', 'Обратная связь по портфолио', 'Портфолио туралы пікір'),
    ('creative', 'Poster composition', 'Композиция постера', 'Постер композициясы'),
    ('creative', 'Photo editing basics', 'Основы обработки фото', 'Фото өңдеу негіздері'),
    ('creative', 'Storyboarding session', 'Создание раскадровки', 'Кадрлар жоспарын құру'),
    ('digital', 'Website accessibility check', 'Проверка доступности сайта', 'Сайт қолжетімділігін тексеру'),
    ('digital', 'Spreadsheet formulas', 'Формулы электронных таблиц', 'Электрондық кесте формулалары'),
    ('digital', 'Git workflow practice', 'Практика работы с Git', 'Git жұмысын үйрену'),
    ('digital', 'Website bug report', 'Отчёт об ошибках сайта', 'Сайт қателері туралы есеп'),
    ('career', 'Resume feedback', 'Обратная связь по резюме', 'Түйіндеме туралы пікір'),
    ('career', 'Interview rehearsal', 'Репетиция собеседования', 'Сұхбатқа дайындық'),
    ('career', 'Project pitch feedback', 'Обратная связь по питчу', 'Жоба таныстырылымына пікір'),
    ('career', 'Career goals workshop', 'Планирование карьерных целей', 'Мансап мақсаттарын жоспарлау'),
]

DEMO_USER_COUNT = 103
EXPANDED_TOPICS = [
    ('shared-room', 'household', 45, 'public', 'Shared room tidy-up', 'Порядок в общей комнате', 'Ортақ бөлмені жинау', 'Sort a table and two shelves; return items to agreed places.', 'Разобрать стол и две полки, разложить вещи по согласованным местам.', 'Үстел мен екі сөрені реттеп, заттарды келісілген орындарға қою.'),
    ('laundry-fold', 'household', 30, 'public', 'Laundry folding help', 'Помощь со складыванием белья', 'Киімді бүктеуге көмек', 'Fold one clean laundry basket at a shared laundry area.', 'Сложить одну корзину чистого белья в общей прачечной.', 'Ортақ кір жуатын орында бір себет таза киімді бүктеу.'),
    ('clothes-sort', 'household', 45, 'public', 'Clothing donation sorting', 'Сортировка одежды для передачи', 'Берілетін киімді сұрыптау', 'Sort up to twenty clean items and label donation bags.', 'Разобрать до двадцати чистых вещей и подписать пакеты для передачи.', 'Жиырмаға дейін таза киімді сұрыптап, беру пакеттерін белгілеу.'),
    ('plant-repot', 'household', 30, 'public', 'Small plant repotting', 'Пересадка небольшого растения', 'Шағын өсімдікті қайта отырғызу', 'Repot one small plant using your pot and soil in a shared garden.', 'Пересадить одно небольшое растение с вашим горшком и грунтом в общем саду.', 'Ортақ бақта өз құмыраңыз бен топырағыңызбен бір шағын өсімдікті отырғызу.'),
    ('window-wipe', 'household', 30, 'public', 'Reachable window cleaning', 'Очистка доступного окна', 'Қол жететін терезені тазалау', 'Clean the inside of one reachable window without ladders.', 'Очистить изнутри одно доступное окно без лестниц и высотных работ.', 'Баспалдақсыз бір қол жететін терезенің ішкі бетін тазалау.'),
    ('tool-inventory', 'household', 45, 'public', 'Community tool inventory', 'Учёт инструментов сообщества', 'Ортақ құралдарды түгендеу', 'List and label a box of hand tools without operating them.', 'Составить список и подписать ручные инструменты, не включая оборудование.', 'Бір қорап қол құралын іске қоспай тізімдеп, белгілеп шығу.'),
    ('event-reset', 'household', 60, 'public', 'Small event room reset', 'Уборка комнаты после встречи', 'Кездесуден кейін бөлмені реттеу', 'Collect paper waste and reset lightweight tables after a small meeting.', 'Собрать бумажный мусор и расставить лёгкие столы после небольшой встречи.', 'Шағын кездесуден кейін қағаз қалдықтарын жинап, жеңіл үстелдерді реттеу.'),
    ('vegetable-prep', 'cooking', 45, 'public', 'Vegetable meal preparation', 'Подготовка овощей для ужина', 'Кешкі асқа көкөніс дайындау', 'Wash and cut vegetables for four portions in an agreed shared kitchen.', 'Вымыть и нарезать овощи на четыре порции в согласованной общей кухне.', 'Келісілген ортақ асүйде төрт үлеске көкөніс жуып, турау.'),
    ('soup-workshop', 'cooking', 60, 'public', 'Simple soup workshop', 'Практикум по простому супу', 'Қарапайым сорпа дайындау', 'Cook one pot of vegetable soup together and write down the recipe.', 'Вместе приготовить кастрюлю овощного супа и записать рецепт.', 'Бір қазан көкөніс сорпасын бірге дайындап, рецептін жазу.'),
    ('flatbread-dough', 'cooking', 45, 'public', 'Flatbread dough practice', 'Практика теста для лепёшек', 'Таба нан қамырын үйрену', 'Mix and knead a small dough batch; practise portioning for flatbreads.', 'Замесить небольшую порцию теста и разделить её для лепёшек.', 'Аз мөлшерде қамыр илеп, таба нанға бөліп үйрену.'),
    ('lunchbox-prep', 'cooking', 60, 'public', 'Lunchbox assembly', 'Сборка контейнеров с обедом', 'Түскі ас қораптарын дайындау', 'Pack four lunchboxes from ingredients you provide and label their contents.', 'Собрать четыре обеда из ваших продуктов и подписать состав контейнеров.', 'Өзіңіз берген өнімдерден төрт түскі ас қорабын жинап, құрамын жазу.'),
    ('weekly-menu', 'cooking', 30, 'online', 'Weekly menu and shopping list', 'Меню и список покупок на неделю', 'Апталық мәзір мен сатып алу тізімі', 'Plan five simple meals around your budget and listed ingredient restrictions.', 'Подобрать пять простых блюд по бюджету и указанным ограничениям продуктов.', 'Бюджет пен көрсетілген өнім шектеулеріне сай бес қарапайым ас жоспарлау.'),
    ('recipe-scale', 'cooking', 30, 'online', 'Recipe portion conversion', 'Пересчёт порций в рецепте', 'Рецепт үлестерін қайта есептеу', 'Convert three recipes to a chosen number of portions and make a combined ingredient list.', 'Пересчитать три рецепта на нужное число порций и объединить список ингредиентов.', 'Үш рецептіні қажетті үлес санына есептеп, ортақ өнім тізімін жасау.'),
    ('picnic-pack', 'cooking', 45, 'public', 'Picnic food packing', 'Упаковка еды для пикника', 'Пикникке тағам жинау', 'Pack prepared food for a small picnic with separate labelled containers.', 'Упаковать готовую еду для небольшого пикника в отдельные подписанные контейнеры.', 'Шағын пикникке дайын тағамды бөлек белгіленген ыдыстарға жинау.'),
    ('box-packing', 'moving', 60, 'public', 'Moving box packing', 'Упаковка коробок для переезда', 'Көшуге қораптарды жинау', 'Pack and label up to five boxes, each no heavier than 10 kg.', 'Упаковать и подписать до пяти коробок весом не более 10 кг каждая.', 'Әрқайсысы 10 кг-нан аспайтын бес қорапқа дейін жинап, белгілеу.'),
    ('small-cargo', 'moving', 60, 'public', 'Small cargo transport', 'Перевозка небольшого груза', 'Шағын жүк тасымалдау', 'One local trip for up to three sealed boxes, each under 10 kg; agree vehicle, driver and public handover points first.', 'Одна поездка по городу: до трёх закрытых коробок до 10 кг каждая. Заранее согласовать автомобиль, водителя и общественные точки передачи.', 'Қала ішінде әрқайсысы 10 кг-нан аз үш жабық қорапқа дейін тасу. Көлік, жүргізуші және қоғамдық тапсыру орындары алдын ала келісіледі.'),
    ('luggage-storage', 'moving', 30, 'public', 'Short-term luggage storage handover', 'Передача багажа на краткое хранение', 'Жүкті қысқа сақтауға тапсыру', 'Arrange labelled luggage handover at an agreed staffed public location. FH covers handling time; confirm storage window and access separately.', 'Организовать передачу подписанного багажа в согласованном общественном месте с персоналом. FH учитывают время передачи; срок и доступ согласовать отдельно.', 'Қызметкері бар келісілген қоғамдық жерде белгіленген жүкті тапсыруды ұйымдастыру. FH тапсыру уақытын қамтиды; сақтау мерзімі мен қолжетімділік бөлек келісіледі.'),
    ('moving-inventory', 'moving', 45, 'online', 'Moving inventory spreadsheet', 'Опись вещей для переезда', 'Көшуге заттар тізімі', 'Build a room-by-room inventory for up to fifty items from your list.', 'Составить по комнатам опись до пятидесяти вещей из вашего списка.', 'Өзіңіздің тізіміңіз бойынша елуге дейін затты бөлмелерге бөліп тіркеу.'),
    ('room-unpack', 'moving', 60, 'public', 'Community room unpacking', 'Распаковка вещей в общей комнате', 'Ортақ бөлмеде заттарды ашу', 'Unpack labelled lightweight boxes and place contents on reachable shelves.', 'Распаковать подписанные лёгкие коробки и разложить вещи на доступных полках.', 'Белгіленген жеңіл қораптарды ашып, заттарды қол жететін сөрелерге қою.'),
    ('pickup-route', 'moving', 30, 'online', 'Pickup route planning', 'Планирование маршрута передачи', 'Алып кету бағытын жоспарлау', 'Compare three public pickup points and prepare a timed route checklist.', 'Сравнить три общественные точки передачи и составить маршрут с временными окнами.', 'Үш қоғамдық тапсыру орнын салыстырып, уақыт аралықтары бар маршрут тізімін жасау.'),
    ('crate-check', 'moving', 30, 'public', 'Reusable crate handover', 'Передача многоразовых ящиков', 'Қайта қолданылатын жәшіктерді тапсыру', 'Count and photograph up to ten empty crates and record their return condition.', 'Пересчитать и сфотографировать до десяти пустых ящиков, записать состояние при возврате.', 'Онға дейін бос жәшікті санап, суретке түсіріп, қайтарылғандағы күйін жазу.'),
    ('cabinet-handle', 'repairs', 30, 'public', 'Cabinet handle replacement', 'Замена ручки шкафчика', 'Шкаф тұтқасын ауыстыру', 'Replace one cabinet handle using existing holes and your matching parts.', 'Заменить одну ручку шкафчика по существующим отверстиям вашими подходящими деталями.', 'Дайын тесіктер мен өзіңіз берген сәйкес бөлшектер арқылы бір шкаф тұтқасын ауыстыру.'),
    ('zipper-pull', 'repairs', 30, 'public', 'Zipper pull replacement', 'Замена язычка молнии', 'Сыдырма тілшесін ауыстыру', 'Fit a replacement pull on one otherwise working bag or jacket zipper.', 'Поставить новый язычок на одну исправную молнию сумки или куртки.', 'Сөмке не күртешенің жұмыс істейтін бір сыдырмасына жаңа тілше орнату.'),
    ('button-sewing', 'repairs', 30, 'public', 'Button sewing', 'Пришивание пуговиц', 'Түйме тігу', 'Sew up to four buttons on clean clothing using your matching buttons.', 'Пришить до четырёх ваших подходящих пуговиц на чистую одежду.', 'Таза киімге өзіңіз берген сәйкес төрт түймеге дейін тігу.'),
    ('bike-tube', 'repairs', 45, 'public', 'Bicycle inner-tube patch', 'Заплатка велосипедной камеры', 'Велосипед камерасын жамау', 'Locate and patch one inner-tube puncture at a public repair stand; no brake or frame work.', 'Найти и заклеить один прокол камеры на общественной ремонтной стойке; без ремонта тормозов и рамы.', 'Қоғамдық жөндеу тұғырында камераның бір тесігін тауып жамау; тежегіш пен рама жөнделмейді.'),
    ('cable-organize', 'repairs', 30, 'public', 'Desk cable organisation', 'Порядок в проводах на столе', 'Үстел сымдарын реттеу', 'Label and route loose desk cables while equipment is unplugged; no electrical repairs.', 'Подписать и уложить свободные провода при отключённом оборудовании; без электроремонта.', 'Жабдық тоқтан ажыратылғанда бос үстел сымдарын белгілеп, реттеу; электр жөндеуі жоқ.'),
    ('device-triage', 'repairs', 30, 'online', 'Device issue triage', 'Разбор неисправности устройства', 'Құрылғы ақауын талдау', 'Review symptoms and public manuals; produce a checklist for a repair visit without opening the device.', 'Разобрать симптомы и открытую инструкцию, составить список для мастерской без вскрытия устройства.', 'Белгілер мен ашық нұсқаулықты қарап, құрылғыны ашпай шеберханаға арналған тізім жасау.'),
    ('flatpack-assembly', 'repairs', 60, 'public', 'Small flat-pack assembly', 'Сборка небольшой мебели', 'Шағын жиһазды жинау', 'Assemble a small tabletop organiser from pre-drilled parts; no wall mounting.', 'Собрать небольшой настольный органайзер из деталей с готовыми отверстиями; без крепления к стене.', 'Дайын тесіктері бар бөлшектерден шағын үстел ұйымдастырғышын жинау; қабырғаға бекітілмейді.'),
    ('hand-massage', 'wellbeing', 15, 'public', 'Non-medical hand relaxation massage', 'Немедицинский расслабляющий массаж рук', 'Қолға медициналық емес босаңсыту массажы', 'A gentle adult hand relaxation session at an agreed staffed studio, with explicit consent; no treatment of pain or injury.', 'Мягкий расслабляющий сеанс для рук взрослого в согласованной студии с персоналом и явным согласием; без лечения боли и травм.', 'Қызметкері бар келісілген студияда ересек адамның анық келісімімен қолға жұмсақ босаңсыту сеансы; ауырсыну мен жарақат емделмейді.'),
    ('shoulder-relax', 'wellbeing', 30, 'public', 'Seated shoulder relaxation massage', 'Расслабляющий массаж плеч сидя', 'Отырып иыққа босаңсыту массажы', 'A clothed, seated adult relaxation session with agreed boundaries; no spinal manipulation or therapeutic claims.', 'Расслабляющий сеанс для взрослого сидя и в одежде с согласованными границами; без манипуляций позвоночником и лечебных обещаний.', 'Келісілген шектермен киіммен отырып өтетін ересектерге арналған босаңсыту сеансы; омыртқа манипуляциясы мен емдік уәде жоқ.'),
    ('gentle-stretch', 'wellbeing', 30, 'public', 'Gentle movement break', 'Спокойная двигательная разминка', 'Жеңіл қозғалыс үзілісі', 'A voluntary low-intensity movement break in a public activity room; stop whenever uncomfortable.', 'Добровольная спокойная разминка в общественном зале; можно остановиться при любом дискомфорте.', 'Қоғамдық залда ерікті жеңіл қозғалыс үзілісі; жайсыздық болса кез келген сәтте тоқтауға болады.'),
    ('breathing-break', 'wellbeing', 15, 'online', 'Quiet breathing break', 'Спокойная пауза с дыханием', 'Тыныш тыныс үзілісі', 'Guide a short comfortable pause with normal breathing and optional journaling; no breath holding or medical advice.', 'Провести короткую спокойную паузу с обычным дыханием и записями по желанию; без задержек дыхания и медицинских советов.', 'Қалыпты тыныспен қысқа тыныш үзіліс және қалауыңызша жазба; тынысты ұстау мен медициналық кеңес жоқ.'),
    ('park-walk', 'wellbeing', 45, 'public', 'Public park walking companion', 'Компания для прогулки в парке', 'Саябақта бірге серуендеу', 'An easy-paced adult walk on an agreed public route during daylight; not care or emergency support.', 'Спокойная прогулка для взрослых по согласованному общественному маршруту днём; не уход и не экстренная помощь.', 'Күндіз келісілген қоғамдық бағытта ересектерге арналған жай серуен; күтім не шұғыл көмек қызметі емес.'),
    ('desk-setup', 'wellbeing', 30, 'public', 'Comfortable desk setup', 'Настройка удобного рабочего места', 'Ыңғайлы жұмыс орнын реттеу', 'Help adjust an existing desk, screen and lighting to the user’s preferences in a shared workspace.', 'Помочь настроить стол, экран и освещение по предпочтениям пользователя в общем рабочем пространстве.', 'Ортақ жұмыс орнында үстел, экран және жарықты пайдаланушы қалауына сай реттеуге көмектесу.'),
    ('drawing-break', 'wellbeing', 30, 'public', 'Relaxed drawing break', 'Спокойная пауза для рисования', 'Тыныш сурет салу үзілісі', 'A simple guided drawing session with paper and pencils; no therapy or assessment.', 'Простой совместный сеанс рисования на бумаге карандашами; без терапии и диагностики.', 'Қағаз бен қарындашпен қарапайым бірлескен сурет салу; терапия мен диагностика жоқ.'),
    ('fractions', 'learning', 45, 'online', 'Fractions and percentages practice', 'Практика дробей и процентов', 'Бөлшектер мен пайыздарды жаттықтыру', 'Work through five practice examples and explain each calculation step.', 'Разобрать пять тренировочных примеров и объяснить каждый шаг вычислений.', 'Бес жаттығу мысалын шығарып, әр есептеу қадамын түсіндіру.'),
    ('geometry', 'learning', 60, 'online', 'Geometry diagram walkthrough', 'Разбор чертежей по геометрии', 'Геометрия сызбаларын талдау', 'Draw and discuss three practice problems about angles, areas and triangles.', 'Нарисовать и разобрать три тренировочные задачи об углах, площадях и треугольниках.', 'Бұрыштар, аудандар және үшбұрыштар туралы үш жаттығу есебін сызып талдау.'),
    ('algebra', 'learning', 45, 'online', 'Algebra equations practice', 'Практика алгебраических уравнений', 'Алгебралық теңдеулерді жаттықтыру', 'Practise solving linear equations and checking answers on new examples.', 'Потренироваться решать линейные уравнения и проверять ответы на новых примерах.', 'Жаңа мысалдарда сызықтық теңдеулерді шешіп, жауаптарды тексеруге жаттығу.'),
    ('probability', 'learning', 60, 'online', 'Probability basics with examples', 'Основы вероятности на примерах', 'Ықтималдық негіздерін мысалмен түсіну', 'Explain sample spaces and simple probability using dice and card examples.', 'Объяснить пространство исходов и простую вероятность на примерах кубиков и карт.', 'Сүйек пен карта мысалдарымен нәтижелер кеңістігі мен қарапайым ықтималдықты түсіндіру.'),
    ('math-revision', 'learning', 30, 'online', 'Math revision plan', 'План повторения математики', 'Математиканы қайталау жоспары', 'Identify three weak topics from your practice work and make a seven-day study checklist.', 'Выделить три сложные темы по вашим тренировочным работам и составить план на семь дней.', 'Жаттығу жұмыстарыңыздан үш қиын тақырыпты анықтап, жеті күндік оқу тізімін жасау.'),
]

PRACTICAL_BOUNDARIES = {
    'household': ('Shared or public premises only; no private-home access, ladders, harsh chemicals or hazardous waste.', 'Только общие или общественные помещения; без доступа в частное жильё, лестниц, агрессивной химии и опасных отходов.', 'Тек ортақ не қоғамдық орындар; жеке үйге кіру, баспалдақ, күшті химия және қауіпті қалдықтар жоқ.'),
    'cooking': ('Agree ingredients, allergens, equipment and safe food handling beforehand; no medical diets or food-safety certification claims.', 'Заранее согласовать продукты, аллергены, оборудование и безопасное обращение с едой; без лечебных диет и заявлений о сертификации.', 'Өнімдер, аллергендер, жабдық және тағаммен қауіпсіз жұмыс алдын ала келісіледі; емдік диета не сертификат туралы мәлімдеме жоқ.'),
    'moving': ('Public handover points only; no hazardous goods, valuables, passengers or heavy loads. No insurance or storage-facility verification is claimed.', 'Передача только в общественных точках; без опасных грузов, ценностей, пассажиров и тяжестей. Страхование и проверка склада не заявляются.', 'Тек қоғамдық тапсыру орындары; қауіпті жүк, құнды зат, жолаушы және ауыр салмақ жоқ. Сақтандыру не қойманың тексерілгені мәлімделмейді.'),
    'repairs': ('Use a shared workshop or remote guidance. No mains wiring, gas, structural building work or safety certification.', 'Общая мастерская или удалённый разбор. Без сетевой электропроводки, газа, строительных конструкций и подтверждения безопасности.', 'Ортақ шеберхана не қашықтан түсіндіру. Электр желісі, газ, ғимарат құрылымы және қауіпсіздікті куәландыру жоқ.'),
    'wellbeing': ('Adults only, voluntary consent and agreed public settings. Non-medical service: no diagnosis, rehabilitation or verified-qualification claims.', 'Только взрослые, добровольное согласие и согласованное общественное место. Немедицинская услуга: без диагностики, реабилитации и заявлений о проверенной квалификации.', 'Тек ересектер, ерікті келісім және келісілген қоғамдық орын. Медициналық емес қызмет: диагноз, оңалту және тексерілген біліктілік туралы мәлімдеме жоқ.'),
    'learning': ('Practice and explanation only; no completion of live exams or graded work on another person’s behalf.', 'Только тренировка и объяснение; без сдачи текущих экзаменов и выполнения оцениваемых работ за другого человека.', 'Тек жаттығу мен түсіндіру; басқа адамның орнына ағымдағы емтихан не бағаланатын жұмысты орындау жоқ.'),
}


def identifier(value):
    return str(uuid5(NAMESPACE_URL, 'payitfwd:demo:v1:' + value))


def seed_demo(db):
    lock_state(db)
    password_hash = hash_password(os.environ.get('DEMO_PASSWORD') or secrets.token_urlsafe(40))
    users = []
    for index in range(DEMO_USER_COUNT):
        account_id = identifier(f'user:{index}')
        email = f'founder{index + 1}@demo.payitfwd.invalid' if index < 3 else f'member{index - 2}@demo.payitfwd.invalid'
        existing = db.get(User, account_id)
        if existing is None:
            if db.scalar(select(User.id).where(User.email == email)):
                return
            existing = User(id=account_id, name=f'DEMO · {"Founder" if index < 3 else "Member"} {index + 1:02}',
                email=email, password_hash=password_hash, role='founder' if index < 3 else 'member',
                bio='DEMO: synthetic hackathon test account, not a real member or verified specialist.',
                skills=('DEMO: sample learning, language, design and digital skills. Not verified.' if index < 33
                        else 'DEMO: self-declared practical, household, cooking, moving, repair and learning services. Not verified.'), city='Astana')
            db.add(existing)
        users.append(existing)
    db.flush()
    for index in range(3):
        pledge_id = identifier(f'pledge:{index}')
        if db.get(Offer, pledge_id) is None and users[index].role == 'founder':
            units = price_units(480, 2, 2, 0)
            db.add(Offer(id=pledge_id, provider_id=users[index].id, title=f'DEMO · Founder service pledge {index + 1}',
                description='DEMO: simulated founder commitment to provide an eight-hour digital project workshop. This is test backing, not a real-world guarantee.',
                category='digital', minutes=480, skill=2, mental=2, physical=0, price_units=units,
                rule_version=RULE_VERSION, status='approved', mode='online', founder_backed=True,
                pledge_remaining_units=units, reviewed_by=users[(index + 1) % 3].id,
                moderation_reason='DEMO: simulated independent approval for hackathon evaluation.'))
    for index in range(60):
        topic = TOPICS[index % len(TOPICS)]
        language = index // len(TOPICS)
        offer_id = identifier(f'offer:{index}')
        if db.get(Offer, offer_id):
            continue
        minutes = (15, 30, 45, 60)[index % 4]
        descriptions = [
            f'DEMO test offer: {topic[1]}. A focused online session with a short written summary. Bring one specific question or public work sample. No credentials or guarantees. Synthetic listing for hackathon testing.',
            f'DEMO тестовое предложение: {topic[2]}. Онлайн-встреча с кратким письменным итогом. Подготовьте один вопрос или открытый пример работы. Без паролей и гарантий. Это учебные данные для хакатона.',
            f'DEMO сынақ ұсынысы: {topic[3]}. Қысқа жазбаша қорытындысы бар онлайн кездесу. Бір сұрақ немесе ашық жұмыс үлгісін дайындаңыз. Құпиясөздер мен кепілдіктер жоқ. Хакатонға арналған жасанды деректер.',
        ]
        db.add(Offer(id=offer_id, provider_id=users[3 + index % 30].id, title='DEMO · ' + topic[language + 1],
            description=descriptions[language], category=topic[0], minutes=minutes, skill=1, mental=1,
            physical=0, price_units=price_units(minutes, 1, 1, 0), rule_version=RULE_VERSION,
            status='approved', mode='online', city='Astana', availability='DEMO: agree on a time before booking.',
            reviewed_by=users[index % 3].id, moderation_reason='DEMO: simulated moderator approval.'))
    for index, topic in enumerate(EXPANDED_TOPICS):
        slug, category, minutes, mode = topic[:4]
        skill = 0 if category in ('household', 'moving') else 1
        mental = 0 if category in ('household', 'wellbeing') else 1
        physical = 1 if mode == 'public' else 0
        for language, language_id in enumerate(('en', 'ru', 'kk')):
            offer_id = identifier(f'expanded:{slug}:{language_id}')
            if db.get(Offer, offer_id):
                continue
            marker = ('DEMO: synthetic test service; no real provider or verified credentials.',
                      'DEMO: искусственная тестовая услуга; реальный исполнитель и квалификация не подтверждены.',
                      'DEMO: жасанды сынақ қызметі; нақты орындаушы мен біліктілік расталмаған.')[language]
            description = f'{marker}\n\n{topic[7 + language]}\n\n{PRACTICAL_BOUNDARIES[category][language]}'
            provider = users[33 + (index * 3 + language) % (DEMO_USER_COUNT - 33)]
            db.add(Offer(id=offer_id, provider_id=provider.id, title='DEMO · ' + topic[4 + language],
                description=description, category=category, minutes=minutes, skill=skill, mental=mental,
                physical=physical, price_units=price_units(minutes, skill, mental, physical), rule_version=RULE_VERSION,
                status='approved', mode=mode, city='Astana' if mode == 'public' else '',
                availability=('DEMO: agree time and public meeting point before booking.',
                              'DEMO: до бронирования согласуйте время и общественное место.',
                              'DEMO: брондау алдында уақыт пен қоғамдық орынды келісіңіз.')[language],
                reviewed_by=users[index % 3].id, moderation_reason='DEMO: simulated review; identities, skills and premises are not verified.'))
    db.flush()
    fund = db.get(Fund, 1)
    for index in range(24):
        task_id = identifier(f'task:{index}')
        if db.get(CommunityTask, task_id):
            continue
        units = price_units(30, 0, 0, 0)
        if fund.reserved_units + units - fund.balance_units > min(FUND_LIMIT_UNITS, backing_units(db)):
            break
        topic = TOPICS[index % len(TOPICS)]
        db.add(CommunityTask(id=task_id, creator_id=users[index % 3].id,
            title=f'DEMO · Community resource: {topic[1]}',
            description=f'DEMO test task. Prepare a concise beginner checklist about {topic[1].lower()}, with three useful public resources and a short accessibility check. Synthetic task; rewards require actual submission and two founder approvals inside this demo.',
            minutes=30, skill=0, mental=0, physical=0, price_units=units, status='open'))
        fund.reserved_units += units
        db.flush()
    refresh_demo_presentation(db)


def refresh_demo_presentation(db):
    """Update known fixture IDs only; preserve account state and member-edited text."""
    lock_state(db)
    changed = 0
    for index in range(DEMO_USER_COUNT):
        user = db.get(User, identifier(f'user:{index}'))
        expected = f'DEMO · {"Founder" if index < 3 else "Member"} {index + 1:02}'
        if user and user.name == expected:
            user.name = expected.removeprefix('DEMO · ')
            changed += 1
    offer_keys = [f'offer:{index}' for index in range(60)] + [f'pledge:{index}' for index in range(3)]
    offer_keys += [f'expanded:{topic[0]}:{language}' for topic in EXPANDED_TOPICS for language in ('en', 'ru', 'kk')]
    for key in offer_keys:
        offer = db.get(Offer, identifier(key))
        if not offer:
            continue
        if offer.title.startswith('DEMO · '):
            offer.title = offer.title.removeprefix('DEMO · ')
            changed += 1
        prefixes = ('DEMO test offer: ', 'DEMO тестовое предложение: ', 'DEMO сынақ ұсынысы: ')
        for prefix in prefixes:
            if offer.description.startswith(prefix):
                offer.description = offer.description.removeprefix(prefix)
                changed += 1
        markers = ('DEMO: synthetic test service; no real provider or verified credentials.',
                   'DEMO: искусственная тестовая услуга; реальный исполнитель и квалификация не подтверждены.',
                   'DEMO: жасанды сынақ қызметі; нақты орындаушы мен біліктілік расталмаған.')
        for marker in markers:
            if offer.description.startswith(marker + '\n\n'):
                offer.description = offer.description.removeprefix(marker + '\n\n') + '\n\n' + marker
                changed += 1
    for index in range(24):
        task = db.get(CommunityTask, identifier(f'task:{index}'))
        if not task:
            continue
        if task.title.startswith('DEMO · '):
            task.title = task.title.removeprefix('DEMO · ')
            changed += 1
        if task.description.startswith('DEMO test task. '):
            task.description = task.description.removeprefix('DEMO test task. ')
            changed += 1
    return changed
