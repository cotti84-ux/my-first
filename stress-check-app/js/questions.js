// 職業性ストレス簡易調査票 - 57問の質問データ
const QUESTIONS = {
  A: {
    title: "あなたの仕事についてうかがいます。最もあてはまるものに○を付けてください。",
    options: ["そうだ", "まあそうだ", "ややちがう", "ちがう"],
    items: [
      // A1-A7: ネガティブ項目（「そうだ」=ストレス高→反転して高スコアに）
      { id: "A1", text: "非常にたくさんの仕事をしなければならない", reversed: true },
      { id: "A2", text: "時間内に仕事が処理しきれない", reversed: true },
      { id: "A3", text: "一生懸命働かなければならない", reversed: true },
      { id: "A4", text: "かなり注意を集中する必要がある", reversed: true },
      { id: "A5", text: "高度の知識や技術が必要なむずかしい仕事だ", reversed: true },
      { id: "A6", text: "勤務時間中はいつも仕事のことを考えていなければならない", reversed: true },
      { id: "A7", text: "からだを大変よく使う仕事だ", reversed: true },
      // A8-A10: ポジティブ項目（「ちがう」=ストレス高→そのまま高スコア）
      { id: "A8", text: "自分のペースで仕事ができる", reversed: false },
      { id: "A9", text: "自分で仕事の順番・やり方を決めることができる", reversed: false },
      { id: "A10", text: "職場の仕事の方針に自分の意見を反映できる", reversed: false },
      // A11-A15: ネガティブ項目（「そうだ」=ストレス高→反転）
      { id: "A11", text: "自分の技能や知識を仕事で使うことが少ない", reversed: true },
      { id: "A12", text: "私の部署内で意見のくい違いがある", reversed: true },
      { id: "A13", text: "私の部署と他の部署とはうまが合わない", reversed: true },
      { id: "A14", text: "私の職場の雰囲気は友好的である", reversed: false },
      { id: "A15", text: "私の職場の作業環境（騒音、照明、温度、換気など）はよくない", reversed: true },
      // A16-A17: ポジティブ項目（「ちがう」=ストレス高→そのまま）
      { id: "A16", text: "仕事の内容は自分にあっている", reversed: false },
      { id: "A17", text: "働きがいのある仕事だ", reversed: false },
    ],
  },
  B: {
    title:
      "最近1か月間のあなたの状態についてうかがいます。最もあてはまるものに○を付けてください。",
    options: [
      "ほとんどなかった",
      "ときどきあった",
      "しばしばあった",
      "ほとんどいつもあった",
    ],
    items: [
      { id: "B1", text: "活気がわいてくる", reversed: true },
      { id: "B2", text: "元気がいっぱいだ", reversed: true },
      { id: "B3", text: "生き生きする", reversed: true },
      { id: "B4", text: "怒りを感じる", reversed: false },
      { id: "B5", text: "内心腹立たしい", reversed: false },
      { id: "B6", text: "イライラしている", reversed: false },
      { id: "B7", text: "ひどく疲れた", reversed: false },
      { id: "B8", text: "へとへとだ", reversed: false },
      { id: "B9", text: "だるい", reversed: false },
      { id: "B10", text: "気がはりつめている", reversed: false },
      { id: "B11", text: "不安だ", reversed: false },
      { id: "B12", text: "落着かない", reversed: false },
      { id: "B13", text: "ゆううつだ", reversed: false },
      { id: "B14", text: "何をするのも面倒だ", reversed: false },
      { id: "B15", text: "物事に集中できない", reversed: false },
      { id: "B16", text: "気分が晴れない", reversed: false },
      { id: "B17", text: "仕事が手につかない", reversed: false },
      { id: "B18", text: "悲しいと感じる", reversed: false },
      { id: "B19", text: "めまいがする", reversed: false },
      { id: "B20", text: "体のふしぶしが痛む", reversed: false },
      { id: "B21", text: "頭が重かったり頭痛がする", reversed: false },
      { id: "B22", text: "首筋や肩がこる", reversed: false },
      { id: "B23", text: "腰が痛い", reversed: false },
      { id: "B24", text: "目が疲れる", reversed: false },
      { id: "B25", text: "動悸や息切れがする", reversed: false },
      { id: "B26", text: "胃腸の具合が悪い", reversed: false },
      { id: "B27", text: "食欲がない", reversed: false },
      { id: "B28", text: "便秘や下痢をする", reversed: false },
      { id: "B29", text: "よく眠れない", reversed: false },
    ],
  },
  C: {
    title:
      "あなたの周りの方々についてうかがいます。最もあてはまるものに○を付けてください。",
    subtitle:
      "次の人たちはどのくらい気軽に話ができますか？",
    options: ["非常に", "かなり", "多少", "全くない"],
    items: [
      { id: "C1", text: "上司", group: "talk", reversed: false },
      { id: "C2", text: "職場の同僚", group: "talk", reversed: false },
      { id: "C3", text: "配偶者、家族、友人等", group: "talk", reversed: false },
    ],
    groups: [
      {
        key: "talk",
        label: "次の人たちはどのくらい気軽に話ができますか？",
        items: ["C1", "C2", "C3"],
      },
      {
        key: "consult",
        label: "あなたが困った時、次の人たちはどのくらい頼りになりますか？",
        items: ["C4", "C5", "C6"],
      },
      {
        key: "listen",
        label:
          "あなたの個人的な問題を相談したら、次の人たちはどのくらいきいてくれますか？",
        items: ["C7", "C8", "C9"],
      },
    ],
  },
  D: {
    title: "満足度についてうかがいます。",
    options: ["満足", "まあ満足", "やや不満足", "不満足"],
    // D: 「不満足」=4がストレス高→そのまま（reversed: false）
    items: [
      { id: "D1", text: "仕事に満足だ", reversed: false },
      { id: "D2", text: "家庭生活に満足だ", reversed: false },
    ],
  },
};

// C セクションの追加質問（グループ別）
// C: 「全くない」=4がストレス高（サポートなし）→そのまま（reversed: false）
QUESTIONS.C.items = [
  // 気軽に話ができますか？
  { id: "C1", text: "上司", group: "talk", reversed: false },
  { id: "C2", text: "職場の同僚", group: "talk", reversed: false },
  { id: "C3", text: "配偶者、家族、友人等", group: "talk", reversed: false },
  // 頼りになりますか？
  { id: "C4", text: "上司", group: "consult", reversed: false },
  { id: "C5", text: "職場の同僚", group: "consult", reversed: false },
  { id: "C6", text: "配偶者、家族、友人等", group: "consult", reversed: false },
  // きいてくれますか？
  { id: "C7", text: "上司", group: "listen", reversed: false },
  { id: "C8", text: "職場の同僚", group: "listen", reversed: false },
  { id: "C9", text: "配偶者、家族、友人等", group: "listen", reversed: false },
];

// 下位尺度の定義
const SUBSCALES = {
  A: [
    { name: "心理的な仕事の負担（量）", items: ["A1", "A2", "A3"] },
    { name: "心理的な仕事の負担（質）", items: ["A4", "A5", "A6"] },
    { name: "自覚的な身体的負担度", items: ["A7"] },
    { name: "仕事のコントロール", items: ["A8", "A9", "A10"] },
    { name: "技能の活用度", items: ["A11"] },
    { name: "職場の対人関係", items: ["A12", "A13", "A14"] },
    { name: "職場環境", items: ["A15"] },
    { name: "仕事の適性度", items: ["A16"] },
    { name: "働きがい", items: ["A17"] },
  ],
  B: [
    { name: "活気", items: ["B1", "B2", "B3"] },
    { name: "イライラ感", items: ["B4", "B5", "B6"] },
    { name: "疲労感", items: ["B7", "B8", "B9"] },
    { name: "不安感", items: ["B10", "B11", "B12"] },
    { name: "抑うつ感", items: ["B13", "B14", "B15", "B16", "B17", "B18"] },
    {
      name: "身体愁訴",
      items: [
        "B19", "B20", "B21", "B22", "B23", "B24", "B25", "B26", "B27", "B28", "B29",
      ],
    },
  ],
  C: [
    { name: "上司からのサポート", items: ["C1", "C4", "C7"] },
    { name: "同僚からのサポート", items: ["C2", "C5", "C8"] },
    { name: "家族・友人からのサポート", items: ["C3", "C6", "C9"] },
  ],
  D: [
    { name: "仕事の満足度", items: ["D1"] },
    { name: "家庭生活の満足度", items: ["D2"] },
  ],
};
