export type SampleText = {
  id: string;
  category: string;
  label: string;
  text: string;
};

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: "01",
    category: "ordering",
    label: "カフェで注文",
    text: "Hello, I would like to order a coffee with milk and a chocolate croissant, please.",
  },
  {
    id: "02",
    category: "directions",
    label: "道を尋ねる",
    text: "Excuse me, could you tell me how to get to the nearest train station?",
  },
  {
    id: "03",
    category: "introduction",
    label: "自己紹介",
    text: "Nice to meet you. My name is Naomi and I am from Tokyo, Japan.",
  },
  {
    id: "04",
    category: "business",
    label: "ビジネス会話",
    text: "Thank you for your time today. I look forward to working with you on this project.",
  },
  {
    id: "05",
    category: "weather",
    label: "天気の話",
    text: "It is a beautiful day today, isn't it? The sky is clear and the temperature is perfect.",
  },
  {
    id: "06",
    category: "shopping",
    label: "買い物",
    text: "How much does this shirt cost? Do you have it in a smaller size or a different color?",
  },
  {
    id: "07",
    category: "restaurant",
    label: "レストラン",
    text: "Could we have the menu, please? We would also like to know today's special.",
  },
  {
    id: "08",
    category: "phone",
    label: "電話応対",
    text: "Hello, this is Naomi speaking. May I ask who is calling, please?",
  },
  {
    id: "09",
    category: "minimal-pairs",
    label: "発音練習(L/R)",
    text: "She received a long letter and read it slowly by the river last night.",
  },
  {
    id: "10",
    category: "minimal-pairs",
    label: "発音練習(TH)",
    text: "Three thieves thought they could steal the thirteen thick books from the bath.",
  },
];

export function getSampleById(id: string): SampleText | undefined {
  return SAMPLE_TEXTS.find((s) => s.id === id);
}
