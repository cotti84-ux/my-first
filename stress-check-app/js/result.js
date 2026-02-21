// 結果表示画面の制御

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("resultContent");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">&#128270;</div>
        <p>結果データが見つかりません。</p>
        <a href="survey.html" class="btn btn-primary" style="margin-top: 16px;">ストレスチェックに回答する</a>
      </div>`;
    return;
  }

  const result = getResultById(id);
  if (!result) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">&#128270;</div>
        <p>指定されたIDの結果が見つかりません。</p>
        <a href="survey.html" class="btn btn-primary" style="margin-top: 16px;">ストレスチェックに回答する</a>
      </div>`;
    return;
  }

  renderResult(result);

  function renderResult(data) {
    const s = data.scores;
    const isHigh = s.highStress;

    let html = "";

    // ヘッダー
    html += `
      <div class="card result-header">
        <h2>${data.name} さんのストレスチェック結果</h2>
        <p style="color: #666; font-size: 0.9rem;">${data.department} ／ 回答日: ${data.date}</p>
        <div style="margin-top: 16px;">
          <span class="stress-badge ${isHigh ? "high" : "low"}">
            ${isHigh ? "高ストレス者に該当" : "高ストレス者に非該当"}
          </span>
        </div>
        ${
          isHigh
            ? `<p style="color: #dc2626; font-size: 0.85rem; margin-top: 12px;">
            ※ 医師による面接指導をお勧めします。</p>`
            : ""
        }
      </div>`;

    // セクション別スコア
    html += `
      <div class="card">
        <h3 style="margin-bottom: 16px;">セクション別スコア</h3>
        <div class="score-grid">
          ${scoreCard("A. 仕事のストレス要因", s.sectionScores.A, 17 * 4)}
          ${scoreCard("B. 心身のストレス反応", s.sectionScores.B, 29 * 4)}
          ${scoreCard("C. 周囲のサポート", s.sectionScores.C, 9 * 4)}
          ${scoreCard("D. 満足度", s.sectionScores.D, 2 * 4)}
        </div>
      </div>`;

    // 判定詳細
    html += `
      <div class="card">
        <h3 style="margin-bottom: 16px;">高ストレス判定の詳細</h3>
        <table class="subscale-table">
          <tr>
            <th>判定基準</th>
            <th>条件</th>
            <th>実際の値</th>
            <th>結果</th>
          </tr>
          <tr>
            <td>基準①</td>
            <td>B合計 &ge; 77</td>
            <td>B合計 = ${s.highStressDetail.bTotal}</td>
            <td><span class="badge ${s.highStressDetail.criterion1 ? "badge-danger" : "badge-success"}">
              ${s.highStressDetail.criterion1 ? "該当" : "非該当"}</span></td>
          </tr>
          <tr>
            <td>基準②</td>
            <td>B合計 &ge; 63 かつ A+C合計 &ge; 76</td>
            <td>B合計 = ${s.highStressDetail.bTotal}、A+C合計 = ${s.highStressDetail.acTotal}</td>
            <td><span class="badge ${s.highStressDetail.criterion2 ? "badge-danger" : "badge-success"}">
              ${s.highStressDetail.criterion2 ? "該当" : "非該当"}</span></td>
          </tr>
        </table>
      </div>`;

    // レーダーチャート
    html += `
      <div class="card">
        <h3 style="margin-bottom: 16px;">ストレスプロファイル</h3>
        <div class="chart-container">
          <canvas id="radarChart" width="400" height="400"></canvas>
        </div>
      </div>`;

    // 下位尺度の詳細
    const sectionNames = {
      A: "A. 仕事のストレス要因",
      B: "B. 心身のストレス反応",
      C: "C. 周囲のサポート",
      D: "D. 満足度",
    };

    for (const sec of ["A", "B", "C", "D"]) {
      html += `
        <div class="card">
          <h3 style="margin-bottom: 16px;">${sectionNames[sec]} - 下位尺度</h3>
          <table class="subscale-table">
            <tr>
              <th>尺度</th>
              <th>スコア</th>
              <th style="width: 30%;">レベル</th>
              <th>判定</th>
            </tr>`;

      for (const sub of s.subscaleScores[sec]) {
        const pct = Math.round((sub.score / sub.max) * 100);
        const levelClass = getStressLevelClass(sub.score, sub.max);
        const levelLabel = getStressLevel(sub.score, sub.max);

        html += `
            <tr>
              <td>${sub.name}</td>
              <td>${sub.score} / ${sub.max}</td>
              <td>
                <div class="subscale-bar">
                  <div class="subscale-bar-fill ${levelClass}" style="width: ${pct}%;"></div>
                </div>
              </td>
              <td><span class="level-label ${levelClass}">${levelLabel}</span></td>
            </tr>`;
      }

      html += `</table></div>`;
    }

    // アクション
    html += `
      <div style="text-align: center; padding: 20px 0;">
        <a href="survey.html" class="btn btn-primary">もう一度回答する</a>
        <a href="admin.html" class="btn btn-secondary" style="margin-left: 12px;">管理画面へ</a>
      </div>`;

    container.innerHTML = html;

    // レーダーチャートの描画
    drawRadarChart(s);
  }

  function scoreCard(label, score, max) {
    const pct = Math.round((score / max) * 100);
    const levelClass = getStressLevelClass(score, max);
    return `
      <div class="score-card">
        <div class="label">${label}</div>
        <div class="value ${levelClass}" style="color: var(--bar-color);">${score}</div>
        <div class="max">/ ${max}（${pct}%）</div>
      </div>`;
  }

  function drawRadarChart(scores) {
    const canvas = document.getElementById("radarChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(cx, cy) - 60;

    // 描画する下位尺度（主要なもの）
    const subscales = [
      { name: "仕事の負担（量）", section: "A", index: 0 },
      { name: "仕事の負担（質）", section: "A", index: 1 },
      { name: "仕事のコントロール", section: "A", index: 3 },
      { name: "職場の対人関係", section: "A", index: 5 },
      { name: "活気", section: "B", index: 0 },
      { name: "イライラ感", section: "B", index: 1 },
      { name: "疲労感", section: "B", index: 2 },
      { name: "不安感", section: "B", index: 3 },
      { name: "抑うつ感", section: "B", index: 4 },
      { name: "身体愁訴", section: "B", index: 5 },
      { name: "上司サポート", section: "C", index: 0 },
      { name: "同僚サポート", section: "C", index: 1 },
    ];

    const n = subscales.length;
    const angleStep = (Math.PI * 2) / n;

    // 値を正規化（0〜1）
    const values = subscales.map((s) => {
      const sub = scores.subscaleScores[s.section][s.index];
      return sub.score / sub.max;
    });

    // 背景の同心円
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const r = (radius * i) / 4;
      ctx.beginPath();
      for (let j = 0; j <= n; j++) {
        const angle = angleStep * j - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 放射線
    for (let i = 0; i < n; i++) {
      const angle = angleStep * i - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
      ctx.stroke();
    }

    // データ領域
    ctx.fillStyle = "rgba(37, 99, 235, 0.15)";
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const angle = angleStep * idx - Math.PI / 2;
      const r = radius * values[idx];
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.fill();
    ctx.stroke();

    // データ点
    for (let i = 0; i < n; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const r = radius * values[i];
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#2563eb";
      ctx.fill();
    }

    // ラベル
    ctx.fillStyle = "#374151";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < n; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const labelR = radius + 30;
      let x = cx + labelR * Math.cos(angle);
      let y = cy + labelR * Math.sin(angle);

      // テキスト位置の微調整
      if (Math.abs(Math.cos(angle)) < 0.1) {
        ctx.textAlign = "center";
      } else if (Math.cos(angle) > 0) {
        ctx.textAlign = "left";
        x -= 10;
      } else {
        ctx.textAlign = "right";
        x += 10;
      }

      ctx.fillText(subscales[i].name, x, y + 4);
    }
  }
});
