import { CutsceneStep, DialogueNode, FailEvent } from '../types/game';

export const OPENING_CUTSCENE: CutsceneStep[] = [
  {
    id: 'intro_1',
    speaker: 'narrator',
    speakerName: 'Оповідач',
    text: 'Ніч. Містечко накрив тотальний блекаут. І саме цієї миті з кухні зник стратегічний об’єкт — чарівний чайник Баби Галі.',
    sfx: 'door',
  },
  {
    id: 'intro_2',
    speaker: 'galya',
    speakerName: 'Баба Галя',
    text: 'Ой лишенько! Чайник поцупили! І хтось шарудів біля сараю! Швиденько збираємо команду — без чаю ніякого порятунку світу не буде!',
    anim: { heroId: 'galya', state: 'surprised' },
  },
];

export const FAIL_EVENTS: Record<string, FailEvent> = {
  fail_electrocution: {
    id: 'fail_electrocution',
    title: 'Коротке замикання зачіски',
    narratorLine:
      'Класична помилка новачка Space Quest: сунути голі руки в іскрящу коробку під час блекауту. Вуса закрутилися в три фази, а ворони на дереві отримали безкоштовний феєрверк.',
    heroReaction: 'Брр-зз-з! Здається, я щойно відчув усю напругу сюжету.',
    bonusFlag: 'fail_pole_seen',
    bonusNotice: 'Порада: спочатку заізолюй коробку синьою ізострічкою.',
  },
  fail_shed_kick: {
    id: 'fail_shed_kick',
    title: 'Операція «Відро на голову»',
    narratorLine:
      'Геній тактики вирішив вибити двері сараю з ноги. Двері не здригнулися, зате з карниза зірвалося старе відро — прямо на голову стратега!',
    heroReaction: 'Ай! Це була не поразка, а тактичний маневр із видобутку... оцього залізного лома!',
    bonusItem: 'crowbar',
    bonusFlag: 'got_crowbar_from_fail',
    bonusNotice: 'Попри провал, з відра випав старий лом — двері тепер точно здадуться!',
  },
  fail_bike_generator: {
    id: 'fail_bike_generator',
    title: 'Велосипедний мегавольт',
    narratorLine:
      'Крутити педалі неізольованого генератора — чудовий спосіб отримати миттєву хімічну завивку. Світло спалахнуло на 0.4 секунди й згасло разом із бровами.',
    heroReaction: 'Кхе-кхе! Схоже, без синьої ізострічки цей велотренажер кусається!',
    bonusFlag: 'fail_bike_seen',
    bonusNotice: 'Застосуй синю ізострічку на генератор, перш ніж крутити педалі.',
  },
  fail_liuda_flyswatter: {
    id: 'fail_liuda_flyswatter',
    title: 'Приборкувачка шпигунів',
    narratorLine:
      'Спроба потягнути Мега-акумулятор із вітрини крамниці «Свічка» закінчилася зустріччю з легендарною мухобійкою продавчині Люди. Шльоп пролунав на три квартали!',
    heroReaction: 'Ай-яй! Її мухобійка б’є швидше за гіперзвукову балалайку!',
    bonusFlag: 'fail_liuda_seen',
    bonusNotice: 'Чесний бартер або чарівний виступ Вінника працюють набагато безпечніше за крадіжку.',
  },
  fail_tower_red_button: {
    id: 'fail_tower_red_button',
    title: 'Аварійне катапультування чайника',
    narratorLine:
      'Тільки Хуйло міг натиснути велику червону кнопку «АВАРІЙНИЙ СКИД» на іскрящому щитку вежі! Підйомник провалився, обсипав усіх золотистими іскрами й викинув Чарівний чайник прямо в руки команди — ще й люк у землю відскочив!',
    heroReaction: 'Оце я називаю «усе йде строго за триденним планом»! Ловіть чайник!',
    bonusItem: 'magic_teapot',
    bonusFlag: 'teapot_rescued',
    bonusNotice: 'Шалений провал спрацював: Чарівний чайник врятовано, а люк на Акт 2 відчинено!',
  },
  fail_collector_frog: {
    id: 'fail_collector_frog',
    title: 'Стрибок у темну невідомість',
    narratorLine:
      'Пхатися в підземний колектор без увімкненого ліхтаря — гарантований плюх у глибоку калюжу! Жаба-філософ задумливо поправила монокль і поставила вам двійку з обережності.',
    heroReaction: 'Бульк! Чому в цьому тунелі калюжа глибша за мої політичні обіцянки?!',
    bonusFlag: 'fail_frog_seen',
    bonusNotice: 'Увімкни Робочий ліхтар кнопкою «Світло: Увімк» або змайструй його в сараї!',
  },
  fail_turnstile_quiz: {
    id: 'fail_turnstile_quiz',
    title: 'Екзамен робота «АнтиЗайчик»',
    narratorLine:
      'Увести пароль «1234» у бойовий турнікет РЕМ було сміливо, але безглуздо. Робот миттєво прочитав лекцію про тарифи на кіловати та катапультував порушника в коридор!',
    heroReaction: 'Ой! Навіть бездушна залізяка просить документи і почуття гумору!',
    bonusFlag: 'fail_turnstile_seen',
    bonusNotice: 'Використай Перепустку РЕМ, приспи Петра або заговори турнікет у ролі Зелі.',
  },
  fail_samovar_overload: {
    id: 'fail_samovar_overload',
    title: 'Перегрів парового генштабу',
    narratorLine:
      'Хтось без підготовки смикнув клапан гігантського Самовар-реактора! Хмара ромашкового пару вистрілила в стелю, зате з технічної шафки випав Золотий запобіжник!',
    heroReaction: 'Пш-ш-ш! Здається, я щойно заварив чай на три райони Києва!',
    bonusItem: 'gold_fuse',
    bonusFlag: 'got_gold_fuse',
    bonusNotice: 'Із шафки випав Золотий запобіжник — приклади його до Пульта розподілу фаз!',
  },
  fail_roof_premature_button: {
    id: 'fail_roof_premature_button',
    title: 'Передчасний запуск батута',
    narratorLine:
      'Не можна тиснути «ТУ САМУ КНОПКУ» на даху, доки Вінник не прожене дронів, Зеля не заговорить замок, а Баба Галя не перекине кабель! Аварійний батут підкинув сміливця до хмар!',
    heroReaction: 'А-а-а! Хто ж знав, що тут справді потрібна командна робота?!',
    bonusFlag: 'fail_roof_seen',
    bonusNotice: 'Спершу виконай завдання Вінника (тарілка), Зелі (рубильник) та Баби Галі (чайник на вежі)!',
  },
};

export const DIALOGUES: Record<string, Record<string, DialogueNode>> = {
  galya_yard: {
    start: {
      id: 'start',
      speaker: 'galya',
      speakerName: 'Баба Галя',
      emotion: 'surprised',
      text: 'Слава богу, ви тут! Поки світло вирубило, хтось прослизнув через двір і поніс мій чарівний чайник. Я ж тільки борщ збиралася гріти!',
      setFlags: ['met_galya'],
      choices: [
        {
          id: 'ask_tracks',
          label: 'Куди вели сліди викрадача?',
          nextNodeId: 'tracks_info',
        },
        {
          id: 'ask_shed',
          label: 'Як відкрити твій сарай?',
          nextNodeId: 'shed_info',
        },
        {
          id: 'ask_pie',
          label: 'Може, у вас знайдеться пиріжок у дорогу?',
          nextNodeId: 'pie_gift',
          condition: { notFlags: ['took_pie'] },
        },
        {
          id: 'villain_joke',
          label: 'Я тут ні при чому, я просто проходив повз...',
          nextNodeId: 'villain_suspicion',
          condition: { heroIs: ['villain'] },
        },
        {
          id: 'bye',
          label: 'Починаємо пошуки!',
          nextNodeId: null,
        },
      ],
    },
    tracks_info: {
      id: 'tracks_info',
      speaker: 'galya',
      speakerName: 'Баба Галя',
      emotion: 'angry',
      text: 'Топ-топ прямо до сараю, наче слон у кирзаках! Там у пилюці ще якась гайка випала, а за тином через хвіртку можна й до крамниці Люди проскочити.',
      nextNodeId: 'start',
    },
    shed_info: {
      id: 'shed_info',
      speaker: 'galya',
      speakerName: 'Баба Галя',
      emotion: 'neutral',
      text: 'Ключ я біля тину в глечиках ховала... Або перемкнися на мене — я той сарай однією лівою відкрию, там знизу потаємний гачок є!',
      nextNodeId: 'start',
    },
    pie_gift: {
      id: 'pie_gift',
      speaker: 'galya',
      speakerName: 'Баба Галя',
      emotion: 'happy',
      text: 'Тримай теплий вишневий пиріжок! Тільки коту його не пхай — Мурчик у нас на дієті з сухої риби.',
      giveItem: 'pie',
      setFlags: ['took_pie'],
      nextNodeId: 'start',
    },
    villain_suspicion: {
      id: 'villain_suspicion',
      speaker: 'galya',
      speakerName: 'Баба Галя',
      emotion: 'angry',
      text: 'Ой, бачу я твій червоний галстук у темряві! Не крути тут папочками — допомагай шукати чайник, інакше знатимеш, де раки зимують!',
      nextNodeId: 'start',
    },
  },

  cat_talk: {
    start: {
      id: 'start',
      speaker: 'cat',
      speakerName: 'Кіт Мурчик',
      emotion: 'scheming',
      text: 'Няв. У темряві я бачу все: і хто вкрав чайник, і де лежить ключ. Але без сухої тараньки моя пам’ять страждає на раптовий блекаут.',
      choices: [
        {
          id: 'give_fish_in_dialogue',
          label: 'Ось тобі суха таранька з криниці!',
          nextNodeId: 'fed_secret',
          condition: { hasItems: ['taranka'], notFlags: ['cat_fed'] },
          removeItem: 'taranka',
          setFlags: ['cat_fed', 'cat_hint_unlocked'],
        },
        {
          id: 'ask_hint',
          label: 'Де мені взяти ту тараньку?',
          nextNodeId: 'fish_clue',
          condition: { notFlags: ['cat_fed'] },
        },
        {
          id: 'repeat_secret',
          label: 'Повтори, що ти бачив!',
          nextNodeId: 'fed_secret',
          condition: { hasFlags: ['cat_fed'] },
        },
        {
          id: 'leave_cat',
          label: 'Гаразд, котику, не заважаю.',
          nextNodeId: null,
        },
      ],
    },
    fish_clue: {
      id: 'fish_clue',
      speaker: 'cat',
      speakerName: 'Кіт Мурчик',
      emotion: 'neutral',
      text: 'Баба Галя підвісила в’язку тараньки прямо на кам’яній криниці праворуч. Дістанеш — розкажу про ключ і таємний сарай.',
      nextNodeId: 'start',
    },
    fed_secret: {
      id: 'fed_secret',
      speaker: 'cat',
      speakerName: 'Кіт Мурчик',
      emotion: 'happy',
      text: 'Мур-р-р! Ключ від сараю блищить між тином і глечиками по центру двору. А далі злодюга побіг через крамницю Люди прямо на Водонапірну вежу!',
      nextNodeId: null,
    },
  },

  liuda_shop: {
    start: {
      id: 'start',
      speaker: 'liuda',
      speakerName: 'Продавчиня Люда',
      emotion: 'neutral',
      text: 'Добрий вечір у хату! Свічки по п’ятдесят, плітки безкоштовно, а Мега-акумулятор у вітрині віддам тільки за дефіцитну запчастину або душевний концерт!',
      choices: [
        {
          id: 'liuda_ask_thief',
          label: 'Хто тут щойно пробігав із чайником?',
          nextNodeId: 'thief_clue',
        },
        {
          id: 'liuda_barter_custom_nut',
          label: 'Тримай супер-імпортну тюнінговану гайку!',
          nextNodeId: 'deal_battery',
          condition: { hasItems: ['custom_nut'], notFlags: ['got_mega_battery'] },
          removeItem: 'custom_nut',
          giveItem: 'mega_battery',
          setFlags: ['got_mega_battery'],
        },
        {
          id: 'liuda_barter_nut',
          label: 'А як щодо добротної залізної гайки М16?',
          nextNodeId: 'deal_battery',
          condition: { hasItems: ['nut'], notFlags: ['got_mega_battery'] },
          removeItem: 'nut',
          giveItem: 'mega_battery',
          setFlags: ['got_mega_battery'],
        },
        {
          id: 'liuda_vynnyk_sing',
          label: 'Людочко, для вас — акапельний хіт про вовчицю!',
          nextNodeId: 'vynnyk_concert',
          condition: { heroIs: ['vynnyk'], notFlags: ['got_mega_battery'] },
          giveItem: 'mega_battery',
          setFlags: ['got_mega_battery'],
        },
        {
          id: 'liuda_zelia_bluff',
          label: 'Людо, видай акумулятор за державною програмою «Світло на Вежі»!',
          nextNodeId: 'zelia_deal',
          condition: { heroIs: ['zelia'], notFlags: ['got_mega_battery'] },
          giveItem: 'mega_battery',
          setFlags: ['got_mega_battery'],
        },
        {
          id: 'liuda_villain_steal',
          label: 'Я забираю цей акумулятор на потреби «спецоперації»!',
          nextNodeId: null,
          condition: { heroIs: ['villain'], notFlags: ['got_mega_battery'] },
          triggerFailId: 'fail_liuda_flyswatter',
        },
        {
          id: 'liuda_bye',
          label: 'Дякую, ми ще озирнемося.',
          nextNodeId: null,
        },
      ],
    },
    thief_clue: {
      id: 'thief_clue',
      speaker: 'liuda',
      speakerName: 'Продавчиня Люда',
      emotion: 'surprised',
      text: 'Промчав хтось переляканий, потягнув чайник на Водонапірну вежу! А там на підйомнику сидить здоровезний голуб-рекетир — без гострого частування або гучної пісні не пустить!',
      nextNodeId: 'start',
    },
    deal_battery: {
      id: 'deal_battery',
      speaker: 'liuda',
      speakerName: 'Продавчиня Люда',
      emotion: 'happy',
      text: 'Оце річ! З такою гайкою я хоч завтра прикручу назад усе вуличне освітлення. Тримай Мега-акумулятор — на вежі він підніме навіть трактор!',
      nextNodeId: null,
    },
    vynnyk_concert: {
      id: 'vynnyk_concert',
      speaker: 'liuda',
      speakerName: 'Продавчиня Люда',
      emotion: 'happy',
      text: 'Ой, Олеже! Серце розтануло швидше за парафінову свічку! Бери той Мега-акумулятор так, і заходь ще на автограф!',
      nextNodeId: null,
    },
    zelia_deal: {
      id: 'zelia_deal',
      speaker: 'liuda',
      speakerName: 'Продавчиня Люда',
      emotion: 'happy',
      text: 'Ну як тобі відмовиш? Тримай Мега-акумулятор під чесне слово — але чайник поверни, бо Галя за борщ усіх з’їсть!',
      nextNodeId: null,
    },
  },

  pigeon_talk: {
    start: {
      id: 'start',
      speaker: 'pigeon',
      speakerName: 'Голуб-рекетир',
      emotion: 'angry',
      text: 'Курлик! Вхід на платформу платний! Або приносьте щось вогняне, або вимітайтеся, поки я не скинув вас із вежі крилом!',
      choices: [
        {
          id: 'pigeon_fiery_pie',
          label: 'Пригоститися авторським перченим пиріжком?',
          nextNodeId: 'chased_by_pie',
          condition: { hasItems: ['fiery_pie'] },
          removeItem: 'fiery_pie',
          setFlags: ['pigeon_chased'],
        },
        {
          id: 'pigeon_zelia_bluff',
          label: 'Колего, вас викликають до Київської міської адміністрації на перевірку зерна!',
          nextNodeId: 'chased_by_zelia',
          condition: { heroIs: ['zelia'] },
          setFlags: ['pigeon_chased'],
        },
        {
          id: 'pigeon_vynnyk_sing',
          label: 'Слухай же золотий шлягер прямо в ухо!',
          nextNodeId: 'chased_by_song',
          condition: { heroIs: ['vynnyk'] },
          setFlags: ['pigeon_chased'],
        },
        {
          id: 'pigeon_bye',
          label: 'Ще побачимося, пернатий рекетире.',
          nextNodeId: null,
        },
      ],
    },
    chased_by_pie: {
      id: 'chased_by_pie',
      speaker: 'pigeon',
      speakerName: 'Голуб-рекетир',
      emotion: 'surprised',
      text: 'КЛЮВ! Ой мамо, чому він такий ПЕРЧЕНИЙ?! Рятуйте, я полетів у Чорне море остуджуватися! Курлииик!',
      nextNodeId: null,
    },
    chased_by_zelia: {
      id: 'chased_by_zelia',
      speaker: 'pigeon',
      speakerName: 'Голуб-рекетир',
      emotion: 'surprised',
      text: 'Перевірка зерна?! Ні, в мене всі довідки в іншому гнізді! Я полетів подавати декларацію!',
      nextNodeId: null,
    },
    chased_by_song: {
      id: 'chased_by_song',
      speaker: 'pigeon',
      speakerName: 'Голуб-рекетир',
      emotion: 'surprised',
      text: 'А-а-а! Мої перетинки не витримують стільки романтики! Відлітаю на далекі дахи!',
      nextNodeId: null,
    },
  },

  galya_victory: {
    start: {
      id: 'start',
      speaker: 'galya',
      speakerName: 'Баба Галя',
      emotion: 'surprised',
      text: 'Ой лишенько, придивіться! Цей чайник з вежі — бутафорська копія! Усередині записка: «Справжній Чарівний Чайник гріє Самовар-реактор у підземному бункері Києва!» Акт 1 завершено — час спускатися в люк біля вежі!',
      setFlags: ['act1_complete', 'episode_1_reported', 'manhole_unlocked'],
      choices: [
        {
          id: 'show_act1_finale',
          label: 'Підбити підсумки Акта 1 і перейти до Акта 2',
          nextNodeId: null,
          setFlags: ['open_finale_modal'],
        },
      ],
    },
  },

  // --- ACT 2 DIALOGUES ---
  frog_talk: {
    start: {
      id: 'start',
      speaker: 'frog',
      speakerName: 'Жаба-філософ',
      emotion: 'neutral',
      text: 'Ква-а-а... Світло — це лише ілюзія, але в темряві дуже незручно шукати магнітні картки. Бачу, ви теж за чайником?',
      choices: [
        {
          id: 'frog_ask_card',
          label: 'Як дістати синю картку з-під металевої решітки?',
          nextNodeId: 'card_hint',
        },
        {
          id: 'frog_ask_wall',
          label: 'Що означають цифри «49 → 21 → 7» на цегляній стіні?',
          nextNodeId: 'wall_hint',
        },
        {
          id: 'frog_vynnyk',
          label: 'А ви слухаєте мої пісні тут під землею?',
          nextNodeId: 'vynnyk_reply',
          condition: { heroIs: ['vynnyk'] },
        },
        {
          id: 'frog_bye',
          label: 'Дякую за мудрість, пані Жабо.',
          nextNodeId: null,
        },
      ],
    },
    card_hint: {
      id: 'card_hint',
      speaker: 'frog',
      speakerName: 'Жаба-філософ',
      emotion: 'scheming',
      text: 'Зроби Ласо-кішку з мотузки й гайки, підчепи решітку ломом або заспівай так, щоб заіржавілі петлі самі розсипалися!',
      nextNodeId: 'start',
    },
    wall_hint: {
      id: 'wall_hint',
      speaker: 'frog',
      speakerName: 'Жаба-філософ',
      emotion: 'happy',
      text: 'Це нагадування для диверсантів, які забувають паролі: втричі менше щоразу! Спершу 49, потім 21, потім 7 — тримайте це для бронедверей і пульта бункера.',
      setFlags: ['collector_code_seen'],
      nextNodeId: 'start',
    },
    vynnyk_reply: {
      id: 'vynnyk_reply',
      speaker: 'frog',
      speakerName: 'Жаба-філософ',
      emotion: 'happy',
      text: 'Ква-браво! Під час кожного концерту в тунелі навіть каналізаційні труби підспівують басом.',
      nextNodeId: 'start',
    },
  },

  petro_talk: {
    start: {
      id: 'start',
      speaker: 'petro',
      speakerName: 'Охоронець Петро',
      emotion: 'neutral',
      text: 'Хр-р-р... Га? Хто там? Перепустка є? У мене інструкція сувора: хто без пиріжка або без довідки — у «Генштаб Чайника» не пускаю...',
      choices: [
        {
          id: 'petro_give_pie',
          label: 'Петре, ось вам теплий вишневий пиріжок Баби Галі!',
          nextNodeId: 'petro_sleep_pie',
          condition: { hasItems: ['pie'], notFlags: ['petro_asleep'] },
          removeItem: 'pie',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
        },
        {
          id: 'petro_zelia_briefing',
          label: 'Шановний, позаплановий брифінг! Усі премії на рахунку, поки ви підписуєте акт!',
          nextNodeId: 'petro_bluffed',
          condition: { heroIs: ['zelia'], notFlags: ['petro_asleep'] },
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
        },
        {
          id: 'petro_vynnyk_lullaby',
          label: 'Заспіваю вам лагідну колискову про вогники Києва...',
          nextNodeId: 'petro_lullaby',
          condition: { heroIs: ['vynnyk'], notFlags: ['petro_asleep'] },
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
        },
        {
          id: 'petro_ask_bunker',
          label: 'Як відкрити оті бронедвері в бункер?',
          nextNodeId: 'petro_door_hint',
        },
        {
          id: 'petro_bye',
          label: 'Не заважаю чергуванню.',
          nextNodeId: null,
        },
      ],
    },
    petro_sleep_pie: {
      id: 'petro_sleep_pie',
      speaker: 'petro',
      speakerName: 'Охоронець Петро',
      emotion: 'happy',
      text: 'Ой, вишневий... домашній... На тобі Золотий запобіжник, турнікет я вимкнув, а сам трохи... хр-р-р-р...',
      nextNodeId: null,
    },
    petro_bluffed: {
      id: 'petro_bluffed',
      speaker: 'petro',
      speakerName: 'Охоронець Петро',
      emotion: 'surprised',
      text: 'Премія?! То беріть мій Золотий запобіжник, турнікет зелений — біжу перевіряти картку, ой... заснув у кріслі...',
      nextNodeId: null,
    },
    petro_lullaby: {
      id: 'petro_lullaby',
      speaker: 'petro',
      speakerName: 'Охоронець Петро',
      emotion: 'happy',
      text: 'Який... оксамитовий голос... Ось вам Золотий запобіжник, проходьте тихесенько... хр-р-р...',
      nextNodeId: null,
    },
    petro_door_hint: {
      id: 'petro_door_hint',
      speaker: 'petro',
      speakerName: 'Охоронець Петро',
      emotion: 'neutral',
      text: 'Там код із колектора «49 → 21 → 7»! Ну або Баба Галя той вентиль сама відкрутить, якщо дуже розсердиться.',
      nextNodeId: 'start',
    },
  },

  turnstile_talk: {
    start: {
      id: 'start',
      speaker: 'robot',
      speakerName: 'Турнікет «АнтиЗайчик»',
      emotion: 'angry',
      text: 'БІП-БУП! Виявлено пасажирів без електронного квитка! Прохід у «Генштаб Чайника» ЗАБОРОНЕНО!',
      choices: [
        {
          id: 'turnstile_card',
          label: 'Прикласти знайдену Перепустку РЕМ',
          nextNodeId: 'turnstile_ok',
          condition: { hasItems: ['access_card'], notFlags: ['turnstile_passed'] },
          setFlags: ['turnstile_passed'],
        },
        {
          id: 'turnstile_zelia_paradox',
          label: 'Якщо блекаут — як ти взагалі працюєш без квитка на струм?!',
          nextNodeId: 'turnstile_logic_break',
          condition: { heroIs: ['zelia'], notFlags: ['turnstile_passed'] },
          setFlags: ['turnstile_passed'],
        },
        {
          id: 'turnstile_villain_1234',
          label: 'Ввести секретний адмін-код: 1234',
          nextNodeId: null,
          condition: { notFlags: ['turnstile_passed'] },
          triggerFailId: 'fail_turnstile_quiz',
        },
        {
          id: 'turnstile_bye',
          label: 'Відступити від лазера.',
          nextNodeId: null,
        },
      ],
    },
    turnstile_ok: {
      id: 'turnstile_ok',
      speaker: 'robot',
      speakerName: 'Турнікет «АнтиЗайчик»',
      emotion: 'happy',
      text: 'ПЕРЕПУСТКУ ПІДТВЕРДЖЕНО! Лазер вимкнено. Приємного порятунку світу!',
      nextNodeId: null,
    },
    turnstile_logic_break: {
      id: 'turnstile_logic_break',
      speaker: 'robot',
      speakerName: 'Турнікет «АнтиЗайчик»',
      emotion: 'surprised',
      text: 'ПОМИЛКА... Квиток на кіловати не знайдено! Самоліквідація блокування... ДІНЬ-ДОН, проходьте!',
      nextNodeId: null,
    },
  },

  // --- ACT 3 EPILOGUE ---
  epilogue_galya: {
    start: {
      id: 'start',
      speaker: 'galya',
      speakerName: 'Баба Галя',
      emotion: 'happy',
      text: 'Оце так пригода! Справжній чайник уже свистить на столі, світло у кожній хаті горить, а борщ — просто пісня! Готові підбити підсумки всієї гри?',
      choices: [
        {
          id: 'open_final_epilogue',
          label: 'Відкрити підсумки всієї гри й титри!',
          nextNodeId: null,
          setFlags: ['open_full_epilogue'],
        },
        {
          id: 'stay_yard',
          label: 'Ще походимо святковим подвір’ям!',
          nextNodeId: null,
        },
      ],
    },
  },
};
