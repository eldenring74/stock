// 공용 샘플 데이터 (무작위, 실제 시세 아님)
const ASSETS = [
  // cat: indices | stocks | fx | crypto
  {code:"KOSPI",name:"KOSPI",cat:"indices",price:2642.1,dec:2},
  {code:"KOSDAQ",name:"KOSDAQ",cat:"indices",price:861.45,dec:2},
  {code:"SPX",name:"S&P 500",cat:"indices",price:5890.22,dec:2},
  {code:"NDX",name:"NASDAQ",cat:"indices",price:19120.5,dec:1},
  {code:"DJI",name:"Dow Jones",cat:"indices",price:43870.1,dec:1},
  {code:"NI225",name:"Nikkei 225",cat:"indices",price:39540.8,dec:1},
  {code:"HSI",name:"Hang Seng",cat:"indices",price:19980.3,dec:1},
  {code:"DAX",name:"DAX",cat:"indices",price:19350.7,dec:1},
  {code:"005930",name:"삼성전자",cat:"stocks",price:71200,dec:0,sector:"반도체",cap:"425조"},
  {code:"000660",name:"SK하이닉스",cat:"stocks",price:182500,dec:0,sector:"반도체",cap:"133조"},
  {code:"035420",name:"NAVER",cat:"stocks",price:192000,dec:0,sector:"인터넷",cap:"31조"},
  {code:"035720",name:"카카오",cat:"stocks",price:42150,dec:0,sector:"인터넷",cap:"18조"},
  {code:"005380",name:"현대차",cat:"stocks",price:241000,dec:0,sector:"자동차",cap:"50조"},
  {code:"AAPL",name:"Apple",cat:"stocks",price:228.4,dec:2,sector:"기술",cap:"$3.4T"},
  {code:"NVDA",name:"NVIDIA",cat:"stocks",price:141.9,dec:2,sector:"반도체",cap:"$3.5T"},
  {code:"TSLA",name:"Tesla",cat:"stocks",price:352.2,dec:2,sector:"자동차",cap:"$1.1T"},
  {code:"USDKRW",name:"USD/KRW",cat:"fx",price:1382.5,dec:2},
  {code:"EURKRW",name:"EUR/KRW",cat:"fx",price:1455.3,dec:2},
  {code:"JPYKRW",name:"JPY/KRW (100)",cat:"fx",price:915.8,dec:2},
  {code:"EURUSD",name:"EUR/USD",cat:"fx",price:1.053,dec:4},
  {code:"USDJPY",name:"USD/JPY",cat:"fx",price:151.2,dec:2},
  {code:"GBPUSD",name:"GBP/USD",cat:"fx",price:1.261,dec:4},
  {code:"BTCUSD",name:"Bitcoin",cat:"crypto",price:98420,dec:0},
  {code:"ETHUSD",name:"Ethereum",cat:"crypto",price:3610,dec:1},
  {code:"XRPUSD",name:"XRP",cat:"crypto",price:2.34,dec:3},
  {code:"SOLUSD",name:"Solana",cat:"crypto",price:224.5,dec:2},
  {code:"DOGEUSD",name:"Dogecoin",cat:"crypto",price:0.412,dec:4},
  {code:"ADAUSD",name:"Cardano",cat:"crypto",price:1.05,dec:3}
];
const CATS = {indices:"지수",stocks:"주식",fx:"환율",crypto:"암호화폐"};

function rng(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function seedOf(code){ let h = 7; for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) % 2147483000; return h || 1; }
function genCandles(a, n = 250){
  const r = rng(seedOf(a.code)), out = []; let p = a.price * 0.85;
  for (let i = 0; i < n; i++){
    const o = p, c = o * (1 + (r() - 0.46) * 0.03);
    out.push({o, c, h: Math.max(o, c) * (1 + r() * 0.01), l: Math.min(o, c) * (1 - r() * 0.01), v: 1 + r() * 4}); p = c;
  }
  const k = a.price / p; out.forEach(d => { d.o *= k; d.h *= k; d.l *= k; d.c *= k; });
  return out;
}
// 파생 시세: 전일 대비 등락
ASSETS.forEach(a => { const c = genCandles(a, 3); a.chg = (c[2].c / c[1].c - 1) * 100; a.candles = null; });
const byCode = code => ASSETS.find(a => a.code === code);
const fmt = (v, dec) => v.toLocaleString("en-US", {minimumFractionDigits: dec, maximumFractionDigits: dec});
const fmtPct = v => (v >= 0 ? "+" : "") + v.toFixed(2) + "%";
const cls = v => v >= 0 ? "up" : "dn";
const link = a => `stock.html?code=${encodeURIComponent(a.code)}`;
const favs = () => JSON.parse(localStorage.favs || '["005930","000660","035420","005380","AAPL","NVDA","TSLA","BTCUSD"]');
