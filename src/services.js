// Страницы услуг. Ключ s это та же услуга на главной: оттуда берётся название для блока «Другие услуги».
// h1 заголовок, lead строка под ним, work что делаем, faq вопросы и ответы.
const labels = {
  ar: { back: 'الخدمات', workH: 'ماذا نقدّم', faqH: 'أسئلة شائعة', otherH: 'خدمات أخرى' },
  en: { back: 'Services', workH: 'What we do', faqH: 'Common questions', otherH: 'Other services' },
  ru: { back: 'Услуги', workH: 'Что делаем', faqH: 'Частые вопросы', otherH: 'Другие услуги' },
};

const pages = {
  sites: {
    s: 's1',
    ar: {
      title: 'تصميم المواقع والمتاجر الإلكترونية | كيرو KIRO',
      description: 'نصمّم مواقع الشركات والمتاجر الإلكترونية وبوابات العملاء ونبرمجها، بعدّة لغات منها العربية. التصميم والنصوص والشيفرة من فريق واحد، والموقع ملكك.',
      h1: 'تصميم المواقع والمتاجر الإلكترونية',
      lead: 'نبني مواقع يفهم زائرها فورًا ما تقدّمه وكيف يتواصل معك. التصميم والنصوص والشيفرة من فريق واحد.',
      work: [
        ['موقع للشركة', 'الخدمات والأعمال وبيانات التواصل.'],
        ['متجر إلكتروني', 'قائمة المنتجات والسلة والدفع والتوصيل.'],
        ['بوابة للعملاء', 'الطلبات والمستندات والسجلّ في مكان واحد.'],
        ['عدّة لغات', 'منها العربية بكتابتها من اليمين إلى اليسار.'],
      ],
      faq: [
        ['كم يستغرق بناء الموقع؟', 'يعتمد ذلك على عدد الصفحات والوظائف. نحدّد المدة بعد النقاش وقبل بدء العمل.'],
        ['ما المطلوب منّي؟', 'أن تحدّثنا عن عملك وعملائك. إن كان لديك شعار وصور ونصوص فأرسلها، وما ينقص نجهّزه نحن.'],
        ['من يملك الموقع؟', 'أنت. عند التسليم تستلم الشيفرة والتوثيق وكل الحسابات.'],
        ['هل سيكون الموقع مريحًا على الجوال؟', 'نعم، نختبره على أحجام مختلفة من الشاشات.'],
      ],
    },
    en: {
      title: 'Website and online store development | KIRO',
      description: 'We design and build company websites, online stores and client portals in several languages, including Arabic. One team does it all, and the site is yours.',
      h1: 'Website and online store development',
      lead: 'We build websites that make it clear at once what you do and how to reach you. One team handles the design, the copy and the code.',
      work: [
        ['Company website', 'Services, work and contact details.'],
        ['Online store', 'Catalogue, cart, payment and delivery.'],
        ['Client portal', 'Orders, documents and history in one place.'],
        ['Several languages', 'Including Arabic, written right to left.'],
      ],
      faq: [
        ['How long does a website take?', 'It depends on the number of pages and features. We give you a timeline after we discuss the project and before work begins.'],
        ['What do you need from me?', 'Tell us about your business and your customers. If you have a logo, photos and texts, send them. We will prepare what is missing.'],
        ['Who owns the website?', 'You do. At handover you get the code, the documentation and every account.'],
        ['Will it work well on a phone?', 'Yes, we test it on different screen sizes.'],
      ],
    },
    ru: {
      title: 'Разработка сайтов и интернет-магазинов под ключ | KIRO',
      description: 'Разрабатываем сайты компаний, интернет-магазины и кабинеты клиентов на нескольких языках. Дизайн, тексты и код готовит одна команда, сайт принадлежит вам.',
      h1: 'Разработка сайтов и\u00a0интернет-магазинов',
      lead: 'Делаем сайты, по которым сразу понятно, чем вы занимаетесь и как с вами связаться. Дизайн, тексты и код готовит одна команда.',
      work: [
        ['Сайт компании', 'Услуги, работы, контакты.'],
        ['Интернет-магазин', 'Каталог, корзина, оплата и доставка.'],
        ['Кабинет клиента', 'Заказы, документы и история в одном месте.'],
        ['Несколько языков', 'Включая арабский с письмом справа налево.'],
      ],
      faq: [
        ['Сколько времени занимает сайт?', 'Зависит от числа страниц и функций. Срок называем после обсуждения, до начала работы.'],
        ['Что нужно от меня?', 'Рассказать о бизнесе и клиентах. Если есть логотип, фото и тексты, пришлите. Чего нет, подготовим.'],
        ['Кому принадлежит сайт?', 'Вам. При сдаче вы получаете код, документацию и все доступы.'],
        ['Сайт будет удобен на телефоне?', 'Да, проверяем его на разных размерах экрана.'],
      ],
    },
  },
  apps: {
    s: 's8',
    ar: {
      title: 'تطوير تطبيقات الجوال لآيفون وأندرويد | كيرو KIRO',
      description: 'نطوّر تطبيقًا واحدًا يعمل على آيفون وأندرويد: تصميم الشاشات والبرمجة ولوحة الإدارة والنشر في App Store وGoogle Play، ونبقى معك بعد الإطلاق.',
      h1: 'تطوير تطبيقات الجوال',
      lead: 'تطبيق واحد لآيفون وأندرويد: من أول شاشة حتى النشر في App Store وGoogle Play.',
      work: [
        ['تصميم الشاشات', 'ترى التطبيق قبل بدء البرمجة.'],
        ['التطبيق', 'يعمل على آيفون وأندرويد.'],
        ['لوحة إدارة', 'تعدّل الطلبات والعملاء والمحتوى بنفسك.'],
        ['النشر', 'في متاجر التطبيقات.'],
      ],
      faq: [
        ['هل أحتاج إلى تطبيقين مختلفين؟', 'غالبًا لا. تطوير واحد يعمل على النظامين، فيصبح التحديث أسهل أيضًا.'],
        ['هل أحتاج إلى تطبيق فعلًا؟', 'ليس دائمًا. إن كان عملاؤك يزورونك نادرًا فقد يكفي موقع، وسنقول لك ذلك بصراحة.'],
        ['من ينشر التطبيق؟', 'نجهّزه نحن ونرسله، أمّا الحسابات في المتاجر فتُسجَّل باسمك.'],
        ['ماذا بعد الإطلاق؟', 'نتابع عمله ونصلحه ونطوّره ما دمت تحتاج إلينا.'],
      ],
    },
    en: {
      title: 'Mobile app development for iPhone and Android | KIRO',
      description: 'We develop one app for iPhone and Android: screen design, development, an admin panel and release in the App Store and Google Play, with support after launch.',
      h1: 'Mobile app development',
      lead: 'One app for iPhone and Android, from the first screen to its release in the App Store and Google Play.',
      work: [
        ['Screen design', 'You see the app before development begins.'],
        ['The app', 'It runs on iPhone and Android.'],
        ['Admin panel', 'You manage orders, customers and content yourself.'],
        ['Release', 'In the app stores.'],
      ],
      faq: [
        ['Do I need two separate apps?', 'Usually not. One build works on both systems, which also makes updates simpler.'],
        ['Do I really need an app?', 'Not always. If customers visit rarely, a website may be enough. We will tell you so honestly.'],
        ['Who publishes the app?', 'We prepare and submit it. The store accounts are registered in your name.'],
        ['What happens after launch?', 'We monitor, fix and improve the app for as long as you need us.'],
      ],
    },
    ru: {
      title: 'Разработка мобильных приложений для iPhone и Android | KIRO',
      description: 'Разрабатываем одно приложение для iPhone и Android: дизайн экранов, код, панель управления, публикация в App Store и Google Play, поддержка после запуска.',
      h1: 'Разработка мобильных приложений',
      lead: 'Одно приложение для iPhone и\u00a0Android: от первого экрана до публикации в App\u00a0Store и\u00a0Google\u00a0Play.',
      work: [
        ['Дизайн экранов', 'Вы видите приложение до начала разработки.'],
        ['Приложение', 'Работает на iPhone и Android.'],
        ['Панель управления', 'Заказы, клиентов и содержимое меняете сами.'],
        ['Публикация', 'В магазинах приложений.'],
      ],
      faq: [
        ['Нужны два разных приложения?', 'Обычно нет. Одна разработка работает на обеих системах, поэтому и обновлять проще.'],
        ['Мне точно нужно приложение?', 'Не всегда. Если клиенты заходят редко, сайта может хватить. Скажем об этом честно.'],
        ['Кто публикует приложение?', 'Мы готовим и отправляем его, а аккаунты в магазинах оформляются на вас.'],
        ['Что после запуска?', 'Следим за работой, исправляем и развиваем столько, сколько вам нужно.'],
      ],
    },
  },
  chatbots: {
    s: 's2',
    ar: {
      title: 'شات بوت بالذكاء الاصطناعي للموقع وواتساب | كيرو KIRO',
      description: 'نبني شات بوت بالذكاء الاصطناعي يردّ على عملائك في الموقع وواتساب من وثائق شركتك، ويحجز المواعيد ويستقبل الطلبات، ويحوّل المحادثة الصعبة إلى موظف.',
      h1: 'شات بوت بالذكاء الاصطناعي للأعمال',
      lead: 'مساعد يردّ على العملاء في الموقع وواتساب في أي وقت، ويحوّل المحادثة الصعبة إلى موظف.',
      work: [
        ['الردّ على العملاء', 'في الموقع وواتساب.'],
        ['إجابات من وثائقك', 'الخدمات والشروط والقواعد.'],
        ['المواعيد والطلبات', 'مباشرة في جدول مواعيدك أو ملفّك.'],
        ['مساعد للموظفين', 'يجد ما يلزم في المستندات.'],
      ],
      faq: [
        ['وإن لم يعرف البوت الإجابة؟', 'يحوّل المحادثة إلى موظف لديك.'],
        ['هل يمكن أن يخطئ؟', 'نعم، كأي نظام يعمل بالذكاء الاصطناعي. لذلك نختبره على أسئلة عملائك ونحدّد المواضيع التي يجيب عنها.'],
        ['بأي لغات يجيب؟', 'بلغة العميل، ومنها العربية والإنجليزية والروسية.'],
        ['ما المطلوب للبدء؟', 'أسئلة العملاء المتكرّرة والمستندات التي فيها الإجابات.'],
      ],
    },
    en: {
      title: 'AI chatbots for business, websites and WhatsApp | KIRO',
      description: 'We build AI chatbots that answer customers on your website and WhatsApp from your documents, take bookings and requests, and hand hard cases to a person.',
      h1: 'AI chatbots for business',
      lead: 'An assistant that answers customers on your website and WhatsApp at any hour and hands difficult conversations to a person.',
      work: [
        ['Customer replies', 'On your website and WhatsApp.'],
        ['Answers from your documents', 'Services, terms and rules.'],
        ['Bookings and requests', 'Straight into your calendar or spreadsheet.'],
        ['Staff assistant', 'Finds what is needed in your documents.'],
      ],
      faq: [
        ['What if the bot does not know the answer?', 'It passes the conversation to a member of your team.'],
        ['Can it make mistakes?', 'Yes, like any AI system. That is why we test it on your customers’ questions and limit the topics it answers.'],
        ['Which languages does it speak?', 'The customer’s language, including English, Arabic and Russian.'],
        ['What do you need to start?', 'Your customers’ common questions and the documents that answer them.'],
      ],
    },
    ru: {
      title: 'Чат-боты с ИИ для бизнеса, сайта и WhatsApp | KIRO',
      description: 'Создаём чат-ботов с ИИ: отвечают клиентам на сайте и в WhatsApp по вашим документам, записывают на приём, принимают заявки и передают сложное человеку.',
      h1: 'Чат-боты с\u00a0ИИ для бизнеса',
      lead: 'Помощник отвечает клиентам на сайте и в\u00a0WhatsApp в любое время, а сложный разговор передаёт человеку.',
      work: [
        ['Ответы клиентам', 'На сайте и в WhatsApp.'],
        ['Ответы по вашим документам', 'Услуги, условия, правила.'],
        ['Запись и заявки', 'Сразу в ваше расписание или таблицу.'],
        ['Помощник для сотрудников', 'Находит нужное в документах.'],
      ],
      faq: [
        ['А если бот не знает ответа?', 'Он передаст разговор вашему сотруднику.'],
        ['Может ли он ошибиться?', 'Да, как любая система с ИИ. Поэтому проверяем его на вопросах ваших клиентов и ограничиваем темы, на которые он отвечает.'],
        ['На каких языках он отвечает?', 'На языке клиента, в том числе на русском, английском и арабском.'],
        ['Что нужно для начала?', 'Частые вопросы клиентов и документы с ответами.'],
      ],
    },
  },
  automation: {
    s: 's3',
    ar: {
      title: 'أتمتة الأعمال: الطلبات والفواتير والتقارير | كيرو KIRO',
      description: 'نؤتمت معالجة الطلبات والفواتير، ونربط نظام العملاء والبريد والجداول، ونرسل التقارير في موعدها، وننقل البيانات بين الأنظمة. القرار يبقى لك.',
      h1: 'أتمتة الأعمال',
      lead: 'النظام يعالج الطلبات والفواتير والتقارير، ويبقى القرار لك.',
      work: [
        ['الطلبات والفواتير', 'تُعالَج من دون إدخال يدوي.'],
        ['ربط نظام العملاء والبريد والجداول', 'لا حاجة إلى نقل البيانات يدويًا.'],
        ['التقارير', 'تصل في موعدها.'],
        ['نقل البيانات', 'من الأنظمة القديمة إلى الجديدة.'],
      ],
      faq: [
        ['من أين نبدأ؟', 'من مهمة واحدة تتكرّر كل يوم وتأخذ أكثر الوقت.'],
        ['هل سنضطر إلى تغيير برامجنا؟', 'ليس بالضرورة. ننظر أولًا هل يمكن ربط ما تستخدمونه الآن.'],
        ['من سيتابع النظام؟', 'نحن، ما دمت تحتاج إلينا. التوثيق والحسابات تبقى لديك.'],
        ['هل يحلّ النظام محلّ الموظفين؟', 'يتولّى العمل المتكرّر، أمّا القرارات فيتّخذها الناس.'],
      ],
    },
    en: {
      title: 'Business automation: requests, invoices, reports | KIRO',
      description: 'We automate requests and invoices, connect your CRM, email and spreadsheets, send reports on schedule and move data between systems. Decisions stay with you.',
      h1: 'Business automation',
      lead: 'The system handles requests, invoices and reports. The decisions stay with you.',
      work: [
        ['Requests and invoices', 'Processed without manual entry.'],
        ['CRM, email and spreadsheets linked', 'No more moving data by hand.'],
        ['Reports', 'They arrive on schedule.'],
        ['Data transfer', 'From old systems to new ones.'],
      ],
      faq: [
        ['Where do we start?', 'With one task that repeats every day and takes the most time.'],
        ['Will we have to change our software?', 'Not necessarily. First we check whether we can connect what you already use.'],
        ['Who will look after the system?', 'We will, for as long as you need us. The documentation and accounts stay with you.'],
        ['Will it replace our staff?', 'It takes over repetitive work. People make the decisions.'],
      ],
    },
    ru: {
      title: 'Автоматизация бизнеса: заявки, счета, отчёты | KIRO',
      description: 'Автоматизируем обработку заявок и счетов, связываем CRM, почту и таблицы, настраиваем отчёты по расписанию, переносим данные. Решения остаются за вами.',
      h1: 'Автоматизация бизнеса',
      lead: 'Заявки, счета и отчёты обрабатывает система. Решения остаются за вами.',
      work: [
        ['Заявки и счета', 'Обрабатываются без ручного ввода.'],
        ['Связь CRM, почты и таблиц', 'Данные не нужно переносить руками.'],
        ['Отчёты', 'Приходят по расписанию.'],
        ['Перенос данных', 'Из старых систем в новые.'],
      ],
      faq: [
        ['С чего начать?', 'С одной задачи, которая повторяется каждый день и отнимает больше всего времени.'],
        ['Придётся менять наши программы?', 'Не обязательно. Сначала смотрим, можно ли связать то, чем вы уже пользуетесь.'],
        ['Кто будет следить за системой?', 'Мы, пока вам это нужно. Документация и доступы остаются у вас.'],
        ['Система заменит сотрудников?', 'Она берёт на себя повторяющуюся работу, а решения принимают люди.'],
      ],
    },
  },
};

module.exports = { labels, pages };
