import { HeroId, SpeakerId, VerbMode } from '../types/game';

export interface InteractionResult {
  line?: string;
  speaker?: SpeakerId;
  dialogueId?: string;
  giveItem?: string;
  removeItem?: string;
  setFlags?: string[];
  failId?: string;
  transitionScene?: { sceneId: string; spawn?: { x: number; y: number } };
  sfx?: 'pickup' | 'door' | 'spark_fail' | 'success' | 'combine';
  toggleFlashlight?: boolean;
  heroAnim?: 'interact' | 'look' | 'surprised' | 'laugh';
  spawnMusicNotes?: boolean;
  screenShake?: boolean;
  triggerFinale?: boolean;
  openPhasePuzzle?: boolean;
  openFullEpilogue?: boolean;
}

export function resolveInteraction(params: {
  sceneId: string;
  hotspotId: string;
  verb: VerbMode;
  selectedItem: string | null;
  activeHero: HeroId;
  flags: Record<string, boolean>;
  inventory: string[];
  flashlightOn?: boolean;
}): InteractionResult {
  const { hotspotId, verb, selectedItem, activeHero, flags, inventory, flashlightOn } = params;

  // --- YARD HOTSPOTS ---
  if (hotspotId === 'galya_npc') {
    if (verb === 'look') {
      return {
        speaker: activeHero,
        heroAnim: 'look',
        line:
          activeHero === 'galya'
            ? 'Це ж я сама! Хоча в цій темряві навіть себе в дзеркалі можна злякатися.'
            : 'Баба Галя тримає качалку так впевнено, що навіть супутник НАТО полетів би обережніше.',
      };
    }
    if (verb === 'talk' || verb === 'use') {
      if (selectedItem === 'magic_teapot' || inventory.includes('magic_teapot')) {
        return {
          dialogueId: 'galya_victory',
          removeItem: inventory.includes('magic_teapot') ? 'magic_teapot' : undefined,
          setFlags: ['act1_complete', 'manhole_unlocked'],
          sfx: 'success',
          heroAnim: 'laugh',
        };
      }
      if (selectedItem === 'secret_plan') {
        return {
          speaker: 'galya',
          sfx: 'success',
          heroAnim: 'surprised',
          line: 'Ого, план веде через крамницю Люди на Водонапірну вежу! Бігом туди через хвіртку за тином — рятуйте мій чайник!',
        };
      }
      return { dialogueId: 'galya_yard' };
    }
  }

  if (hotspotId === 'gate_to_shop') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Дерев’яна хвіртка за тином веде на сільську вулицю прямо до крамниці «Свічка».',
      };
    }
    return {
      transitionScene: { sceneId: 'shop', spawn: { x: 265, y: 615 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'cat_murczyk') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.cat_fed
          ? 'Ситий кіт Мурчик муркоче, мов дизельний генератор на малих обертах.'
          : 'Кіт Мурчик дивиться на порожню миску з філософською зневагою. Очі світяться в темряві краще за ліхтар.',
      };
    }
    if (verb === 'use' && selectedItem === 'taranka') {
      return {
        speaker: 'cat',
        removeItem: 'taranka',
        setFlags: ['cat_fed', 'cat_hint_unlocked'],
        sfx: 'success',
        heroAnim: 'interact',
        line: 'Мур-няв! Оце по-людськи. Ключ від сараю лежить біля тину, а далі шукай у крамниці «Свічка» та на водонапірній вежі!',
      };
    }
    if (verb === 'use' && (selectedItem === 'pie' || selectedItem === 'fiery_pie')) {
      return {
        speaker: 'cat',
        line: 'Я пиріжки не їм, друже. Ти б мені рибки сушеної знайшов — от тоді й побалакаємо.',
      };
    }
    if (verb === 'talk') {
      return { dialogueId: 'cat_talk' };
    }
    return {
      speaker: activeHero,
      heroAnim: 'interact',
      line:
        activeHero === 'villain'
          ? 'Киш, рудий шпигун! ...Ой, він зашипів так, що я ледь не впустив червону кнопку.'
          : 'Мурчик елегантно ухилився від погладжування. Спочатку повага, потім діалог.',
    };
  }

  if (hotspotId === 'tracks') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_nut
          ? 'Чіткі сліди ведуть прямо від вікна до дверей сараю та хвіртки.'
          : 'У пилюці видно сліди великих черевиків, а між ними щось металеве блищить!',
      };
    }
    if (verb === 'use' || verb === 'talk') {
      if (verb === 'talk') {
        return {
          speaker: activeHero,
          line: 'Гей, сліди, куди пішли? ...На жаль, пилюка сьогодні не в настрої давати інтерв’ю.',
        };
      }
      if (!flags.took_nut) {
        return {
          speaker: activeHero,
          giveItem: 'nut',
          setFlags: ['took_nut'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Ого, в пилюці валялася здорова іржава гайка М16! У хазяйстві й для торгу в крамниці точно знадобиться.',
        };
      }
      return {
        speaker: 'narrator',
        line: 'Окрім слідів і курячого пір’я, тут уже нічого немає.',
      };
    }
  }

  if (hotspotId === 'well') {
    if (verb === 'look') {
      return {
        speaker: activeHero,
        heroAnim: 'look',
        line: flags.took_taranka
          ? 'Глибока кам’яна криниця. Вода холодна, як погляд податкової.'
          : 'Біля краю криниці на мотузці хтось прив’язав в’язку сухої тараньки — напевно, щоб коти не дістали!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_taranka) {
        return {
          speaker: activeHero,
          giveItem: 'taranka',
          setFlags: ['took_taranka'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Акуратно зняли суху тараньку з криниці. Пахне так, що кіт уже насторожив вуха.',
        };
      }
      return {
        speaker: 'narrator',
        line: 'Відро порожнє, а чайника на дні точно немає — ми перевірили.',
      };
    }
    if (verb === 'talk') {
      return {
        speaker: activeHero,
        spawnMusicNotes: activeHero === 'vynnyk',
        line:
          activeHero === 'vynnyk'
            ? 'А-а-а-а-а! Оце акустика! Луна в криниці звучить краще, ніж у Палаці «Україна»!'
            : 'Ей, у криниці хтось є? ...Лише відлуння шепоче: «не забудь про ліхтарик».',
      };
    }
  }

  if (hotspotId === 'tree_hollow') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_key
          ? 'Старий тин і щілина в колоді — тепер уже порожня.'
          : 'Між лозою старого тину біля глечиків щось хитро поблискує в місячному світлі!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_key) {
        return {
          speaker: activeHero,
          giveItem: 'rusty_key',
          setFlags: ['took_key'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Є! Іржавий ключ від сараю був схований у щілині тину.',
        };
      }
      return {
        speaker: 'narrator',
        line: 'Глечик порожній, павук усередині показує табличку «Не турбувати».',
      };
    }
    return {
      speaker: activeHero,
      line: 'Старий тин бачив ще три попередні блекаути, але тримається гідно.',
    };
  }

  if (hotspotId === 'power_pole') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Аварійна розподільча коробка на стіні небезпечно іскрить. Навіть вивіска каже: «Не лізь, бо закрутить вуса».',
      };
    }
    if (verb === 'use') {
      if (selectedItem === 'duct_tape' || selectedItem === 'atb_bag') {
        return {
          speaker: activeHero,
          setFlags: ['pole_insulated'],
          sfx: 'combine',
          heroAnim: 'interact',
          line:
            selectedItem === 'atb_bag'
              ? 'Легендарний пакет «АТБ» витримує 380 вольт і навіть прямий погляд Баби Галі! Коробка надійно заізольована!'
              : 'Синя ізострічка тримає всю країну — тепер і ця коробка перестала іскрити!',
        };
      }
      return {
        failId: 'fail_electrocution',
        sfx: 'spark_fail',
        screenShake: true,
      };
    }
    return {
      speaker: activeHero,
      line: 'Трохи гуде трансформатором, але відповідати не хоче.',
    };
  }

  if (hotspotId === 'cottage_window') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'У вікні хати тепло горять дві свічки. Без чайника доведеться гріти воду на свічках до наступного вівторка.',
      };
    }
    if (verb === 'talk') {
      return {
        speaker: activeHero,
        line: 'Тук-тук! Хто вдома? ...Тільки цвіркун за пічкою схвально скрипнув.',
      };
    }
    return {
      speaker: activeHero,
      line: 'Скло тепле, але залазити у вікно Баби Галі — погана прикмета для здоров’я.',
    };
  }

  if (hotspotId === 'shed_door') {
    if (flags.shed_unlocked && verb === 'walk') {
      return {
        transitionScene: { sceneId: 'shed', spawn: { x: 890, y: 545 } },
        sfx: 'door',
      };
    }
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.shed_unlocked
          ? 'Двері сараю прочинені — зсередини пахне мастилом, старими яблуками й таємницею.'
          : 'Масивні дерев’яні двері сараю зачинені на навісний замок. Спробуй ключ, здібності героїв або вигадку.',
      };
    }
    if (verb === 'talk') {
      if (activeHero === 'zelia' && !flags.shed_unlocked) {
        return {
          speaker: 'zelia',
          setFlags: ['shed_unlocked'],
          sfx: 'door',
          heroAnim: 'laugh',
          line: 'Слухай, замок, у тебе вигляд людини, якій не виплатили премію! Клац — і сам відкрився з поваги до аргументів!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Сим-сим, відчинися! ...Сарай виявився байдужим до класики.',
      };
    }
    if (verb === 'use') {
      if (flags.shed_unlocked) {
        return {
          transitionScene: { sceneId: 'shed', spawn: { x: 890, y: 545 } },
          sfx: 'door',
        };
      }
      if (selectedItem === 'rusty_key') {
        return {
          speaker: activeHero,
          removeItem: 'rusty_key',
          setFlags: ['shed_unlocked'],
          sfx: 'door',
          heroAnim: 'interact',
          line: 'Ключ із тину підійшов ідеально! Замок зітхнув і відчинився.',
        };
      }
      if (selectedItem === 'crowbar') {
        return {
          speaker: activeHero,
          setFlags: ['shed_unlocked'],
          sfx: 'door',
          heroAnim: 'interact',
          line: 'Один рух старим ломом — і двері сараю привітно зарипіли!',
        };
      }
      if (activeHero === 'galya') {
        return {
          speaker: 'galya',
          setFlags: ['shed_unlocked'],
          sfx: 'door',
          heroAnim: 'interact',
          line: 'От ще видумали — ключі шукати! Треба знизу планку підчепити отак — і сарай відкритий!',
        };
      }
      if (activeHero === 'villain') {
        return {
          failId: 'fail_shed_kick',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      return {
        speaker: activeHero,
        heroAnim: 'interact',
        line: 'Замок тримає міцно! Потрібен ключ, лом або хтось, хто знає секрет цих дверей.',
      };
    }
  }

  // --- SHED HOTSPOTS ---
  if (hotspotId === 'shed_exit') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Двері назад у нічне подвір’я Баби Галі.',
      };
    }
    return {
      transitionScene: { sceneId: 'yard', spawn: { x: 1020, y: 545 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'workbench') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_workbench_loot
          ? 'На верстаті лежать старі ключі, гасова лампа та баночка «OIL».'
          : 'На старому верстаті під гасовою лампою лежить корпус ліхтарика та моток легендарної синьої ізострічки!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_workbench_loot) {
        return {
          speaker: activeHero,
          giveItem: 'flashlight_body',
          setFlags: ['took_workbench_loot', 'also_give_duct_tape'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Забрали з верстата корпус ліхтарика (шкода, без батарейок) та синю ізострічку!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Усе корисне з верстата вже в кишені. Залишились тільки цвяхи й філософський пил.',
      };
    }
    return {
      speaker: activeHero,
      line: 'Оце верстат — старший за деякі динозаври, але ще тримається.',
    };
  }

  if (hotspotId === 'bike_generator') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.generator_taped
          ? 'Велосипедний генератор надійно замотаний синьою ізострічкою — можна крутити педалі!'
          : 'Саморобний велогенератор! Дроти на багажнику оголені й небезпечно іскрять.',
      };
    }
    if (verb === 'use') {
      if (selectedItem === 'duct_tape') {
        return {
          speaker: activeHero,
          setFlags: ['generator_taped'],
          sfx: 'combine',
          heroAnim: 'interact',
          line: 'Професійно заізолювали дроти синьою ізострічкою! Тепер крутимо педалі без ризику для зачіски.',
        };
      }
      if (!flags.generator_taped) {
        return {
          failId: 'fail_bike_generator',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      if (!flags.took_batteries) {
        return {
          speaker: activeHero,
          giveItem: 'batteries',
          setFlags: ['took_batteries'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'П’ять хвилин кардіо — і блок на багажнику зарядив дві свіженькі батарейки!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Батарейки вже заряджені. Тренування ніг на сьогодні закінчено!',
      };
    }
    return {
      speaker: activeHero,
      line: 'Залізний кінь українського блекауту.',
    };
  }

  if (hotspotId === 'shed_rope') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_rope
          ? 'Тут уже лише сліди від старої мотузки.'
          : 'Міцна конопляна мотузка згорнута кільцем. Для ласо-кішки на водонапірній вежі та в колекторі — саме те!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_rope) {
        return {
          speaker: activeHero,
          giveItem: 'rope',
          setFlags: ['took_rope'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Прихопили міцну мотузку! Якщо прив’язати до неї важку гайку — дістанемо будь-який важіль або картку.',
        };
      }
      return {
        speaker: activeHero,
        line: 'Мотузку вже прибрано до рюкзака.',
      };
    }
  }

  if (hotspotId === 'secret_crate') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.crate_opened
          ? 'Кришка ящика відхилена — всередині видно таємничі креслення!'
          : 'Масивний ящик із написом «УКРАЇНА 1963 · ОБЕРЕЖНО» замкнутий на важкий замок.',
      };
    }
    if (verb === 'use') {
      if (!flags.crate_opened) {
        if (selectedItem === 'crowbar' || inventory.includes('crowbar')) {
          return {
            speaker: activeHero,
            setFlags: ['crate_opened'],
            sfx: 'door',
            heroAnim: 'interact',
            line: 'Лом тріснув, замок злетів! Таємний ящик «УКРАЇНА 1963» відчинено!',
          };
        }
        if (activeHero === 'galya') {
          return {
            speaker: 'galya',
            setFlags: ['crate_opened'],
            sfx: 'door',
            heroAnim: 'interact',
            line: 'Хіба це замок? Ось шпилькою для волосся раз — і готово! Дід таке ще в шістдесят третьому ставив.',
          };
        }
        if (selectedItem === 'working_flashlight' || inventory.includes('working_flashlight')) {
          return {
            speaker: activeHero,
            setFlags: ['crate_opened'],
            sfx: 'success',
            heroAnim: 'interact',
            line: 'Промінь робочого ліхтаря висвітлив потаємну защіпку під кришкою — ящик відкрився без шуму!',
          };
        }
        return {
          speaker: activeHero,
          line: 'Ящик замкнений! Потрібен лом, яскравий ліхтар щоб розгледіти замок, або Баба Галя.',
        };
      }

      if (!flags.took_plan) {
        return {
          speaker: activeHero,
          giveItem: 'secret_plan',
          setFlags: ['took_plan', 'act1_shed_complete'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'Усередині лежав план «Операція Великий Чай»! Викрадач побіг через крамницю «Свічка» до Водонапірної вежі!',
        };
      }
      return {
        speaker: 'narrator',
        line: 'Окрім плану «Операція Великий Чай», у ящику залишився лише запас старого печива до чаю.',
      };
    }
    return {
      speaker: activeHero,
      line: 'Напис «1963» звучить так, ніби всередині лежить або скарб, або дуже старі консерви.',
    };
  }

  // --- SHOP HOTSPOTS ---
  if (hotspotId === 'shop_to_yard') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Двері назад у нічне подвір’я Баби Галі.',
      };
    }
    return {
      transitionScene: { sceneId: 'yard', spawn: { x: 640, y: 495 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'shop_to_tower') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Вихід на сільську площу з високою Водонапірною вежею.',
      };
    }
    return {
      transitionScene: { sceneId: 'tower', spawn: { x: 295, y: 590 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'shop_to_market') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Вечірня дорога веде прямо на Торгову алею, де працюють «Сільпо», «Фора» та «АТБ»!',
      };
    }
    return {
      transitionScene: { sceneId: 'market_alley', spawn: { x: 155, y: 605 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'shop_to_market') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Вечірня дорога веде прямо на Торгову алею, де працюють «Сільпо», «Фора» та «АТБ»!',
      };
    }
    return {
      transitionScene: { sceneId: 'market_alley', spawn: { x: 155, y: 605 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'liuda_npc') {
    if (verb === 'look') {
      return {
        speaker: activeHero,
        heroAnim: 'look',
        line: 'Продавчиня Люда вартує прилавок при свічках із легендарною мухобійкою напоготові.',
      };
    }
    if (verb === 'use' && !flags.got_mega_battery) {
      if (selectedItem === 'custom_nut') {
        return {
          speaker: 'liuda',
          removeItem: 'custom_nut',
          giveItem: 'mega_battery',
          setFlags: ['got_mega_battery'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Ой, та це ж імпортна гайка в синій ізострічці! За такий ексклюзив бери Мега-акумулятор із вітрини!',
        };
      }
      if (selectedItem === 'nut') {
        return {
          speaker: 'liuda',
          removeItem: 'nut',
          giveItem: 'mega_battery',
          setFlags: ['got_mega_battery'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Добротна гайка М16! Добре, міняємо на Мега-акумулятор — рятуйте Галі чайник!',
        };
      }
      if (activeHero === 'vynnyk') {
        return {
          speaker: 'liuda',
          giveItem: 'mega_battery',
          setFlags: ['got_mega_battery'],
          sfx: 'success',
          heroAnim: 'laugh',
          spawnMusicNotes: true,
          line: 'Олег заспівав три ноти — і Люда сама винесла Мега-акумулятор у подарунок!',
        };
      }
    }
    return { dialogueId: 'liuda_shop' };
  }

  if (hotspotId === 'display_case') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.got_mega_battery
          ? 'У вітрині залишилися тільки сірники «Козацькі» та консервовані огірки.'
          : 'За склом блищить потужний зелений Мега-акумулятор. Але Люда не спускає з нього очей!',
      };
    }
    if (verb === 'use') {
      if (flags.got_mega_battery) {
        return {
          speaker: 'narrator',
          line: 'Мега-акумулятор уже у вас — більше нічого витягувати не треба.',
        };
      }
      if (activeHero === 'villain') {
        return {
          failId: 'fail_liuda_flyswatter',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      return {
        speaker: 'liuda',
        line: 'Руки від вітрини! Або неси солідну гайку на бартер, або поговори зі мною по-людськи!',
      };
    }
    return {
      speaker: activeHero,
      line: 'Скло натерте до блиску навіть у блекаут.',
    };
  }

  if (hotspotId === 'spice_shelf') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_pepper
          ? 'На полиці залишилися пучки м’яти й сірники.'
          : 'На полиці біля вітрини стоїть яскраво-червоний пакетик пекучої перцевої приправи!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_pepper) {
        return {
          speaker: activeHero,
          giveItem: 'pepper',
          setFlags: ['took_pepper'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Взяли «безкоштовний пробник» вогняної перцевої приправи! Чудово пасуватиме до пиріжка проти нахабних птахів.',
        };
      }
      return {
        speaker: activeHero,
        line: 'Більше безкоштовних спецій Люда не виставила.',
      };
    }
    return {
      speaker: activeHero,
      line: 'Апчхи! Перець тут настільки злий, що навіть запах щипає ніс.',
    };
  }

  // --- WATER TOWER HOTSPOTS ---
  if (hotspotId === 'tower_to_shop') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Стежка назад до крамниці «Свічка» та двору Баби Галі.',
      };
    }
    return {
      transitionScene: { sceneId: 'shop', spawn: { x: 1030, y: 635 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'pigeon_npc') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Величезний голуб-рекетир нахабно сів на важіль підйомника й охороняє чайник.',
      };
    }
    if (verb === 'use') {
      if (selectedItem === 'fiery_pie') {
        return {
          speaker: 'pigeon',
          removeItem: 'fiery_pie',
          setFlags: ['pigeon_chased'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Кур-АПЧХИ! Голуб схопив вогняний пиріжок, спалахнув хвостом як комета й зник за горизонтом!',
        };
      }
      if (activeHero === 'vynnyk') {
        return {
          speaker: 'vynnyk',
          setFlags: ['pigeon_chased'],
          sfx: 'success',
          heroAnim: 'laugh',
          spawnMusicNotes: true,
          line: '«Вовчиця-а-а!» — узяв верхнє ля Вінник! Голуб прикрив крилами вуха й полетів шукати тихіший район.',
        };
      }
      if (selectedItem === 'pie') {
        return {
          speaker: 'pigeon',
          line: 'Звичайний вишневий пиріг? Фі! Я люблю щось гостре, з вогником — а то навіть крилом не поворухну!',
        };
      }
    }
    return { dialogueId: 'pigeon_talk' };
  }

  if (hotspotId === 'tower_lift') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.teapot_rescued
          ? 'Платформа підйомника порожня — чайник уже оглянуто!'
          : 'Високо на платформі підйомника поблискує Чарівний чайник! Як його спустити вниз?',
      };
    }
    if (verb === 'use') {
      if (flags.teapot_rescued) {
        return {
          speaker: activeHero,
          line: 'Чайник із вежі вже знято — перевіряй люк «КИЇВ» або повертайся до Баби Галі!',
        };
      }
      if (!flags.pigeon_chased && selectedItem !== 'makeshift_hook') {
        return {
          speaker: 'pigeon',
          line: 'Курлик! Спочатку проженіть пернатого контролера — або зачепіть важіль здалеку!',
        };
      }
      if (selectedItem === 'makeshift_hook') {
        return {
          speaker: activeHero,
          giveItem: 'magic_teapot',
          setFlags: ['teapot_rescued', 'pigeon_chased', 'manhole_unlocked'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Точний кидок ласо-кішки! Важіль клацнув, платформа плавно опустилася, чайник у нас, ще й люк у підземелля відскочив!',
        };
      }
      if (flags.tower_fusebox_fixed) {
        return {
          speaker: activeHero,
          giveItem: 'magic_teapot',
          setFlags: ['teapot_rescued', 'manhole_unlocked'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'Підйомник загуркотів і опустив Чарівний чайник прямо до рук команди! Ще й кришка люка «КИЇВ» відскочила!',
        };
      }
      if (activeHero === 'galya') {
        return {
          speaker: 'galya',
          giveItem: 'magic_teapot',
          setFlags: ['teapot_rescued', 'manhole_unlocked'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Та я цей підйомник ще на колгоспній фермі лагодила! Крутнула резервну ручку — і чайник внизу, а люк у колектор відкритий!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Підйомник високо і без живлення! Можна зачепити Ласо-кішкою (Мотузка+Гайка) або подати струм на щиток праворуч.',
      };
    }
    return {
      speaker: activeHero,
      line: 'Гей, чайнику, тримайся! Ми вже йдемо за тобою!',
    };
  }

  if (hotspotId === 'tower_fusebox') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.tower_fusebox_fixed
          ? 'Електрощиток вежі заізольований і живиться від Мега-акумулятора.'
          : 'Старий щиток керування підйомником темно іскрить. На ньому велика червона кнопка «АВАРІЙНИЙ СКИД».',
      };
    }
    if (verb === 'use') {
      if (selectedItem === 'mega_battery') {
        return {
          speaker: activeHero,
          removeItem: 'mega_battery',
          setFlags: ['tower_fusebox_fixed'],
          sfx: 'combine',
          heroAnim: 'interact',
          line: 'Вставили Мега-акумулятор Люди у щиток! Підйомник готовий до запуску!',
        };
      }
      if (selectedItem === 'working_flashlight') {
        return {
          speaker: activeHero,
          setFlags: ['tower_fusebox_fixed'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Підсвітили робочим ліхтарем таємний тумблер усередині щитка й перемкнули живлення на підйомник!',
        };
      }
      if (selectedItem === 'duct_tape' || selectedItem === 'atb_bag') {
        return {
          speaker: activeHero,
          setFlags: ['tower_fusebox_fixed'],
          sfx: 'combine',
          heroAnim: 'interact',
          line:
            selectedItem === 'atb_bag'
              ? 'Обмотали обірваний щиток легендарним пакетом «АТБ» — ізоляція сильніша за бетон, підйомник ожив!'
              : 'Синя ізострічка з’єднала обірваний контакт — підйомник знову має напругу!',
        };
      }
      if (activeHero === 'villain' && !flags.teapot_rescued) {
        return {
          failId: 'fail_tower_red_button',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      return {
        failId: 'fail_electrocution',
        sfx: 'spark_fail',
        screenShake: true,
      };
    }
    return {
      speaker: activeHero,
      line: 'Щиток грізно гуде. Червону кнопку краще чіпати тільки Хуйлом на свій страх і ризик.',
    };
  }

  if (hotspotId === 'manhole') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.manhole_unlocked
          ? 'Масивний люк «КИЇВ» відчинився — сліди ведуть прямо в підземний колектор Акта 2!'
          : 'Тяжкий чавунний люк із написом «КИЇВ». Сліди викрадача після вежі зникли саме тут.',
      };
    }
    if (flags.manhole_unlocked) {
      return {
        transitionScene: { sceneId: 'collector', spawn: { x: 295, y: 525 } },
        sfx: 'door',
      };
    }
    return {
      speaker: activeHero,
      line: 'Люк щільно заклинений механізмом вежі. Спочатку розберіться з підйомником!',
    };
  }

  // --- ACT 2: UNDERGROUND COLLECTOR ---
  if (hotspotId === 'collector_to_tower') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Драбина наверх, до площі біля Водонапірної вежі.',
      };
    }
    return {
      transitionScene: { sceneId: 'tower', spawn: { x: 540, y: 615 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'collector_to_rem') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Склепіння тунелю веде до підземної диспетчерської РЕМ.',
      };
    }
    if (!flashlightOn) {
      return {
        failId: 'fail_collector_frog',
        sfx: 'spark_fail',
        screenShake: true,
      };
    }
    return {
      transitionScene: { sceneId: 'rem_dispatch', spawn: { x: 175, y: 635 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'frog_npc') {
    if (verb === 'look') {
      return {
        speaker: activeHero,
        heroAnim: 'look',
        line: 'У калюжі в золотому моноклі сидить велична Жаба-філософ і медитує над суттю блекауту.',
      };
    }
    return { dialogueId: 'frog_talk' };
  }

  if (hotspotId === 'keycard_grate') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_access_card
          ? 'Під металевою решіткою тепер лише темна вода.'
          : 'Під важкою решіткою у воді поблискує синя магнітна Перепустка РЕМ!',
      };
    }
    if (verb === 'use') {
      if (!flashlightOn) {
        return {
          failId: 'fail_collector_frog',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      if (flags.took_access_card) {
        return {
          speaker: activeHero,
          line: 'Картку ми вже витягли!',
        };
      }
      if (selectedItem === 'makeshift_hook' || inventory.includes('makeshift_hook')) {
        return {
          speaker: activeHero,
          giveItem: 'access_card',
          setFlags: ['took_access_card'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Ласо-кішка підчепила синю Перепустку РЕМ із першого кидка!',
        };
      }
      if (selectedItem === 'crowbar' || inventory.includes('crowbar')) {
        return {
          speaker: activeHero,
          giveItem: 'access_card',
          setFlags: ['took_access_card'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Підважили решітку старим ломом і забрали Перепустку РЕМ!',
        };
      }
      if (activeHero === 'vynnyk') {
        return {
          speaker: 'vynnyk',
          giveItem: 'access_card',
          setFlags: ['took_access_card'],
          sfx: 'success',
          heroAnim: 'laugh',
          spawnMusicNotes: true,
          line: 'Вокальний резонанс у цегляному тунелі змусив решітку вібрувати — перепустка вистрибнула прямо в руки!',
        };
      }
      if (activeHero === 'galya') {
        return {
          speaker: 'galya',
          giveItem: 'access_card',
          setFlags: ['took_access_card'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Взяла качалку й спритно підчепила картку крізь ґрати — навіщо ті складні конструкції!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Рука не пролазить крізь решітку! Потрібна Ласо-кішка, лом, спів Вінника або хитрість Баби Галі.',
      };
    }
  }

  if (hotspotId === 'chalk_wall') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        setFlags: ['collector_code_seen'],
        heroAnim: 'look',
        line: flashlightOn
          ? 'У промені ліхтаря чітко видно напис крейдою: «49 → 21 → 7»! Запам’ятайте цю послідовність для бункера!'
          : 'На стіні щось нашкрябано, але в темряві без ліхтаря цифри розпливаються.',
      };
    }
    return {
      speaker: activeHero,
      setFlags: flashlightOn ? ['collector_code_seen'] : undefined,
      line: flashlightOn
        ? 'Хтось залишив шпаргалку для своїх: «49 → 21 → 7»!'
        : 'Увімкніть Робочий ліхтар, щоб роздивитися напис на цеглі!',
    };
  }

  // --- ACT 2: REM DISPATCH ---
  if (hotspotId === 'rem_to_collector') {
    if (verb === 'look') {
      return { speaker: 'narrator', line: 'Вихід назад у підземний колектор.' };
    }
    return {
      transitionScene: { sceneId: 'collector', spawn: { x: 515, y: 505 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'petro_npc') {
    if (verb === 'look') {
      return {
        speaker: activeHero,
        heroAnim: 'look',
        line: flags.petro_asleep
          ? 'Охоронець Петро бачить десятий сон про теплі пиріжки й повністю відключив пильність.'
          : 'Черговий Петро клює носом за столом, але ще пильнує прохід до бункера.',
      };
    }
    if (verb === 'use' && !flags.petro_asleep) {
      if (selectedItem === 'pie') {
        return {
          speaker: 'petro',
          removeItem: 'pie',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Ой, теплий вишневий пиріжок... Ось вам Золотий запобіжник, турнікет я вимкнув... хр-р-р...',
        };
      }
      if (selectedItem === 'fiery_pie') {
        return {
          speaker: 'petro',
          removeItem: 'fiery_pie',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
          sfx: 'success',
          heroAnim: 'surprised',
          line: 'ВОГНЯНИЙ?! Апчхи! Та беріть мій Золотий запобіжник і проходьте, поки я шукаю молоко!',
        };
      }
      if (selectedItem === 'silpo_croissant') {
        return {
          speaker: 'petro',
          removeItem: 'silpo_croissant',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'М-м-м, свіжий круасан із «Сільпо»! Як у Парижі, тільки з Золотим запобіжником у нагороду... хр-р-р...',
        };
      }
      if (selectedItem === 'energy_kvass') {
        return {
          speaker: 'petro',
          removeItem: 'energy_kvass',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'Ого, крижаний енерго-квас із «Фори»! Беру вихідний, віддаю вам Золотий запобіжник і вимикаю турнікет!',
        };
      }
      if (selectedItem === 'silpo_croissant') {
        return {
          speaker: 'petro',
          removeItem: 'silpo_croissant',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'М-м-м, свіжий круасан із «Сільпо»! Як у Парижі, тільки з Золотим запобіжником у нагороду... хр-р-р...',
        };
      }
      if (selectedItem === 'energy_kvass') {
        return {
          speaker: 'petro',
          removeItem: 'energy_kvass',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'Ого, крижаний енерго-квас із «Фори»! Беру вихідний, віддаю вам Золотий запобіжник і вимикаю турнікет!',
        };
      }
      if (activeHero === 'vynnyk') {
        return {
          speaker: 'petro',
          giveItem: 'gold_fuse',
          setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
          sfx: 'success',
          heroAnim: 'laugh',
          spawnMusicNotes: true,
          line: 'Після акапельної колискової Вінника Петро заснув миттєво й віддав Золотий запобіжник!',
        };
      }
    }
    return { dialogueId: 'petro_talk' };
  }

  if (hotspotId === 'guard_desk') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'На столі гуде старий радіоприймач і монітор «Електрон». Під стільницею приклеєно стікер: «Колискова або пиріжок вимикають зміну краще за наказ».',
      };
    }
    if (verb === 'use' && activeHero === 'vynnyk' && !flags.petro_asleep) {
      return {
        speaker: 'vynnyk',
        giveItem: 'gold_fuse',
        setFlags: ['petro_asleep', 'turnstile_passed', 'got_gold_fuse'],
        sfx: 'success',
        heroAnim: 'laugh',
        spawnMusicNotes: true,
        line: 'Вінник узяв мікрофон радіостанції й заспівав так ніжно, що Петро заснув із посмішкою та випустив Золотий запобіжник!',
      };
    }
    return {
      speaker: activeHero,
      line: 'Монітор показує карту київських підстанцій: усі лінії тягнуться в один секретний бункер.',
    };
  }

  if (hotspotId === 'turnstile_npc') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.turnstile_passed
          ? 'Робот-турнікет «АнтиЗайчик» світиться привітним зеленим вогником — прохід вільний.'
          : 'Кібернетичний турнікет «АнтиЗайчик» перекриває шлях червоним лазером і вимагає перепустку!',
      };
    }
    if (verb === 'use' && !flags.turnstile_passed) {
      if (selectedItem === 'access_card' || inventory.includes('access_card')) {
        return {
          speaker: 'robot',
          setFlags: ['turnstile_passed'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'ПІК-ПІК! Перепустку РЕМ прийнято! Ласкаво просимо до коридору бункера!',
        };
      }
      if (activeHero === 'villain') {
        return {
          failId: 'fail_turnstile_quiz',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
    }
    return { dialogueId: 'turnstile_talk' };
  }

  if (hotspotId === 'bunker_door') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.bunker_unlocked
          ? 'Важкі бронедвері у «Генштаб Чайника» відчинено!'
          : 'Масивні сталеві двері з кодовим замком. Потрібно пройти турнікет і знати код із колектора («49 → 21 → 7»).',
      };
    }
    if (!flags.turnstile_passed) {
      return {
        speaker: 'robot',
        line: 'СТОП! Спочатку пройдіть турнікет «АнтиЗайчик» або домовтеся з Петром!',
      };
    }
    if (flags.bunker_unlocked) {
      return {
        transitionScene: { sceneId: 'bunker', spawn: { x: 345, y: 635 } },
        sfx: 'door',
      };
    }
    if (verb === 'use' || verb === 'talk') {
      if (
        flags.collector_code_seen ||
        selectedItem === 'decoded_code' ||
        inventory.includes('decoded_code')
      ) {
        return {
          speaker: activeHero,
          setFlags: ['bunker_unlocked'],
          sfx: 'door',
          heroAnim: 'interact',
          line: 'Увели шифр із колектора «49 → 21 → 7» — гідравліка бронедверей шипить і відкриває вхід у бункер!',
        };
      }
      if (selectedItem === 'crowbar' || activeHero === 'galya') {
        return {
          speaker: activeHero,
          setFlags: ['bunker_unlocked'],
          sfx: 'door',
          heroAnim: 'interact',
          line: 'Напір і кмітливість не підвели — сталевий засув здався, шлях до «Генштабу Чайника» вільний!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Двері вимагають код! Оглянь крейдяний напис «49 → 21 → 7» у колекторі або поєднай План + Ліхтар.',
      };
    }
  }

  // --- ACT 2: BUNKER ---
  if (hotspotId === 'bunker_to_rem') {
    if (verb === 'look') {
      return { speaker: 'narrator', line: 'Вихід назад у диспетчерську РЕМ.' };
    }
    return {
      transitionScene: { sceneId: 'rem_dispatch', spawn: { x: 1030, y: 605 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'bunker_workbench') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        setFlags: ['bunker_hint_seen'],
        heroAnim: 'look',
        line: 'На інструментальному столі приколото схему балансування фаз: «Поставте повзунки на 7 · 2 · 1 або вставте Золотий запобіжник»!',
      };
    }
    return {
      speaker: activeHero,
      setFlags: ['bunker_hint_seen'],
      line: 'Схема каже просто: налаштуй на пульті фази 7 · 2 · 1, і Самовар-реактор зупиниться!',
    };
  }

  if (hotspotId === 'phase_console') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.phases_balanced
          ? 'Усі три індикатори пульта світяться зеленим — напругу вирівняно!'
          : 'Великий механічний пульт розподілу фаз. Можна налаштувати частоти вручну або вставити Золотий запобіжник!',
      };
    }
    if (verb === 'use') {
      if (flags.phases_balanced) {
        return {
          speaker: activeHero,
          line: 'Фази вже ідеально збалансовано! Перевіряйте Самовар-реактор або піднімайтесь на Телевежу.',
        };
      }
      if (selectedItem === 'gold_fuse' || selectedItem === 'mega_battery') {
        return {
          speaker: activeHero,
          removeItem: selectedItem,
          setFlags: ['phases_balanced', 'samovar_disabled'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Запчастина стала як рідна! Самовар-реактор затих, а вхід на Телевежу (Акт 3) відімкнувся!',
        };
      }
      return {
        openPhasePuzzle: true,
      };
    }
    return {
      speaker: activeHero,
      line: 'Тут купа рубильників і стрілочок. Натисни «Дія», щоб налаштувати фази!',
    };
  }

  if (hotspotId === 'samovar_reactor') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.samovar_disabled
          ? 'Самовар-реактор зупинено! Зверху виявляється, що головний енергопотік веде до антени на Телевежі!'
          : 'Гігантський золотий Самовар-реактор гуде так, що дрижить підлога. Через нього з міста викачують електрику на Телевежу!',
      };
    }
    if (verb === 'use') {
      if (flags.samovar_disabled) {
        return {
          speaker: activeHero,
          line: 'Самовар знешкоджено — тепер лізьте драбиною праворуч на Верхній майданчик телевежі!',
        };
      }
      if (flags.phases_balanced) {
        return {
          speaker: activeHero,
          setFlags: ['samovar_disabled'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'Перекрили головний кран! Самовар зітхнув парою й відкрив люк на Телевежу в Акт 3!',
        };
      }
      return {
        failId: 'fail_samovar_overload',
        sfx: 'spark_fail',
        screenShake: true,
      };
    }
    return {
      speaker: activeHero,
      line: 'Без вимкнення фаз на пульті цей самовар краще не смикати голими руками!',
    };
  }

  if (hotspotId === 'bunker_to_roof') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: flags.samovar_disabled
          ? 'Драбина наверх відкрита! За нею — фінал на Верхньому майданчику телевежі!'
          : 'Люк на телевежу заблоковано, доки працює Самовар-реактор.',
      };
    }
    if (!flags.samovar_disabled && !flags.phases_balanced) {
      return {
        speaker: activeHero,
        line: 'Люк тримає тиск Самовар-реактора! Спочатку вимкни його на пульті фаз ліворуч.',
      };
    }
    return {
      transitionScene: { sceneId: 'tv_roof', spawn: { x: 965, y: 615 } },
      sfx: 'door',
    };
  }

  // --- ACT 3: TV ROOF FINALE ---
  if (hotspotId === 'roof_to_bunker') {
    if (verb === 'look') {
      return { speaker: 'narrator', line: 'Сходи вниз у «Генштаб Чайника».' };
    }
    return {
      transitionScene: { sceneId: 'bunker', spawn: { x: 1015, y: 605 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'roof_dish') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.roof_vynnyk_done
          ? 'Тарілка чиста! Жоден дрон-голуб не наважується підлітати.'
          : 'Над радарною тарілкою кружляє зграя бойових дронів-голубів! Тут потрібен вокал Вінника або щось вогняне.',
      };
    }
    if (verb === 'use' || verb === 'talk') {
      if (flags.roof_vynnyk_done) {
        return {
          speaker: activeHero,
          line: 'Небо над тарілкою вже вільне — час працювати іншим героям!',
        };
      }
      if (activeHero === 'vynnyk' || selectedItem === 'fiery_pie') {
        return {
          speaker: activeHero === 'vynnyk' ? 'vynnyk' : activeHero,
          removeItem: selectedItem === 'fiery_pie' ? 'fiery_pie' : undefined,
          setFlags: ['roof_vynnyk_done'],
          sfx: 'success',
          heroAnim: 'laugh',
          spawnMusicNotes: true,
          line: 'УЛЬТРА-ТЕНОР ВІННИКА (1/4)! Зграя дронів-голубів розлетілася від чистої вокальної хвилі!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Дрони не реагують! Перемкнись на Вінника, щоб розігнати зграю фірмовим концертом!',
      };
    }
  }

  if (hotspotId === 'roof_relay') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.roof_galya_done
          ? 'Чарівний чайник знято з антени, а кабель міської мережі перекинуто назад!'
          : 'На вершині ретранслятора кипить справжній Чарівний чайник Баби Галі! Тільки сама Баба Галя вміє безпечно перекинути ці кабелі!',
      };
    }
    if (verb === 'use') {
      if (flags.roof_galya_done) {
        return {
          speaker: 'galya',
          line: 'Тут усе прикручено на віки, лишилося натиснути фінальний рубильник!',
        };
      }
      if (activeHero === 'galya' || selectedItem === 'duct_tape') {
        return {
          speaker: 'galya',
          setFlags: ['roof_galya_done'],
          sfx: 'combine',
          heroAnim: 'interact',
          line: 'НАРОДНА ІНЖЕНЕРІЯ ГАЛІ (2/4)! Чайник врятовано з антени, а синьою ізострічкою підключено живлення містечка!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Тут під напругою ціле місто! Перемкнись на Бабу Галю (або використай синю ізострічку)!',
      };
    }
  }

  if (hotspotId === 'roof_breaker') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Головний рубильник із модулем переговорів ШІ та великою червоною кнопкою «УВІМКНУТИ ВСЕ».',
      };
    }
    if (verb === 'talk') {
      if (flags.roof_zelia_done) {
        return {
          speaker: 'zelia',
          line: 'Модуль безпеки вже переконаний у нашій правоті — чекаємо, поки всі спрацюють, і тиснемо кнопку!',
        };
      }
      if (activeHero === 'zelia') {
        return {
          speaker: 'zelia',
          setFlags: ['roof_zelia_done'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'ДИПЛОМАТІЯ ЗЕЛІ (3/4)! «Алло, пане рубильник, без світла падає рейтинг!» — автоматичний блок знято на 15 секунд!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Модуль переговорів чекає гострого дипломата — перемкнись на Зелю й обери «Говорити»!',
      };
    }
    if (verb === 'use') {
      const ready = flags.roof_vynnyk_done && flags.roof_galya_done && flags.roof_zelia_done;
      if (!ready) {
        if (activeHero === 'villain') {
          return {
            failId: 'fail_roof_premature_button',
            sfx: 'spark_fail',
            screenShake: true,
          };
        }
        return {
          speaker: activeHero,
          line: 'Рано! Спершу мають спрацювати троє: Вінник (дрони на тарілці), Баба Галя (чайник у центрі) та Зеля (поговорити з рубильником)!',
        };
      }

      if (activeHero === 'villain') {
        return {
          setFlags: ['act3_complete', 'town_power_restored'],
          transitionScene: { sceneId: 'yard_festive', spawn: { x: 640, y: 605 } },
          sfx: 'success',
          line: 'Хуйло тисне «ТУ САМУ КНОПКУ» — і замість вибуху спалахує яскраве світло над усією Україною!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Усе готово! Залишився фірмовий штрих: перемкнись на Хуйла й натисни «Дія» на червоній кнопці!',
      };
    }
  }

  // --- ACT 3: FESTIVE EPILOGUE ---
  if (hotspotId === 'festive_table') {
    return {
      openFullEpilogue: true,
      sfx: 'success',
      heroAnim: 'laugh',
    };
  }

  if (hotspotId === 'epilogue_galya') {
    return { dialogueId: 'epilogue_galya' };
  }

  if (hotspotId === 'epilogue_vynnyk') {
    return {
      speaker: 'vynnyk',
      spawnMusicNotes: true,
      heroAnim: 'laugh',
      line: 'Браво команді! Після такого туру підземеллями й телевежею навіть мій мікрофон заслуговує на чашку теплого чаю!',
    };
  }

  if (hotspotId === 'epilogue_zelia') {
    return {
      speaker: 'zelia',
      heroAnim: 'laugh',
      line: 'Дипломатія, трохи ізострічки, нуль паніки — і світло знову в хаті! Тицяй на чайний стіл, щоб подивитися фінальні підсумки.',
    };
  }

  if (hotspotId === 'epilogue_villain') {
    return {
      speaker: 'villain',
      heroAnim: 'surprised',
      line: 'Я взагалі хотів усе вимкнути... Чому на мою червону кнопку увімкнулася святкова гірлянда і борщ?!',
    };
  }

  if (hotspotId === 'epilogue_cat') {
    return {
      speaker: 'cat',
      heroAnim: 'laugh',
      line: 'Мур-р-р... Оце мені серіал! Світло є, таранька є, чайник свистить — кращої пригоди не вигадаєш.',
    };
  }

  // --- MARKET ALLEY & SUPERMARKETS ---
  if (hotspotId === 'alley_to_shop') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Стежка назад до затишної сільської крамниці «Свічка».',
      };
    }
    return {
      transitionScene: { sceneId: 'shop', spawn: { x: 245, y: 625 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'enter_silpo') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Яскрава вивіска «Сільпо» й аромат свіжої випічки манять навіть крізь темряву блекауту.',
      };
    }
    return {
      transitionScene: { sceneId: 'silpo', spawn: { x: 980, y: 615 } },
      setFlags: ['visited_silpo'],
      sfx: 'door',
    };
  }

  if (hotspotId === 'silpo_to_alley') {
    if (verb === 'look') {
      return { speaker: 'narrator', line: 'Скляні двері на Торгову алею.' };
    }
    return {
      transitionScene: { sceneId: 'market_alley', spawn: { x: 225, y: 565 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'enter_fora') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Супермаркет «Фора» обіцяє жовті знижки -99% і зарядну станцію біля входу.',
      };
    }
    return {
      transitionScene: { sceneId: 'fora', spawn: { x: 880, y: 610 } },
      setFlags: ['visited_fora'],
      sfx: 'door',
    };
  }

  if (hotspotId === 'fora_to_alley') {
    if (verb === 'look') {
      return { speaker: 'narrator', line: 'Вихід із «Фори» на Торгову алею.' };
    }
    return {
      transitionScene: { sceneId: 'market_alley', spawn: { x: 640, y: 565 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'enter_atb') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Легендарний «АТБ-Маркет»! Кажуть, його синій пакет переживе навіть кінець світу.',
      };
    }
    return {
      transitionScene: { sceneId: 'atb', spawn: { x: 1060, y: 625 } },
      setFlags: ['visited_atb'],
      sfx: 'door',
    };
  }

  if (hotspotId === 'atb_to_alley') {
    if (verb === 'look') {
      return { speaker: 'narrator', line: 'Вихід з «АТБ» на Торгову алею.' };
    }
    return {
      transitionScene: { sceneId: 'market_alley', spawn: { x: 1005, y: 565 } },
      sfx: 'door',
    };
  }

  if (hotspotId === 'alley_generator') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Жовтий дизель-генератор героїчно тягне каси «Фори» й «АТБ». Дроти обмотано фірмовим пакетом «АТБ»!',
      };
    }
    if (verb === 'use') {
      if (activeHero === 'villain') {
        return {
          failId: 'fail_electrocution',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      return {
        speaker: activeHero,
        heroAnim: 'interact',
        line: 'Генератор бадьоро пихтить на повну потужність — краще не чіпати паливний кран!',
      };
    }
    return {
      speaker: activeHero,
      line: 'Гуде, мов козацький трактор у степу: дир-дир-дир!',
    };
  }

  if (hotspotId === 'alley_carts') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Стрункий ряд металевих візків «АТБ», у яких кожне четверте колесо живе власним життям.',
      };
    }
    return {
      speaker: activeHero,
      heroAnim: 'laugh',
      line: 'Не час кататися на візках, хоча з гори до Водонапірної вежі був би славний тест-драйв!',
    };
  }

  // --- SILPO INTERIOR ---
  if (hotspotId === 'silpo_bakery') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_croissant
          ? 'На теплій полиці залишилися багети — найсмачніший круасан уже в сумці!'
          : 'Від вітрини «Випічка» лине неймовірний аромат свіжих золотистих круасанів!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_croissant) {
        return {
          speaker: activeHero,
          giveItem: 'silpo_croissant',
          setFlags: ['took_croissant'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Свіженький хрусткий круасан із «Сільпо»! Смакуватиме охоронцю Петру або підійде до перцю проти голуба!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Більше безкоштовних дегустаційних круасанів немає.',
      };
    }
    return {
      speaker: activeHero,
      line: 'Оце запах! Навіть у блекаут «Сільпо» тримає хрумку марку.',
    };
  }

  if (hotspotId === 'silpo_kso') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Екран КСО світиться червоним: «АВАРІЙНИЙ РЕЖИМ: ПРИЙМАЄТЬСЯ ТІЛЬКИ КУПОН АБО VIP-ШАРМ».',
      };
    }
    if (verb === 'use') {
      if (selectedItem === 'fora_coupon' && !flags.took_batteries) {
        return {
          speaker: 'robot',
          removeItem: 'fora_coupon',
          giveItem: 'batteries',
          setFlags: ['took_batteries', 'kso_hacked'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'ПІК! Купон «Фори» несподівано спрацював у «Сільпо» — отримайте дві заряджені батарейки!',
        };
      }
      if (activeHero === 'vynnyk' && !flags.took_batteries) {
        return {
          speaker: 'vynnyk',
          giveItem: 'batteries',
          setFlags: ['took_batteries', 'kso_hacked'],
          sfx: 'success',
          heroAnim: 'laugh',
          spawnMusicNotes: true,
          line: 'Вінник проспівав пін-код касі — КСО розчулилася і подарувала дві заряджені батарейки!',
        };
      }
      if (activeHero === 'villain') {
        return {
          failId: 'fail_silpo_selfcheckout',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
    }
    return { dialogueId: 'silpo_kso_talk' };
  }

  if (hotspotId === 'silpo_chandelier') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Розкішна козацька стімпанк-люстра з шестернями й гасовими лампами! Тільки дизайнери «Сільпо» могли таке придумати.',
      };
    }
    return {
      speaker: activeHero,
      line: 'Гойдати таку красу ми точно не будемо — ще й світить вона краще за прожектор!',
    };
  }

  // --- FORA INTERIOR ---
  if (hotspotId === 'fora_promo_shelf') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_fora_coupon
          ? 'Усі жовті цінники «АКЦІЯ» на місці, але головний купон уже в нас.'
          : 'Між пачками кукурудзяних пластівців стирчить яскравий акційний купон «Фори -99%»!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_fora_coupon) {
        return {
          speaker: activeHero,
          giveItem: 'fora_coupon',
          setFlags: ['took_fora_coupon'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Зловили гарячу знижку! Купон «Фори -99%» стане в пригоді навіть на касі «Сільпо»!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Ліміт акційних купонів: 1 штука в одні руки!',
      };
    }
  }

  if (hotspotId === 'fora_fridge') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_energy_kvass
          ? 'Холодильник приємно дзюрчить прохолодою.'
          : 'У крижаному холодильнику «НАПІЇ» виблискує пляшка «Козацького енерго-квасу»!',
      };
    }
    if (verb === 'use') {
      if (activeHero === 'villain') {
        return {
          failId: 'fail_fora_fridge',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      if (!flags.took_energy_kvass) {
        return {
          speaker: activeHero,
          giveItem: 'energy_kvass',
          setFlags: ['took_energy_kvass'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Взяли крижаний «Козацький енерго-квас»! Петру в диспетчерській він точно сподобається!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Дверцята краще тримати зачиненими — бережемо холод на випадок блекауту!',
      };
    }
  }

  if (hotspotId === 'fora_powerstation') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'Портативна зарядна станція «Фори» показує 98% заряду! Можна зарядити корпус ліхтарика або батарейки.',
      };
    }
    if (verb === 'use') {
      if (selectedItem === 'flashlight_body' || inventory.includes('flashlight_body')) {
        return {
          speaker: activeHero,
          removeItem: 'flashlight_body',
          giveItem: 'working_flashlight',
          setFlags: ['crafted_flashlight', 'took_batteries'],
          sfx: 'success',
          heroAnim: 'laugh',
          line: 'Підключили корпус ліхтарика до зарядної станції «Фори» — і за хвилину отримали готовий Робочий ліхтар!',
        };
      }
      if (!flags.took_batteries && !inventory.includes('batteries') && !inventory.includes('working_flashlight')) {
        return {
          speaker: activeHero,
          giveItem: 'batteries',
          setFlags: ['took_batteries'],
          sfx: 'success',
          heroAnim: 'interact',
          line: 'Швидка зарядка у «Форі»! Ось дві свіжозаряджені батарейки!',
        };
      }
      return {
        speaker: activeHero,
        line: 'У нас уже все заряджено — дякуємо «Форі» за розетку!',
      };
    }
  }

  if (hotspotId === 'fora_checkout') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Каса «Фори» з тепленьким ліхтариком і касиркою, яка знає всі сільські новини.',
      };
    }
    return { dialogueId: 'fora_checkout_talk' };
  }

  // --- ATB INTERIOR ---
  if (hotspotId === 'atb_bag_pyramid') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: flags.took_atb_bag
          ? 'Монументальна піраміда пакетів «АТБ» — гордість інженерії!'
          : 'Велична підсвічена піраміда фірмових синіх пакетів «АТБ». Ізолює струм краще за ізострічку!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_atb_bag) {
        return {
          speaker: activeHero,
          giveItem: 'atb_bag',
          setFlags: ['took_atb_bag'],
          sfx: 'pickup',
          heroAnim: 'laugh',
          line: 'Здобули «Легендарний пакет АТБ»! Міцніший за титан — можна заізолювати щиток на вежі або коробку у дворі!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Один легендарний пакет «АТБ» у домі — і сім’я укомплектована на десять років уперед!',
      };
    }
  }

  if (hotspotId === 'atb_tovar_dnia') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        heroAnim: 'look',
        line: 'У яскраво-жовтому кошику «ТОВАР ДНЯ» є все: від радіо та ліхтариків до чарівної ізострічки й міні-дрона!',
      };
    }
    if (verb === 'use') {
      if (!flags.took_pepper && !inventory.includes('pepper') && !inventory.includes('fiery_pie')) {
        return {
          speaker: activeHero,
          giveItem: 'pepper',
          setFlags: ['took_pepper'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'У кошику «Товар Дня» знайшовся пакетик пекучого перцю «Домашній»! Чудово підійде до круасана чи пиріжка!',
        };
      }
      if (!flags.took_atb_tape && !inventory.includes('duct_tape')) {
        return {
          speaker: activeHero,
          giveItem: 'duct_tape',
          setFlags: ['took_atb_tape'],
          sfx: 'pickup',
          heroAnim: 'interact',
          line: 'Ого, акційна синя ізострічка в «Товарі Дня»! Таке в хозяйстві зайвим не буває!',
        };
      }
      return {
        speaker: activeHero,
        heroAnim: 'laugh',
        line: 'Усе найцікавіше з кошика «Товар Дня» ми вже роздивилися!',
      };
    }
  }

  if (hotspotId === 'atb_checkout') {
    if (verb === 'look') {
      return {
        speaker: 'narrator',
        line: 'Легендарна швидкісна стрічка каси «АТБ». За правилами суворих бабусь, без черги сюди не потикатися!',
      };
    }
    if (verb === 'use' || verb === 'talk') {
      if (activeHero === 'villain') {
        return {
          failId: 'fail_atb_queue',
          sfx: 'spark_fail',
          screenShake: true,
        };
      }
      if (activeHero === 'galya') {
        return {
          speaker: 'galya',
          heroAnim: 'laugh',
          line: 'Добрий вечір, дівчатка! Усе чесно, ми тільки подивитися «Товар Дня» і пакет узяли!',
        };
      }
      if (activeHero === 'vynnyk') {
        return {
          speaker: 'vynnyk',
          heroAnim: 'laugh',
          spawnMusicNotes: true,
          line: 'Вінник підморгнув черзі — і вся каса «АТБ» пропустила його без єдиного бурчання!',
        };
      }
      return {
        speaker: activeHero,
        line: 'Черга чемна, пакет на місці — ідеальний порядок у «АТБ»!',
      };
    }
  }

  return {
    speaker: activeHero,
    line: 'Цікаво, але поки що це ні до чого не приводить.',
  };
}
