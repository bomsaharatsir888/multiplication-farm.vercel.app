import React, { useState, useEffect, useRef } from "react";
import {
  Star, Coins, Trophy, Lock, CheckCircle2, XCircle, ArrowLeft, Clock, Award,
  Sparkles, RotateCcw, Home, Cloud, CloudOff, Settings2, Users, Link2, Loader2,
} from "lucide-react";

/* ==================================================================
   MULTIPLICATION FARM 2–12  —  Hay Day–style skin, Thai localization
   ================================================================== */

/* ---------------- DATA ---------------- */

const AREAS = [
  { table: 2,  name: "ทุ่งผักคู่",        emoji: "🥕", boss: "ยักษ์หน่อคู่",     bossEmoji: "🐉", noun: "แครอท" },
  { table: 3,  name: "เล้าไก่สาม",        emoji: "🐔", boss: "ไก่ยักษ์จอมป่วน", bossEmoji: "🦖", noun: "ไข่ไก่" },
  { table: 4,  name: "โรงนาสี่ทาง",       emoji: "🐄", boss: "วัวกลายพันธุ์",   bossEmoji: "👹", noun: "ถังนม" },
  { table: 5,  name: "สวนผลไม้ห้าสี",     emoji: "🍎", boss: "แอปเปิ้ลเน่าร้าย", bossEmoji: "🧟", noun: "แอปเปิ้ล" },
  { table: 6,  name: "บ่อน้ำหกเหลี่ยม",   emoji: "🐟", boss: "หมึกยักษ์ทะเลลึก", bossEmoji: "🐙", noun: "ปลา" },
  { table: 7,  name: "ป่าดาวเจ็ดดวง",     emoji: "🌲", boss: "มังกรดาวเจ็ดดวง", bossEmoji: "🐲", noun: "ลูกสน" },
  { table: 8,  name: "โรงสีกังหันแปด",    emoji: "🌾", boss: "โกเลมเมล็ดข้าว", bossEmoji: "🗿", noun: "กระสอบแป้ง" },
  { table: 9,  name: "เหมืองเก้าชั้น",    emoji: "⛏️", boss: "นักขุดเงา",       bossEmoji: "👺", noun: "อัญมณี" },
  { table: 10, name: "ตลาดสิบร้าน",       emoji: "🏪", boss: "จอมโลภเหรียญทอง", bossEmoji: "👻", noun: "โถน้ำผึ้ง" },
  { table: 11, name: "เกาะสิบเอ็ด",       emoji: "🏝️", boss: "ไททันแห่งคลื่น", bossEmoji: "🦂", noun: "เปลือกหอย" },
  { table: 12, name: "ปราสาทสิบสอง",     emoji: "🏰", boss: "ราชาสิบสอง",     bossEmoji: "🐺", noun: "เหรียญทอง" },
];

const AVATARS = [
  { id: "sunny",  emoji: "🧑‍🌾", name: "ซันนี่" },
  { id: "berry",  emoji: "👧",   name: "เบอร์รี่" },
  { id: "clover", emoji: "👦",   name: "โคลเวอร์" },
  { id: "maple",  emoji: "👩‍🌾", name: "เมเปิ้ล" },
  { id: "rusty",  emoji: "👨‍🌾", name: "รัสตี้" },
  { id: "pip",    emoji: "🧒",   name: "พิพ" },
];

const BADGE_LIST = {
  hero:    { name: "ฮีโร่สูตรคูณ",      emoji: "🏆", desc: "ทำภารกิจสำเร็จครบทุกแม่ 2–12" },
  combo10: { name: "คอมโบ 10",         emoji: "🔥", desc: "ตอบถูกติดต่อกัน 10 ข้อ" },
  fixer:   { name: "นักแก้ไขข้อผิด",   emoji: "🧩", desc: "แก้ไขข้อที่เคยตอบผิดสำเร็จ 20 ข้อ" },
};

const MASTERY_LABEL = (m) => {
  if (m >= 95) return "เชี่ยวชาญ";
  if (m >= 80) return "คล่องแล้ว";
  if (m >= 50) return "กำลังพัฒนา";
  return "ต้องฝึกเพิ่ม";
};

function areaOf(t) { return AREAS.find((a) => a.table === t); }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateQuestion(table, missedKeys) {
  const wantWord = Math.random() < 0.3;
  let a = table, b = randInt(1, 12);
  if (missedKeys && missedKeys.length && Math.random() < 0.35) {
    const pick = missedKeys[randInt(0, missedKeys.length - 1)];
    const parts = pick.split("-");
    a = Number(parts[1]);
    b = Number(parts[2]);
  }
  const answer = a * b;
  const key = `${table}-${a}-${b}`;
  if (wantWord) {
    const area = areaOf(table);
    return {
      key, a, b, answer, type: "word",
      text: `มี ${b} กลุ่ม แต่ละกลุ่มมี ${area.noun} ${a} ชิ้น รวมแล้วมี${area.noun}ทั้งหมดกี่ชิ้น?`,
    };
  }
  return { key, a, b, answer, type: "fact", text: `${a} × ${b} = ?` };
}

function makeOptions(answer) {
  const opts = new Set([answer]);
  while (opts.size < 4) {
    const delta = randInt(-12, 12);
    const candidate = answer + (delta === 0 ? randInt(1, 6) : delta);
    if (candidate > 0 && candidate !== answer) opts.add(candidate);
  }
  return Array.from(opts).sort(() => Math.random() - 0.5);
}

function expToNext(level) { return level * 150; }

/* ---------------- COMPONENT ---------------- */

export default function MultiplicationFarm() {
  const [screen, setScreen] = useState("login");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [lastPlayerName, setLastPlayerName] = useState("");
  const [busy, setBusy] = useState(false);

  const [level, setLevel] = useState(1);
  const [exp, setExp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [badges, setBadges] = useState([]);
  const [progress, setProgress] = useState({});
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctedMistakes, setCorrectedMistakes] = useState(0);
  const [popup, setPopup] = useState(null);

  const [sheetUrl, setSheetUrl] = useState("");
  const [sheetUrlDraft, setSheetUrlDraft] = useState("");
  const [syncStatus, setSyncStatus] = useState("local"); // local | syncing | online | offline
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  const [mode, setMode] = useState(null);
  const [table, setTable] = useState(2);
  const [currentQ, setCurrentQ] = useState(null);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [qCount, setQCount] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionWrong, setSessionWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bossHP, setBossHP] = useState(10);
  const [timeLeft, setTimeLeft] = useState(60);
  const [lastResult, setLastResult] = useState(null);
  const [reviewQueue, setReviewQueue] = useState([]);

  const timerRef = useRef(null);
  const mountedOnceRef = useRef(false);

  function getP(t) { return progress[t] || { correct: 0, wrong: 0, missionsCompleted: 0, missed: [] }; }
  function isUnlocked(t) { return t === 2 || getP(t - 1).missionsCompleted >= 1; }
  function showPopup(text) { setPopup(text); setTimeout(() => setPopup(null), 1800); }
  function addExp(n) { setExp((e) => e + n); }
  function addCoins(n) { setCoins((c) => c + n); }

  /* ---- load saved config on first render ---- */
  useEffect(() => {
    (async () => {
      try {
        const cfg = await window.storage.get("config:sheetUrl");
        if (cfg && cfg.value) { setSheetUrl(cfg.value); setSheetUrlDraft(cfg.value); }
      } catch (e) {}
      try {
        const last = await window.storage.get("config:lastPlayer");
        if (last && last.value) setLastPlayerName(last.value);
      } catch (e) {}
    })();
  }, []);

  /* ---- level up ---- */
  useEffect(() => {
    const needed = expToNext(level);
    if (exp >= needed) {
      setExp((e) => e - needed);
      setLevel((l) => l + 1);
      showPopup(`เลเวลอัพ! ตอนนี้คุณเลเวล ${level + 1} แล้ว 🎉`);
    }
  }, [exp, level]);

  function unlockBadge(id) { setBadges((prev) => (prev.includes(id) ? prev : [...prev, id])); }

  useEffect(() => { if (maxStreak >= 10 && !badges.includes("combo10")) unlockBadge("combo10"); }, [maxStreak]);
  useEffect(() => { if (correctedMistakes >= 20 && !badges.includes("fixer")) unlockBadge("fixer"); }, [correctedMistakes]);
  useEffect(() => {
    const allDone = AREAS.every((a) => getP(a.table).missionsCompleted >= 1);
    if (allDone && !badges.includes("hero")) unlockBadge("hero");
  }, [progress]);

  /* ---- auto-persist to local storage + google sheet ---- */
  async function persistNow() {
    if (!name) return;
    const payload = { name, avatarId: avatar.id, level, exp, coins, badges, progress, updatedAt: Date.now() };
    try { await window.storage.set(`student:${name}`, JSON.stringify(payload)); } catch (e) {}
    if (sheetUrl) {
      setSyncStatus("syncing");
      try {
        await fetch(sheetUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "saveStudent", student: payload }),
        });
        setSyncStatus("online");
      } catch (e) { setSyncStatus("offline"); }
    } else {
      setSyncStatus("local");
    }
  }

  useEffect(() => {
    if (!mountedOnceRef.current) { mountedOnceRef.current = true; return; }
    if (screen === "login" || !name) return;
    const t = setTimeout(() => { persistNow(); }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, exp, coins, badges, progress]);

  function applyProfile(p) {
    if (!p) return;
    setLevel(p.level ?? 1);
    setExp(p.exp ?? 0);
    setCoins(p.coins ?? 0);
    setBadges(p.badges ?? []);
    setProgress(p.progress ?? {});
    const av = AVATARS.find((a) => a.id === p.avatarId);
    if (av) setAvatar(av);
  }

  async function handleStart() {
    const savedName = name.trim();
    if (!savedName) return;
    setBusy(true);
    let loaded = null;
    try {
      const local = await window.storage.get(`student:${savedName}`);
      if (local && local.value) loaded = JSON.parse(local.value);
    } catch (e) {}
    if (sheetUrl) {
      try {
        const res = await fetch(`${sheetUrl}?action=getStudent&name=${encodeURIComponent(savedName)}`);
        const data = await res.json();
        if (data && data.found) { loaded = data.student; setSyncStatus("online"); }
        else setSyncStatus("online");
      } catch (e) { setSyncStatus("offline"); }
    }
    if (loaded) applyProfile(loaded);
    try { await window.storage.set("config:lastPlayer", savedName); } catch (e) {}
    setBusy(false);
    setScreen("menu");
  }

  function updateProgress(t, correct, q) {
    setProgress((prev) => {
      const p = prev[t] || { correct: 0, wrong: 0, missionsCompleted: 0, missed: [] };
      let missed = p.missed.slice();
      const wasMissed = missed.includes(q.key);
      if (correct) {
        missed = missed.filter((k) => k !== q.key);
        if (wasMissed) setCorrectedMistakes((c) => c + 1);
      } else if (!missed.includes(q.key)) {
        missed = [...missed, q.key];
      }
      return { ...prev, [t]: { ...p, correct: p.correct + (correct ? 1 : 0), wrong: p.wrong + (correct ? 0 : 1), missed } };
    });
  }

  function newQuestion(t, missedKeys) {
    const q = generateQuestion(t, missedKeys);
    setCurrentQ(q);
    setOptions(makeOptions(q.answer));
    setSelected(null);
    setFeedback(null);
  }

  function startPractice(t) {
    setTable(t); setMode("practice"); setScreen("play");
    setSessionCorrect(0); setSessionWrong(0); setStreak(0); setQCount(0);
    newQuestion(t, getP(t).missed);
  }
  function startMission(t) {
    setTable(t); setMode("mission"); setScreen("play");
    setSessionCorrect(0); setSessionWrong(0); setStreak(0); setQCount(0); setBossHP(10);
    newQuestion(t, getP(t).missed);
  }
  function startChallenge(t) {
    setTable(t); setMode("challenge"); setScreen("play");
    setSessionCorrect(0); setSessionWrong(0); setStreak(0); setQCount(0); setTimeLeft(60);
    newQuestion(t, getP(t).missed);
  }
  function startReview() {
    const all = [];
    AREAS.forEach((a) => { getP(a.table).missed.forEach((k) => all.push(k)); });
    if (all.length === 0) { showPopup("ยังไม่มีข้อผิดพลาดให้ทบทวนเลย เก่งมาก! 🌟"); return; }
    const queue = all.sort(() => Math.random() - 0.5).slice(0, 10);
    setReviewQueue(queue);
    setMode("review"); setScreen("play");
    setSessionCorrect(0); setSessionWrong(0); setStreak(0); setQCount(0);
    const first = queue[0].split("-");
    setTable(Number(first[0]));
    const q = { key: queue[0], a: Number(first[1]), b: Number(first[2]), answer: Number(first[1]) * Number(first[2]), type: "fact", text: `${first[1]} × ${first[2]} = ?` };
    setCurrentQ(q); setOptions(makeOptions(q.answer)); setSelected(null); setFeedback(null);
  }

  useEffect(() => {
    if (mode === "challenge" && screen === "play") {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) { clearInterval(timerRef.current); finishChallenge(); return 0; }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, screen]);

  function finishChallenge() {
    const correct = sessionCorrect;
    let reward = 0, gotBadge = false;
    if (correct >= 10) { reward = 150; gotBadge = true; }
    else if (correct >= 8) reward = 100;
    else if (correct >= 5) reward = 50;
    addExp(reward);
    addCoins(Math.floor(reward / 3));
    if (gotBadge) unlockBadge(`speed-${table}`);
    setLastResult({ mode: "challenge", table, correct, wrong: sessionWrong, reward, badge: gotBadge ? `จอมเร็วแม่ ${table}` : null });
    setScreen("result");
  }

  function finishMission() {
    let bonus = 0;
    setProgress((prev) => {
      const p = prev[table] || { correct: 0, wrong: 0, missionsCompleted: 0, missed: [] };
      return { ...prev, [table]: { ...p, missionsCompleted: p.missionsCompleted + 1 } };
    });
    if (sessionCorrect >= 8) unlockBadge(`farmer-${table}`);
    if (sessionCorrect === 10) { bonus = 150; unlockBadge(`master-${table}`); }
    const reward = 50 + bonus;
    addExp(reward);
    addCoins(30 + (bonus ? 50 : 0));
    setLastResult({
      mode: "mission", table, correct: sessionCorrect, wrong: sessionWrong, reward,
      perfect: sessionCorrect === 10,
      badge: sessionCorrect === 10 ? `เซียนแม่ ${table}` : sessionCorrect >= 8 ? `ชาวไร่แม่ ${table}` : null,
    });
    setScreen("result");
  }

  function finishReview() {
    const reward = 30 + sessionCorrect * 5;
    addExp(reward); addCoins(15);
    setLastResult({ mode: "review", correct: sessionCorrect, wrong: sessionWrong, reward });
    setScreen("result");
  }

  function proceed() {
    if (mode === "practice") { newQuestion(table, getP(table).missed); return; }
    if (mode === "mission") {
      const nextCount = qCount + 1;
      setQCount(nextCount);
      if (nextCount >= 10) finishMission(); else newQuestion(table, getP(table).missed);
      return;
    }
    if (mode === "challenge") { newQuestion(table, getP(table).missed); return; }
    if (mode === "review") {
      const nextCount = qCount + 1;
      setQCount(nextCount);
      if (nextCount >= reviewQueue.length) { finishReview(); return; }
      const parts = reviewQueue[nextCount].split("-");
      const t = Number(parts[0]);
      setTable(t);
      const q = { key: reviewQueue[nextCount], a: Number(parts[1]), b: Number(parts[2]), answer: Number(parts[1]) * Number(parts[2]), type: "fact", text: `${parts[1]} × ${parts[2]} = ?` };
      setCurrentQ(q); setOptions(makeOptions(q.answer)); setSelected(null); setFeedback(null);
    }
  }

  function handleAnswer(opt) {
    if (selected !== null) return;
    setSelected(opt);
    const correct = opt === currentQ.answer;
    if (correct) {
      setFeedback("correct");
      const ns = streak + 1;
      setStreak(ns);
      setMaxStreak((m) => Math.max(m, ns));
      let gained = 10;
      if (ns > 0 && ns % 3 === 0) gained += 20;
      addExp(gained); addCoins(2);
      setSessionCorrect((c) => c + 1);
      updateProgress(table, true, currentQ);
      if (mode === "mission") setBossHP((hp) => Math.max(0, hp - 1));
    } else {
      setFeedback("wrong");
      setStreak(0);
      setSessionWrong((w) => w + 1);
      updateProgress(table, false, currentQ);
    }
    setTimeout(() => proceed(), correct ? 850 : 1500);
  }

  function goMenu() { clearInterval(timerRef.current); setMode(null); setScreen("menu"); }

  async function saveSheetUrl() {
    setSheetUrl(sheetUrlDraft.trim());
    try { await window.storage.set("config:sheetUrl", sheetUrlDraft.trim()); } catch (e) {}
    showPopup("บันทึกการตั้งค่าแล้ว ✅");
  }

  async function testConnection() {
    if (!sheetUrlDraft.trim()) return;
    setSyncStatus("syncing");
    try {
      const res = await fetch(`${sheetUrlDraft.trim()}?action=ping`);
      const data = await res.json();
      if (data && data.ok) { setSyncStatus("online"); showPopup("เชื่อมต่อ Google Sheet สำเร็จ! 🎉"); }
      else { setSyncStatus("offline"); showPopup("เชื่อมต่อไม่สำเร็จ ลองตรวจสอบลิงก์อีกครั้ง"); }
    } catch (e) { setSyncStatus("offline"); showPopup("เชื่อมต่อไม่สำเร็จ ลองตรวจสอบลิงก์อีกครั้ง"); }
  }

  async function loadLeaderboard() {
    if (!sheetUrl) return;
    setLeaderboardLoading(true);
    try {
      const res = await fetch(`${sheetUrl}?action=list`);
      const data = await res.json();
      setLeaderboard((data && data.students) || []);
    } catch (e) { setLeaderboard([]); }
    setLeaderboardLoading(false);
  }

  /* ---------------- STYLE HELPERS ---------------- */
  const fontImport = `@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Mitr:wght@400;500;600&display=swap');`;
  const outlineText = { textShadow: "1px 1px 0 rgba(0,0,0,0.18), 0 2px 4px rgba(0,0,0,0.12)" };
  const woodBtn = "rounded-2xl font-bold shadow-md border-b-4 active:border-b-0 active:translate-y-1 transition-all";
  const sign = "rounded-2xl border-4 shadow-lg";

  function SkyBackground() {
    return (
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-sky-300 via-sky-200 to-lime-100 overflow-hidden">
        <div className="absolute top-6 left-8 w-20 h-12 bg-white rounded-full opacity-80" />
        <div className="absolute top-10 left-16 w-14 h-10 bg-white rounded-full opacity-80" />
        <div className="absolute top-4 right-12 w-24 h-14 bg-white rounded-full opacity-70" />
        <div className="absolute top-12 right-24 w-14 h-10 bg-white rounded-full opacity-70" />
        <div className="absolute top-3 right-4 w-16 h-16 bg-yellow-300 rounded-full shadow-lg opacity-90" />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-green-400" style={{ borderTopLeftRadius: "50%", borderTopRightRadius: "50%" }} />
      </div>
    );
  }

  function SyncBadge() {
    const map = {
      local:   { icon: <CloudOff size={14} />, text: "บันทึกในเครื่อง", color: "text-stone-500 bg-stone-100" },
      syncing: { icon: <Loader2 size={14} className="animate-spin" />, text: "กำลังซิงก์...", color: "text-blue-600 bg-blue-100" },
      online:  { icon: <Cloud size={14} />, text: "ซิงก์กับ Sheet แล้ว", color: "text-green-700 bg-green-100" },
      offline: { icon: <CloudOff size={14} />, text: "ออฟไลน์", color: "text-red-600 bg-red-100" },
    };
    const s = map[syncStatus] || map.local;
    return <div className={`flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-1 ${s.color}`}>{s.icon}{s.text}</div>;
  }

  /* ---------------- SCREENS ---------------- */

  function LoginScreen() {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 relative">
        <SkyBackground />
        <div className={`w-full max-w-md bg-amber-50 ${sign} border-amber-700 p-6 relative`}>
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs font-bold px-4 py-1 rounded-full border-2 border-red-700 shadow" style={outlineText}>
            🌻 ยินดีต้อนรับสู่ฟาร์ม
          </div>
          <div className="text-center mb-4 mt-2">
            <div className="text-5xl mb-2">🚜</div>
            <h1 className="text-2xl font-extrabold text-green-900" style={{ fontFamily: "'Baloo 2', sans-serif", ...outlineText }}>
              ฟาร์มสูตรคูณ 2–12
            </h1>
            <p className="text-green-700 text-sm mt-1">ปลูกฟาร์มของคุณให้เติบโต ด้วยการฝึกสูตรคูณ!</p>
          </div>

          <label className="block text-sm font-bold text-green-800 mb-1">ชื่อเล่นของคุณ</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="พิมพ์ชื่อของคุณ..."
            maxLength={16}
            className="w-full rounded-xl border-2 border-amber-300 bg-white px-3 py-2 mb-2 outline-none focus:border-green-500 text-green-900 font-semibold"
          />
          {lastPlayerName && lastPlayerName !== name && (
            <button onClick={() => setName(lastPlayerName)} className="text-xs text-blue-600 font-semibold mb-3 underline">
              เล่นต่อจากครั้งก่อน: {lastPlayerName}
            </button>
          )}

          <label className="block text-sm font-bold text-green-800 mb-2 mt-2">เลือกชาวไร่ของคุณ</label>
          <div className="grid grid-cols-3 gap-2 mb-5">
            {AVATARS.map((a) => (
              <button
                key={a.id}
                onClick={() => setAvatar(a)}
                className={`rounded-2xl border-2 py-3 flex flex-col items-center gap-1 transition ${
                  avatar.id === a.id ? "border-green-600 bg-green-100 shadow-inner" : "border-amber-200 bg-white"
                }`}
              >
                <span className="text-3xl">{a.emoji}</span>
                <span className="text-xs font-bold text-green-800">{a.name}</span>
              </button>
            ))}
          </div>

          <button
            disabled={!name.trim() || busy}
            onClick={handleStart}
            className={`w-full ${woodBtn} bg-green-500 border-green-700 text-white py-3 hover:bg-green-600 disabled:bg-stone-300 disabled:border-stone-400 flex items-center justify-center gap-2`}
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : null}
            {busy ? "กำลังโหลดข้อมูล..." : "เริ่มทำฟาร์ม 🚜"}
          </button>

          <button onClick={() => setScreen("settings")} className="w-full mt-3 text-xs text-stone-500 font-semibold flex items-center justify-center gap-1 hover:text-stone-700">
            <Settings2 size={14} /> ตั้งค่าเชื่อมต่อ Google Sheet
          </button>
        </div>
      </div>
    );
  }

  function TopBar() {
    const needed = expToNext(level);
    return (
      <div className="w-full bg-amber-100 border-b-4 border-amber-700 px-4 py-3 flex items-center justify-between flex-wrap gap-2 relative z-10">
        <div className="flex items-center gap-2">
          <div className="text-2xl bg-white rounded-full border-2 border-amber-600 w-10 h-10 flex items-center justify-center">{avatar.emoji}</div>
          <div>
            <div className="text-sm font-extrabold text-green-900">{name}</div>
            <div className="text-xs text-green-700 font-semibold">เลเวล {level}</div>
          </div>
        </div>
        <div className="flex-1 min-w-24 max-w-xs mx-2">
          <div className="w-full bg-white rounded-full h-3 border-2 border-amber-300">
            <div className="bg-yellow-400 h-full rounded-full" style={{ width: `${Math.min(100, (exp / needed) * 100)}%` }} />
          </div>
          <div className="text-xs text-green-700 mt-0.5 font-semibold">{exp}/{needed} EXP</div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-yellow-700 font-extrabold text-sm bg-yellow-100 rounded-full px-2 py-1 border border-yellow-300">
            <Coins size={16} /> {coins}
          </div>
          <div className="flex items-center gap-1 text-amber-700 font-extrabold text-sm bg-amber-100 rounded-full px-2 py-1 border border-amber-300">
            <Award size={16} /> {badges.length}
          </div>
          <SyncBadge />
        </div>
      </div>
    );
  }

  function WoodSign({ children }) {
    return (
      <div className="inline-block bg-amber-700 text-amber-50 font-extrabold rounded-xl px-4 py-2 border-b-4 border-amber-900 shadow mb-3" style={{ fontFamily: "'Baloo 2', sans-serif", ...outlineText }}>
        {children}
      </div>
    );
  }

  function MenuScreen() {
    return (
      <div className="min-h-screen w-full relative">
        <SkyBackground />
        <TopBar />
        <div className="max-w-3xl mx-auto p-4">
          <WoodSign>🗺️ แผนที่ฟาร์มของคุณ</WoodSign>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            {AREAS.map((a) => {
              const unlocked = isUnlocked(a.table);
              const p = getP(a.table);
              const mastery = p.correct + p.wrong > 0 ? Math.round((p.correct / (p.correct + p.wrong)) * 100) : 0;
              return (
                <div key={a.table} className={`${sign} p-3 flex flex-col items-center text-center ${unlocked ? "bg-amber-50 border-amber-400" : "bg-stone-200 border-stone-300"}`}>
                  <div className="text-3xl mb-1">{unlocked ? a.emoji : <Lock size={26} className="text-stone-400" />}</div>
                  <div className={`text-xs font-extrabold ${unlocked ? "text-green-900" : "text-stone-400"}`}>{a.name}</div>
                  <div className={`text-xs mb-2 font-semibold ${unlocked ? "text-green-600" : "text-stone-400"}`}>สูตรคูณแม่ {a.table}</div>
                  {unlocked ? (
                    <>
                      <div className="w-full bg-white rounded-full h-2 mb-2 border border-green-200">
                        <div className="bg-green-500 h-full rounded-full" style={{ width: `${mastery}%` }} />
                      </div>
                      <div className="flex gap-1 w-full">
                        <button onClick={() => startPractice(a.table)} className={`flex-1 text-xs ${woodBtn} bg-blue-400 border-blue-600 text-white py-1.5 hover:bg-blue-500`}>ฝึกซ้อม</button>
                        <button onClick={() => startMission(a.table)} className={`flex-1 text-xs ${woodBtn} bg-green-500 border-green-700 text-white py-1.5 hover:bg-green-600`}>ภารกิจ</button>
                      </div>
                      <button onClick={() => startChallenge(a.table)} className={`mt-1 w-full text-xs ${woodBtn} bg-orange-400 border-orange-600 text-white py-1.5 hover:bg-orange-500`}>⏱ ดวลเวลา</button>
                    </>
                  ) : (
                    <div className="text-xs text-stone-400 mt-2">ทำภารกิจก่อนหน้าให้สำเร็จก่อน</div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 flex-wrap">
            <button onClick={startReview} className={`flex items-center gap-2 ${woodBtn} bg-purple-400 border-purple-600 text-white px-4 py-2 hover:bg-purple-500`}>
              <RotateCcw size={16} /> ทบทวนข้อผิดพลาด
            </button>
            <button onClick={() => setScreen("progress")} className={`flex items-center gap-2 ${woodBtn} bg-sky-400 border-sky-600 text-white px-4 py-2 hover:bg-sky-500`}>
              <Star size={16} /> ความก้าวหน้าของฉัน
            </button>
            <button onClick={() => setScreen("badges")} className={`flex items-center gap-2 ${woodBtn} bg-amber-400 border-amber-600 text-white px-4 py-2 hover:bg-amber-500`}>
              <Trophy size={16} /> ตรารางวัลของฉัน
            </button>
            {sheetUrl && (
              <button onClick={() => { setScreen("leaderboard"); loadLeaderboard(); }} className={`flex items-center gap-2 ${woodBtn} bg-rose-400 border-rose-600 text-white px-4 py-2 hover:bg-rose-500`}>
                <Users size={16} /> อันดับห้องเรียน
              </button>
            )}
            <button onClick={() => setScreen("settings")} className={`flex items-center gap-2 ${woodBtn} bg-stone-400 border-stone-600 text-white px-4 py-2 hover:bg-stone-500`}>
              <Settings2 size={16} /> ตั้งค่า
            </button>
          </div>
        </div>
      </div>
    );
  }

  function PlayScreen() {
    if (!currentQ) return null;
    const area = areaOf(table);
    return (
      <div className="min-h-screen w-full relative">
        <SkyBackground />
        <TopBar />
        <div className="max-w-md mx-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={goMenu} className="flex items-center gap-1 text-green-800 text-sm font-bold bg-white rounded-full px-3 py-1 border-2 border-green-300">
              <ArrowLeft size={16} /> เมนู
            </button>
            <div className="text-sm font-extrabold text-green-900 bg-white rounded-full px-3 py-1 border-2 border-green-300">
              {mode === "practice" && "โหมดฝึกซ้อม"}
              {mode === "mission" && `ภารกิจข้อ ${qCount + 1}/10`}
              {mode === "challenge" && "ดวลเวลา"}
              {mode === "review" && `ทบทวน ${qCount + 1}/${reviewQueue.length}`}
            </div>
            {mode === "challenge" && (
              <div className="flex items-center gap-1 text-orange-700 font-extrabold text-sm bg-white rounded-full px-3 py-1 border-2 border-orange-300">
                <Clock size={16} /> {timeLeft}s
              </div>
            )}
          </div>

          {mode === "mission" && (
            <div className="mb-4 bg-red-50 rounded-2xl border-4 border-red-300 p-3 text-center shadow">
              <div className="text-4xl">{area.bossEmoji}</div>
              <div className="text-sm font-extrabold text-red-700">{area.boss}</div>
              <div className="w-full bg-red-100 rounded-full h-3 mt-1 border border-red-200">
                <div className="bg-red-500 h-full rounded-full transition-all" style={{ width: `${(bossHP / 10) * 100}%` }} />
              </div>
              <div className="text-xs text-red-500 mt-1 font-semibold">พลังชีวิตบอส: {bossHP}/10</div>
            </div>
          )}

          <div className={`${sign} bg-amber-50 border-amber-400 p-6 text-center mb-4`}>
            <div className="text-4xl mb-2">{area.emoji}</div>
            <div className="text-xl font-extrabold text-green-900">{currentQ.text}</div>
            {streak >= 2 && (
              <div className="text-xs text-orange-600 font-bold mt-2 flex items-center justify-center gap-1">
                <Sparkles size={14} /> ถูกติดต่อกัน {streak} ข้อ!
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {options.map((opt) => {
              let style = "bg-white border-green-300 text-green-900 hover:bg-green-50";
              if (selected !== null) {
                if (opt === currentQ.answer) style = "bg-green-500 border-green-700 text-white";
                else if (opt === selected) style = "bg-red-400 border-red-600 text-white";
                else style = "bg-stone-100 border-stone-200 text-stone-400";
              }
              return (
                <button key={opt} onClick={() => handleAnswer(opt)} disabled={selected !== null} className={`${sign} py-4 text-lg font-extrabold transition ${style}`}>
                  {opt}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className={`mt-4 flex items-center justify-center gap-2 font-extrabold ${feedback === "correct" ? "text-green-600" : "text-red-500"}`}>
              {feedback === "correct" ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              {feedback === "correct" ? "ถูกต้อง! เก่งมาก!" : `ยังไม่ถูกนะ คำตอบคือ ${currentQ.answer}`}
            </div>
          )}
        </div>
      </div>
    );
  }

  function ResultScreen() {
    if (!lastResult) return null;
    const total = lastResult.correct + lastResult.wrong;
    const acc = total > 0 ? Math.round((lastResult.correct / total) * 100) : 0;
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4 relative">
        <SkyBackground />
        <div className={`w-full max-w-md bg-amber-50 ${sign} border-amber-700 p-6 text-center`}>
          <div className="text-5xl mb-2">{lastResult.perfect ? "🏆" : acc >= 80 ? "🌟" : "🌱"}</div>
          <h2 className="text-xl font-extrabold text-green-900 mb-1" style={outlineText}>
            {lastResult.mode === "mission" ? "ภารกิจสำเร็จ!" : lastResult.mode === "challenge" ? "หมดเวลา!" : "ทบทวนเสร็จสิ้น!"}
          </h2>
          <p className="text-green-700 mb-4 font-semibold">
            คุณตอบถูก {lastResult.correct} จาก {total} ข้อ (ความแม่นยำ {acc}%)
          </p>
          <div className="flex justify-center gap-4 mb-4">
            <div className="bg-yellow-100 rounded-xl px-4 py-2 border-2 border-yellow-300">
              <div className="text-lg font-extrabold text-yellow-700">+{lastResult.reward}</div>
              <div className="text-xs text-yellow-600 font-semibold">EXP</div>
            </div>
          </div>
          {lastResult.badge && (
            <div className="bg-amber-100 border-2 border-amber-400 rounded-xl p-3 mb-4">
              <div className="text-2xl mb-1">🎖️</div>
              <div className="font-extrabold text-amber-800">ได้รับตรารางวัล: {lastResult.badge}</div>
            </div>
          )}
          <div className="flex gap-2">
            {mode === "mission" && (
              <button onClick={() => startMission(table)} className={`flex-1 ${woodBtn} bg-green-500 border-green-700 text-white py-3 hover:bg-green-600`}>
                เล่นอีกครั้ง
              </button>
            )}
            <button onClick={goMenu} className={`flex-1 ${woodBtn} bg-amber-300 border-amber-500 text-amber-900 py-3 hover:bg-amber-400 flex items-center justify-center gap-2`}>
              <Home size={16} /> กลับเมนูฟาร์ม
            </button>
          </div>
        </div>
      </div>
    );
  }

  function ProgressScreen() {
    return (
      <div className="min-h-screen w-full relative">
        <SkyBackground />
        <TopBar />
        <div className="max-w-2xl mx-auto p-4">
          <button onClick={goMenu} className="flex items-center gap-1 text-green-800 text-sm font-bold mb-4 bg-white rounded-full px-3 py-1 border-2 border-green-300">
            <ArrowLeft size={16} /> เมนู
          </button>
          <WoodSign>📊 ความก้าวหน้าของฉัน</WoodSign>
          <div className="space-y-3">
            {AREAS.map((a) => {
              const p = getP(a.table);
              const total = p.correct + p.wrong;
              const mastery = total > 0 ? Math.round((p.correct / total) * 100) : 0;
              const label = total > 0 ? MASTERY_LABEL(mastery) : "ยังไม่เริ่ม";
              return (
                <div key={a.table} className="bg-amber-50 rounded-xl border-2 border-amber-300 p-3 flex items-center gap-3">
                  <div className="text-2xl">{a.emoji}</div>
                  <div className="flex-1">
                    <div className="text-sm font-extrabold text-green-900">สูตรคูณแม่ {a.table} — {a.name}</div>
                    <div className="w-full bg-white rounded-full h-2 mt-1 border border-green-200">
                      <div className="bg-green-500 h-full rounded-full" style={{ width: `${mastery}%` }} />
                    </div>
                    <div className="text-xs text-green-600 mt-1 font-semibold">{mastery}% · {label} · ทำภารกิจแล้ว {p.missionsCompleted} ครั้ง</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function BadgesScreen() {
    const dynamicBadges = [];
    AREAS.forEach((a) => {
      dynamicBadges.push({ id: `farmer-${a.table}`, name: `ชาวไร่แม่ ${a.table}`, emoji: "🧑‍🌾", desc: `ทำภารกิจสำเร็จใน${a.name}` });
      dynamicBadges.push({ id: `master-${a.table}`, name: `เซียนแม่ ${a.table}`, emoji: "⭐", desc: `ทำภารกิจแม่ ${a.table} ได้ถูกครบ 100%` });
    });
    const allBadges = [...Object.entries(BADGE_LIST).map(([id, b]) => ({ id, ...b })), ...dynamicBadges];
    return (
      <div className="min-h-screen w-full relative">
        <SkyBackground />
        <TopBar />
        <div className="max-w-2xl mx-auto p-4">
          <button onClick={goMenu} className="flex items-center gap-1 text-green-800 text-sm font-bold mb-4 bg-white rounded-full px-3 py-1 border-2 border-green-300">
            <ArrowLeft size={16} /> เมนู
          </button>
          <WoodSign>🏅 ตรารางวัลของฉัน ({badges.length} ใบ)</WoodSign>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {allBadges.map((b) => {
              const earned = badges.includes(b.id);
              return (
                <div key={b.id} className={`rounded-xl border-2 p-3 text-center ${earned ? "bg-amber-100 border-amber-400" : "bg-stone-200 border-stone-300 opacity-60"}`}>
                  <div className="text-3xl mb-1">{earned ? b.emoji : "🔒"}</div>
                  <div className="text-xs font-extrabold text-green-900">{b.name}</div>
                  <div className="text-xs text-green-600 mt-1">{b.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function SettingsScreen() {
    return (
      <div className="min-h-screen w-full relative">
        <SkyBackground />
        {screen === "settings" && name && <TopBar />}
        <div className="max-w-lg mx-auto p-4">
          <button onClick={() => setScreen(name ? "menu" : "login")} className="flex items-center gap-1 text-green-800 text-sm font-bold mb-4 bg-white rounded-full px-3 py-1 border-2 border-green-300">
            <ArrowLeft size={16} /> {name ? "เมนู" : "กลับ"}
          </button>
          <WoodSign>🔗 ตั้งค่าเชื่อมต่อ Google Sheet</WoodSign>
          <div className={`${sign} bg-amber-50 border-amber-400 p-4 mb-4`}>
            <p className="text-sm text-green-800 mb-3">
              เกมนี้บันทึกข้อมูลลงเครื่องของนักเรียนโดยอัตโนมัติอยู่แล้ว หากต้องการให้คุณครูดูข้อมูลรวมทุกคนใน
              Google Sheet ให้ทำตามขั้นตอนนี้ 1 ครั้ง:
            </p>
            <ol className="text-xs text-green-700 list-decimal list-inside space-y-1 mb-3">
              <li>เปิดชีต "2-12 Games" ของคุณ</li>
              <li>ไปที่เมนู Extensions → Apps Script</li>
              <li>วางโค้ด Code.gs ที่แนบให้ (ดูไฟล์แยกที่ส่งให้ด้านล่างแชท)</li>
              <li>กด Deploy → New deployment → เลือก Web app → Execute as: Me, Who has access: Anyone</li>
              <li>คัดลอกลิงก์ที่ได้ (ลงท้ายด้วย /exec) มาวางด้านล่างนี้</li>
            </ol>
            <label className="block text-xs font-bold text-green-800 mb-1">ลิงก์ Web App</label>
            <div className="flex gap-2">
              <input
                value={sheetUrlDraft}
                onChange={(e) => setSheetUrlDraft(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 rounded-xl border-2 border-amber-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-500"
              />
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={testConnection} className={`flex-1 ${woodBtn} bg-blue-400 border-blue-600 text-white py-2 text-sm hover:bg-blue-500 flex items-center justify-center gap-1`}>
                <Link2 size={14} /> ทดสอบการเชื่อมต่อ
              </button>
              <button onClick={saveSheetUrl} className={`flex-1 ${woodBtn} bg-green-500 border-green-700 text-white py-2 text-sm hover:bg-green-600`}>
                บันทึก
              </button>
            </div>
            <div className="mt-3"><SyncBadge /></div>
          </div>
        </div>
      </div>
    );
  }

  function LeaderboardScreen() {
    const sorted = [...leaderboard].sort((a, b) => (b.exp + b.level * 150) - (a.exp + a.level * 150));
    return (
      <div className="min-h-screen w-full relative">
        <SkyBackground />
        <TopBar />
        <div className="max-w-lg mx-auto p-4">
          <button onClick={goMenu} className="flex items-center gap-1 text-green-800 text-sm font-bold mb-4 bg-white rounded-full px-3 py-1 border-2 border-green-300">
            <ArrowLeft size={16} /> เมนู
          </button>
          <WoodSign>🏆 อันดับห้องเรียน</WoodSign>
          {leaderboardLoading && <div className="text-green-700 font-semibold">กำลังโหลด...</div>}
          {!leaderboardLoading && sorted.length === 0 && <div className="text-green-700">ยังไม่มีข้อมูลนักเรียนในชีต</div>}
          <div className="space-y-2">
            {sorted.map((s, i) => (
              <div key={s.name} className="bg-amber-50 rounded-xl border-2 border-amber-300 p-3 flex items-center gap-3">
                <div className="text-lg font-extrabold text-green-800 w-6 text-center">{i + 1}</div>
                <div className="flex-1">
                  <div className="text-sm font-extrabold text-green-900">{s.name}</div>
                  <div className="text-xs text-green-600">เลเวล {s.level} · {s.exp} EXP · {(s.badges || []).length} ตรารางวัล</div>
                </div>
                <div className="flex items-center gap-1 text-yellow-700 font-bold text-sm"><Coins size={14} /> {s.coins}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- RENDER ---------------- */
  return (
    <div className="relative" style={{ fontFamily: "'Mitr', 'Baloo 2', sans-serif" }}>
      <style>{fontImport}</style>
      {popup && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-yellow-400 text-yellow-900 font-extrabold px-5 py-2 rounded-full shadow-lg border-2 border-yellow-600">
          {popup}
        </div>
      )}
      {screen === "login" && <LoginScreen />}
      {screen === "menu" && <MenuScreen />}
      {screen === "play" && <PlayScreen />}
      {screen === "result" && <ResultScreen />}
      {screen === "progress" && <ProgressScreen />}
      {screen === "badges" && <BadgesScreen />}
      {screen === "settings" && <SettingsScreen />}
      {screen === "leaderboard" && <LeaderboardScreen />}
    </div>
  );
}
