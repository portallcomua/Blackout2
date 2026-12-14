import { HeroId, SceneCondition } from '../types/game';

export class QuestState {
  static matches(
    cond: SceneCondition | undefined,
    flags: Record<string, boolean>,
    inventory: string[],
    activeHero: HeroId
  ): boolean {
    if (!cond) return true;
    if (cond.hasFlags?.some((f) => !flags[f])) return false;
    if (cond.notFlags?.some((f) => Boolean(flags[f]))) return false;
    if (cond.hasItems?.some((i) => !inventory.includes(i))) return false;
    if (cond.notItems?.some((i) => inventory.includes(i))) return false;
    if (cond.heroIs && !cond.heroIs.includes(activeHero)) return false;
    return true;
  }

  static getCurrentObjective(
    flags: Record<string, boolean>,
    inventory: string[],
    sceneId: string
  ): string {
    if (sceneId === 'yard_festive' || flags.act3_complete) {
      return 'Перемога! Поговори з командою або натисни на чайний стіл для підсумків!';
    }
    if (sceneId === 'tv_roof') {
      const stepsDone = [
        flags.roof_vynnyk_done ? 'Вінник ✓' : 'Вінник (тарілка)',
        flags.roof_galya_done ? 'Галя ✓' : 'Галя (чайник)',
        flags.roof_zelia_done ? 'Зеля ✓' : 'Зеля (рубильник)',
      ].join(' · ');
      if (flags.roof_vynnyk_done && flags.roof_galya_done && flags.roof_zelia_done) {
        return 'Усі готові! Перемкнись на Хуйла і натисни «Дія» на рубильнику!';
      }
      return `Командний фінал: ${stepsDone}`;
    }
    if (sceneId === 'bunker') {
      if (!flags.phases_balanced) {
        return 'Налаштуй Пульт фаз (7 · 2 · 1 або Золотий запобіжник)';
      }
      if (!flags.samovar_disabled) {
        return 'Зупини Самовар-реактор і піднімися драбиною на Телевежу';
      }
      return 'Лізь драбиною праворуч на Верхній майданчик телевежі (Акт 3)';
    }
    if (sceneId === 'rem_dispatch') {
      if (!flags.turnstile_passed) {
        return 'Пройди турнікет «АнтиЗайчик» або приспи охоронця Петра';
      }
      if (!flags.bunker_unlocked) {
        return 'Відкрий бронедвері в «Генштаб Чайника» шифром 49 → 21 → 7';
      }
      return 'Заходь у бронедвері бункера праворуч';
    }
    if (sceneId === 'collector') {
      if (!inventory.includes('access_card')) {
        return 'Увімкни ліхтар, вивчи шифр на стіні й дістань Перепустку РЕМ з-під решітки';
      }
      return 'Йди тунелем у диспетчерську РЕМ';
    }
    if (flags.manhole_unlocked || flags.act1_complete) {
      return 'Спустися у люк «КИЇВ» біля Водонапірної вежі в Акт 2!';
    }
    if (inventory.includes('magic_teapot')) {
      return 'Поверни чайник Бабі Галі у двір — у ньому підказка на Акт 2!';
    }
    if (sceneId === 'tower') {
      if (!flags.pigeon_chased) {
        return 'Зжени нахабного голуба з підйомника (спів Вінника або вогняний пиріжок)';
      }
      return 'Запусти підйомник або дотягнися ласо-кішкою до чайника!';
    }
    if (sceneId === 'shop') {
      if (!inventory.includes('mega_battery')) {
        return 'Домовся з продавчинею Людою про Мега-акумулятор';
      }
      return 'Вирушай до Водонапірної вежі через правий прохід';
    }
    if (flags.act1_shed_complete) {
      return 'Йди через хвіртку до крамниці «Свічка» та Водонапірної вежі';
    }
    if (sceneId === 'shed') {
      if (!inventory.includes('working_flashlight')) {
        return 'Змайструй робочий ліхтар і візьми мотузку у сараї';
      }
      if (!inventory.includes('secret_plan')) {
        return 'Відкрий загадковий ящик «УКРАЇНА 1963»';
      }
    }
    if (!flags.shed_unlocked) {
      return 'З’ясуй, куди зник чайник, і знайди спосіб відкрити сарай';
    }
    return 'Зайди в сарай і досліди сліди злодія';
  }

  static getSmartHint(
    flags: Record<string, boolean>,
    inventory: string[],
    sceneId: string
  ): { title: string; text: string } {
    if (sceneId === 'yard_festive' || flags.act3_complete) {
      return {
        title: 'Перемога!',
        text: 'Усі 3 акти пройдено! Натисни на Святковий чайний стіл або поговори з Бабою Галею, щоб побачити повну статистику, журнал провалів і фінальні титри.',
      };
    }
    if (sceneId === 'tv_roof') {
      return {
        title: 'Командний фінал (4 герої по черзі)',
        text: '1) Вінник (Дія) на Радарній тарілці розганяє дронів. 2) Баба Галя (Дія) на Чайнику в центрі перемикає кабель. 3) Зеля (Говорити) на Рубильнику ліворуч знімає захист. 4) Хуйло (Дія) тисне Червону Кнопку на Рубильнику!',
      };
    }
    if (sceneId === 'bunker') {
      return {
        title: 'Пульт фаз і Самовар-реактор',
        text: 'Натисни «Дія» на Пульті розподілу фаз ліворуч і вистав код 7 · 2 · 1 (або встав Золотий запобіжник від Петра). Потім перекрий кран на Самовар-реакторі та лізь на Телевежу!',
      };
    }
    if (sceneId === 'rem_dispatch') {
      return {
        title: 'Охоронець Петро та «АнтиЗайчик»',
        text: 'Пройти можна будь-як: 1) Прикласти Перепустку РЕМ до турнікета. 2) Пригостити Петра пиріжком / колисковою Вінника / блефом Зелі. 3) Заговорити турнікет у ролі Зелі. Потім відкрий бронедвері праворуч!',
      };
    }
    if (sceneId === 'collector') {
      return {
        title: 'Підземний колектор',
        text: 'Спершу увімкни Робочий ліхтар (кнопка «Світло» внизу). Потім оглянь шифр «49 → 21 → 7» на стіні, поговори з Жабою-філософом і дістань Перепустку РЕМ з-під решітки (Ласо-кішка, лом, Вінник чи Галя).',
      };
    }
    if (flags.manhole_unlocked || flags.act1_complete) {
      return {
        title: 'Шлях у Акт 2 відкрито!',
        text: 'Іди до Водонапірної вежі та натисни на Люк «КИЇВ» знизу сцени — спустишся у Підземний колектор!',
      };
    }
    if (inventory.includes('magic_teapot')) {
      return {
        title: 'Фінал Акта 1 поруч',
        text: 'Ти зняв чайник із вежі! Повернися у «Нічне подвір’я Баби Галі» та покажи його Бабі Галі, або одразу спускайся в Люк «КИЇВ» біля вежі!',
      };
    }
    if (sceneId === 'tower') {
      if (!flags.pigeon_chased) {
        return {
          title: 'Як прогнати Голуба-рекетира',
          text: '1) Перемкнись на Вінника й заспівай йому! 2) Поєднай Вишневий пиріжок + Перцеву приправу й пригости голуба. 3) Поговори з ним у ролі Зелі.',
        };
      }
      return {
        title: 'Як дістати чайник на вежі',
        text: '1) Поєднай Мотузку з Гайкою (Ласо-кішка) і зачепи підйомник! 2) Застосуй Мега-акумулятор на щиток. 3) Перемкнись на Хуйла й натисни «Дія» на іскрящому щитку.',
      };
    }
    if (sceneId === 'shop') {
      return {
        title: 'Крамниця «Свічка»',
        text: 'Поговори з Людою! Мега-акумулятор можна виміняти на гайку, здобути піснею Вінника чи дипломатією Зелі. Також візьми перцеву приправу з полиці!',
      };
    }
    if (!flags.met_galya) {
      return {
        title: 'Порада оповідача',
        text: 'Спочатку поговори з Бабою Галею біля хати (команда «Говорити»). Вона бачила напрямок слідів і дасть теплий пиріжок.',
      };
    }
    if (!flags.shed_unlocked) {
      return {
        title: 'Як відкрити сарай (4 способи!)',
        text: '1) Знайди ключ у щілині тину. 2) Перемкнись на Бабу Галю. 3) Перемкнись на Хуйла й штурхни двері, щоб добути лом. 4) Поговори з замком у ролі Зелі.',
      };
    }
    if (sceneId === 'yard') {
      return {
        title: 'Шлях відкритий',
        text: 'У сараї праворуч є ліхтарик і мотузка, а через хвіртку по центру двору можна потрапити в крамницю «Свічка» та до водонапірної вежі!',
      };
    }
    if (!inventory.includes('flashlight_body') || !inventory.includes('duct_tape')) {
      return {
        title: 'Огляд верстата',
        text: 'У сараї перевір верстат ліворуч (корпус ліхтарика та синя ізострічка) і підбери міцну мотузку знизу.',
      };
    }
    if (!inventory.includes('batteries')) {
      return {
        title: 'Як зарядити батарейки',
        text: 'Замотай велогенератор синьою ізострічкою, а потім покрути педалі (Дія).',
      };
    }
    if (!inventory.includes('working_flashlight')) {
      return {
        title: 'Крафт в інвентарі',
        text: 'Натисни на Корпус ліхтарика -> «Поєднати» -> Заряджені батарейки!',
      };
    }
    if (!inventory.includes('secret_plan')) {
      return {
        title: 'Таємний ящик',
        text: 'Відкрий ящик «УКРАЇНА 1963» (ліхтарем, ломом або за допомогою Баби Галі), щоб дізнатися маршрут злодія до вежі.',
      };
    }
    return {
      title: 'Далі — до крамниці!',
      text: 'Виходь у двір і заходь у хвіртку до крамниці «Свічка» (по центру за тином).',
    };
  }
}
