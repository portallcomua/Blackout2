import { HeroId, ItemCombination, ItemDef, SpeakerId } from '../types/game';

export class InventorySystem {
  private items: Record<string, ItemDef>;
  private combinations: ItemCombination[];

  constructor(items: ItemDef[], combinations: ItemCombination[]) {
    this.items = Object.fromEntries(items.map((item) => [item.id, item]));
    this.combinations = combinations;
  }

  getItem(id: string): ItemDef | undefined {
    return this.items[id];
  }

  tryCombine(
    idA: string,
    idB: string,
    activeHero: HeroId
  ): {
    success: boolean;
    resultItem?: string;
    message: string;
    speaker: SpeakerId;
    grantFlag?: string;
  } {
    if (idA === idB) {
      return {
        success: false,
        message: 'Поєднувати предмет сам із собою — це вже квантова фізика, а не квест.',
        speaker: 'narrator',
      };
    }

    const match = this.combinations.find(
      (c) => (c.itemA === idA && c.itemB === idB) || (c.itemA === idB && c.itemB === idA)
    );

    if (match) {
      return {
        success: true,
        resultItem: match.resultItem,
        message: match.message,
        speaker: match.speaker,
        grantFlag: match.grantFlag,
      };
    }

    const quips: Record<HeroId, string[]> = {
      vynnyk: [
        'Це не поєднується, як білі шкарпетки під лаковані туфлі.',
        'Навіть мій продюсер не зрозумів би такого реміксу.',
      ],
      zelia: [
        'Коаліція між цими двома предметами розвалилася ще до підписання.',
        'Звучить як ідея для скетчу, але в житті не спрацює.',
      ],
      villain: [
        'Дурниця! Це західна провокація, вони не скручуються разом!',
        'Натиснув би кнопку, але тут навіть кнопки немає.',
      ],
      galya: [
        'Ой, синку, не псуй господарство — це до купи не ліпиться.',
        'Краще б борщу поїв, ніж оце гайку до пирога тулити.',
      ],
    };

    const list = quips[activeHero];
    const hash = (idA.length + idB.length) % list.length;
    return {
      success: false,
      message: list[hash],
      speaker: activeHero,
    };
  }
}
