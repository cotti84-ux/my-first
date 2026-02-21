// localStorage ユーティリティ

const STORAGE_KEY = "stressCheckResults";

/**
 * 全回答データを取得
 * @returns {Array} 回答データの配列
 */
function getAllResults() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

/**
 * IDで回答データを取得
 * @param {string} id
 * @returns {Object|null}
 */
function getResultById(id) {
  const results = getAllResults();
  return results.find((r) => r.id === id) || null;
}

/**
 * 回答データを保存
 * @param {Object} result - { name, department, date, answers, scores }
 * @returns {string} 保存したデータのID
 */
function saveResult(result) {
  const results = getAllResults();
  const id = "sc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  const entry = { id, ...result, savedAt: new Date().toISOString() };
  results.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  return id;
}

/**
 * 回答データを削除
 * @param {string} id
 */
function deleteResult(id) {
  const results = getAllResults().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
}

/**
 * 全データを削除
 */
function clearAllResults() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * 結果データをCSV形式に変換
 * @param {Array} results
 * @returns {string} CSV文字列
 */
function exportToCSV(results) {
  const headers = [
    "ID",
    "氏名",
    "部署",
    "回答日",
    "A合計",
    "B合計",
    "C合計",
    "D合計",
    "高ストレス判定",
    "基準①該当",
    "基準②該当",
  ];

  const rows = results.map((r) => {
    const s = r.scores;
    return [
      r.id,
      r.name,
      r.department,
      r.date,
      s.sectionScores.A,
      s.sectionScores.B,
      s.sectionScores.C,
      s.sectionScores.D,
      s.highStress ? "該当" : "非該当",
      s.highStressDetail.criterion1 ? "該当" : "非該当",
      s.highStressDetail.criterion2 ? "該当" : "非該当",
    ];
  });

  const bom = "\uFEFF";
  const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
  return bom + csv;
}

/**
 * CSVファイルをダウンロード
 * @param {string} csvContent
 * @param {string} filename
 */
function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
