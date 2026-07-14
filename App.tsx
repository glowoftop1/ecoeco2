import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from "recharts";
import {
  Footprints, Bike, Bus, Leaf, Drumstick, Utensils, UtensilsCrossed,
  Coffee, ShoppingBag, Recycle, HandHeart, Lightbulb, Plug,
  Thermometer, MoveVertical, Plus, Minus, Info, Trophy, Car, TreePine,
  Zap, BarChart3, ListChecks, Award, RotateCcw, X, Share2, LogOut,
  Lock, User, ArrowLeft, Check, School, GraduationCap, Smartphone
} from "lucide-react";

/* ===================== 디자인 토큰 ===================== */
const T = {
  bg: "#F7F8F3", card: "#FFFFFF", ink: "#2D3A2D", sub: "#8C9A8C",
  line: "#E0E4D9", forest: "#5A7D5B", leaf: "#6B7A6B", amber: "#E0A96D",
  ocean: "#628C8C", peach: "#D97B66",
};
const CAT: Record<string, {color: string, soft: string}> = {
  교통: { color: "#6B7A6B", soft: "#F1F4EE" },
  식사: { color: "#D97B66", soft: "#FDF2F2" },
  자원: { color: "#628C8C", soft: "#E8F0F2" },
  에너지: { color: "#E0A96D", soft: "#FDF8F0" },
};

/* ===================== 실천 활동 데이터 ===================== */
const ACTIONS = [
  // 교통 : 100m(0.1km) 단위
  { id: "walk", cat: "교통", label: "걸어서 등하교·이동", icon: Footprints, unit: "km", factor: 0.21, step: 0.1, def: 1, emoji: "🚶" },
  { id: "bike", cat: "교통", label: "자전거로 이동", icon: Bike, unit: "km", factor: 0.21, step: 0.1, def: 1, emoji: "🚲" },
  { id: "transit", cat: "교통", label: "버스·지하철 이용 (자가용 대신)", icon: Bus, unit: "km", factor: 0.13, step: 0.1, def: 1, emoji: "🚌" },
  // 식사
  { id: "veg", cat: "식사", label: "고기 없는 한 끼 (채식)", icon: Leaf, unit: "끼", factor: 1.6, step: 1, def: 1, emoji: "🥗" },
  { id: "whitemeat", cat: "식사", label: "소고기 대신 닭·돼지고기", icon: Drumstick, unit: "끼", factor: 1.0, step: 1, def: 1, emoji: "🍗" },
  { id: "noleft", cat: "식사", label: "잔반 남기지 않기", icon: Utensils, unit: "끼", factor: 0.3, step: 1, def: 1, emoji: "🍽️" },
  { id: "homemeal", cat: "식사", label: "배달·포장 음식 대신 집밥 먹기", icon: UtensilsCrossed, unit: "끼", factor: 0.3, step: 1, def: 1, emoji: "🍚" },
  // 자원 : 횟수(회) 단위
  { id: "tumbler", cat: "자원", label: "텀블러 사용 (일회용컵 대신)", icon: Coffee, unit: "회", factor: 0.05, step: 1, def: 1, emoji: "☕" },
  { id: "ecobag", cat: "자원", label: "장바구니 사용 (비닐봉투 대신)", icon: ShoppingBag, unit: "회", factor: 0.02, step: 1, def: 1, emoji: "🛍️" },
  { id: "reuse", cat: "자원", label: "손수건·개인 용기 사용", icon: HandHeart, unit: "회", factor: 0.02, step: 1, def: 1, emoji: "🧻" },
  { id: "recycle", cat: "자원", label: "분리배출·재활용 실천", icon: Recycle, unit: "회", factor: 0.05, step: 1, def: 1, emoji: "♻️" },
  // 에너지 : 횟수(회) 단위
  { id: "light", cat: "에너지", label: "안 쓰는 조명·기기 끄기", icon: Lightbulb, unit: "회", factor: 0.05, step: 1, def: 1, emoji: "💡" },
  { id: "plug", cat: "에너지", label: "대기전력 차단 (플러그 뽑기)", icon: Plug, unit: "회", factor: 0.05, step: 1, def: 1, emoji: "🔌" },
  { id: "temp", cat: "에너지", label: "냉난방 적정온도로 맞추기", icon: Thermometer, unit: "회", factor: 0.1, step: 1, def: 1, emoji: "🌡️" },
  { id: "stairs", cat: "에너지", label: "계단 이용 (엘리베이터 대신)", icon: MoveVertical, unit: "회", factor: 0.02, step: 1, def: 1, emoji: "🪜" },
];

const BADGES = [
  { kg: 1, emoji: "🐝", name: "꿀벌", desc: "꽃과 농작물을 지켜냈어요" },
  { kg: 5, emoji: "🐧", name: "펭귄", desc: "남극의 얼음을 지켜냈어요" },
  { kg: 10, emoji: "🐢", name: "바다거북", desc: "바다의 산호초를 지켜냈어요" },
  { kg: 20, emoji: "🐻‍❄️", name: "북극곰", desc: "북극의 빙하를 지켜냈어요" },
  { kg: 35, emoji: "🌳", name: "숲", desc: "나무와 숲을 지켜냈어요" },
  { kg: 50, emoji: "🏡", name: "우리 동네 생태계", desc: "우리가 사는 생태계 전체를 지켜냈어요" },
];
const GOAL_KG = 50;

const EQ = { carKm: 0.21, phone: 0.005, treeYr: 7 };
const kgToPoints = (kg: number) => Math.round(kg * 100);
const today = () => new Date().toISOString().slice(0, 10);

function funLine(kg: number) {
  const car = kg / EQ.carKm, phone = kg / EQ.phone, tree = kg / (EQ.treeYr / 365);
  const opts = [];
  if (car >= 1) opts.push(`🚗 자동차 ${car.toFixed(1)}km 안 탄 만큼 탄소를 줄였어요`);
  if (tree >= 1) opts.push(`🌳 나무 한 그루가 ${Math.round(tree)}일 흡수할 탄소예요`);
  if (phone >= 5) opts.push(`⚡ 스마트폰 ${Math.round(phone)}번 충전할 탄소를 아꼈어요`);
  if (!opts.length) opts.push(`👍 작은 실천이 모여 큰 변화를 만들어요`);
  return opts[Math.floor(Math.random() * opts.length)];
}

export default function App() {
  const [screen, setScreen] = useState("loading"); // loading | home | app | shared
  const [shared, setShared] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [log, setLog] = useState<any[]>([]);

  useEffect(() => {
    try {
      const h = window.location.hash || "";
      if (h.startsWith("#share=")) {
        const obj = JSON.parse(decodeURIComponent(atob(h.slice(7))));
        setShared(obj); setScreen("shared");
        return;
      }
    } catch (e) { /* ignore */ }

    const savedUser = localStorage.getItem("carbon_user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      const savedLogs = localStorage.getItem(`carbon_log_${parsedUser.uid}`);
      if (savedLogs) setLog(JSON.parse(savedLogs));
      setScreen("app");
    } else {
      setScreen("home");
    }
  }, []);

  useEffect(() => {
    if (screen === "app" && user) {
      localStorage.setItem("carbon_user", JSON.stringify(user));
    }
  }, [user, screen]);

  useEffect(() => {
    if (screen === "app" && user) {
      localStorage.setItem(`carbon_log_${user.uid}`, JSON.stringify(log));
    }
  }, [log, screen, user]);

  async function loginFn(school: string, name: string, studentId: string) {
    const uid = `${school}_${studentId}_${name}`;
    
    setUser({ school, name, studentId, uid });
    const savedLogs = localStorage.getItem(`carbon_log_${uid}`);
    if (savedLogs) {
      setLog(JSON.parse(savedLogs));
    } else {
      setLog([]);
    }
    setScreen("app");
    return { ok: true };
  }

  function logout() { 
    setUser(null);
    setLog([]);
    localStorage.removeItem("carbon_user");
    // We intentionally DO NOT remove the logs from localStorage so they remain saved for the next time this user logs in.
    setScreen("home");
  }

  if (screen === "loading") {
    return <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>로딩중...</div>;
  }
  if (screen === "shared" && shared)
    return <SharedView data={shared} onBack={() => { try { window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch (e) {} setShared(null); setScreen(user ? "app" : "home"); }} />;
  if (screen === "home") return <Home onLogin={loginFn} />;
  return <MainApp user={user} log={log} setLog={setLog} onLogout={logout} />;
}

/* ===================== 홈 / 로그인 ===================== */
function Home({ onLogin }: { onLogin: any }) {
  const [school, setSchool] = useState("");
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function start() {
    setErr("");
    if (!school.trim()) return setErr("학교명을 입력해 주세요.");
    if (!studentId.trim()) return setErr("학번을 입력해 주세요.");
    if (!name.trim()) return setErr("이름을 입력해 주세요.");
    setBusy(true);
    const r = await onLogin(school, name, studentId);
    setBusy(false);
    if (!r.ok) setErr(r.msg);
  }

  const inputStyle = { width: "100%", padding: "13px 14px 13px 42px", borderRadius: 14, border: `1.5px solid ${T.line}`, fontSize: 15, outline: "none", background: "#fff", color: T.ink };
  const iconWrap = { position: "absolute" as const, left: 14, top: 14, color: T.sub };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Pretendard','Malgun Gothic',system-ui,sans-serif" }}>
      <div style={{ width: "min(400px,100%)", textAlign: "center", color: T.ink }}>
        <div style={{ fontSize: 58 }}>🌏</div>
        <div style={{ fontSize: 13, letterSpacing: 3, fontWeight: 800, opacity: 0.85, marginTop: 6, color: T.forest }}>M.O.V.E</div>
        <h1 style={{ fontSize: 27, fontWeight: 800, margin: "6px 0 2px" }}>탄소 적립</h1>
        <p style={{ fontSize: 13.5, color: T.sub, margin: 0, lineHeight: 1.5 }}>
          매일의 작은 실천을 기록하고<br />나만의 탄소 마일리지를 모아요
        </p>

        <div style={{ background: "#fff", borderRadius: 24, padding: 24, marginTop: 26, boxShadow: "0 1px 3px rgba(0,0,0,.05)", border: `1px solid ${T.line}`, textAlign: "left", color: T.ink }}>
          <label style={{ fontSize: 12.5, fontWeight: 700, color: T.sub }}>학교명</label>
          <div style={{ position: "relative", margin: "6px 0 14px" }}>
            <School size={17} style={iconWrap} />
            <input style={inputStyle} value={school} placeholder="예: 한국고등학교" onChange={(e) => setSchool(e.target.value)} />
          </div>
          <label style={{ fontSize: 12.5, fontWeight: 700, color: T.sub }}>학번</label>
          <div style={{ position: "relative", margin: "6px 0 14px" }}>
            <GraduationCap size={17} style={iconWrap} />
            <input style={inputStyle} value={studentId} placeholder="예: 10101" onChange={(e) => setStudentId(e.target.value)} />
          </div>
          <label style={{ fontSize: 12.5, fontWeight: 700, color: T.sub }}>이름</label>
          <div style={{ position: "relative", margin: "6px 0 14px" }}>
            <User size={17} style={iconWrap} />
            <input style={inputStyle} value={name} placeholder="예: 김지구" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && start()} />
          </div>
          {err && <div style={{ color: T.peach, fontSize: 12.5, fontWeight: 700, marginTop: 8 }}>{err}</div>}
          <button onClick={start} disabled={busy} style={{ width: "100%", marginTop: 16, background: T.forest, color: "#fff", border: "none", borderRadius: 16, padding: "14px", fontSize: 16, fontWeight: 800, cursor: "pointer", opacity: busy ? 0.6 : 1, boxShadow: "0 4px 6px -1px rgba(90, 125, 91, 0.2)" }}>
            {busy ? "불러오는 중…" : "START"}
          </button>
          <p style={{ fontSize: 11.5, color: T.sub, margin: "12px 0 0", lineHeight: 1.5, textAlign: "center" }}>
            이름과 학번만으로 간편하게 시작하세요.<br />(입력한 정보는 이 기기에만 안전하게 저장됩니다)
          </p>
        </div>
      </div>
    </div>
  );
}

/* ===================== 메인 앱 ===================== */
function MainApp({ user, log, setLog, onLogout }: { user: any, log: any[], setLog: any, onLogout: () => void }) {
  const [tab, setTab] = useState("log");
  const [qty, setQty] = useState<any>(() => Object.fromEntries(ACTIONS.map((a) => [a.id, a.def])));
  const [toast, setToast] = useState<any>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const toastTimer = useRef<any>(null);

  const totalKg = useMemo(() => log.reduce((s, r) => s + r.kg, 0), [log]);
  const totalPts = kgToPoints(totalKg);
  const byCat = useMemo(() => {
    const m: Record<string, number> = {}; Object.keys(CAT).forEach((c) => (m[c] = 0));
    log.forEach((r) => (m[r.cat] += r.kg));
    return Object.entries(m).map(([name, kg]) => ({ name, kg: +kg.toFixed(2), color: CAT[name].color }));
  }, [log]);
  const trend = useMemo(() => {
    const m: Record<string, number> = {}; log.forEach((r) => (m[r.date] = (m[r.date] || 0) + r.kg));
    let acc = 0;
    return Object.keys(m).sort().map((d) => { acc += m[d]; return { date: d.slice(5), 누적: +acc.toFixed(2) }; });
  }, [log]);
  const todayKg = useMemo(() => log.filter((r) => r.date === today()).reduce((s, r) => s + r.kg, 0), [log]);
  const unlocked = BADGES.filter((b) => totalKg >= b.kg);
  const friendsSaved = unlocked.length;
  const nextBadge = BADGES.find((b) => totalKg < b.kg);
  const level = unlocked.length;
  const levelName = ["기후 새내기", "실천 새싹", "탄소 지킴이", "기후 리더", "생태 수호자", "지구 영웅", "지구 영웅"][Math.min(level, 6)];

  async function addAction(a: any) {
    const q = qty[a.id] || a.def;
    const kg = +(a.factor * q).toFixed(3);
    const recId = Date.now() + Math.random().toString().slice(2, 6);
    const rec = { id: recId, actionId: a.id, cat: a.cat, label: a.label, qty: q, unit: a.unit, kg, date: today(), ts: Date.now(), uid: user.uid };
    
    setLog(prev => [...prev, rec]);

    setToast({ emoji: a.emoji, line: funLine(kg), title: `${a.label} ${q}${a.unit}`, pts: kgToPoints(kg) });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }

  async function reset() { 
    if (window.confirm("내 실천 기록을 모두 지울까요? 되돌릴 수 없어요.")) {
      setLog([]);
    } 
  }

  const setQ = (id: string, v: number, min: number) => setQty((p: any) => ({ ...p, [id]: Math.max(min, +(+v).toFixed(1)) }));

  const shareData = { n: user.name, kg: +totalKg.toFixed(2), cats: byCat, an: friendsSaved, bd: unlocked.length, d: today() };
  const shareLink = (() => {
    try {
      const enc = btoa(encodeURIComponent(JSON.stringify(shareData)));
      const base = (window.location.origin && window.location.origin !== "null") ? window.location.origin + window.location.pathname : "";
      return base + "#share=" + enc;
    } catch (e) { return ""; }
  })();

  const wrap = { maxWidth: 480, margin: "0 auto", padding: "0 16px" };

  return (
    <div style={{ background: T.bg, minHeight: "100vh", color: T.ink, fontFamily: "'Pretendard','Malgun Gothic',system-ui,sans-serif", paddingBottom: 92 }}>
      <div style={{ background: "#FFFFFF", color: T.ink, padding: "18px 0 28px", borderBottomLeftRadius: 32, borderBottomRightRadius: 32, borderBottom: `1px solid ${T.line}`, boxShadow: "0 1px 3px rgba(0,0,0,.05)" }}>
        <div style={wrap}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: T.forest }}>👋 {user.school} {user.studentId} {user.name}님</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setShowInfo(true)} style={pill}><Info size={13} /> 배출계수</button>
              <button onClick={onLogout} style={pill}><LogOut size={13} /> 로그아웃</button>
            </div>
          </div>
          <div style={{ marginTop: 14, display: "flex", alignItems: "flex-end", gap: 8 }}>
            <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1, color: T.forest }}>{totalPts.toLocaleString()}</div>
            <div style={{ fontSize: 15, fontWeight: 700, paddingBottom: 5, color: T.sub }}>마일리지</div>
          </div>
          <div style={{ fontSize: 13, color: T.sub, marginTop: 4 }}>
            지금까지 <b style={{ color: T.ink }}>{totalKg.toFixed(2)}kg</b>의 탄소를 아꼈어요 · Lv.{level} {levelName}
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: T.sub, marginBottom: 5 }}>
              <span>우리 반 목표 (상징)</span><span style={{ fontWeight: 700 }}>{Math.min(100, (totalKg / GOAL_KG) * 100).toFixed(0)}% · {GOAL_KG}kg</span>
            </div>
            <div style={{ height: 8, background: "#F1F4EE", borderRadius: 8, overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, (totalKg / GOAL_KG) * 100)}%`, height: "100%", background: T.forest, borderRadius: 8, transition: "width .5s" }} />
            </div>
          </div>
        </div>
      </div>

      <div style={{ ...wrap, marginTop: 18 }}>
        {tab === "log" && <LogView qty={qty} setQ={setQ} add={addAction} todayKg={todayKg} />}
        {tab === "stats" && <StatsView byCat={byCat} trend={trend} log={log} totalKg={totalKg} onShare={() => setShowShare(true)} />}
        {tab === "reward" && <RewardView totalKg={totalKg} friendsSaved={friendsSaved} nextBadge={nextBadge} reset={reset} />}
      </div>

      {toast && (
        <div style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 88, width: "min(448px,92vw)", background: T.forest, color: "#fff", borderRadius: 16, padding: "13px 16px", boxShadow: "0 10px 30px rgba(0,0,0,.28)", display: "flex", alignItems: "center", gap: 12, zIndex: 50, animation: "pop .25s ease" }}>
          <div style={{ fontSize: 26 }}>{toast.emoji}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>{toast.line}</div>
            <div style={{ fontSize: 11.5, opacity: 0.85, marginTop: 2 }}>{toast.title} 저장됨 ✓</div>
          </div>
          <div style={{ background: T.amber, color: T.forest, fontWeight: 800, borderRadius: 12, padding: "4px 10px", fontSize: 13, whiteSpace: "nowrap" }}>+{toast.pts}</div>
        </div>
      )}

      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
      {showShare && <ShareModal name={user.name} link={shareLink} totalKg={totalKg} pts={totalPts} onClose={() => setShowShare(false)} />}

      <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff", borderTop: `1px solid ${T.line}`, display: "flex", justifyContent: "center", zIndex: 40 }}>
        <div style={{ width: "min(480px,100%)", display: "flex" }}>
          {[{ k: "log", label: "실천하기", Icon: ListChecks }, { k: "stats", label: "통계", Icon: BarChart3 }, { k: "reward", label: "보상", Icon: Award }].map(({ k, label, Icon }) => (
            <button key={k} onClick={() => setTab(k)} style={{ flex: 1, background: "none", border: "none", padding: "10px 0 12px", cursor: "pointer", color: tab === k ? T.forest : "#9AA79E", fontWeight: tab === k ? 800 : 600, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, fontSize: 11.5 }}>
              <Icon size={21} /> {label}
            </button>
          ))}
        </div>
      </nav>
      <div style={{ textAlign: "center", padding: "16px 16px 80px", fontSize: 11.5, color: T.sub, lineHeight: 1.5 }}>
        기록은 이 브라우저에만 저장돼요.<br />브라우저 기록을 지우면 사라집니다.
      </div>
      <style>{`@keyframes pop{0%{transform:translateX(-50%) translateY(12px);opacity:0}100%{transform:translateX(-50%) translateY(0);opacity:1}}*{box-sizing:border-box}button:active{transform:scale(.97)}`}</style>
    </div>
  );
}
const pill = { background: "#F1F4EE", border: "none", color: T.forest, borderRadius: 20, padding: "6px 12px", fontSize: 12, fontWeight: 700, display: "flex", gap: 5, alignItems: "center", cursor: "pointer" };

/* ===================== 하위 컴포넌트들 ===================== */
function LogView({ qty, setQ, add, todayKg }: any) {
  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <MiniStat label="오늘 아낀 탄소" value={`${todayKg.toFixed(2)} kg`} color={T.leaf} />
        <MiniStat label="오늘 마일리지" value={`+${kgToPoints(todayKg)}`} color={T.amber} />
      </div>
      {Object.keys(CAT).map((cat) => (
        <div key={cat} style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ width: 8, height: 18, borderRadius: 4, background: CAT[cat].color }} />
            <b style={{ fontSize: 15 }}>{cat}</b>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {ACTIONS.filter((a) => a.cat === cat).map((a) => {
              const q = qty[a.id];
              return (
                <div key={a.id} style={{ background: "#fff", borderRadius: 20, padding: "16px", border: `1px solid ${T.line}`, display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 16, background: CAT[cat].soft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <a.icon size={24} color={CAT[cat].color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3, color: T.ink }}>{a.label}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                      <Stepper value={q} unit={a.unit} onDec={() => setQ(a.id, q - a.step, a.step)} onInc={() => setQ(a.id, q + a.step, a.step)} />
                      <span style={{ fontSize: 12, color: T.sub }}>≈ {(a.factor * q).toFixed(2)}kg</span>
                    </div>
                  </div>
                  <button onClick={() => add(a)} style={{ background: CAT[cat].color, color: "#fff", border: "none", borderRadius: 14, padding: "10px 16px", fontWeight: 800, fontSize: 13, cursor: "pointer", flexShrink: 0 }}>적립</button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
function Stepper({ value, unit, onDec, onInc }: any) {
  const btn = { width: 28, height: 28, borderRadius: 8, border: `1px solid ${T.line}`, background: "#F7F8F3", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.ink };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <button onClick={onDec} style={btn}><Minus size={14} /></button>
      <span style={{ fontSize: 13, fontWeight: 800, minWidth: 46, textAlign: "center" }}>{Number.isInteger(value) ? value : value.toFixed(1)}{unit}</span>
      <button onClick={onInc} style={btn}><Plus size={14} /></button>
    </div>
  );
}
function MiniStat({ label, value, color }: any) {
  return (
    <div style={{ flex: 1, background: "#F1F4EE", borderRadius: 16, padding: "16px", textAlign: "center" }}>
      <div style={{ fontSize: 12, color: T.sub, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 900, color: T.forest }}>{value}</div>
    </div>
  );
}

function StatsView({ byCat, trend, log, totalKg, onShare }: any) {
  if (totalKg <= 0)
    return <Empty title="아직 실천 기록이 없어요" desc="'실천하기'에서 탄소를 아끼는 행동을 적립하면 여기에 분야별 그래프가 나타나요." />;
  const pieData = byCat.filter((d: any) => d.kg > 0);
  const top = [...byCat].sort((a: any, b: any) => b.kg - a.kg)[0];
  return (
    <div>
      <button onClick={onShare} style={{ width: "100%", background: T.forest, color: "#fff", border: "none", borderRadius: 16, padding: "14px", fontWeight: 800, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 16, boxShadow: "0 4px 6px -1px rgba(90, 125, 91, 0.2)" }}>
        <Share2 size={17} /> 내 통계 링크로 공유하기
      </button>
      <Card title="분야별 탄소 적립">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 150, height: 150 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} dataKey="kg" nameKey="name" innerRadius={40} outerRadius={68} paddingAngle={2}>
                  {pieData.map((d: any, i: number) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={(v: any) => `${v} kg`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ flex: 1 }}>
            {byCat.map((d: any) => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 7, padding: "3px 0", fontSize: 13 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color }} />
                <span style={{ flex: 1, color: T.ink }}>{d.name}</span><b style={{ color: T.ink }}>{d.kg}kg</b>
                <span style={{ color: T.sub, fontSize: 11.5, width: 38, textAlign: "right" }}>{totalKg ? Math.round((d.kg / totalKg) * 100) : 0}%</span>
              </div>
            ))}
          </div>
        </div>
        {top && top.kg > 0 && (
          <div style={{ marginTop: 10, background: CAT[top.name].soft, borderRadius: 10, padding: "9px 11px", fontSize: 12.5 }}>
            💡 <b>{top.name}</b> 분야에서 가장 많이 실천했어요. 다른 분야도 도전해 균형을 맞춰볼까요?
          </div>
        )}
      </Card>
      <Card title="누적 적립 추이">
        <div style={{ height: 170 }}>
          <ResponsiveContainer>
            <AreaChart data={trend} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
              <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.forest} stopOpacity={0.5} /><stop offset="100%" stopColor={T.forest} stopOpacity={0.03} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.line} vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: T.sub }} />
              <YAxis tick={{ fontSize: 11, fill: T.sub }} />
              <Tooltip formatter={(v: any) => `${v} kg`} />
              <Area type="monotone" dataKey="누적" stroke={T.forest} strokeWidth={2.5} fill="url(#g)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card title="최근 실천 기록">
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {[...log].slice(-8).reverse().map((r: any) => (
            <div key={r.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "6px 0", borderBottom: `1px solid ${T.line}` }}>
              <span style={{ color: T.ink }}>{r.label} <span style={{ color: T.sub }}>{r.qty}{r.unit}</span></span>
              <b style={{ color: T.forest }}>+{kgToPoints(r.kg)}</b>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function RewardView({ totalKg, friendsSaved, nextBadge, reset }: any) {
  const trees = totalKg / EQ.treeYr;
  const carKm = totalKg / EQ.carKm;
  const phone = totalKg / EQ.phone;
  const toNext = nextBadge ? nextBadge.kg - totalKg : 0;
  return (
    <div>
      <Card title="내 실천이 만든 실제 변화">
        <div style={{ display: "flex", gap: 8 }}>
          <Eq Icon={TreePine} value={trees.toFixed(1)} label="그루가 1년간 흡수" color={T.leaf} />
          <Eq Icon={Car} value={carKm.toFixed(0)} label="km 안 탄 효과" color={T.forest} />
          <Eq Icon={Smartphone} value={Math.round(phone)} label="스마트폰 충전 횟수" color={T.amber} />
        </div>
        <p style={{ fontSize: 11.5, color: T.sub, margin: "10px 0 0", lineHeight: 1.5 }}>
          실제 배출계수로 계산한 값이에요. (나무 연 7kg, 스마트폰 1회 약 5g CO2 기준)
        </p>
      </Card>
      <Card title={<span style={{ display: "flex", alignItems: "center", gap: 6 }}><Trophy size={16} color={T.amber} /> 내가 구한 친구들 <Badge>{friendsSaved}단계</Badge></span>}>
        <p style={{ fontSize: 12.5, color: T.sub, marginTop: 0, marginBottom: 14, lineHeight: 1.5 }}>
          탄소를 아낀 만큼, 기후위기에 처한 친구들의 서식지를 지켜냈어요
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {BADGES.map((b) => {
            const on = totalKg >= b.kg;
            return (
              <div key={b.name} style={{ textAlign: "center", background: on ? "#F1F4EE" : "#F7F8F3", border: `1px solid ${on ? T.forest : T.line}`, borderRadius: 16, padding: "14px 6px", opacity: on ? 1 : 0.6, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 32, filter: on ? "none" : "grayscale(1)" }}>{b.emoji}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginTop: 6, color: T.ink }}>{b.name}</div>
                  {on && <div style={{ fontSize: 10, color: T.forest, marginTop: 4, lineHeight: 1.3, wordBreak: "keep-all" }}>{b.desc}</div>}
                </div>
                <div style={{ fontSize: 11, color: on ? T.forest : T.sub, marginTop: on ? 6 : 2, fontWeight: on ? 700 : 400 }}>{on ? "구했어요!" : `${b.kg}kg`}</div>
              </div>
            );
          })}
        </div>
        {nextBadge && (
          <div style={{ marginTop: 12, background: "#FFF7E9", borderRadius: 10, padding: "10px 12px", fontSize: 12.5 }}>
            다음 친구 <b>{nextBadge.emoji} {nextBadge.name}</b>까지 <b style={{ color: T.peach }}>{toNext.toFixed(2)}kg</b> 남았어요!
          </div>
        )}
        <p style={{ fontSize: 11, color: T.sub, margin: "10px 0 0", lineHeight: 1.5 }}>
          ※ 이 배지는 실천을 격려하는 <b>상징 보상</b>이에요. 실제로 동물을 직접 구조하는 것은 아니지만, 탄소 실천은 이 친구들의 서식지를 지키는 데 정말로 도움이 돼요.
        </p>
      </Card>
      <button onClick={reset} style={{ width: "100%", background: "#fff", border: `1px solid ${T.line}`, borderRadius: 16, padding: "14px", color: T.sub, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: 6 }}>
        <RotateCcw size={14} /> 기록 초기화
      </button>
    </div>
  );
}
function Eq({ Icon, value, label, color }: any) {
  return (
    <div style={{ flex: 1, textAlign: "center", background: "#F1F4EE", borderRadius: 16, padding: "16px 8px" }}>
      <Icon size={24} color={color} style={{ margin: "0 auto" }} />
      <div style={{ fontSize: 22, fontWeight: 900, color: T.forest, marginTop: 8 }}>{value}</div>
      <div style={{ fontSize: 11, color: T.sub, marginTop: 2, lineHeight: 1.25 }}>{label}</div>
    </div>
  );
}

function ShareModal({ name, link, totalKg, pts, onClose }: any) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  function copy() {
    try {
      if (navigator.clipboard && link) { navigator.clipboard.writeText(link).then(() => flash()).catch(() => selectFallback()); }
      else selectFallback();
    } catch (e) { selectFallback(); }
  }
  function selectFallback() { if (inputRef.current) { inputRef.current.select(); try { document.execCommand("copy"); } catch (e) {} } flash(); }
  function flash() { setCopied(true); setTimeout(() => setCopied(false), 1800); }
  return (
    <Sheet onClose={onClose} title="내 통계 공유하기">
      <div style={{ background: T.forest, color: "#fff", borderRadius: 20, padding: 20, textAlign: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 13, opacity: 0.9 }}>{name}님의 탄소 적립</div>
        <div style={{ fontSize: 32, fontWeight: 900, marginTop: 4 }}>{pts.toLocaleString()} P</div>
        <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>총 {totalKg.toFixed(2)}kg 절약 🌳</div>
      </div>
      <div style={{ fontSize: 12.5, color: T.sub, marginBottom: 6 }}>아래 링크를 복사해 친구·선생님과 나눠보세요.</div>
      <div style={{ display: "flex", gap: 8 }}>
        <input ref={inputRef} readOnly value={link || "공유 링크를 만들 수 없어요"} onFocus={(e) => e.target.select()} style={{ flex: 1, padding: "10px 12px", borderRadius: 12, border: `1.5px solid ${T.line}`, fontSize: 12, color: T.ink, background: "#F7F9F7" }} />
        <button onClick={copy} style={{ background: copied ? T.leaf : T.forest, color: "#fff", border: "none", borderRadius: 12, padding: "0 14px", fontWeight: 800, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
          {copied ? <><Check size={15} /> 복사됨</> : "복사"}
        </button>
      </div>
      <p style={{ fontSize: 11, color: T.sub, marginTop: 10, lineHeight: 1.5 }}>
        링크를 열면 이 앱의 '공유 보기' 화면에서 결과를 볼 수 있어요. 링크에는 요약 통계만 담기고 비밀번호는 포함되지 않아요.
      </p>
    </Sheet>
  );
}
function SharedView({ data, onBack }: any) {
  const cats = data.cats || [];
  const max = Math.max(...cats.map((c: any) => c.kg), 0.01);
  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "'Pretendard','Malgun Gothic',system-ui,sans-serif", color: T.ink }}>
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 16px 40px" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: T.forest, fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", gap: 5, padding: "16px 0", cursor: "pointer" }}>
          <ArrowLeft size={16} /> 홈 화면으로 돌아가기
        </button>
        <div style={{ background: T.forest, color: "#fff", borderRadius: 24, padding: 28, textAlign: "center", boxShadow: "0 10px 25px -5px rgba(90, 125, 91, 0.4)" }}>
          <div style={{ fontSize: 48 }}>🌏</div>
          <div style={{ fontSize: 15, opacity: 0.9, marginTop: 6 }}>{data.n}님이 공유한 탄소 적립 결과</div>
          <div style={{ fontSize: 48, fontWeight: 900, marginTop: 12 }}>{kgToPoints(data.kg).toLocaleString()}</div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>마일리지</div>
          <div style={{ fontSize: 14, opacity: 0.9, marginTop: 6 }}>총 {(+data.kg).toFixed(2)}kg 절약 · 친구 {data.an}마리와 만남</div>
        </div>
        <div style={{ background: "#fff", borderRadius: 18, padding: 16, marginTop: 14, boxShadow: "0 1px 3px rgba(0,0,0,.05)" }}>
          <div style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 12 }}>분야별 탄소 적립</div>
          {cats.map((c: any) => (
            <div key={c.name} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 4 }}>
                <span>{c.name}</span><b>{c.kg}kg</b>
              </div>
              <div style={{ height: 9, background: "#EEF2EE", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ width: `${(c.kg / max) * 100}%`, height: "100%", background: CAT[c.name]?.color || T.leaf, borderRadius: 6 }} />
              </div>
            </div>
          ))}
          <div style={{ fontSize: 11.5, color: T.sub, marginTop: 8 }}>공유일: {data.d}</div>
        </div>
      </div>
    </div>
  );
}

function InfoModal({ onClose }: any) {
  return (
    <Sheet onClose={onClose} title="탄소 배출계수 안내">
      <p style={{ fontSize: 12.5, color: T.sub, lineHeight: 1.6, margin: "0 0 12px" }}>
        아래 값은 자동차 이용·육식·일회용품을 대신했을 때 아낄 수 있는 CO₂의 <b>교육용 근사값(kg/단위)</b>이에요. 실제 배출량은 차종·식단·지역에 따라 달라져요.
      </p>
      {ACTIONS.map((a) => (
        <div key={a.id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${T.line}`, fontSize: 13 }}>
          <span>{a.emoji} {a.label}</span><b style={{ color: CAT[a.cat].color }}>{a.factor} kg/{a.unit}</b>
        </div>
      ))}
      <p style={{ fontSize: 11.5, color: T.sub, marginTop: 12, lineHeight: 1.6 }}>
        환산: 🚗 자동차 1km≈0.21kg · 🌳 나무 1그루 연 흡수≈7kg · ⚡ 스마트폰 1회 충전≈0.005kg
      </p>
    </Sheet>
  );
}
function Sheet({ title, children, onClose }: any) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 60, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", width: "min(480px,100%)", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, maxHeight: "80vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <b style={{ fontSize: 16 }}>{title}</b>
          <button onClick={onClose} style={{ border: "none", background: "none", cursor: "pointer" }}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Card({ title, children }: any) {
  return (
    <div style={{ background: "#fff", borderRadius: 24, padding: 20, marginBottom: 16, boxShadow: "0 1px 3px rgba(0,0,0,.05)", border: `1px solid ${T.line}` }}>
      <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 16, color: T.ink }}>{title}</div>
      {children}
    </div>
  );
}
function Badge({ children }: any) {
  return <span style={{ background: "#E8F0E7", color: T.forest, borderRadius: 12, padding: "2px 8px", fontSize: 12, fontWeight: 800 }}>{children}</span>;
}
function Empty({ title, desc }: any) {
  return (
    <div style={{ background: "#fff", borderRadius: 18, padding: "40px 24px", textAlign: "center", boxShadow: "0 1px 3px rgba(0,0,0,.05)" }}>
      <div style={{ fontSize: 40 }}>🌿</div>
      <div style={{ fontSize: 15, fontWeight: 800, marginTop: 8 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: T.sub, marginTop: 6, lineHeight: 1.6 }}>{desc}</div>
    </div>
  );
}
