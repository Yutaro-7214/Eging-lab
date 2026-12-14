/* YUTARO EGING LAB V1.1.1 */
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const KEY = "eging-lab-v11";

  const palette = [
    ["オレンジ", "#ed842c"],
    ["イエロー", "#d2b735"],
    ["緑", "#529568"],
    ["青", "#427fbe"],
    ["紫", "#7953a1"],
    ["ピンク", "#e65b9b"],
    ["赤", "#bb3545"],
    ["ブラウン", "#967052"]
  ];

  let db = { egis: [], catches: [] };
  let editing = null;
  let editingCatch = null;
  let rotation = 0;
  let spinning = false;

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.egis)
      && Array.isArray(saved.catches)) db = saved;
  } catch (e) {}

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      alert("保存できませんでした。");
      return false;
    }
  }

  function commit(next) {
    const previous = db;
    db = next;
    if (save()) return true;
    db = previous;
    return false;
  }

  const uid = () => crypto.randomUUID();

  const esc = s => String(s ?? "").replace(
    /[&<>"']/g,
    c => ({
      "&": "&amp;", "<": "&lt;",
      ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]
  );

  const today = () => {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth()+1).padStart(2,"0"),
      String(d.getDate()).padStart(2,"0")
    ].join("-");
  };

  const options = palette.map(c =>
    `<option>${c[0]}</option>`
  ).join("");

  const main = document.querySelector("main");
  const header = main.querySelector("header");
  const footer = main.querySelector("footer");
  const original = [...main.querySelectorAll(":scope > section")];

  const night = [...main.querySelectorAll("section")]
    .find(el => el.querySelector("h2")
      ?.textContent.includes("NIGHT CONDITION"));

  if (night && !original.includes(night)) {
    original.push(night);
  }

  const nav = document.createElement("nav");
  nav.className = "lab-nav";

  nav.innerHTML = `
    <button data-page="selector">COLOR SELECTOR</button>
    <button data-page="roulette">EGI ROULETTE</button>
    <button data-page="box">EGI BOX</button>
    <button data-page="catch">CATCH LOG</button>
    <button data-page="analysis">DATA ANALYSIS</button>
    <button data-page="backup">BACKUP</button>
  `;

  header.after(nav);

  header.querySelector("div").innerHTML =
    '<img src="./icon-192.png" alt="Eging Lab" width="76" height="76" style="border-radius:18px">';

  header.querySelector("p").textContent =
    "VERSION / V1.1.1";

  function page(id, html) {
    const el = document.createElement("section");
    el.id = "lab-" + id;
    el.className = "panel lab-page";
    el.hidden = true;
    el.innerHTML = html;
    footer.before(el);
  }

  page("roulette", `
    <h2>EGI ROULETTE</h2>
    <small>LET FATE CHOOSE YOUR COLOR.</small>

    <label>MODE / 抽選モード</label>
    <select id="lab-mode">
      <option value="random">RANDOM / 全カラー</option>
      <option value="smart">SMART / 推奨上位3色</option>
      <option value="my">MY EGI / 手持ちエギ</option>
    </select>

    <div class="lab-wheel-wrap">
      <div class="lab-pointer"></div>
      <div class="lab-wheel" id="lab-wheel"></div>
      <div class="lab-wheel-center">
        <img src="./icon-192.png" alt="">
      </div>
    </div>

    <div id="lab-candidates" class="note"></div>
    <div id="lab-selected" class="lab-result">READY</div>
    <button id="lab-spin">SPIN ROULETTE</button>
  `);

  page("box", `
    <h2>EGI BOX</h2>
    <small>YOUR EGI COLLECTION</small>

    <form id="lab-egi-form">
      <label>メーカー</label>
      <input id="lab-maker" placeholder="YAMASHITA" required>

      <label>エギ名称</label>
      <input id="lab-name" placeholder="エギ王 K" required>

      <label>カラー名称</label>
      <input id="lab-color" placeholder="軍艦グリーン" required>

      <label>カラー系統</label>
      <select id="lab-family">${options}</select>

      <label>下地</label>
      <select id="lab-base">
        <option>金</option>
        <option>銀</option>
        <option>赤</option>
        <option>紫</option>
        <option>虹</option>
        <option>グロー</option>
        <option>ケイムラ</option>
        <option>その他</option>
      </select>

      <div class="lab-grid">
        <div>
          <label>号数</label>
          <select id="lab-size">
            <option>1.8</option>
            <option>2.0</option>
            <option>2.5</option>
            <option>3.0</option>
            <option selected>3.5</option>
            <option>4.0</option>
          </select>
        </div>
        <div>
          <label>沈下タイプ</label>
          <select id="lab-type">
            <option>シャロー</option>
            <option selected>ノーマル</option>
            <option>ディープ</option>
          </select>
        </div>
      </div>

      <label>MEMO / 特徴・備考</label>
      <textarea id="lab-egi-memo"
        placeholder="カラー番号、限定モデル、特徴など"></textarea>

      <button id="lab-egi-save" type="submit">
        ADD EGI / 登録
      </button>
      <button id="lab-egi-cancel" type="button" hidden>
        編集キャンセル
      </button>
    </form>

    <h2>MY COLLECTION</h2>
    <div id="lab-egi-list"></div>
  `);

  page("catch", `
    <h2>CATCH LOG</h2>
    <small>RECORD YOUR SUCCESS.</small>

    <form id="lab-catch-form">
      <label>釣行日</label>
      <input type="date" id="lab-date" required>

      <label>フィールド</label>
      <input id="lab-field" list="lab-fields"
        placeholder="釣り場を入力" required>

      <datalist id="lab-fields">
        <option value="大田尾">
        <option value="三角">
        <option value="大矢野">
        <option value="龍ヶ岳">
      </datalist>

      <label>ヒットエギ</label>
      <select id="lab-hit-egi" required></select>

      <div class="lab-grid">
        <div>
          <label>重量(g)・任意</label>
          <input type="number" id="lab-weight"
            min="1" step="1" placeholder="1000">
        </div>
        <div>
          <label>釣果数(杯)</label>
          <input type="number" id="lab-count"
            min="1" step="1" value="1" required>
        </div>
      </div>

      <label>時間帯</label>
      <select id="lab-time">
        <option>朝まずめ</option>
        <option>日中</option>
        <option>夕まずめ</option>
        <option>夜間</option>
      </select>

      <label>潮の濁り</label>
      <select id="lab-water">
        <option>澄み潮</option>
        <option>薄濁り</option>
        <option>強い濁り</option>
        <option selected>不明</option>
      </select>

      <label>メモ</label>
      <textarea id="lab-memo"
        placeholder="潮流、ヒット状況など"></textarea>

      <button id="lab-catch-save" type="submit">
        SAVE CATCH / 釣果登録
      </button>
      <button id="lab-catch-cancel" type="button" hidden>
        編集キャンセル
      </button>
    </form>

    <h2>CATCH HISTORY</h2>
    <div id="lab-catch-list"></div>
  `);

  page("analysis", `
    <h2>DATA ANALYSIS</h2>

    <div class="lab-grid">
      <div class="lab-stat">
        <small>TOTAL CATCH</small>
        <strong id="lab-total">0</strong>
        杯
      </div>
      <div class="lab-stat">
        <small>MAX WEIGHT</small>
        <strong id="lab-max">0</strong>
        g
      </div>
    </div>

    <h2>HIT COLOR RANKING</h2>
    <div id="lab-color-ranking"></div>

    <h2>HIT EGI RANKING</h2>
    <div id="lab-egi-ranking"></div>

    <h2>FIELD RANKING</h2>
    <div id="lab-field-ranking"></div>

    <p class="note">
      登録された釣果数による集計です。
      使用回数に対するヒット率ではありません。
    </p>
  `);

  page("backup", `
    <h2>DATA BACKUP</h2>
    <p class="note">
      データはこの端末のブラウザ内に保存されます。
      定期的にバックアップしてください。
    </p>

    <button id="lab-export">EXPORT DATA / 書き出し</button>

    <label>RESTORE / データ復元</label>
    <input id="lab-import-file" type="file"
      accept=".json,application/json">
    <button id="lab-import">RESTORE DATA / 復元</button>
  `);

  function showPage(id) {
    original.forEach(el => {
      el.hidden = id !== "selector";
    });

    document.querySelectorAll(".lab-page").forEach(el => {
      el.hidden = el.id !== "lab-" + id;
    });

    nav.querySelectorAll("button").forEach(b => {
      b.classList.toggle("active", b.dataset.page === id);
    });

    if (id === "roulette" && !spinning) drawWheel();
    if (id === "analysis") renderAnalysis();
  }

  nav.addEventListener("click", e => {
    const b = e.target.closest("button[data-page]");
    if (b) showPage(b.dataset.page);
  });

  function hex(family) {
    return palette.find(c => c[0] === family)?.[1]
      || "#92a9bd";
  }

  function candidates() {
    const mode = $("lab-mode").value;

    if (mode === "my") {
      return db.egis.map(e => ({
        name: e.name + " / " + e.color,
        hex: hex(e.family)
      }));
    }

    let selected = palette;

    if (mode === "smart") {
      const names = [...document.querySelectorAll(
        "#results .result strong"
      )].map(el => el.textContent.trim()
        .replace(/^\d+位\s*/, ""));

      selected = names.map(n =>
        palette.find(c => c[0] === n)
      ).filter(Boolean).slice(0,3);
    }

    return selected.map(c => ({
      name: c[0], hex: c[1]
    }));
  }

  function drawWheel() {
    const list = candidates();
    const wheel = $("lab-wheel");

    wheel.style.transition = "none";
    wheel.style.transform = "rotate(0deg)";
    rotation = 0;

    if (list.length) {
      const step = 360/list.length;
      const line = Math.min(0.8, step/5);

      const base = "conic-gradient(" +
        list.map((c,i) =>
          `${c.hex} ${i*step}deg ${(i+1)*step}deg`
        ).join(",") + ")";

      wheel.style.background = list.length > 1
        ? `repeating-conic-gradient(
            #111e2b 0deg ${line}deg,
            transparent ${line}deg ${step}deg
          ), ${base}`
        : base;
    } else {
      wheel.style.background = "#30475b";
    }

    $("lab-candidates").innerHTML = list.length
      ? list.map(c =>
          `<span style="color:${c.hex}">●</span> ${
            esc(c.name)
          }`
        ).join("　")
      : "抽選候補がありません。EGI BOXやCOLOR SELECTORを確認してください。";

    $("lab-spin").disabled = !list.length;
    $("lab-selected").textContent = "READY";
    $("lab-selected").style.color = "#edf3f8";
  }

  $("lab-mode").addEventListener("change", drawWheel);

  $("lab-spin").onclick = () => {
    if (spinning) return;

    const list = candidates();
    if (!list.length) return;

    spinning = true;
    $("lab-spin").disabled = true;
    $("lab-mode").disabled = true;

    const index = Math.floor(Math.random()*list.length);
    const angle = (index+0.5)*360/list.length;
    const target = (360-angle)%360;

    rotation += 1800 +
      (target-(rotation%360)+360)%360;

    const wheel = $("lab-wheel");
    wheel.style.transition = "";
    void wheel.offsetWidth;
    wheel.style.transform = `rotate(${rotation}deg)`;

    $("lab-selected").textContent = "SPINNING...";
    $("lab-selected").style.color = "#edf3f8";

    setTimeout(() => {
      $("lab-selected").textContent = list[index].name;
      $("lab-selected").style.color = list[index].hex;
      $("lab-mode").disabled = false;
      $("lab-spin").disabled = false;
      spinning = false;
    }, 3100);
  };

  function resetEgiForm() {
    editing = null;
    $("lab-egi-form").reset();
    $("lab-egi-save").textContent = "ADD EGI / 登録";
    $("lab-egi-cancel").hidden = true;
  }

  $("lab-egi-cancel").onclick = resetEgiForm;

  $("lab-egi-form").onsubmit = e => {
    e.preventDefault();

    const item = {
      id: editing || uid(),
      maker: $("lab-maker").value.trim(),
      name: $("lab-name").value.trim(),
      color: $("lab-color").value.trim(),
      family: $("lab-family").value,
      base: $("lab-base").value,
      size: $("lab-size").value,
      type: $("lab-type").value,
      memo: $("lab-egi-memo").value.trim()
    };

    if (!item.maker || !item.name || !item.color) {
      alert("メーカー・名称・カラーを入力してください。");
      return;
    }

    const egis = editing
      ? db.egis.map(x => x.id === editing ? item : x)
      : [...db.egis, item];

    if (commit({...db, egis})) {
      resetEgiForm();
      render();
    }
  };

  function renderHitOptions() {
    const select = $("lab-hit-egi");
    const previous = select.value;
    const oldCatch = db.catches.find(
      c => c.id === editingCatch
    );

    const list = [...db.egis];

    if (oldCatch && !list.some(
      x => x.id === oldCatch.egi.id
    )) {
      list.push({
        ...oldCatch.egi,
        deleted: true
      });
    }

    select.innerHTML = list.length
      ? list.map(e =>
        `<option value="${esc(e.id)}">${
          esc(e.name + " / " + e.color +
            " / " + e.size + "号" +
            (e.deleted ? "（削除済み）" : ""))
        }</option>`
      ).join("")
      : '<option value="">EGI BOXでエギを登録してください</option>';

    if (list.some(e => e.id === previous)) {
      select.value = previous;
    } else if (oldCatch) {
      select.value = oldCatch.egi.id;
    }
  }

  function renderEgis() {
    $("lab-egi-list").innerHTML = db.egis.length
      ? db.egis.map(e => `
        <div class="lab-item">
          <strong>
            <span style="color:${hex(e.family)}">●</span>
            ${esc(e.name)}
          </strong>
          <small>${esc(e.maker)} / ${esc(e.color)}<br>${esc(e.size)}号 / ${esc(e.type)}<br>${esc(e.family)}系 / 下地：${esc(e.base)}${e.memo ? "<br>MEMO：" + esc(e.memo) : ""}</small>
          <div class="lab-grid">
            <button data-edit="${esc(e.id)}">編集</button>
            <button class="lab-delete"
              data-delete="${esc(e.id)}">削除</button>
          </div>
        </div>
      `).join("")
      : '<div class="lab-empty">エギが未登録です</div>';

    renderHitOptions();
  }

  $("lab-egi-list").onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;

    if (b.dataset.edit) {
      const item = db.egis.find(x =>
        x.id === b.dataset.edit
      );
      if (!item) return;

      editing = item.id;

      ["maker","name","color","family","base","size","type"]
        .forEach(k => $("lab-"+k).value = item[k]);

      $("lab-egi-memo").value = item.memo || "";
      $("lab-egi-save").textContent = "UPDATE EGI / 更新";
      $("lab-egi-cancel").hidden = false;
      $("lab-egi-form").scrollIntoView({
        behavior: "smooth"
      });
    }

    if (b.dataset.delete &&
        confirm("このエギを削除しますか？釣果記録は残ります。")) {

      const egis = db.egis.filter(x =>
        x.id !== b.dataset.delete
      );

      if (commit({...db, egis})) {
        resetEgiForm();
        render();
      }
    }
  };

  function resetCatchForm() {
    editingCatch = null;
    $("lab-catch-form").reset();
    $("lab-date").value = today();
    $("lab-catch-save").textContent =
      "SAVE CATCH / 釣果登録";
    $("lab-catch-cancel").hidden = true;
    renderHitOptions();
  }

  $("lab-date").value = today();

  $("lab-catch-cancel").onclick = resetCatchForm;

  $("lab-catch-form").onsubmit = e => {
    e.preventDefault();

    const oldCatch = db.catches.find(
      c => c.id === editingCatch
    );

    const selectedId = $("lab-hit-egi").value;

    const item = oldCatch?.egi.id === selectedId
      ? oldCatch.egi
      : db.egis.find(x => x.id === selectedId);

    if (!item) {
      alert("EGI BOXでエギを登録してください。");
      return;
    }

    const field = $("lab-field").value.trim();
    const weight = Number($("lab-weight").value) || 0;
    const count = Number($("lab-count").value);

    if (!field) {
      alert("フィールドを入力してください。");
      return;
    }

    if (!Number.isSafeInteger(count) || count < 1
      || !Number.isFinite(weight) || weight < 0) {
      alert("重量と釣果数を確認してください。");
      return;
    }

    const record = {
      id: editingCatch || uid(),
      date: $("lab-date").value,
      field,
      egi: {...item},
      weight,
      count,
      time: $("lab-time").value,
      water: $("lab-water").value,
      memo: $("lab-memo").value.trim()
    };

    const wasEditing = Boolean(editingCatch);

    const catches = wasEditing
      ? db.catches.map(c =>
          c.id === editingCatch ? record : c
        )
      : [...db.catches, record];

    if (commit({...db, catches})) {
      if (wasEditing) {
        resetCatchForm();
      } else {
        $("lab-weight").value = "";
        $("lab-count").value = "1";
        $("lab-memo").value = "";
      }

      render();

      alert(wasEditing
        ? "釣果を更新しました！"
        : "釣果を登録しました！");
    }
  };

  function renderCatches() {
    const list = [...db.catches].sort(
      (a,b) => b.date.localeCompare(a.date)
    );

    $("lab-catch-list").innerHTML = list.length
      ? list.map(c => `
        <div class="lab-item">
          <strong>${esc(c.field)} / ${c.count}杯</strong>
          <small>${esc(c.date)} / ${esc(c.time)}<br>${esc(c.egi.name)} / ${esc(c.egi.color)}<br>${c.weight ? c.weight+"g" : "重量未計測"}<br>${esc(c.water || "不明")}<br>${esc(c.memo)}</small>

          <div class="lab-grid">
            <button data-catch-edit="${esc(c.id)}">
              記録を編集
            </button>
            <button class="lab-delete"
              data-catch-delete="${esc(c.id)}">
              記録を削除
            </button>
          </div>
        </div>
      `).join("")
      : '<div class="lab-empty">釣果記録がありません</div>';
  }

  $("lab-catch-list").onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;

    if (b.dataset.catchEdit) {
      const c = db.catches.find(
        x => x.id === b.dataset.catchEdit
      );

      if (!c) return;

      editingCatch = c.id;
      renderHitOptions();

      $("lab-date").value = c.date;
      $("lab-field").value = c.field;
      $("lab-hit-egi").value = c.egi.id;
      $("lab-weight").value = c.weight || "";
      $("lab-count").value = c.count;
      $("lab-time").value = c.time;
      $("lab-water").value = c.water || "不明";

      if (!$("lab-water").value) {
        $("lab-water").value = "不明";
      }

      $("lab-memo").value = c.memo || "";

      $("lab-catch-save").textContent =
        "UPDATE CATCH / 釣果更新";

      $("lab-catch-cancel").hidden = false;

      $("lab-catch-form").scrollIntoView({
        behavior: "smooth"
      });

      return;
    }

    const id = b.dataset.catchDelete;

    if (id && confirm("この釣果記録を削除しますか？")) {

      const catches = db.catches.filter(
        c => c.id !== id
      );

      if (commit({...db, catches})) {
        if (editingCatch === id) resetCatchForm();
        render();
      }
    }
  };

  function ranking(id, key, colorFn) {
    const counts = new Map();

    db.catches.forEach(c => {
      const name = key(c);
      counts.set(name, (counts.get(name)||0)+c.count);
    });

    const list = [...counts.entries()]
      .sort((a,b) => b[1]-a[1]);

    $(id).innerHTML = list.length
      ? list.map(([name,n],i) => `
        <div>
          ${i+1}. ${esc(name)} — ${n}杯
          <div class="lab-bar">
            <div class="lab-bar-fill"
              style="width:${n/list[0][1]*100}%;
              background:${colorFn(name)}">
            </div>
          </div>
        </div>
      `).join("")
      : '<div class="lab-empty">データ蓄積待ち</div>';
  }

  function renderAnalysis() {
    $("lab-total").textContent = db.catches.reduce(
      (sum,c) => sum+c.count, 0
    );

    $("lab-max").textContent = db.catches.reduce(
      (max,c) => Math.max(max,c.weight), 0
    );

    ranking("lab-color-ranking",
      c => c.egi.family, hex);

    ranking("lab-egi-ranking",
      c => c.egi.name+" / "+c.egi.color,
      () => "#9ac5da");

    ranking("lab-field-ranking",
      c => c.field, () => "#529568");
  }

  $("lab-export").onclick = () => {
    const blob = new Blob(
      [JSON.stringify(db,null,2)],
      {type:"application/json"}
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "eging-lab-"+today()+".json";
    a.click();

    setTimeout(() => URL.revokeObjectURL(url),1000);
  };

  function validEgi(e) {
    return e && [
      "id","maker","name","color",
      "family","base","size","type"
    ].every(k => typeof e[k] === "string")
      && palette.some(c => c[0] === e.family)
      && (e.memo === undefined
        || typeof e.memo === "string");
  }

  function validCatch(c) {
    return c && validEgi(c.egi)
      && ["id","date","field","time","water","memo"]
        .every(k => typeof c[k] === "string")
      && Number.isSafeInteger(c.count)
      && c.count > 0
      && Number.isFinite(c.weight)
      && c.weight >= 0;
  }

  $("lab-import").onclick = async () => {
    const file = $("lab-import-file").files[0];

    if (!file) {
      alert("バックアップファイルを選択してください。");
      return;
    }

    try {
      const data = JSON.parse(await file.text());

      if (!data || !Array.isArray(data.egis)
        || !Array.isArray(data.catches)
        || !data.egis.every(validEgi)
        || !data.catches.every(validCatch)) {
        throw new Error("Invalid data");
      }

      if (!confirm("現在のデータを上書きしますか？")) return;

      if (commit(data)) {
        resetEgiForm();
        resetCatchForm();
        render();
        alert("データを復元しました！");
      }
    } catch (e) {
      alert("バックアップファイルを読み込めませんでした。");
    }
  };

  function render() {
    renderEgis();
    renderCatches();
    renderAnalysis();
    if (!spinning) drawWheel();
  }

  render();
  showPage("selector");
})();
