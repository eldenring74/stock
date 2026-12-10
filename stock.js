const $ = s => document.querySelector(s);
const code = new URLSearchParams(location.search).get("code");
const a = byCode(code) || ASSETS[8];
let range = 60, type = "candle";

document.title = `${a.name} (${a.code}) — StockView`;
$("#crumbCat").textContent = CATS[a.cat]; $("#crumbName").textContent = a.name;
$("#dName").innerHTML = `${a.name} <small style="color:var(--mut);font-size:16px">${a.code}</small>`;

function draw(){
  const {data, all} = drawChart($("#chartCanvas"), a, range, type, 420);
  const last = data[data.length - 1];
  $("#dPrice").textContent = fmt(a.price, a.dec);
  const e = $("#dChg"); e.textContent = fmtPct(a.chg); e.className = "chg " + cls(a.chg);
  const y1 = all.slice(-250), hi = Math.max(...y1.map(d => d.h)), lo = Math.min(...y1.map(d => d.l));
  const rows = [["시가", fmt(last.o, a.dec)], ["고가", fmt(last.h, a.dec)], ["저가", fmt(last.l, a.dec)], ["전일 종가", fmt(all[all.length - 2].c, a.dec)],
    ["52주 최고", fmt(hi, a.dec)], ["52주 최저", fmt(lo, a.dec)], ["거래량(샘플)", Math.round(last.v * 1.3e6).toLocaleString()]];
  if (a.sector) rows.push(["섹터", a.sector], ["시가총액", a.cap]);
  $("#stats").innerHTML = rows.map(([k, v]) => `<tr><td style="color:var(--mut)">${k}</td><td style="text-align:right"><b>${v}</b></td></tr>`).join("");
}
document.querySelectorAll("#tf button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#tf button").forEach(x => x.classList.remove("on")); b.classList.add("on"); range = +b.dataset.n; draw();
});
document.querySelectorAll("#type button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#type button").forEach(x => x.classList.remove("on")); b.classList.add("on"); type = b.dataset.t; draw();
});

// 관심종목 토글
function favUI(){ $("#favBtn").textContent = favs().includes(a.code) ? "★ 관심종목 해제" : "☆ 관심종목 추가"; }
$("#favBtn").onclick = () => {
  let f = favs(); f = f.includes(a.code) ? f.filter(x => x !== a.code) : [...f, a.code];
  localStorage.favs = JSON.stringify(f); favUI();
};

// 모의 주문 (localStorage에 기록, 실제 거래 아님)
function order(side){
  const q = Math.max(1, +$("#qty").value || 1), log = JSON.parse(localStorage.orders || "[]");
  log.push({code: a.code, side, q, p: a.price, t: Date.now()}); localStorage.orders = JSON.stringify(log);
  const pos = log.filter(o => o.code === a.code).reduce((s, o) => s + (o.side === "buy" ? o.q : -o.q), 0);
  $("#orderMsg").textContent = `${side === "buy" ? "매수" : "매도"} ${q}주 @ ${fmt(a.price, a.dec)} 체결(모의). 보유 수량: ${pos}`;
}
$("#buy").onclick = () => order("buy"); $("#sell").onclick = () => order("sell");

$("#related").innerHTML = ASSETS.filter(x => x.cat === a.cat && x.code !== a.code).map(x =>
  `<a class="card" href="${link(x)}"><div class="n">${x.name}</div><div class="p">${fmt(x.price, x.dec)}</div><div class="${cls(x.chg)}">${fmtPct(x.chg)}</div></a>`).join("");
$("#newsList").innerHTML = [`${a.name}, 시장 관심 속에 거래 증가`, `${a.name} 전망 — 애널리스트 의견 엇갈려`, `${a.name} 관련 주요 이슈 정리`].map((t, i) =>
  `<a href="#"><b>${t}</b><br><small>샘플 · ${i + 1}시간 전</small></a>`).join("");

// 테마 + 검색
if (localStorage.theme === "dark") document.body.classList.add("dark");
$("#themeBtn").onclick = () => { document.body.classList.toggle("dark"); localStorage.theme = document.body.classList.contains("dark") ? "dark" : "light"; draw(); };
const box = $("#sugg");
$("#search").addEventListener("input", e => {
  const q = e.target.value.trim().toLowerCase(), r = q ? ASSETS.filter(x => (x.name + x.code).toLowerCase().includes(q)).slice(0, 8) : [];
  box.innerHTML = r.map(x => `<a href="${link(x)}"><b>${x.name}</b> <small>${x.code} · ${CATS[x.cat]}</small></a>`).join("");
  box.style.display = r.length ? "block" : "none";
});
$("#search").addEventListener("keydown", e => { if (e.key === "Enter"){ const f = box.querySelector("a"); if (f) location.href = f.href; } });
document.addEventListener("click", e => { if (!e.target.closest(".search")) box.style.display = "none"; });

favUI(); draw(); addEventListener("resize", draw);
