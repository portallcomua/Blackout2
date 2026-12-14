import { CharacterDef, HeroId } from '../types/game';

export const CHARACTERS: Record<HeroId, CharacterDef> = {
  vynnyk: {
    id: 'vynnyk',
    name: 'Вінник',
    role: 'Зірковий тенор-слідчий',
    skill: 'Вокальна харизма: відволікає охорону, розганяє птахів та резонує з акустикою.',
    portraitUrl: '/src/assets/images/vynnyk_caricature_1797221888761.jpg',
    accentColor: '#f59e0b',
    coatColor: '#c98a1e',
    hairColor: '#d9a145',
    skinColor: '#f5cbb0',
    pantsColor: '#1e293b',
  },
  zelia: {
    id: 'zelia',
    name: 'Зеля',
    role: 'Майстер переговорів та імпровізації',
    skill: 'Дипломатія й блеф: заговорює зуби навіть іржавим замкам і бюрократам.',
    portraitUrl: '/src/assets/images/zelia_caricature_1797221889628.jpg',
    accentColor: '#84cc16',
    coatColor: '#55633a',
    hairColor: '#231b18',
    skinColor: '#f0c19b',
    pantsColor: '#2b3024',
  },
  villain: {
    id: 'villain',
    name: 'Хуйло',
    role: 'Підозрілий агент хаосу',
    skill: 'Тягнеться до заборонених кнопок і штурхає двері — провокує смішні катастрофи з корисним результатом.',
    portraitUrl: '/src/assets/images/villain_putin_caricature_1797228505368.jpg',
    accentColor: '#ef4444',
    coatColor: '#334155',
    hairColor: '#6b655e',
    skinColor: '#eabba1',
    pantsColor: '#1e293b',
  },
  galya: {
    id: 'galya',
    name: 'Баба Галя',
    role: 'Берегиня двору й народної інженерії',
    skill: 'Знає секретні защіпки сараю, ремонтує механізми шпилькою та тримає при собі пиріжки.',
    portraitUrl: '/src/assets/images/portrait_galya_1797183929924.jpg',
    accentColor: '#c084fc',
    coatColor: '#7e3b68',
    hairColor: '#cbd5e1',
    skinColor: '#f3c8a6',
    pantsColor: '#2d2333',
  },
};

export const NPC_PORTRAITS: Record<string, string> = {
  liuda: '/src/assets/images/shopkeeper_liuda_portrait_1797228505018.jpg',
  petro: '/src/assets/images/petro_guard_portrait_1797242874185.jpg',
};

export const HERO_LIST: CharacterDef[] = [
  CHARACTERS.vynnyk,
  CHARACTERS.zelia,
  CHARACTERS.villain,
  CHARACTERS.galya,
];
