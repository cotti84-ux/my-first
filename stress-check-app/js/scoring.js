// 採点ロジック（厚労省標準方式・合計点数法）

/**
 * 回答値をスコアに変換する
 * @param {number} value - 回答値（1〜4）
 * @param {boolean} reversed - 逆転項目かどうか
 * @returns {number} スコア（1〜4、高い=高ストレス）
 */
function scoreItem(value, reversed) {
  if (reversed) {
    return 5 - value; // 1→4, 2→3, 3→2, 4→1
  }
  return value;
}

/**
 * 全質問の回答からスコアを計算する
 * @param {Object} answers - { "A1": 1, "A2": 3, ... } 形式の回答データ
 * @returns {Object} 計算結果
 */
function calculateScores(answers) {
  const itemScores = {};
  const allItems = [
    ...QUESTIONS.A.items,
    ...QUESTIONS.B.items,
    ...QUESTIONS.C.items,
    ...QUESTIONS.D.items,
  ];

  // 各項目のスコアを計算
  for (const item of allItems) {
    const rawValue = answers[item.id];
    if (rawValue !== undefined) {
      itemScores[item.id] = scoreItem(rawValue, item.reversed);
    }
  }

  // セクション合計
  const sectionScores = {};
  for (const section of ["A", "B", "C", "D"]) {
    const items = QUESTIONS[section].items;
    let total = 0;
    for (const item of items) {
      total += itemScores[item.id] || 0;
    }
    sectionScores[section] = total;
  }

  // 下位尺度スコア
  const subscaleScores = {};
  for (const section of ["A", "B", "C", "D"]) {
    subscaleScores[section] = SUBSCALES[section].map((sub) => {
      let total = 0;
      for (const id of sub.items) {
        total += itemScores[id] || 0;
      }
      return {
        name: sub.name,
        score: total,
        max: sub.items.length * 4,
        items: sub.items,
      };
    });
  }

  // 高ストレス判定
  const bTotal = sectionScores.B;
  const acTotal = sectionScores.A + sectionScores.C;
  const highStress = bTotal >= 77 || (bTotal >= 63 && acTotal >= 76);

  const highStressDetail = {
    criterion1: bTotal >= 77,
    criterion2: bTotal >= 63 && acTotal >= 76,
    bTotal,
    acTotal,
  };

  return {
    itemScores,
    sectionScores,
    subscaleScores,
    highStress,
    highStressDetail,
  };
}

/**
 * ストレスレベルのラベルを返す
 * @param {number} score - スコア
 * @param {number} max - 最大値
 * @returns {string} ラベル
 */
function getStressLevel(score, max) {
  const ratio = score / max;
  if (ratio >= 0.75) return "高い";
  if (ratio >= 0.5) return "やや高い";
  if (ratio >= 0.25) return "やや低い";
  return "低い";
}

/**
 * ストレスレベルに対応するCSSクラスを返す
 */
function getStressLevelClass(score, max) {
  const ratio = score / max;
  if (ratio >= 0.75) return "level-high";
  if (ratio >= 0.5) return "level-mid-high";
  if (ratio >= 0.25) return "level-mid-low";
  return "level-low";
}
