export type VoiceCategory = "native" | "L2";

export type VoiceConfig = {
  id: string;
  flag: string;
  label: string;
  voice: string;
  voiceMale?: string;
  category: VoiceCategory;
  note?: string;
};

export const VOICES: VoiceConfig[] = [
  // ── Native English (11) ──
  {
    id: "en-US",
    flag: "🇺🇸",
    label: "アメリカ英語",
    voice: "en-US-AriaNeural",
    voiceMale: "en-US-GuyNeural",
    category: "native",
  },
  {
    id: "en-GB",
    flag: "🇬🇧",
    label: "イギリス英語",
    voice: "en-GB-SoniaNeural",
    voiceMale: "en-GB-RyanNeural",
    category: "native",
  },
  {
    id: "en-IN",
    flag: "🇮🇳",
    label: "インド英語",
    voice: "en-IN-NeerjaNeural",
    voiceMale: "en-IN-PrabhatNeural",
    category: "native",
  },
  {
    id: "en-AU",
    flag: "🇦🇺",
    label: "オーストラリア英語",
    voice: "en-AU-NatashaNeural",
    voiceMale: "en-AU-WilliamNeural",
    category: "native",
  },
  {
    id: "en-CA",
    flag: "🇨🇦",
    label: "カナダ英語",
    voice: "en-CA-ClaraNeural",
    voiceMale: "en-CA-LiamNeural",
    category: "native",
  },
  {
    id: "en-IE",
    flag: "🇮🇪",
    label: "アイルランド英語",
    voice: "en-IE-EmilyNeural",
    voiceMale: "en-IE-ConnorNeural",
    category: "native",
  },
  {
    id: "en-HK",
    flag: "🇭🇰",
    label: "香港英語",
    voice: "en-HK-YanNeural",
    voiceMale: "en-HK-SamNeural",
    category: "native",
  },
  {
    id: "en-PH",
    flag: "🇵🇭",
    label: "フィリピン英語",
    voice: "en-PH-RosaNeural",
    voiceMale: "en-PH-JamesNeural",
    category: "native",
  },
  {
    id: "en-SG",
    flag: "🇸🇬",
    label: "シンガポール英語",
    voice: "en-SG-LunaNeural",
    voiceMale: "en-SG-WayneNeural",
    category: "native",
  },
  {
    id: "en-NG",
    flag: "🇳🇬",
    label: "ナイジェリア英語",
    voice: "en-NG-EzinneNeural",
    voiceMale: "en-NG-AbeoNeural",
    category: "native",
  },
  {
    id: "en-ZA",
    flag: "🇿🇦",
    label: "南アフリカ英語",
    voice: "en-ZA-LeahNeural",
    voiceMale: "en-ZA-LukeNeural",
    category: "native",
  },

  // ── L2 accents (3) ── 非英語voiceに英文を流用
  {
    id: "ja-JP",
    flag: "🇯🇵",
    label: "日本人英語",
    voice: "ja-JP-NanamiNeural",
    voiceMale: "ja-JP-KeitaNeural",
    category: "L2",
    note: "日本語voiceに英文を読ませて訛り再現",
  },
  {
    id: "zh-CN",
    flag: "🇨🇳",
    label: "中国人英語",
    voice: "zh-CN-XiaoxiaoNeural",
    voiceMale: "zh-CN-YunxiNeural",
    category: "L2",
    note: "中国語voiceに英文を読ませて訛り再現",
  },
  {
    id: "vi-VN",
    flag: "🇻🇳",
    label: "ベトナム人英語",
    voice: "vi-VN-HoaiMyNeural",
    voiceMale: "vi-VN-NamMinhNeural",
    category: "L2",
    note: "ベトナム語voiceに英文を読ませて訛り再現",
  },
];

export const VOICE_IDS = VOICES.map((v) => v.id);

export function getVoiceById(id: string): VoiceConfig | undefined {
  return VOICES.find((v) => v.id === id);
}

export function isAllowedVoice(voiceName: string): boolean {
  return VOICES.some(
    (v) => v.voice === voiceName || v.voiceMale === voiceName,
  );
}
