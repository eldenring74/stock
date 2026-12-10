// 공용 차트 그리기: canvas, asset, 기간(range), 타입(candle|line)
function drawChart(cv, a, range, type = "candle", H = 380){
  const all = genCandles(a), data = all.slice(-range), dpr = devicePixelRatio || 1, W = cv.clientWidth;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
  const g = cv.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
  const st = getComputedStyle(document.body), up = st.getPropertyValue("--up"), dn = st.getPropertyValue("--dn"), bd = st.getPropertyValue("--bd"), mut = st.getPropertyValue("--mut");
  const padR = 70, ch = H - 90, hi = Math.max(...data.map(d => d.h)), lo = Math.min(...data.map(d => d.l));
  const y = v => 10 + (hi - v) / (hi - lo) * ch, bw = (W - padR) / data.length;
  g.font = "12px sans-serif"; g.fillStyle = mut; g.strokeStyle = bd;
  for (let i = 0; i <= 5; i++){ const v = lo + (hi - lo) * i / 5, yy = y(v); g.beginPath(); g.moveTo(0, yy); g.lineTo(W - padR, yy); g.stroke(); g.fillText(fmt(v, a.dec > 2 ? 2 : a.dec), W - padR + 6, yy + 4); }
  const vmax = Math.max(...data.map(d => d.v));
  if (type === "line"){
    g.strokeStyle = "#2962ff"; g.lineWidth = 2; g.beginPath();
    data.forEach((d, i) => i ? g.lineTo(i * bw + bw / 2, y(d.c)) : g.moveTo(bw / 2, y(d.c))); g.stroke(); g.lineWidth = 1;
    data.forEach((d, i) => { g.globalAlpha = .25; g.fillStyle = d.c >= d.o ? up : dn; g.fillRect(i * bw + bw * .15, H - d.v / vmax * 60, bw * .7, d.v / vmax * 60); g.globalAlpha = 1; });
  } else data.forEach((d, i) => {
    const x = i * bw + bw / 2, col = d.c >= d.o ? up : dn; g.strokeStyle = g.fillStyle = col;
    g.beginPath(); g.moveTo(x, y(d.h)); g.lineTo(x, y(d.l)); g.stroke();
    const t = y(Math.max(d.o, d.c)), b = y(Math.min(d.o, d.c)); g.fillRect(x - bw * .35, t, bw * .7, Math.max(1, b - t));
    g.globalAlpha = .3; g.fillRect(x - bw * .35, H - d.v / vmax * 60, bw * .7, d.v / vmax * 60); g.globalAlpha = 1;
  });
  const sl = all.slice(-range - 19); g.strokeStyle = "#ff9800"; g.lineWidth = 1.5; g.beginPath();
  data.forEach((d, i) => { const s = sl.slice(i, i + 20).reduce((p, q) => p + q.c, 0) / 20, x = i * bw + bw / 2; i ? g.lineTo(x, y(s)) : g.moveTo(x, y(s)); }); g.stroke(); g.lineWidth = 1;
  // 십자선 + 툴팁
  cv.onmousemove = e => {
    const i = Math.min(data.length - 1, Math.max(0, Math.floor((e.offsetX) / bw))), d = data[i], tip = document.getElementById("tip");
    if (tip){ tip.style.display = "block"; tip.style.left = Math.min(e.offsetX + 14, W - 170) + "px"; tip.style.top = "30px";
      tip.innerHTML = `시 ${fmt(d.o, a.dec)}<br>고 ${fmt(d.h, a.dec)}<br>저 ${fmt(d.l, a.dec)}<br>종 ${fmt(d.c, a.dec)}`; }
  };
  cv.onmouseleave = () => { const t = document.getElementById("tip"); if (t) t.style.display = "none"; };
  return {data, all};
}
