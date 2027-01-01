(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const exprEl = $("#expr");
  const prevEl = $("#prev");
  const errEl = $("#error");
  const keysEl = $("#keys");
  const histEl = $("#history");
  const emptyHistEl = $("#emptyHist");
  const modeBtn = $("#modeBtn");
  const memInd = $("#memInd");
  const refDialog = $("#refDialog");
  const refBody = $("#refBody");

  // ---------- small storage helper (works even if storage is blocked) ----------
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem("portfolio-calculator:"+key);
        return v === null ? fallback : v;
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("portfolio-calculator:"+key, value); } catch { /* ignore */ }
    },
  };

  // ---------- state ----------
  let clientId = store.get("clientId", "");
  if (!clientId) {
    clientId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
    store.set("clientId", clientId);
  }
  let angle = store.get("angle", "DEG") === "RAD" ? "RAD" : "DEG";
  let ans = Number(store.get("ans", "0")) || 0;
  let memory = Number(store.get("memory", "0")) || 0;

  // ---------- local demo API (no HTTP requests) ----------
  // The original Flask backend remains unchanged. These routes are handled
  // in the browser so untrusted calculations and history never hit a server.
  let localHistory = [];
  try {
    const loaded = JSON.parse(store.get("history", "[]"));
    if (Array.isArray(loaded)) localHistory = loaded
      .filter(x => x && typeof x.expression === "string" && typeof x.result === "string")
      .slice(0, 100);
  } catch { /* empty or unavailable history */ }
  const functionReference = [{"name":"Trigonometry (uses DEG/RAD mode)","items":[{"name":"sin","sig":"sin(x)","desc":"Sine"},{"name":"cos","sig":"cos(x)","desc":"Cosine"},{"name":"tan","sig":"tan(x)","desc":"Tangent"},{"name":"asin","sig":"asin(x)","desc":"Inverse sine"},{"name":"acos","sig":"acos(x)","desc":"Inverse cosine"},{"name":"atan","sig":"atan(x)","desc":"Inverse tangent"},{"name":"atan2","sig":"atan2(y, x)","desc":"Angle of the point (x, y)"},{"name":"sec","sig":"sec(x)","desc":"Secant"},{"name":"csc","sig":"csc(x)","desc":"Cosecant"},{"name":"cot","sig":"cot(x)","desc":"Cotangent"}]},{"name":"Hyperbolic","items":[{"name":"sinh","sig":"sinh(x)","desc":"Hyperbolic sine"},{"name":"cosh","sig":"cosh(x)","desc":"Hyperbolic cosine"},{"name":"tanh","sig":"tanh(x)","desc":"Hyperbolic tangent"},{"name":"asinh","sig":"asinh(x)","desc":"Inverse hyperbolic sine"},{"name":"acosh","sig":"acosh(x)","desc":"Inverse hyperbolic cosine"},{"name":"atanh","sig":"atanh(x)","desc":"Inverse hyperbolic tangent"}]},{"name":"Logarithms, powers and roots","items":[{"name":"log","sig":"log(x)","desc":"Base-10 logarithm"},{"name":"ln","sig":"ln(x)","desc":"Natural logarithm"},{"name":"log2","sig":"log2(x)","desc":"Base-2 logarithm"},{"name":"logb","sig":"logb(x, b)","desc":"Logarithm of x in base b"},{"name":"exp","sig":"exp(x)","desc":"e raised to x"},{"name":"pow","sig":"pow(x, y)","desc":"x raised to y (also x^y)"},{"name":"sqrt","sig":"sqrt(x)","desc":"Square root"},{"name":"cbrt","sig":"cbrt(x)","desc":"Cube root"},{"name":"root","sig":"root(x, n)","desc":"n-th root of x"}]},{"name":"Rounding and miscellaneous","items":[{"name":"abs","sig":"abs(x)","desc":"Absolute value"},{"name":"floor","sig":"floor(x)","desc":"Round down"},{"name":"ceil","sig":"ceil(x)","desc":"Round up"},{"name":"round","sig":"round(x[, digits])","desc":"Round to nearest"},{"name":"trunc","sig":"trunc(x)","desc":"Drop the fractional part"},{"name":"sign","sig":"sign(x)","desc":"-1, 0 or 1"},{"name":"mod","sig":"mod(x, y)","desc":"Remainder of x / y"},{"name":"hypot","sig":"hypot(x, y)","desc":"sqrt(x^2 + y^2)"},{"name":"degrees","sig":"degrees(x)","desc":"Radians to degrees"},{"name":"radians","sig":"radians(x)","desc":"Degrees to radians"},{"name":"min","sig":"min(a, b, ...)","desc":"Smallest value"},{"name":"max","sig":"max(a, b, ...)","desc":"Largest value"},{"name":"sum","sig":"sum(a, b, ...)","desc":"Sum of values"}]},{"name":"Combinatorics and number theory","items":[{"name":"factorial","sig":"factorial(n)  or  n!","desc":"n factorial"},{"name":"npr","sig":"npr(n, r)","desc":"Permutations"},{"name":"ncr","sig":"ncr(n, r)","desc":"Combinations"},{"name":"gcd","sig":"gcd(a, b, ...)","desc":"Greatest common divisor"},{"name":"lcm","sig":"lcm(a, b, ...)","desc":"Least common multiple"}]},{"name":"Constants","items":[{"name":"pi","sig":"pi","desc":"3.14159..."},{"name":"e","sig":"e","desc":"2.71828..."},{"name":"tau","sig":"tau","desc":"2 * pi"},{"name":"phi","sig":"phi","desc":"Golden ratio"},{"name":"ans","sig":"ans","desc":"Previous result"},{"name":"mem","sig":"mem","desc":"Value stored in memory"}]}];
  const saveHistory=()=>store.set("history", JSON.stringify(localHistory));
  async function api(path, options={}) {
    if (path === "/api/functions") return {groups:functionReference};
    if (path === "/api/history" && options.method === "DELETE") {
      localHistory=[]; saveHistory(); return {status:"cleared"};
    }
    if (path.startsWith("/api/history")) return {history:localHistory.slice(0,50)};
    if (path === "/api/calculate" && options.method === "POST") {
      const request=JSON.parse(options.body);
      const result=PortfolioCalculator.calculate(request.expression,request.angle_mode,request.ans,request.memory);
      const formatted=PortfolioCalculator.format(result), value=Number(result);
      const expression=request.expression.trim();
      localHistory.unshift({expression,result:formatted,angle_mode:request.angle_mode,created_at:Date.now()/1000});
      localHistory=localHistory.slice(0,100); saveHistory();
      return {expression,formatted,value:Number.isFinite(value)?value:null,angle_mode:request.angle_mode};
    }
    throw new Error("Unknown local operation");
  }

  // ---------- display helpers ----------
  function showError(msg) { errEl.textContent = msg; }
  function clearError() { errEl.textContent = ""; }

  function insert(text) {
    const start = exprEl.selectionStart ?? exprEl.value.length;
    const end = exprEl.selectionEnd ?? start;
    exprEl.setRangeText(text, start, end, "end");
    exprEl.focus();
    clearError();
  }

  function backspace() {
    const start = exprEl.selectionStart ?? exprEl.value.length;
    const end = exprEl.selectionEnd ?? start;
    if (start !== end) exprEl.setRangeText("", start, end, "end");
    else if (start > 0) exprEl.setRangeText("", start - 1, start, "end");
    exprEl.focus();
    clearError();
  }

  function clearAll() {
    exprEl.value = "";
    prevEl.textContent = "";
    clearError();
    exprEl.focus();
  }

  function refreshIndicators() {
    modeBtn.textContent = angle;
    memInd.classList.toggle("hidden", memory === 0);
  }

  // ---------- calculation ----------
  async function evaluate() {
    const expression = exprEl.value.trim();
    if (!expression) return null;
    clearError();
    try {
      const data = await api("/api/calculate", {
        method: "POST",
        body: JSON.stringify({ expression, angle_mode: angle, ans, memory }),
      });
      prevEl.textContent = `${data.expression} =`;
      exprEl.value = data.formatted;
      if (data.value !== null) {
        ans = data.value;
        store.set("ans", String(ans));
      }
      loadHistory();
      return data;
    } catch (err) {
      showError(err.message);
      return null;
    }
  }

  async function memoryAdd(sign) {
    const data = exprEl.value.trim() ? await evaluate() : { value: ans };
    if (!data || data.value === null) return;
    memory += sign * data.value;
    store.set("memory", String(memory));
    refreshIndicators();
  }

  function memoryRecall() {
    const text = String(memory);
    insert(memory < 0 ? `(${text})` : text);
  }

  function memoryClear() {
    memory = 0;
    store.set("memory", "0");
    refreshIndicators();
  }

  function toggleAngle() {
    angle = angle === "DEG" ? "RAD" : "DEG";
    store.set("angle", angle);
    refreshIndicators();
  }

  // ---------- keypad ----------
  // [label, kind, action]  action: string = text to insert, function = custom handler
  const fn = (name) => `${name}(`;
  const layout = [
    [["MC", "mem", memoryClear], ["MR", "mem", memoryRecall], ["M+", "mem", () => memoryAdd(1)],
     ["M−", "mem", () => memoryAdd(-1)], ["⌫", "ctl", backspace], ["C", "ctl", clearAll], ["(", "op", "("]],
    [["sin", "fn", fn("sin")], ["cos", "fn", fn("cos")], ["tan", "fn", fn("tan")],
     ["7", "num", "7"], ["8", "num", "8"], ["9", "num", "9"], ["÷", "op", "/"]],
    [["asin", "fn", fn("asin")], ["acos", "fn", fn("acos")], ["atan", "fn", fn("atan")],
     ["4", "num", "4"], ["5", "num", "5"], ["6", "num", "6"], ["×", "op", "*"]],
    [["sinh", "fn", fn("sinh")], ["cosh", "fn", fn("cosh")], ["tanh", "fn", fn("tanh")],
     ["1", "num", "1"], ["2", "num", "2"], ["3", "num", "3"], ["−", "op", "-"]],
    [["log", "fn", fn("log")], ["ln", "fn", fn("ln")], ["log₂", "fn", fn("log2")],
     ["0", "num", "0"], [".", "num", "."], ["xʸ", "op", "^"], ["+", "op", "+"]],
    [["√", "fn", fn("sqrt")], ["∛", "fn", fn("cbrt")], ["eˣ", "fn", fn("exp")],
     ["x²", "fn", "^2"], ["10ˣ", "fn", "10^"], ["n!", "fn", "!"], [")", "op", ")"]],
    [["π", "fn", "pi"], ["e", "fn", "e"], ["Ans", "fn", "ans"],
     ["nPr", "fn", fn("npr")], ["nCr", "fn", fn("ncr")], [",", "op", ","], ["%", "op", "%"]],
    [["abs", "fn", fn("abs")], ["gcd", "fn", fn("gcd")], ["lcm", "fn", fn("lcm")],
     ["floor", "fn", fn("floor")], ["ceil", "fn", fn("ceil")], ["=", "eq", evaluate, 2]],
  ];

  function buildKeypad() {
    const frag = document.createDocumentFragment();
    for (const row of layout) {
      for (const [label, kind, action, span] of row) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `key ${kind}`;
        btn.textContent = label;
        if (span) btn.style.gridColumn = `span ${span}`;
        btn.addEventListener("click", () => {
          if (typeof action === "string") insert(action);
          else action();
        });
        frag.appendChild(btn);
      }
    }
    keysEl.appendChild(frag);
  }

  // ---------- history ----------
  async function loadHistory() {
    try {
      const data = await api("/api/history?limit=50");
      renderHistory(data.history);
    } catch { /* history is optional; ignore failures */ }
  }

  function renderHistory(items) {
    histEl.textContent = "";
    emptyHistEl.classList.toggle("hidden", items.length > 0);
    for (const item of items) {
      const li = document.createElement("li");
      const e = document.createElement("div");
      e.className = "h-expr";
      e.textContent = item.expression;
      const r = document.createElement("div");
      r.className = "h-res";
      r.textContent = `= ${item.result}`;
      li.append(e, r);
      li.title = "Click to reuse this expression";
      li.addEventListener("click", () => {
        exprEl.value = item.expression;
        prevEl.textContent = "";
        clearError();
        exprEl.focus();
      });
      histEl.appendChild(li);
    }
  }

  $("#clearHist").addEventListener("click", async () => {
    try {
      await api("/api/history", { method: "DELETE" });
      renderHistory([]);
    } catch (err) { showError(err.message); }
  });

  // ---------- function reference dialog ----------
  let refLoaded = false;
  async function openReference() {
    if (!refLoaded) {
      try {
        const data = await api("/api/functions");
        for (const group of data.groups) {
          const h = document.createElement("h3");
          h.textContent = group.name;
          const grid = document.createElement("div");
          grid.className = "ref-grid";
          for (const item of group.items) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ref-item";
            const title = document.createElement("b");
            title.textContent = item.sig;
            const desc = document.createElement("span");
            desc.textContent = item.desc;
            b.append(title, desc);
            b.addEventListener("click", () => {
              const isFunction = item.sig.includes("(");
              insert(isFunction ? `${item.name}(` : item.name);
              refDialog.close();
            });
            grid.appendChild(b);
          }
          refBody.append(h, grid);
        }
        refLoaded = true;
      } catch (err) {
        showError(err.message);
        return;
      }
    }
    refDialog.showModal();
  }

  $("#refBtn").addEventListener("click", openReference);
  $("#closeRef").addEventListener("click", () => refDialog.close());
  refDialog.addEventListener("click", (e) => {
    if (e.target === refDialog) refDialog.close(); // click on backdrop
  });

  // ---------- theme ----------
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }
  const prefersDark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(store.get("theme", prefersDark ? "dark" : "light"));
  $("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    store.set("theme", next);
  });

  // ---------- keyboard ----------
  exprEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); evaluate(); }
    else if (e.key === "Escape") { clearAll(); }
  });
  exprEl.addEventListener("input", clearError);
  document.addEventListener("keydown", (e) => {
    // typing anywhere starts typing into the expression box
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.activeElement === exprEl || refDialog.open) return;
    if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
    if (e.key.length === 1) exprEl.focus();
  });

  modeBtn.addEventListener("click", toggleAngle);

  // ---------- start ----------
  buildKeypad();
  refreshIndicators();
  loadHistory();
  exprEl.focus();
})();

