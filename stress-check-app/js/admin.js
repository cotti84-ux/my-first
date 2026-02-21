// 管理者画面の制御

document.addEventListener("DOMContentLoaded", () => {
  const statsContainer = document.getElementById("statsContainer");
  const tableContainer = document.getElementById("tableContainer");
  const searchInput = document.getElementById("searchInput");
  const deptFilter = document.getElementById("deptFilter");
  const stressFilter = document.getElementById("stressFilter");
  const exportBtn = document.getElementById("exportBtn");
  const clearAllBtn = document.getElementById("clearAllBtn");
  const detailModal = document.getElementById("detailModal");
  const modalClose = document.getElementById("modalClose");
  const modalContent = document.getElementById("modalContent");

  // 初期描画
  refresh();

  // イベントリスナー
  searchInput.addEventListener("input", renderTable);
  deptFilter.addEventListener("change", renderTable);
  stressFilter.addEventListener("change", renderTable);

  exportBtn.addEventListener("click", () => {
    const results = getFilteredResults();
    if (results.length === 0) {
      alert("エクスポートするデータがありません。");
      return;
    }
    const csv = exportToCSV(results);
    const date = new Date().toISOString().split("T")[0];
    downloadCSV(csv, `stress-check-export-${date}.csv`);
  });

  clearAllBtn.addEventListener("click", () => {
    if (confirm("すべてのデータを削除しますか？この操作は元に戻せません。")) {
      clearAllResults();
      refresh();
    }
  });

  modalClose.addEventListener("click", () => {
    detailModal.classList.remove("active");
  });
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) {
      detailModal.classList.remove("active");
    }
  });

  function refresh() {
    renderStats();
    populateDeptFilter();
    renderTable();
  }

  function renderStats() {
    const results = getAllResults();
    const total = results.length;
    const highStress = results.filter((r) => r.scores.highStress).length;
    const highPct = total > 0 ? Math.round((highStress / total) * 100) : 0;
    const departments = new Set(results.map((r) => r.department)).size;

    statsContainer.innerHTML = `
      <div class="stat-card">
        <div class="stat-value">${total}</div>
        <div class="stat-label">総回答者数</div>
      </div>
      <div class="stat-card alert">
        <div class="stat-value">${highStress}</div>
        <div class="stat-label">高ストレス者数</div>
      </div>
      <div class="stat-card ${highPct >= 20 ? "alert" : ""}">
        <div class="stat-value">${highPct}%</div>
        <div class="stat-label">高ストレス者割合</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${departments}</div>
        <div class="stat-label">部署数</div>
      </div>`;
  }

  function populateDeptFilter() {
    const results = getAllResults();
    const departments = [...new Set(results.map((r) => r.department))].sort();
    const current = deptFilter.value;

    deptFilter.innerHTML = '<option value="">全部署</option>';
    for (const dept of departments) {
      const option = document.createElement("option");
      option.value = dept;
      option.textContent = dept;
      deptFilter.appendChild(option);
    }
    deptFilter.value = current;
  }

  function getFilteredResults() {
    let results = getAllResults();
    const search = searchInput.value.trim().toLowerCase();
    const dept = deptFilter.value;
    const stress = stressFilter.value;

    if (search) {
      results = results.filter((r) => r.name.toLowerCase().includes(search));
    }
    if (dept) {
      results = results.filter((r) => r.department === dept);
    }
    if (stress === "high") {
      results = results.filter((r) => r.scores.highStress);
    } else if (stress === "low") {
      results = results.filter((r) => !r.scores.highStress);
    }

    return results;
  }

  function renderTable() {
    const results = getFilteredResults();

    if (results.length === 0) {
      tableContainer.innerHTML = `
        <div class="empty-state">
          <div class="icon">&#128203;</div>
          <p>データがありません。</p>
          <a href="survey.html" class="btn btn-primary btn-sm" style="margin-top: 12px;">ストレスチェックに回答する</a>
        </div>`;
      return;
    }

    let html = `
      <table class="results-table">
        <thead>
          <tr>
            <th>氏名</th>
            <th>部署</th>
            <th>回答日</th>
            <th>A</th>
            <th>B</th>
            <th>C</th>
            <th>D</th>
            <th>判定</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>`;

    for (const r of results) {
      const s = r.scores;
      const rowClass = s.highStress ? "high-stress-row" : "";
      html += `
          <tr class="${rowClass}">
            <td>${escapeHtml(r.name)}</td>
            <td>${escapeHtml(r.department)}</td>
            <td>${r.date}</td>
            <td>${s.sectionScores.A}</td>
            <td>${s.sectionScores.B}</td>
            <td>${s.sectionScores.C}</td>
            <td>${s.sectionScores.D}</td>
            <td><span class="badge ${s.highStress ? "badge-danger" : "badge-success"}">
              ${s.highStress ? "高ストレス" : "非該当"}</span></td>
            <td>
              <button class="btn btn-secondary btn-sm" onclick="showDetail('${r.id}')">詳細</button>
              <button class="btn btn-danger btn-sm" onclick="deleteEntry('${r.id}')">削除</button>
            </td>
          </tr>`;
    }

    html += `</tbody></table>`;
    html += `<p style="color: #666; font-size: 0.8rem; margin-top: 8px;">${results.length} 件表示</p>`;
    tableContainer.innerHTML = html;
  }

  // グローバルに公開（onclick用）
  window.showDetail = function (id) {
    const result = getResultById(id);
    if (!result) return;

    const s = result.scores;
    let html = `
      <h3>${escapeHtml(result.name)}（${escapeHtml(result.department)}）</h3>
      <p style="color: #666; font-size: 0.85rem; margin-bottom: 16px;">回答日: ${result.date}</p>

      <div style="text-align: center; margin-bottom: 16px;">
        <span class="stress-badge ${s.highStress ? "high" : "low"}">
          ${s.highStress ? "高ストレス者に該当" : "高ストレス者に非該当"}
        </span>
      </div>

      <table class="subscale-table">
        <tr><th>セクション</th><th>スコア</th><th>最大</th></tr>
        <tr><td>A. 仕事のストレス要因</td><td>${s.sectionScores.A}</td><td>${17 * 4}</td></tr>
        <tr><td>B. 心身のストレス反応</td><td>${s.sectionScores.B}</td><td>${29 * 4}</td></tr>
        <tr><td>C. 周囲のサポート</td><td>${s.sectionScores.C}</td><td>${9 * 4}</td></tr>
        <tr><td>D. 満足度</td><td>${s.sectionScores.D}</td><td>${2 * 4}</td></tr>
      </table>

      <h4 style="margin-top: 16px; margin-bottom: 8px;">下位尺度</h4>
      <table class="subscale-table">
        <tr><th>尺度</th><th>スコア</th><th>判定</th></tr>`;

    for (const sec of ["A", "B", "C", "D"]) {
      for (const sub of s.subscaleScores[sec]) {
        const levelClass = getStressLevelClass(sub.score, sub.max);
        const levelLabel = getStressLevel(sub.score, sub.max);
        html += `
        <tr>
          <td>${sub.name}</td>
          <td>${sub.score} / ${sub.max}</td>
          <td><span class="level-label ${levelClass}">${levelLabel}</span></td>
        </tr>`;
      }
    }

    html += `</table>
      <div style="text-align: center; margin-top: 16px;">
        <a href="result.html?id=${result.id}" class="btn btn-primary btn-sm">詳細結果ページを開く</a>
      </div>`;

    modalContent.innerHTML = html;
    detailModal.classList.add("active");
  };

  window.deleteEntry = function (id) {
    const result = getResultById(id);
    if (!result) return;
    if (
      confirm(`${result.name}（${result.department}）のデータを削除しますか？`)
    ) {
      deleteResult(id);
      refresh();
    }
  };

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
});
