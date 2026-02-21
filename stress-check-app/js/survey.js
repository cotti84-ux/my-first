// 回答画面の制御（ウィザード形式）

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("surveyForm");
  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");
  const errorMessage = document.getElementById("errorMessage");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const submitBtn = document.getElementById("submitBtn");
  const stepIndicator = document.getElementById("stepIndicator");

  const TOTAL_STEPS = 4;
  const TOTAL_QUESTIONS = 57;
  const SECTION_KEYS = ["A", "B", "C", "D"];

  let currentStep = 0;

  // 質問を各ステップに描画
  renderAllSections();

  // 初期状態のボタン表示
  updateNavButtons();

  // 進捗の更新（ラジオボタンのchangeイベント）
  form.addEventListener("change", updateProgress);

  // ナビゲーション
  nextBtn.addEventListener("click", goNext);
  prevBtn.addEventListener("click", goPrev);
  form.addEventListener("submit", handleSubmit);

  /**
   * 各セクションの質問をそれぞれのステップコンテナに描画
   */
  function renderAllSections() {
    for (let i = 0; i < SECTION_KEYS.length; i++) {
      const key = SECTION_KEYS[i];
      const section = QUESTIONS[key];
      const stepContainer = document.getElementById(`step-${i + 1}`);

      let html = `<div class="card survey-section">`;
      html += `<h3>${key}. ${section.title}</h3>`;
      html += `<p class="section-desc">`;
      html += key === "A"
        ? `17問（${key}1〜${key}17）`
        : key === "B"
          ? `29問（${key}1〜${key}29）`
          : key === "C"
            ? `9問（${key}1〜${key}9）`
            : `2問（${key}1〜${key}2）`;
      html += `</p>`;

      if (key === "C") {
        for (const group of section.groups) {
          html += `<div class="question-group-label">${group.label}</div>`;
          for (const itemId of group.items) {
            const item = section.items.find((it) => it.id === itemId);
            if (item) {
              html += renderQuestion(item, section.options);
            }
          }
        }
      } else {
        for (const item of section.items) {
          html += renderQuestion(item, section.options);
        }
      }

      html += `</div>`;
      stepContainer.innerHTML = html;
    }
  }

  function renderQuestion(item, options) {
    let html = `<div class="question" id="q_${item.id}">`;
    html += `<span class="question-num">${item.id}</span>`;
    html += `<span class="question-text">${item.text}</span>`;
    html += `<div class="question-options">`;

    options.forEach((opt, idx) => {
      const value = idx + 1;
      html += `
        <label>
          <input type="radio" name="${item.id}" value="${value}">
          <span>${opt}</span>
        </label>`;
    });

    html += `</div></div>`;
    return html;
  }

  /**
   * 指定ステップに移動
   */
  function goToStep(step) {
    // 現在のステップを非表示
    document.getElementById(`step-${currentStep}`).style.display = "none";

    // 新しいステップを表示
    currentStep = step;
    document.getElementById(`step-${currentStep}`).style.display = "block";

    // UI更新
    updateNavButtons();
    updateStepIndicator();
    hideError();

    // ページトップにスクロール
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * 「次へ」ボタン処理
   */
  function goNext() {
    if (!validateCurrentStep()) return;
    if (currentStep < TOTAL_STEPS) {
      goToStep(currentStep + 1);
    }
  }

  /**
   * 「戻る」ボタン処理
   */
  function goPrev() {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  }

  /**
   * ナビゲーションボタンの表示/非表示を更新
   */
  function updateNavButtons() {
    // 「戻る」ボタン: Step 0 では非表示
    prevBtn.style.display = currentStep > 0 ? "inline-block" : "none";

    // 最終ステップでは「次へ」を隠して「送信」を表示
    if (currentStep === TOTAL_STEPS) {
      nextBtn.style.display = "none";
      submitBtn.style.display = "inline-block";
    } else {
      nextBtn.style.display = "inline-block";
      submitBtn.style.display = "none";
    }
  }

  /**
   * ステップインジケーターを更新
   */
  function updateStepIndicator() {
    const steps = stepIndicator.querySelectorAll(".step");
    steps.forEach((el) => {
      const stepNum = parseInt(el.dataset.step);
      el.classList.remove("active", "completed");
      if (stepNum === currentStep) {
        el.classList.add("active");
      } else if (stepNum < currentStep) {
        el.classList.add("completed");
      }
    });
  }

  /**
   * 現在のステップをバリデーション
   * @returns {boolean} 有効ならtrue
   */
  function validateCurrentStep() {
    hideError();

    // Step 0: 氏名・部署チェック
    if (currentStep === 0) {
      const name = document.getElementById("respondentName").value.trim();
      const dept = document.getElementById("respondentDept").value.trim();
      if (!name || !dept) {
        showError("氏名と部署を入力してください。");
        return false;
      }
      return true;
    }

    // Step 1〜4: セクションの未回答チェック
    const sectionKey = SECTION_KEYS[currentStep - 1];
    const items = QUESTIONS[sectionKey].items;
    const unanswered = [];

    // 前回のハイライトをリセット
    const stepContainer = document.getElementById(`step-${currentStep}`);
    stepContainer.querySelectorAll(".question.unanswered").forEach((el) => {
      el.classList.remove("unanswered");
    });

    for (const item of items) {
      const selected = document.querySelector(
        `input[name="${item.id}"]:checked`
      );
      if (!selected) {
        unanswered.push(item.id);
        const questionEl = document.getElementById(`q_${item.id}`);
        if (questionEl) questionEl.classList.add("unanswered");
      }
    }

    if (unanswered.length > 0) {
      showError(
        `セクション${sectionKey}に未回答が ${unanswered.length} 件あります。すべてお答えください。`
      );
      const firstUnanswered = document.getElementById(`q_${unanswered[0]}`);
      if (firstUnanswered) {
        firstUnanswered.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }

    return true;
  }

  /**
   * 全体の進捗を更新
   */
  function updateProgress() {
    let answered = 0;
    for (const key of SECTION_KEYS) {
      for (const item of QUESTIONS[key].items) {
        if (document.querySelector(`input[name="${item.id}"]:checked`)) {
          answered++;
        }
      }
    }

    const pct = Math.round((answered / TOTAL_QUESTIONS) * 100);
    progressFill.style.width = pct + "%";
    progressText.textContent = `${answered} / ${TOTAL_QUESTIONS} 問回答済み（${pct}%）`;
  }

  /**
   * フォーム送信（最終ステップ）
   */
  function handleSubmit(e) {
    e.preventDefault();

    // 最終ステップのバリデーション
    if (!validateCurrentStep()) return;

    const name = document.getElementById("respondentName").value.trim();
    const department = document.getElementById("respondentDept").value.trim();

    // 全問の回答を収集
    const answers = {};
    for (const key of SECTION_KEYS) {
      for (const item of QUESTIONS[key].items) {
        const selected = document.querySelector(
          `input[name="${item.id}"]:checked`
        );
        if (selected) {
          answers[item.id] = parseInt(selected.value);
        }
      }
    }

    // スコア計算
    const scores = calculateScores(answers);

    // 保存
    const id = saveResult({
      name,
      department,
      date: new Date().toISOString().split("T")[0],
      answers,
      scores,
    });

    // 結果画面へ遷移
    window.location.href = `result.html?id=${id}`;
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.style.display = "block";
    errorMessage.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function hideError() {
    errorMessage.style.display = "none";
  }
});
