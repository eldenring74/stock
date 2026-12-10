const $ = s => document.querySelector(s);
let cur = favs()[0] || "005930", range = 60;

const NEWS = [["코스피, 외국인 순매수에 상승 마감","시장 · 5분 전"],["반도체 업종 강세… AI 수요 기대감","산업 · 22분 전"],["원/달러 환율 소폭 상승, 1380원대","외환 · 1시간 전"],["미국 증시, 기술주 중심 반등","해외 · 2시간 전"],["비트코인 10만 달러 눈앞… 투자심리 개선","암호화폐 · 3시간 전"]];

// 티커 (클릭 → 상세)
$("#ticker").innerHTML = ASSETS.filter(a => a.cat === "indices").map(a =>
  `<a class="tick" href="${link(a)}"><small>${a.name}</small><div><b>${fmt(a.price, a.dec)}</b> <span class="${cls(a.chg)}">${fmtPct(a.chg)}</span></div></a>`).join("");

// 관심종목: 클릭 시 메인 차트 변경, 이름 링크는 상세 페이지
function renderWatch(){
  $("#watch").innerHTML = favs().map(byCode).filter(Boolean).map(a =>
    `<tr data-c="${a.code}"><td><a href="${link(a)}"><b>${a.name}</b></a><br><small style="color:var(--mut)">${a.code}</small></td><td>${fmt(a.price, a.dec)}</td><td class="${cls(a.chg)}">${fmtPct(a.chg)}</td></tr>`).join("");
  document.querySelectorAll("#watch tr").forEach(tr => tr.onclick = e => { if (e.target.closest("a")) return; cur = tr.dataset.c; draw(); });
}
function draw(){
  const a = byCode(cur); if (!a) return;
  const {data} = drawChart($("#chartCanvas"), a, range);
  const last = data[data.length - 1], chg = a.chg;
  $("#chartSym").innerHTML = `<a href="${link(a)}">${a.name} · ${a.code} ↗</a>`;
  $("#chartPrice").textContent = fmt(last.c, a.dec);
  const e = $("#chartChg"); e.textContent = fmtPct(chg); e.className = "chg " + cls(chg);
}
document.querySelectorAll("#tf button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#tf button").forEach(x => x.classList.remove("on")); b.classList.add("on"); range = +b.dataset.n; draw();
});

// 시장 탭
function renderCards(k){
  $("#cards").innerHTML = ASSETS.filter(a => a.cat === k).map(a =>
    `<a class="card" href="${link(a)}"><div class="n">${a.name}</div><div class="p">${fmt(a.price, a.dec)}</div><div class="${cls(a.chg)}">${fmtPct(a.chg)}</div></a>`).join("");
}
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#tabs button").forEach(x => x.classList.remove("on")); b.classList.add("on"); renderCards(b.dataset.k);
});

// 히트맵
$("#heat").innerHTML = ASSETS.filter(a => a.cat === "stocks" || a.cat === "crypto").map(a => {
  const al = Math.min(1, Math.abs(a.chg) / 3 + .35), col = a.chg >= 0 ? `rgba(8,153,129,${al})` : `rgba(242,54,69,${al})`;
  return `<a href="${link(a)}" style="background:${col}">${a.name}<small>${fmtPct(a.chg)}</small></a>`;
}).join("");

$("#newsList").innerHTML = NEWS.map(([t, m]) => `<a href="#"><b>${t}</b><br><small>${m}</small></a>`).join("");

// 테마
if (localStorage.theme === "dark") document.body.classList.add("dark");
$("#themeBtn").onclick = () => { document.body.classList.toggle("dark"); localStorage.theme = document.body.classList.contains("dark") ? "dark" : "light"; draw(); };

// 검색: 자동완성 → 상세 이동
const box = $("#sugg");
$("#search").addEventListener("input", e => {
  const q = e.target.value.trim().toLowerCase();
  const r = q ? ASSETS.filter(a => (a.name + a.code).toLowerCase().includes(q)).slice(0, 8) : [];
  box.innerHTML = r.map(a => `<a href="${link(a)}"><b>${a.name}</b> <small>${a.code} · ${CATS[a.cat]}</small></a>`).join("");
  box.style.display = r.length ? "block" : "none";
});
$("#search").addEventListener("keydown", e => { if (e.key === "Enter"){ const f = box.querySelector("a"); if (f) location.href = f.href; } });
document.addEventListener("click", e => { if (!e.target.closest(".search")) box.style.display = "none"; });

renderWatch(); renderCards("indices"); draw();
addEventListener("resize", draw);
