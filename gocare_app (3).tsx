import { useState, useRef, useEffect } from "react";

// ─────────────────────────────────────────────
// ADMIN CREDENTIALS — change these before going live!
const ADMIN_EMAIL = "admin@gocare.app";
const ADMIN_PASS  = "GoCare@Admin2025";
// ─────────────────────────────────────────────

const G = {
  primary: "#1D9E75", primaryLight: "#E1F5EE", primaryDark: "#0F6E56",
  accent: "#378ADD", accentLight: "#E6F1FB",
  warn: "#BA7517", warnLight: "#FAEEDA",
  pink: "#D4537E", pinkLight: "#FBEAF0",
  purple: "#7C5CBF", purpleLight: "#EDE8F7",
  text: "var(--color-text-primary)", textSec: "var(--color-text-secondary)",
  bg: "var(--color-background-primary)", bgSec: "var(--color-background-secondary)",
  border: "var(--color-border-tertiary)",
};

// ── SUBSCRIPTION HELPERS ─────────────────────
function getTrialDaysLeft(joinedAt) {
  const diff = Date.now() - new Date(joinedAt).getTime();
  const daysUsed = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.max(0, 30 - daysUsed);
}
function isPremium(user) {
  if (!user) return false;
  if (user.subscribed) return true;
  if (user.joinedAt && getTrialDaysLeft(user.joinedAt) > 0) return true;
  return false;
}

// ── SHARED COMPONENTS ────────────────────────
function Card({ children, style = {}, onClick }) {
  return <div onClick={onClick} style={{ background: G.bg, border: `0.5px solid ${G.border}`, borderRadius: 16, padding: "1rem 1.25rem", ...style }}>{children}</div>;
}
function Btn({ children, onClick, variant = "primary", style = {}, disabled }) {
  const v = {
    primary: { background: G.primary, color: "#fff", border: "none" },
    outline:  { background: "transparent", border: `1px solid ${G.primary}`, color: G.primary },
    ghost:    { background: G.bgSec, color: G.text, border: `0.5px solid ${G.border}` },
    danger:   { background: "#E24B4A", color: "#fff", border: "none" },
    purple:   { background: G.purple, color: "#fff", border: "none" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ padding: "11px 20px", borderRadius: 10, fontWeight: 500, fontSize: 14, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, transition: "opacity 0.15s", ...v[variant], ...style }}>{children}</button>;
}
function Tag({ label, color = G.primary, bg = G.primaryLight }) {
  return <span style={{ fontSize: 11, fontWeight: 500, padding: "3px 8px", borderRadius: 6, background: bg, color, display: "inline-block" }}>{label}</span>;
}

// ── IN-MEMORY USER DB ─────────────────────────
const _db = { users: [] };
function loadUsers() { return _db.users; }
function saveUser(data) {
  const existing = _db.users.find(u => u.email === data.email);
  if (existing) return existing;
  const u = { ...data, joinedAt: new Date().toISOString(), subscribed: false, id: Date.now().toString() };
  _db.users.push(u);
  return u;
}
function grantPremium(email, val) {
  const u = _db.users.find(u => u.email === email);
  if (u) u.subscribed = val;
  return u;
}

const COUNTRIES = [
  "India","Pakistan","Bangladesh","Sri Lanka","Nepal",
  "United States","United Kingdom","Canada","Australia",
  "Nigeria","Kenya","Ghana","Ethiopia","South Africa",
  "Mexico","Brazil","Argentina","Colombia",
  "China","Japan","South Korea","Thailand","Vietnam","Philippines","Indonesia","Malaysia",
  "Saudi Arabia","UAE","Turkey","Iran","Egypt",
  "Germany","France","Italy","Spain","Poland","Other"
];

// ── MEAL OPTIONS ──────────────────────────────
const MEAL_OPTIONS = {
  vegetables: ["Spinach","Broccoli","Cauliflower","Carrots","Peas","Green beans","Cucumber","Tomato","Bell pepper","Zucchini","Bitter gourd","Bottle gourd","Eggplant (Baingan)","Okra (Bhindi)","Kale","Cabbage","Sweet potato","Pumpkin","Mushrooms","Corn","Beetroot","Radish","Leek","Asparagus","Celery"],
  grains:     ["Brown rice","White rice","Whole wheat roti","Oats","Quinoa","Millet (Bajra)","Sorghum (Jowar)","Barley","Whole wheat bread","Corn tortilla","Buckwheat","Semolina (Suji)","Poha (flattened rice)","Whole wheat pasta","Couscous","Amaranth","Teff","Ragi (finger millet)","Bulgur wheat","Farro"],
  proteins:   ["Dal (lentils)","Chickpeas","Kidney beans","Grilled chicken","Boiled eggs","Paneer","Tofu","Fish (grilled)","Yogurt / Dahi","Soya chunks","Moong sprouts","Black beans","Cottage cheese","Turkey breast","Salmon","Shrimp","Tempeh","Edamame","Peanut butter","Mixed nuts"],
  fruits:     ["Banana","Apple","Orange","Papaya","Watermelon","Pomegranate","Mango","Guava","Pear","Berries","Kiwi","Pineapple","Grapes","Peach","Plum","Dates","Figs","Lychee","Dragon fruit","Passion fruit"],
};

// ── ONBOARDING ────────────────────────────────
function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ name:"",email:"",age:"",gender:"",weight:"",height:"",goal:"",activity:"",foods:"",conditions:"",country:"" });
  const set = (k, v) => setData(d => ({ ...d, [k]: v }));
  const [saving, setSaving] = useState(false);
  const goals      = ["Lose weight","Gain weight","Maintain weight","Improve health"];
  const genders    = ["Male","Female","Prefer not to say"];
  const activities = ["Sedentary","Lightly active","Moderately active","Very active"];

  async function handleComplete() {
    setSaving(true);
    const user = saveUser(data);
    setSaving(false);
    onDone(user);
  }

  const steps = [
    // 0 — Welcome
    <div style={{ textAlign:"center",padding:"2rem 0" }}>
      <div style={{ width:72,height:72,borderRadius:22,background:G.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px" }}>
        <svg width="38" height="38" viewBox="0 0 38 38" fill="none"><path d="M19 4C19 4 8 10 8 21a11 11 0 0022 0C30 10 19 4 19 4z" fill={G.primary} opacity="0.85"/><path d="M13 21h12M19 16v10" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
      </div>
      <h1 style={{ fontSize:26,fontWeight:500,margin:"0 0 8px",color:G.primaryDark }}>Welcome to GoCare</h1>
      <p style={{ fontSize:14,color:G.textSec,margin:"0 0 16px",lineHeight:1.7 }}>Your personal health companion for diagnosis, weight management & daily wellness.</p>
      <div style={{ background:G.primaryLight,borderRadius:12,padding:"14px",marginBottom:24,textAlign:"left" }}>
        <p style={{ fontSize:13,fontWeight:600,color:G.primaryDark,margin:"0 0 10px" }}>What's included:</p>
        {[
          ["✅","GoCare Diagnosis","Always free — check symptoms anytime"],
          ["✅","Daily Logging","Always free — track meals & wellness"],
          ["⭐","Weekly Meal Plan","30-day free trial, then $10/month"],
          ["⭐","Progress Reports","30-day free trial, then $10/month"],
        ].map(([icon,title,sub])=>(
          <div key={title} style={{ display:"flex",gap:8,marginBottom:7 }}>
            <span style={{ fontSize:14 }}>{icon}</span>
            <div>
              <span style={{ fontSize:13,fontWeight:500,color:G.primaryDark }}>{title}</span>
              <span style={{ fontSize:12,color:G.primaryDark,opacity:0.7 }}> — {sub}</span>
            </div>
          </div>
        ))}
      </div>
      <Btn onClick={() => setStep(1)} style={{ width:"100%" }}>Get started — 30 days free ⭐</Btn>
    </div>,

    // 1 — Basics
    <div>
      <h2 style={{ fontSize:17,fontWeight:500,margin:"0 0 4px" }}>Tell us about yourself</h2>
      <p style={{ fontSize:13,color:G.textSec,margin:"0 0 20px" }}>Personalizes your entire experience.</p>
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Your name</label>
      <input value={data.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Rahul" style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:12 }} />
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Email address</label>
      <input type="email" value={data.email} onChange={e=>set("email",e.target.value)} placeholder="e.g. rahul@email.com" style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:12 }} />
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Country</label>
      <select value={data.country} onChange={e=>set("country",e.target.value)} style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:12,appearance:"none" }}>
        <option value="">Select your country…</option>
        {COUNTRIES.map(c=><option key={c} value={c}>{c}</option>)}
      </select>
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Gender</label>
      <div style={{ display:"flex",gap:8,marginBottom:12 }}>
        {genders.map(g=><div key={g} onClick={()=>set("gender",g)} style={{ flex:1,padding:"9px 6px",borderRadius:10,border:`0.5px solid ${data.gender===g?G.primary:G.border}`,background:data.gender===g?G.primaryLight:G.bg,cursor:"pointer",fontSize:13,textAlign:"center",color:data.gender===g?G.primaryDark:G.text }}>{g}</div>)}
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10 }}>
        {[["age","Age","yrs"],["weight","Weight","kg"],["height","Height","cm"]].map(([k,l,u])=>(
          <div key={k}>
            <label style={{ fontSize:12,color:G.textSec,display:"block",marginBottom:4 }}>{l} ({u})</label>
            <input type="number" value={data[k]} onChange={e=>set(k,e.target.value)} style={{ width:"100%",padding:"10px 10px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box" }} />
          </div>
        ))}
      </div>
      <Btn onClick={()=>setStep(2)} disabled={!data.name||!data.email||!data.country||!data.age||!data.weight||!data.height} style={{ width:"100%",marginTop:16 }}>Continue</Btn>
    </div>,

    // 2 — Goal & activity
    <div>
      <h2 style={{ fontSize:17,fontWeight:500,margin:"0 0 4px" }}>Your health goal</h2>
      <p style={{ fontSize:13,color:G.textSec,margin:"0 0 14px" }}>What would you like to achieve?</p>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:18 }}>
        {goals.map(g=><div key={g} onClick={()=>set("goal",g)} style={{ padding:"12px",borderRadius:12,border:`0.5px solid ${data.goal===g?G.primary:G.border}`,background:data.goal===g?G.primaryLight:G.bg,cursor:"pointer",fontSize:13,textAlign:"center",color:data.goal===g?G.primaryDark:G.text,fontWeight:data.goal===g?500:400 }}>{g}</div>)}
      </div>
      <p style={{ fontSize:13,fontWeight:500,marginBottom:10 }}>Activity level</p>
      {activities.map(a=><div key={a} onClick={()=>set("activity",a)} style={{ padding:"11px 14px",borderRadius:10,border:`0.5px solid ${data.activity===a?G.primary:G.border}`,background:data.activity===a?G.primaryLight:G.bg,cursor:"pointer",fontSize:13,marginBottom:8,color:data.activity===a?G.primaryDark:G.text }}>{a}</div>)}
      <Btn onClick={()=>setStep(3)} disabled={!data.goal||!data.activity} style={{ width:"100%",marginTop:8 }}>Continue</Btn>
    </div>,

    // 3 — Diet & health
    <div>
      <h2 style={{ fontSize:17,fontWeight:500,margin:"0 0 4px" }}>Diet & health info</h2>
      <p style={{ fontSize:13,color:G.textSec,margin:"0 0 16px" }}>Helps us build the most accurate plan.</p>
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>What do you usually eat?</label>
      <textarea value={data.foods} onChange={e=>set("foods",e.target.value)} placeholder="e.g. rice, roti, dal, chicken, tea..." rows={3} style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",resize:"none",marginBottom:12 }} />
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Any health conditions? (optional)</label>
      <input value={data.conditions} onChange={e=>set("conditions",e.target.value)} placeholder="e.g. diabetes, thyroid, none..." style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:16 }} />
      <div style={{ background:G.primaryLight,borderRadius:10,padding:"10px 14px",marginBottom:16,display:"flex",alignItems:"flex-start",gap:8 }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink:0,marginTop:1 }}><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM8 5v4M8 11v.5" stroke={G.primaryDark} strokeWidth="1.3" strokeLinecap="round"/></svg>
        <p style={{ fontSize:12,color:G.primaryDark,margin:0,lineHeight:1.6 }}>Your <strong>30-day free trial</strong> starts now — all premium features included. Welcome email will be sent to <strong>{data.email}</strong>.</p>
      </div>
      <Btn onClick={handleComplete} disabled={saving} style={{ width:"100%" }}>{saving?"Setting up your profile…":"Complete setup — Start free trial"}</Btn>
    </div>
  ];

  return (
    <div style={{ padding:"16px 20px" }}>
      {step>0&&(<div style={{ display:"flex",gap:6,marginBottom:24 }}>{[1,2,3].map(i=><div key={i} style={{ flex:1,height:4,borderRadius:4,background:i<=step?G.primary:G.border }} />)}</div>)}
      {steps[step]}
      {step>1&&<button onClick={()=>setStep(s=>s-1)} style={{ marginTop:10,background:"none",border:"none",color:G.textSec,fontSize:13,cursor:"pointer",padding:0 }}>← Back</button>}
    </div>
  );
}

// ── PAYWALL ───────────────────────────────────
function Paywall({ user, onSubscribe, onBack }) {
  const [loading,setLoading]=useState(false);
  const [done,setDone]=useState(false);

  function mockSubscribe() {
    setLoading(true);
    setTimeout(()=>{
      const updated = grantPremium(user.email, true) || { ...user, subscribed: true };
      setLoading(false); setDone(true);
      setTimeout(()=>onSubscribe(updated), 1400);
    }, 1800);
  }

  if(done) return (
    <div style={{ textAlign:"center",padding:"3rem 1rem" }}>
      <div style={{ width:56,height:56,borderRadius:18,background:G.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px" }}>
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none"><path d="M5 13l6 6 10-10" stroke={G.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      <h2 style={{ fontSize:19,fontWeight:500,margin:"0 0 6px",color:G.primaryDark }}>You're all set!</h2>
      <p style={{ fontSize:14,color:G.textSec }}>GoCare Premium is now active.</p>
    </div>
  );

  return (
    <div style={{ padding:"20px" }}>
      <div style={{ textAlign:"center",marginBottom:20 }}>
        <div style={{ width:56,height:56,borderRadius:18,background:G.purpleLight,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px" }}>
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none"><path d="M13 3l2.5 7.5H23l-6.5 4.5 2.5 7.5L13 18l-6 4.5 2.5-7.5L3 10.5h7.5L13 3z" fill={G.purple} opacity="0.85"/></svg>
        </div>
        <h2 style={{ fontSize:18,fontWeight:500,margin:"0 0 6px",color:G.purple }}>Upgrade to GoCare Premium</h2>
        <p style={{ fontSize:13,color:G.textSec,lineHeight:1.6 }}>Your free trial has ended. Unlock your full health plan.</p>
      </div>
      <Card style={{ marginBottom:16,borderColor:G.purple }}>
        <div style={{ display:"flex",alignItems:"baseline",gap:6,marginBottom:14 }}>
          <span style={{ fontSize:32,fontWeight:700,color:G.purple }}>$10</span>
          <span style={{ fontSize:14,color:G.textSec }}>/month</span>
        </div>
        {[
          ["⭐","7-day personalized meal plans","Breakfast, lunch, snack & dinner daily"],
          ["⭐","Pick your own ingredients","Choose your vegetables, grains & proteins"],
          ["⭐","Country-based cuisine","Meals tailored to your local foods"],
          ["⭐","Weekly progress reports","GoCare health analysis & suggestions"],
          ["✅","GoCare Diagnosis","Always free — no restrictions"],
          ["✅","Daily logging","Always free — track meals & wellness"],
        ].map(([icon,title,sub])=>(
          <div key={title} style={{ display:"flex",gap:10,marginBottom:10,alignItems:"flex-start" }}>
            <span style={{ fontSize:14 }}>{icon}</span>
            <div>
              <p style={{ fontSize:13,fontWeight:500,margin:"0 0 1px" }}>{title}</p>
              <p style={{ fontSize:12,color:G.textSec,margin:0 }}>{sub}</p>
            </div>
          </div>
        ))}
      </Card>
      <Btn onClick={mockSubscribe} disabled={loading} variant="purple" style={{ width:"100%",marginBottom:10 }}>
        {loading?"Processing payment…":"Subscribe — $10/month"}
      </Btn>
      <p style={{ fontSize:11,color:G.textSec,textAlign:"center",margin:"0 0 12px" }}>Cancel anytime. Connect Stripe/Razorpay in production.</p>
      <Btn onClick={onBack} variant="ghost" style={{ width:"100%",fontSize:13 }}>← Go back</Btn>
    </div>
  );
}

// ── AI CALL ───────────────────────────────────
async function callAI(system, userMsg, maxTokens=1200) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:maxTokens, system, messages:[{role:"user",content:userMsg}] })
  });
  const d = await res.json();
  return d.content?.map(b=>b.text||"").join("")||"";
}

// ── DASHBOARD ─────────────────────────────────
function Dashboard({ user, logs, dailyPlan, setScreen }) {
  const bmi = user.weight&&user.height ? (user.weight/((user.height/100)**2)).toFixed(1) : null;
  const bmiLabel = bmi?(bmi<18.5?"Underweight":bmi<25?"Normal":bmi<30?"Overweight":"Obese"):null;
  const bmiColor = bmi?(bmi<18.5?G.accent:bmi<25?G.primary:bmi<30?G.warn:"#E24B4A"):G.primary;
  const today = new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"short"});
  const todayLog = logs[logs.length-1];
  const premium = isPremium(user);
  const daysLeft = user.joinedAt ? getTrialDaysLeft(user.joinedAt) : 0;

  return (
    <div>
      <div style={{ background:G.primaryLight,borderRadius:16,padding:"16px",marginBottom:14 }}>
        <p style={{ fontSize:13,color:G.primary,margin:"0 0 2px" }}>{today}</p>
        <h2 style={{ fontSize:20,fontWeight:500,margin:"0 0 4px",color:G.primaryDark }}>Good day, {user.name}!</h2>
        <p style={{ fontSize:13,color:G.primaryDark,margin:0,opacity:0.8 }}>Goal: <strong>{user.goal}</strong> · {user.country}</p>
      </div>

      {!user.subscribed && daysLeft>0 && (
        <div style={{ background:G.purpleLight,borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div>
            <p style={{ fontSize:13,fontWeight:500,color:G.purple,margin:"0 0 2px" }}>⭐ Free trial active</p>
            <p style={{ fontSize:12,color:G.purple,margin:0,opacity:0.8 }}>{daysLeft} day{daysLeft!==1?"s":""} remaining</p>
          </div>
          <Tag label="Premium" color={G.purple} bg="#fff" />
        </div>
      )}
      {!user.subscribed && daysLeft===0 && (
        <div style={{ background:"#FEF2F2",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between",border:"0.5px solid #E24B4A44" }}>
          <div>
            <p style={{ fontSize:13,fontWeight:500,color:"#E24B4A",margin:"0 0 2px" }}>Trial ended</p>
            <p style={{ fontSize:12,color:"#E24B4A",margin:0,opacity:0.8 }}>Upgrade for Meal Plan & Reports</p>
          </div>
          <Btn onClick={()=>setScreen("upgrade")} variant="danger" style={{ fontSize:12,padding:"7px 12px" }}>$10/mo</Btn>
        </div>
      )}
      {user.subscribed && (
        <div style={{ background:G.purpleLight,borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:8 }}>
          <span style={{ fontSize:14 }}>⭐</span>
          <p style={{ fontSize:13,fontWeight:500,color:G.purple,margin:0 }}>GoCare Premium active</p>
        </div>
      )}

      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:14 }}>
        {[
          { label:"BMI",       value:bmi||"—",                       sub:bmiLabel,      color:bmiColor },
          { label:"Check-ins", value:logs.length,                    sub:"days logged", color:G.accent },
          { label:"Weight",    value:user.weight?`${user.weight}kg`:"—", sub:"starting",color:G.pink },
        ].map(s=>(
          <div key={s.label} style={{ background:G.bgSec,borderRadius:12,padding:"12px 10px",textAlign:"center" }}>
            <p style={{ fontSize:11,color:G.textSec,margin:"0 0 4px" }}>{s.label}</p>
            <p style={{ fontSize:20,fontWeight:500,margin:"0 0 2px",color:s.color }}>{s.value}</p>
            <p style={{ fontSize:11,color:G.textSec,margin:0 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {dailyPlan && premium && (
        <Card style={{ marginBottom:14,borderColor:G.primary }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10 }}>
            <p style={{ fontWeight:500,fontSize:14,margin:0 }}>Today's plan</p>
            <Tag label="Daily" />
          </div>
          <p style={{ fontSize:12,color:G.textSec,margin:"0 0 6px",fontWeight:500 }}>🍽 MEALS</p>
          {["breakfast","lunch","snack","dinner"].map(m=>dailyPlan[m]&&(
            <div key={m} style={{ background:G.bgSec,borderRadius:8,padding:"6px 10px",marginBottom:4 }}>
              <p style={{ fontSize:13,margin:0,lineHeight:1.5 }}><span style={{ fontWeight:600,color:G.primaryDark,textTransform:"capitalize" }}>{m}:</span> {dailyPlan[m]}</p>
              {dailyPlan[m+"Veg"]&&<div style={{ display:"flex",gap:5,marginTop:4 }}>
                <span style={{ fontSize:10,padding:"2px 7px",borderRadius:10,background:G.primaryLight,color:G.primaryDark }}>🥦 {dailyPlan[m+"Veg"]}</span>
                {dailyPlan[m+"Grain"]&&<span style={{ fontSize:10,padding:"2px 7px",borderRadius:10,background:G.warnLight,color:G.warn }}>🌾 {dailyPlan[m+"Grain"]}</span>}
              </div>}
            </div>
          ))}
          <div style={{ borderTop:`0.5px solid ${G.border}`,paddingTop:8,marginTop:6 }}>
            <p style={{ fontSize:12,color:G.textSec,margin:"0 0 4px",fontWeight:500 }}>🏃 EXERCISE</p>
            <p style={{ fontSize:13,margin:0 }}>{dailyPlan.exercise}</p>
          </div>
        </Card>
      )}

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10 }}>
        <Card style={{ cursor:"pointer",borderColor:G.primary }} onClick={()=>setScreen("diagnosis")}>
          <div style={{ width:32,height:32,borderRadius:9,background:G.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:8 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke={G.primary} strokeWidth="1.4"/><path d="M8 5.5v5M5.5 8h5" stroke={G.primary} strokeWidth="1.4" strokeLinecap="round"/></svg>
          </div>
          <p style={{ fontWeight:500,fontSize:13,margin:"0 0 2px" }}>GoCare Diagnosis</p>
          <p style={{ fontSize:12,color:G.textSec,margin:0 }}>Check symptoms · ✅ Free</p>
        </Card>
        <Card style={{ cursor:"pointer",borderColor:G.pink }} onClick={()=>setScreen("progress")}>
          <div style={{ width:32,height:32,borderRadius:9,background:G.pinkLight,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:8 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 11l3-3 2.5 2.5 4-5" stroke={G.pink} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <p style={{ fontWeight:500,fontSize:13,margin:"0 0 2px" }}>Progress</p>
          <p style={{ fontSize:12,color:G.textSec,margin:0 }}>View your report</p>
        </Card>
      </div>

      <Card style={{ cursor:"pointer" }} onClick={()=>setScreen("checkin")}>
        <div style={{ display:"flex",alignItems:"center",gap:12 }}>
          <div style={{ width:36,height:36,borderRadius:10,background:G.accentLight,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="3" y="2" width="12" height="14" rx="3" stroke={G.accent} strokeWidth="1.4"/><path d="M6 7h6M6 10h4" stroke={G.accent} strokeWidth="1.4" strokeLinecap="round"/></svg>
          </div>
          <div style={{ flex:1 }}>
            <p style={{ fontWeight:500,fontSize:14,margin:"0 0 2px" }}>Daily check-in</p>
            <p style={{ fontSize:12,color:G.textSec,margin:0 }}>{todayLog?"Already logged today — update?":"Log meals, exercise & mood"}</p>
          </div>
          <span style={{ color:G.textSec,fontSize:18 }}>›</span>
        </div>
      </Card>
    </div>
  );
}

// ── DIAGNOSIS (free) ──────────────────────────
function Diagnosis({ user }) {
  const [msgs,setMsgs]=useState([{ role:"assistant",text:`Hi ${user.name}! I'm your GoCare health assistant. Describe your symptoms and I'll help identify possible causes and suggest natural remedies.` }]);
  const [input,setInput]=useState(""); const [loading,setLoading]=useState(false);
  const ref=useRef();
  useEffect(()=>{ ref.current?.scrollIntoView({behavior:"smooth"}); },[msgs]);

  async function send() {
    if(!input.trim()||loading) return;
    const txt=input.trim(); setInput("");
    const next=[...msgs,{role:"user",text:txt}];
    setMsgs(next); setLoading(true);
    try {
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514",max_tokens:1000,
          system:`You are GoCare's health assistant for ${user.name}, age ${user.age}, ${user.gender}, from ${user.country}. Ask follow-up questions. After 2-3 exchanges provide: 1) Likely condition, 2) Natural remedies for their region, 3) When to see a doctor. Warm, concise. Never diagnose definitively. Plain text only.`,
          messages:next.map(m=>({role:m.role==="assistant"?"assistant":"user",content:m.text})) })
      });
      const d=await res.json();
      setMsgs(p=>[...p,{role:"assistant",text:d.content?.map(b=>b.text||"").join("")||"Could you tell me more?"}]);
    } catch { setMsgs(p=>[...p,{role:"assistant",text:"Connection error. Please try again."}]); }
    setLoading(false);
  }

  return (
    <div style={{ display:"flex",flexDirection:"column",height:500 }}>
      <div style={{ background:G.primaryLight,borderRadius:8,padding:"7px 12px",marginBottom:10 }}>
        <p style={{ fontSize:12,color:G.primaryDark,margin:0 }}>✅ <strong>Always free</strong> — no subscription needed</p>
      </div>
      <div style={{ flex:1,overflowY:"auto",paddingBottom:10 }}>
        {msgs.map((m,i)=>(
          <div key={i} style={{ display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",marginBottom:10 }}>
            {m.role==="assistant"&&<div style={{ width:26,height:26,borderRadius:8,background:G.primary,display:"flex",alignItems:"center",justifyContent:"center",marginRight:8,flexShrink:0,alignSelf:"flex-end" }}><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1C6 1 2.5 3.5 2.5 6.5a3.5 3.5 0 007 0C9.5 3.5 6 1 6 1z" fill="white"/></svg></div>}
            <div style={{ maxWidth:"78%",padding:"10px 14px",borderRadius:m.role==="user"?"16px 16px 4px 16px":"16px 16px 16px 4px",background:m.role==="user"?G.primary:G.bgSec,color:m.role==="user"?"#fff":G.text,fontSize:14,lineHeight:1.6 }}>{m.text}</div>
          </div>
        ))}
        {loading&&<div style={{ display:"flex",gap:8,marginBottom:10 }}><div style={{ width:26,height:26,borderRadius:8,background:G.primary,display:"flex",alignItems:"center",justifyContent:"center" }}><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1C6 1 2.5 3.5 2.5 6.5a3.5 3.5 0 007 0C9.5 3.5 6 1 6 1z" fill="white"/></svg></div><div style={{ background:G.bgSec,borderRadius:"16px 16px 16px 4px",padding:"10px 14px",fontSize:14,color:G.textSec }}>Analyzing…</div></div>}
        <div ref={ref}/>
      </div>
      <div style={{ display:"flex",gap:8,paddingTop:8,borderTop:`0.5px solid ${G.border}` }}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Describe your symptoms..." style={{ flex:1,padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,outline:"none" }} />
        <Btn onClick={send} disabled={loading||!input.trim()}>Send</Btn>
      </div>
    </div>
  );
}

// ── INGREDIENT PICKER ─────────────────────────
function IngredientPicker({ country, onSelect }) {
  const [sel,setSel]=useState({vegetables:[],grains:[],proteins:[],fruits:[]});
  const toggle=(cat,item)=>setSel(s=>({...s,[cat]:s[cat].includes(item)?s[cat].filter(x=>x!==item):[...s[cat],item]}));
  const total=Object.values(sel).flat().length;

  const cats=[
    {cat:"vegetables",label:"🥦 Vegetables",     color:G.primary, bg:G.primaryLight},
    {cat:"grains",    label:"🌾 Grains & Cereals",color:G.warn,    bg:G.warnLight},
    {cat:"proteins",  label:"🥚 Proteins",        color:G.accent,  bg:G.accentLight},
    {cat:"fruits",    label:"🍎 Fruits",           color:G.pink,    bg:G.pinkLight},
  ];

  return (
    <div>
      <h2 style={{ fontSize:16,fontWeight:500,margin:"0 0 4px" }}>Pick your ingredients</h2>
      <p style={{ fontSize:13,color:G.textSec,margin:"0 0 16px",lineHeight:1.5 }}>GoCare will prioritize these in your {country} meal plan. Select at least 3 items.</p>
      {cats.map(({cat,label,color,bg})=>(
        <div key={cat} style={{ marginBottom:16 }}>
          <p style={{ fontSize:13,fontWeight:600,color,margin:"0 0 8px" }}>{label}</p>
          <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>
            {MEAL_OPTIONS[cat].map(item=>{
              const active=sel[cat].includes(item);
              return <div key={item} onClick={()=>toggle(cat,item)} style={{ padding:"5px 12px",borderRadius:20,border:`0.5px solid ${active?color:G.border}`,background:active?bg:G.bg,color:active?color:G.text,fontSize:12,cursor:"pointer",fontWeight:active?500:400,transition:"all 0.1s" }}>{item}</div>;
            })}
          </div>
        </div>
      ))}
      <div style={{ position:"sticky",bottom:0,background:G.bg,paddingTop:10,borderTop:`0.5px solid ${G.border}`,marginTop:8 }}>
        <Btn onClick={()=>onSelect(sel)} disabled={total<3} style={{ width:"100%" }}>
          {total<3?`Select ${3-total} more to continue`:`Build plan with ${total} ingredients ✓`}
        </Btn>
      </div>
    </div>
  );
}

// ── WEIGHT PLAN (premium) ─────────────────────
function WeightPlan({ user, weekPlan, setWeekPlan, setScreen }) {
  const [loading,setLoading]=useState(false);
  const [showPicker,setShowPicker]=useState(false);
  const premium=isPremium(user);

  if(!premium) return (
    <div style={{ textAlign:"center",padding:"2rem 1rem" }}>
      <div style={{ width:56,height:56,borderRadius:18,background:G.purpleLight,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px" }}>
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none"><path d="M13 3l2.5 7.5H23l-6.5 4.5 2.5 7.5L13 18l-6 4.5 2.5-7.5L3 10.5h7.5L13 3z" fill={G.purple} opacity="0.85"/></svg>
      </div>
      <h2 style={{ fontSize:18,fontWeight:500,margin:"0 0 8px",color:G.purple }}>Premium feature</h2>
      <p style={{ fontSize:14,color:G.textSec,margin:"0 0 20px",lineHeight:1.6 }}>7-day personalized meal plans with ingredient selection and country-specific cuisine are part of GoCare Premium.</p>
      <Btn onClick={()=>setScreen("upgrade")} variant="purple" style={{ width:"100%",marginBottom:10 }}>Upgrade — $10/month</Btn>
      <Btn onClick={()=>setScreen("home")} variant="ghost" style={{ width:"100%",fontSize:13 }}>Back to home</Btn>
    </div>
  );

  if(showPicker) return <IngredientPicker country={user.country} onSelect={(ing)=>{ setShowPicker(false); generate(ing); }} />;

  async function generate(ingredients=null) {
    setLoading(true);
    const ingNote=ingredients
      ? `User's preferred ingredients — Vegetables: ${ingredients.vegetables.join(", ")||"any"}, Grains: ${ingredients.grains.join(", ")||"any"}, Proteins: ${ingredients.proteins.join(", ")||"any"}, Fruits: ${ingredients.fruits.join(", ")||"any"}. Prioritize these throughout the meal plan.`
      : "Use a variety of locally appropriate vegetables, whole grains, and lean proteins.";
    try {
      const text=await callAI(
        "You are GoCare's nutrition planner. Respond ONLY in JSON, no markdown, no backticks.",
        `Create a 7-day weight management plan.
User: name: ${user.name}, country: ${user.country}, goal: ${user.goal}, age: ${user.age}, weight: ${user.weight}kg, height: ${user.height}cm, activity: ${user.activity}, usual foods: ${user.foods||"local foods"}, health conditions: ${user.conditions||"none"}.

${ingNote}

RULES: Use authentic ${user.country} meals. Every meal must include specific vegetables AND a grain. Use realistic portions.

Return JSON:
{
  "overview": "2-sentence personalized summary",
  "weekDays": [
    {
      "day": "Mon",
      "breakfast": "specific meal with portion e.g. Oats porridge (50g) with sliced banana, 5 almonds + green tea",
      "breakfastVeg": "fruit/veg used",
      "breakfastGrain": "grain used",
      "lunch": "specific meal e.g. Brown rice (1 cup) + dal tadka + spinach sabzi + raita",
      "lunchVeg": "main vegetable",
      "lunchGrain": "grain used",
      "snack": "e.g. 1 apple + 5 soaked walnuts OR carrot sticks + hummus",
      "dinner": "specific meal e.g. 2 whole wheat rotis + mixed veg curry (cauliflower, peas) + tomato salad",
      "dinnerVeg": "main vegetable",
      "dinnerGrain": "grain used",
      "exercise": "specific exercise with duration e.g. 30-min brisk walk + 10 squats",
      "tip": "one practical daily health tip",
      "isCheat": false
    }
  ],
  "keyRules": ["rule1","rule2","rule3","rule4"]
}

All 7 days Mon–Sun. Sat & Sun: isCheat:true (relaxed but still nutritious).`,
        1700
      );
      const clean=text.replace(/```json|```/g,"").trim();
      setWeekPlan(JSON.parse(clean));
    } catch {
      setWeekPlan({
        overview:"Your personalized weekly plan is ready. Stay consistent for best results.",
        weekDays:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d,i)=>({
          day:d,
          breakfast:"Oatmeal (50g) with sliced banana + 1 boiled egg + green tea",breakfastVeg:"Banana",breakfastGrain:"Oats",
          lunch:"Brown rice (1 cup) + dal tadka (1 katori) + spinach stir-fry + cucumber slices",lunchVeg:"Spinach",lunchGrain:"Brown rice",
          snack:"Apple + 5 soaked almonds",
          dinner:"2 whole wheat rotis + mixed veg curry (carrot, peas, beans) + tomato salad",dinnerVeg:"Mixed vegetables",dinnerGrain:"Whole wheat roti",
          exercise:i<5?"30-min brisk walk + 10-min light stretching":"Rest / gentle yoga (20 min)",
          tip:"Drink a glass of water 20 min before each meal.",
          isCheat:i>=5,
        })),
        keyRules:["Eat smaller portions","8 glasses water daily","Sleep 7–8 hrs","2 cheat days/week"]
      });
    }
    setLoading(false);
  }

  const dayColors={Mon:G.primary,Tue:G.accent,Wed:G.pink,Thu:G.primary,Fri:G.accent,Sat:G.warn,Sun:G.warn};

  if(!weekPlan) return (
    <div style={{ textAlign:"center",padding:"2rem 1rem" }}>
      <div style={{ width:60,height:60,borderRadius:18,background:G.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px" }}>
        <svg width="30" height="30" viewBox="0 0 30 30" fill="none"><path d="M4 22l6-6 4 4 8-9" stroke={G.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      <h2 style={{ fontSize:18,fontWeight:500,margin:"0 0 8px" }}>Your 7-day plan</h2>
      <p style={{ fontSize:14,color:G.textSec,margin:"0 0 6px",lineHeight:1.6 }}>GoCare builds a personalized weekly plan with daily menus — breakfast, lunch, snack & dinner — all with specific vegetables and grain options tailored to {user.country} cuisine.</p>
      <p style={{ fontSize:12,color:G.primary,margin:"0 0 20px" }}>🌍 Tailored for {user.country} cuisine</p>
      <Btn onClick={()=>setShowPicker(true)} style={{ width:"100%",marginBottom:10 }}>🥦 Pick my ingredients first</Btn>
      <Btn onClick={()=>generate(null)} disabled={loading} variant="outline" style={{ width:"100%" }}>{loading?"Building your plan…":"⚡ Skip — generate for me"}</Btn>
    </div>
  );

  return (
    <div>
      <Card style={{ background:G.primaryLight,border:`0.5px solid ${G.primary}`,marginBottom:14 }}>
        <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:4 }}>
          <p style={{ fontWeight:500,fontSize:14,color:G.primaryDark,margin:0 }}>Plan overview</p>
          <span style={{ fontSize:11,background:"#fff",color:G.primaryDark,padding:"2px 8px",borderRadius:6,border:`0.5px solid ${G.primary}` }}>🌍 {user.country}</span>
        </div>
        <p style={{ fontSize:13,color:G.primaryDark,margin:"0 0 12px",opacity:0.85 }}>{weekPlan.overview}</p>
        <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>
          {weekPlan.keyRules?.map((r,i)=><span key={i} style={{ fontSize:12,padding:"4px 10px",borderRadius:8,background:"#fff",color:G.primaryDark,border:`0.5px solid ${G.primary}` }}>{r}</span>)}
        </div>
      </Card>

      {weekPlan.weekDays?.map((d,i)=>(
        <Card key={i} style={{ marginBottom:10,borderLeft:`3px solid ${d.isCheat?G.warn:dayColors[d.day]||G.primary}`,borderRadius:"0 12px 12px 0" }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10 }}>
            <span style={{ fontWeight:500,fontSize:14 }}>{d.day}</span>
            {d.isCheat&&<Tag label="Cheat day 🎉" color={G.warn} bg={G.warnLight} />}
          </div>

          <p style={{ fontSize:11,color:G.textSec,margin:"0 0 6px",fontWeight:600,letterSpacing:0.4 }}>🍽 MEALS</p>
          <div style={{ marginBottom:8,display:"flex",flexDirection:"column",gap:5 }}>
            {[
              {label:"Breakfast",meal:d.breakfast,veg:d.breakfastVeg,grain:d.breakfastGrain},
              {label:"Lunch",    meal:d.lunch,     veg:d.lunchVeg,    grain:d.lunchGrain},
              {label:"Snack",    meal:d.snack},
              {label:"Dinner",   meal:d.dinner,    veg:d.dinnerVeg,   grain:d.dinnerGrain},
            ].map(({label,meal,veg,grain})=>meal&&(
              <div key={label} style={{ background:G.bgSec,borderRadius:8,padding:"8px 10px" }}>
                <span style={{ fontSize:11,fontWeight:700,color:G.primaryDark,display:"block",marginBottom:2 }}>{label}</span>
                <span style={{ fontSize:13,color:G.text,lineHeight:1.4 }}>{meal}</span>
                {(veg||grain)&&(
                  <div style={{ display:"flex",gap:5,marginTop:5,flexWrap:"wrap" }}>
                    {veg  &&<span style={{ fontSize:10,padding:"2px 8px",borderRadius:10,background:G.primaryLight,color:G.primaryDark }}>🥦 {veg}</span>}
                    {grain&&<span style={{ fontSize:10,padding:"2px 8px",borderRadius:10,background:G.warnLight,color:G.warn }}>🌾 {grain}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ borderTop:`0.5px solid ${G.border}`,paddingTop:8,marginBottom:6 }}>
            <p style={{ fontSize:11,color:G.textSec,margin:"0 0 4px",fontWeight:600,letterSpacing:0.4 }}>🏃 EXERCISE</p>
            <p style={{ fontSize:13,margin:0 }}>{d.exercise}</p>
          </div>
          <p style={{ fontSize:12,color:G.primary,margin:0,fontStyle:"italic" }}>💡 {d.tip}</p>
        </Card>
      ))}
      <div style={{ display:"flex",gap:8,marginTop:4 }}>
        <Btn onClick={()=>{ setWeekPlan(null); setShowPicker(true); }} variant="outline" style={{ flex:1 }}>Change ingredients</Btn>
        <Btn onClick={()=>{ setWeekPlan(null); generate(null); }} variant="ghost" style={{ flex:1 }}>Regenerate</Btn>
      </div>
    </div>
  );
}

// ── CHECKIN (free) ────────────────────────────
function Checkin({ user, onLog }) {
  const [done,setDone]=useState(false); const [tip,setTip]=useState(""); const [loading,setLoading]=useState(false);
  const [f,setF]=useState({meals:"",exercise:"",weight:"",feeling:"3",water:"6",sleep:"7"});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));

  async function submit() {
    setLoading(true);
    const log={date:new Date().toLocaleDateString("en-IN"),...f,feeling:+f.feeling,water:+f.water,sleep:+f.sleep,weight:f.weight?+f.weight:null};
    try {
      const t=await callAI("You are GoCare's wellness coach. Give a 2-sentence personalized tip based on today's check-in. Be warm and specific. Plain text only.",
        `Check-in for ${user.name} (goal: ${user.goal}, country: ${user.country}): meals: ${f.meals}, exercise: ${f.exercise||"none"}, weight: ${f.weight||"not logged"}kg, energy: ${f.feeling}/5, water: ${f.water} glasses, sleep: ${f.sleep}hrs`);
      setTip(t||"Great job staying on track! Keep up the consistency.");
    } catch { setTip("Great job staying on track! Keep up the consistency."); }
    onLog(log); setDone(true); setLoading(false);
  }

  if(done) return (
    <div>
      <div style={{ textAlign:"center",padding:"1.5rem 0 1rem" }}>
        <div style={{ width:52,height:52,borderRadius:16,background:G.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 12l5 5 9-9" stroke={G.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <h2 style={{ fontSize:17,fontWeight:500,margin:"0 0 4px" }}>Check-in saved!</h2>
        <p style={{ fontSize:13,color:G.textSec }}>Keep it up every day.</p>
      </div>
      <Card style={{ background:G.primaryLight,border:`0.5px solid ${G.primary}`,marginBottom:14 }}>
        <p style={{ fontSize:12,fontWeight:500,color:G.primary,margin:"0 0 6px" }}>YOUR GOCARE TIP</p>
        <p style={{ fontSize:14,color:G.primaryDark,margin:0,lineHeight:1.6 }}>{tip}</p>
      </Card>
      <Btn onClick={()=>{ setDone(false); setF({meals:"",exercise:"",weight:"",feeling:"3",water:"6",sleep:"7"}); }} variant="outline" style={{ width:"100%" }}>Log another entry</Btn>
    </div>
  );

  return (
    <div>
      <div style={{ background:G.primaryLight,borderRadius:8,padding:"7px 12px",marginBottom:12 }}>
        <p style={{ fontSize:12,color:G.primaryDark,margin:0 }}>✅ <strong>Always free</strong> — daily logging for everyone</p>
      </div>
      <label style={{ fontSize:13,fontWeight:500,display:"block",marginBottom:4 }}>What did you eat today?</label>
      <textarea value={f.meals} onChange={e=>set("meals",e.target.value)} placeholder="Breakfast, lunch, snack, dinner..." rows={2} style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",resize:"none",marginBottom:12 }} />
      <label style={{ fontSize:13,fontWeight:500,display:"block",marginBottom:4 }}>Exercise done</label>
      <input value={f.exercise} onChange={e=>set("exercise",e.target.value)} placeholder="e.g. 30-min walk, skipped..." style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:12 }} />
      <label style={{ fontSize:13,fontWeight:500,display:"block",marginBottom:4 }}>Current weight (optional)</label>
      <input type="number" value={f.weight} onChange={e=>set("weight",e.target.value)} placeholder="kg" style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:14 }} />
      {[["feeling","Energy level","5",["😴 Low","High ⚡"]],["water","Water (glasses)","12",["1","12"]],["sleep","Sleep (hours)","12",["4","9+"]]].map(([k,label,max,[lo,hi]])=>(
        <div key={k} style={{ marginBottom:14 }}>
          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4 }}>
            <label style={{ fontSize:13,fontWeight:500 }}>{label}</label>
            <span style={{ fontSize:13,color:G.primary,fontWeight:500 }}>{f[k]}{k==="feeling"?"/5":k==="water"?" glasses":" hrs"}</span>
          </div>
          <input type="range" min="1" max={max} step="1" value={f[k]} onChange={e=>set(k,e.target.value)} style={{ width:"100%" }} />
          <div style={{ display:"flex",justifyContent:"space-between",fontSize:11,color:G.textSec }}><span>{lo}</span><span>{hi}</span></div>
        </div>
      ))}
      <Btn onClick={submit} disabled={loading||!f.meals} style={{ width:"100%",marginTop:4 }}>{loading?"Saving…":"Submit check-in"}</Btn>
    </div>
  );
}

// ── PROGRESS ──────────────────────────────────
function Progress({ user, logs, setScreen }) {
  const [aiReport,setAiReport]=useState(""); const [loading,setLoading]=useState(false);
  const premium=isPremium(user);
  const recent=logs.slice(-7);
  const avgEnergy=recent.length?(recent.reduce((a,l)=>a+(l.feeling||0),0)/recent.length).toFixed(1):"—";
  const avgWater=recent.length?(recent.reduce((a,l)=>a+(l.water||0),0)/recent.length).toFixed(1):"—";
  const avgSleep=recent.length?(recent.reduce((a,l)=>a+(l.sleep||0),0)/recent.length).toFixed(1):"—";
  const weightLogs=logs.filter(l=>l.weight).map(l=>l.weight);
  const startW=weightLogs[0]||+user.weight; const latestW=weightLogs[weightLogs.length-1]||+user.weight;
  const weightDiff=startW&&latestW?(latestW-startW).toFixed(1):null;
  const exerciseDays=logs.filter(l=>l.exercise&&l.exercise.toLowerCase()!=="none"&&l.exercise.toLowerCase()!=="skipped"&&l.exercise.trim()!=="").length;

  async function getReport() {
    setLoading(true);
    try {
      const t=await callAI("You are GoCare's health analyst. Write a friendly progress report in 4 sections with headers 'SUMMARY:', 'GOING WELL:', 'IMPROVE:', 'FOCUS:'. Under 200 words. Plain text only.",
        `Progress for ${user.name}, country: ${user.country}, goal: ${user.goal}. Logs: ${logs.length}. Exercise days: ${exerciseDays}. Avg energy: ${avgEnergy}/5. Avg water: ${avgWater}gl. Avg sleep: ${avgSleep}hrs. Weight change: ${weightDiff!==null?`${weightDiff>0?"+":""}${weightDiff}kg`:"not tracked"}. Last 3 meals: ${recent.slice(-3).map(l=>l.meals).join(" | ")}`);
      setAiReport(t);
    } catch { setAiReport("SUMMARY:\nYou're building great habits! Keep logging daily.\n\nGOING WELL:\n• Consistent daily check-ins\n• Staying aware of diet\n\nIMPROVE:\n• Log weight daily\n• Increase water intake\n\nFOCUS:\nAdd 20 minutes of exercise tomorrow."); }
    setLoading(false);
  }

  const barData=[
    {label:"Energy",value:+avgEnergy,max:5,color:G.primary,unit:"/5"},
    {label:"Water", value:+avgWater, max:8,color:G.accent, unit:"gl"},
    {label:"Sleep",  value:+avgSleep, max:9,color:G.pink,   unit:"hr"},
  ];

  const parseReport=(text)=>{
    const sections=[
      {key:"SUMMARY:",    label:"Summary",          color:G.primary,bg:G.primaryLight},
      {key:"GOING WELL:", label:"Going well",        color:"#1D9E75",bg:"#E1F5EE"},
      {key:"IMPROVE:",    label:"Areas to improve",  color:G.warn,   bg:G.warnLight},
      {key:"FOCUS:",      label:"This week's focus", color:G.accent, bg:G.accentLight},
    ];
    return sections.map(s=>{
      const start=text.indexOf(s.key); if(start===-1) return null;
      const end=sections.map(x=>text.indexOf(x.key)).filter(i=>i>start).reduce((a,b)=>Math.min(a,b),text.length);
      return {...s,content:text.slice(start+s.key.length,end).trim()};
    }).filter(Boolean);
  };

  return (
    <div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:14 }}>
        {[
          {label:"Total logs",    value:logs.length,                                                                          color:G.primary},
          {label:"Exercise days", value:exerciseDays,                                                                         color:G.accent},
          {label:"Weight change", value:weightDiff!==null?`${weightDiff>0?"+":""}${weightDiff}kg`:"—",                       color:weightDiff<0?G.primary:weightDiff>0?G.warn:G.textSec},
          {label:"Avg energy",    value:`${avgEnergy}/5`,                                                                     color:G.pink},
        ].map(s=>(
          <div key={s.label} style={{ background:G.bgSec,borderRadius:12,padding:"12px 14px" }}>
            <p style={{ fontSize:12,color:G.textSec,margin:"0 0 4px" }}>{s.label}</p>
            <p style={{ fontSize:22,fontWeight:500,margin:0,color:s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {recent.length>0&&(
        <Card style={{ marginBottom:14 }}>
          <p style={{ fontWeight:500,fontSize:14,margin:"0 0 14px" }}>7-day averages</p>
          {barData.map(b=>(
            <div key={b.label} style={{ marginBottom:12 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5 }}>
                <span style={{ fontSize:13 }}>{b.label}</span>
                <span style={{ fontSize:13,fontWeight:500,color:b.color }}>{isNaN(b.value)?"—":b.value}{isNaN(b.value)?"":b.unit}</span>
              </div>
              <div style={{ height:8,borderRadius:8,background:G.bgSec,overflow:"hidden" }}>
                <div style={{ height:"100%",width:`${Math.min(100,(b.value/b.max)*100)}%`,background:b.color,borderRadius:8,transition:"width 0.6s" }} />
              </div>
            </div>
          ))}
        </Card>
      )}

      {logs.length===0?(
        <Card><p style={{ fontSize:13,color:G.textSec,textAlign:"center",margin:0 }}>No check-ins yet. Start logging daily to see your GoCare progress report!</p></Card>
      ):!premium?(
        <Card style={{ textAlign:"center",padding:"1.5rem",borderColor:G.purple }}>
          <p style={{ fontSize:14,fontWeight:500,color:G.purple,margin:"0 0 6px" }}>⭐ Premium feature</p>
          <p style={{ fontSize:13,color:G.textSec,margin:"0 0 16px" }}>Detailed progress reports are part of GoCare Premium.</p>
          <Btn onClick={()=>setScreen("upgrade")} variant="purple" style={{ width:"100%" }}>Upgrade — $10/month</Btn>
        </Card>
      ):!aiReport?(
        <Btn onClick={getReport} disabled={loading} style={{ width:"100%" }}>{loading?"GoCare is generating your report…":"Generate my progress report"}</Btn>
      ):(
        <div>
          <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:10 }}>
            <div style={{ width:18,height:18,borderRadius:5,background:G.primary,display:"flex",alignItems:"center",justifyContent:"center" }}><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 1C5 1 2 3 2 5.5a3 3 0 006 0C8 3 5 1 5 1z" fill="white"/></svg></div>
            <span style={{ fontSize:12,fontWeight:500,color:G.primaryDark }}>GoCare Progress Report</span>
          </div>
          {parseReport(aiReport).map((s,i)=>(
            <div key={i} style={{ background:s.bg,borderRadius:12,padding:"12px 14px",marginBottom:10,border:`0.5px solid ${s.color}22` }}>
              <p style={{ fontSize:11,fontWeight:500,color:s.color,margin:"0 0 6px",letterSpacing:0.5 }}>{s.label.toUpperCase()}</p>
              <p style={{ fontSize:13,margin:0,lineHeight:1.7,color:G.text,whiteSpace:"pre-line" }}>{s.content}</p>
            </div>
          ))}
          <Btn onClick={()=>setAiReport("")} variant="outline" style={{ width:"100%",marginTop:4 }}>Refresh report</Btn>
        </div>
      )}
    </div>
  );
}

// ── PROFILE ───────────────────────────────────
function Profile({ user, setUser, logs, onReset, setScreen }) {
  const [editing,setEditing]=useState(false);
  const [form,setForm]=useState({...user});
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const bmi=user.weight&&user.height?(user.weight/((user.height/100)**2)).toFixed(1):null;
  const bmiLabel=bmi<18.5?"Underweight":bmi<25?"Normal":bmi<30?"Overweight":"Obese";
  const bmiColor=bmi<18.5?G.accent:bmi<25?G.primary:bmi<30?G.warn:"#E24B4A";
  const initials=user.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
  const premium=isPremium(user);
  const daysLeft=user.joinedAt?getTrialDaysLeft(user.joinedAt):0;

  if(editing) return (
    <div>
      <h2 style={{ fontSize:16,fontWeight:500,margin:"0 0 16px" }}>Edit profile</h2>
      {[["name","Name","text"],["age","Age","number"],["weight","Weight (kg)","number"],["height","Height (cm)","number"]].map(([k,l,t])=>(
        <div key={k} style={{ marginBottom:12 }}>
          <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>{l}</label>
          <input type={t} value={form[k]} onChange={e=>set(k,e.target.value)} style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box" }} />
        </div>
      ))}
      <div style={{ marginBottom:12 }}>
        <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Country</label>
        <select value={form.country} onChange={e=>set("country",e.target.value)} style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box" }}>
          {COUNTRIES.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Goal</label>
      {["Lose weight","Gain weight","Maintain weight","Improve health"].map(g=><div key={g} onClick={()=>set("goal",g)} style={{ padding:"9px 14px",borderRadius:10,border:`0.5px solid ${form.goal===g?G.primary:G.border}`,background:form.goal===g?G.primaryLight:G.bg,cursor:"pointer",fontSize:13,marginBottom:6,color:form.goal===g?G.primaryDark:G.text }}>{g}</div>)}
      <div style={{ display:"flex",gap:10,marginTop:16 }}>
        <Btn onClick={()=>{ setUser({...user,...form}); setEditing(false); }} style={{ flex:1 }}>Save</Btn>
        <Btn onClick={()=>setEditing(false)} variant="ghost" style={{ flex:1 }}>Cancel</Btn>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ display:"flex",alignItems:"center",gap:14,marginBottom:20 }}>
        <div style={{ width:60,height:60,borderRadius:18,background:G.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:500,color:G.primaryDark,flexShrink:0 }}>{initials}</div>
        <div>
          <h2 style={{ fontSize:18,fontWeight:500,margin:"0 0 4px" }}>{user.name}</h2>
          <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
            <Tag label={user.goal} />
            {user.country&&<Tag label={`🌍 ${user.country}`} color={G.accent} bg={G.accentLight} />}
            {premium&&<Tag label="⭐ Premium" color={G.purple} bg={G.purpleLight} />}
          </div>
        </div>
        <Btn onClick={()=>setEditing(true)} variant="ghost" style={{ marginLeft:"auto",padding:"8px 14px",fontSize:13 }}>Edit</Btn>
      </div>

      <Card style={{ marginBottom:14,borderColor:premium?G.purple:G.border }}>
        <p style={{ fontWeight:500,fontSize:14,margin:"0 0 10px" }}>Subscription</p>
        {user.subscribed?(
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <div><p style={{ fontSize:13,fontWeight:500,color:G.purple,margin:"0 0 2px" }}>⭐ GoCare Premium</p><p style={{ fontSize:12,color:G.textSec,margin:0 }}>$10/month · Active</p></div>
            <Tag label="Active" color={G.primary} bg={G.primaryLight} />
          </div>
        ):daysLeft>0?(
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <div><p style={{ fontSize:13,fontWeight:500,color:G.purple,margin:"0 0 2px" }}>Free Trial</p><p style={{ fontSize:12,color:G.textSec,margin:0 }}>{daysLeft} days remaining</p></div>
            <Btn onClick={()=>setScreen("upgrade")} variant="purple" style={{ fontSize:12,padding:"7px 12px" }}>Upgrade</Btn>
          </div>
        ):(
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <div><p style={{ fontSize:13,fontWeight:500,color:"#E24B4A",margin:"0 0 2px" }}>Trial ended</p><p style={{ fontSize:12,color:G.textSec,margin:0 }}>Upgrade for $10/month</p></div>
            <Btn onClick={()=>setScreen("upgrade")} variant="danger" style={{ fontSize:12,padding:"7px 12px" }}>Upgrade</Btn>
          </div>
        )}
      </Card>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:14 }}>
        {[["Age",`${user.age} yrs`],["Weight",`${user.weight} kg`],["Height",`${user.height} cm`],["Activity",user.activity]].map(([l,v])=>(
          <div key={l} style={{ background:G.bgSec,borderRadius:10,padding:"10px 12px" }}>
            <p style={{ fontSize:11,color:G.textSec,margin:"0 0 3px" }}>{l}</p>
            <p style={{ fontSize:14,fontWeight:500,margin:0 }}>{v}</p>
          </div>
        ))}
      </div>

      {bmi&&(
        <Card style={{ marginBottom:14,borderColor:bmiColor }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <div>
              <p style={{ fontSize:13,color:G.textSec,margin:"0 0 4px" }}>Body Mass Index</p>
              <p style={{ fontSize:28,fontWeight:500,margin:"0 0 2px",color:bmiColor }}>{bmi}</p>
              <Tag label={bmiLabel} color={bmiColor} bg={bmiColor+"20"} />
            </div>
            <div style={{ width:56,height:56,borderRadius:"50%",border:`3px solid ${bmiColor}`,display:"flex",alignItems:"center",justifyContent:"center" }}>
              <span style={{ fontSize:13,fontWeight:500,color:bmiColor }}>{bmi}</span>
            </div>
          </div>
        </Card>
      )}

      <Card style={{ marginBottom:14 }}>
        <p style={{ fontWeight:500,fontSize:14,margin:"0 0 10px" }}>Account</p>
        {[["Email",user.email||"—"],["Country",user.country||"—"],["Check-ins",logs.length],["Gender",user.gender||"—"],["Conditions",user.conditions||"None"],["Usual foods",user.foods||"Not specified"]].map(([l,v])=>(
          <div key={l} style={{ display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`0.5px solid ${G.border}` }}>
            <span style={{ fontSize:13,color:G.textSec }}>{l}</span>
            <span style={{ fontSize:13,fontWeight:500,maxWidth:"55%",textAlign:"right" }}>{v}</span>
          </div>
        ))}
      </Card>
      <Btn onClick={onReset} variant="ghost" style={{ width:"100%",color:"#E24B4A",border:`0.5px solid #E24B4A22` }}>Reset & start over</Btn>
    </div>
  );
}

// ── ADMIN LOGIN ───────────────────────────────
function AdminLogin({ onLogin }) {
  const [email,setEmail]=useState(""); const [pass,setPass]=useState(""); const [err,setErr]=useState("");
  function tryLogin() {
    if(email===ADMIN_EMAIL&&pass===ADMIN_PASS) onLogin();
    else setErr("Invalid credentials.");
  }
  return (
    <div style={{ padding:"24px 20px" }}>
      <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:24 }}>
        <div style={{ width:36,height:36,borderRadius:10,background:G.primaryLight,display:"flex",alignItems:"center",justifyContent:"center" }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="3" y="8" width="12" height="9" rx="2" stroke={G.primary} strokeWidth="1.4"/><path d="M6 8V6a3 3 0 016 0v2" stroke={G.primary} strokeWidth="1.4" strokeLinecap="round"/></svg>
        </div>
        <div><h2 style={{ fontSize:16,fontWeight:500,margin:0 }}>GoCare Admin Panel</h2><p style={{ fontSize:12,color:G.textSec,margin:0 }}>Restricted access</p></div>
      </div>
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Admin email</label>
      <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@gocare.app" style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:12 }} />
      <label style={{ fontSize:13,color:G.textSec,display:"block",marginBottom:4 }}>Password</label>
      <input type="password" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==="Enter"&&tryLogin()} placeholder="••••••••" style={{ width:"100%",padding:"10px 14px",borderRadius:10,border:`0.5px solid ${G.border}`,fontSize:14,background:G.bgSec,color:G.text,boxSizing:"border-box",marginBottom:err?8:16 }} />
      {err&&<p style={{ fontSize:12,color:"#E24B4A",margin:"0 0 12px" }}>{err}</p>}
      <Btn onClick={tryLogin} style={{ width:"100%" }}>Sign in</Btn>
    </div>
  );
}

// ── ADMIN PANEL ───────────────────────────────
function AdminPanel({ onExit }) {
  const [tab,setTab]=useState("users");
  const [,forceUpdate]=useState(0);
  const users=loadUsers();
  const total=users.length;
  const premiumCount=users.filter(u=>u.subscribed).length;
  const trialCount=users.filter(u=>!u.subscribed&&u.joinedAt&&getTrialDaysLeft(u.joinedAt)>0).length;
  const expiredCount=users.filter(u=>!u.subscribed&&u.joinedAt&&getTrialDaysLeft(u.joinedAt)===0).length;
  const mrr=premiumCount*10;

  const countryMap=users.reduce((a,u)=>({...a,[u.country]:(a[u.country]||0)+1}),{});
  const goalMap=users.reduce((a,u)=>({...a,[u.goal]:(a[u.goal]||0)+1}),{});

  return (
    <div>
      <div style={{ padding:"14px 18px 12px",borderBottom:`0.5px solid ${G.border}`,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <div style={{ width:28,height:28,borderRadius:9,background:G.primary,display:"flex",alignItems:"center",justifyContent:"center" }}><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1C7 1 3 3.5 3 7a4 4 0 008 0C11 3.5 7 1 7 1z" fill="white"/></svg></div>
          <span style={{ fontWeight:500,fontSize:16,color:G.primary }}>GoCare Admin</span>
        </div>
        <Btn onClick={onExit} variant="ghost" style={{ fontSize:12,padding:"6px 12px" }}>Exit</Btn>
      </div>

      <div style={{ display:"flex",borderBottom:`0.5px solid ${G.border}`,padding:"0 18px" }}>
        {[["users","👥 Users"],["analytics","📊 Analytics"],["settings","⚙️ Settings"]].map(([id,label])=>(
          <button key={id} onClick={()=>setTab(id)} style={{ padding:"10px 12px",background:"none",border:"none",borderBottom:`2px solid ${tab===id?G.primary:"transparent"}`,color:tab===id?G.primary:G.textSec,fontSize:13,fontWeight:tab===id?500:400,cursor:"pointer" }}>{label}</button>
        ))}
      </div>

      <div style={{ padding:"14px 18px",overflowY:"auto",maxHeight:560 }}>
        {tab==="users"&&(
          <div>
            <p style={{ fontSize:13,fontWeight:500,margin:"0 0 10px" }}>All registered users ({total})</p>
            {total===0?(
              <Card><p style={{ fontSize:13,color:G.textSec,textAlign:"center",margin:0 }}>No users yet. Users who complete onboarding will appear here.</p></Card>
            ):users.map((u,i)=>{
              const dl=u.joinedAt?getTrialDaysLeft(u.joinedAt):0;
              const status=u.subscribed?"premium":dl>0?"trial":"expired";
              const sc={premium:G.purple,trial:G.accent,expired:"#E24B4A"}[status];
              const sb={premium:G.purpleLight,trial:G.accentLight,expired:"#FEF2F2"}[status];
              return (
                <Card key={i} style={{ marginBottom:8,padding:"10px 14px" }}>
                  <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:3 }}>
                        <span style={{ fontSize:14,fontWeight:500 }}>{u.name}</span>
                        <Tag label={status==="premium"?"⭐ Premium":status==="trial"?`Trial (${dl}d left)`:"Expired"} color={sc} bg={sb} />
                      </div>
                      <p style={{ fontSize:12,color:G.textSec,margin:"0 0 3px" }}>{u.email}</p>
                      <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
                        <span style={{ fontSize:11,color:G.textSec }}>🌍 {u.country}</span>
                        <span style={{ fontSize:11,color:G.textSec }}>🎯 {u.goal}</span>
                        <span style={{ fontSize:11,color:G.textSec }}>Age {u.age}</span>
                      </div>
                    </div>
                    <div style={{ display:"flex",flexDirection:"column",gap:4 }}>
                      {!u.subscribed&&<button onClick={()=>{ grantPremium(u.email,true); forceUpdate(n=>n+1); }} style={{ fontSize:11,padding:"4px 8px",borderRadius:6,background:G.purpleLight,color:G.purple,border:`0.5px solid ${G.purple}`,cursor:"pointer",fontWeight:500 }}>Grant ⭐</button>}
                      {u.subscribed&&<button onClick={()=>{ grantPremium(u.email,false); forceUpdate(n=>n+1); }} style={{ fontSize:11,padding:"4px 8px",borderRadius:6,background:"#FEF2F2",color:"#E24B4A",border:"0.5px solid #E24B4A44",cursor:"pointer",fontWeight:500 }}>Revoke</button>}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {tab==="analytics"&&(
          <div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16 }}>
              {[
                {label:"Total users",   value:total,       color:G.primary,  bg:G.primaryLight},
                {label:"Premium",       value:premiumCount,color:G.purple,   bg:G.purpleLight},
                {label:"In trial",      value:trialCount,  color:G.accent,   bg:G.accentLight},
                {label:"Trial expired", value:expiredCount,color:G.warn,     bg:G.warnLight},
                {label:"MRR",           value:`$${mrr}`,   color:G.pink,     bg:G.pinkLight},
                {label:"Conversion",    value:total>0?`${Math.round(premiumCount/total*100)}%`:"—",color:G.primaryDark,bg:G.primaryLight},
              ].map(s=>(
                <div key={s.label} style={{ background:s.bg,borderRadius:12,padding:"12px 14px",border:`0.5px solid ${s.color}33` }}>
                  <p style={{ fontSize:11,color:s.color,margin:"0 0 4px",fontWeight:500 }}>{s.label.toUpperCase()}</p>
                  <p style={{ fontSize:22,fontWeight:600,margin:0,color:s.color }}>{s.value}</p>
                </div>
              ))}
            </div>
            <Card style={{ marginBottom:12 }}>
              <p style={{ fontWeight:500,fontSize:14,margin:"0 0 12px" }}>Top countries</p>
              {Object.entries(countryMap).length===0?<p style={{ fontSize:13,color:G.textSec,margin:0 }}>No data yet</p>:Object.entries(countryMap).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([c,n])=>(
                <div key={c} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8 }}>
                  <span style={{ fontSize:13 }}>🌍 {c}</span>
                  <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                    <div style={{ width:80,height:6,borderRadius:6,background:G.bgSec,overflow:"hidden" }}>
                      <div style={{ height:"100%",width:`${total>0?(n/total)*100:0}%`,background:G.primary,borderRadius:6 }} />
                    </div>
                    <span style={{ fontSize:13,fontWeight:500,color:G.primary }}>{n}</span>
                  </div>
                </div>
              ))}
            </Card>
            <Card>
              <p style={{ fontWeight:500,fontSize:14,margin:"0 0 12px" }}>Goals breakdown</p>
              {Object.entries(goalMap).length===0?<p style={{ fontSize:13,color:G.textSec,margin:0 }}>No data yet</p>:Object.entries(goalMap).map(([g,n])=>(
                <div key={g} style={{ display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`0.5px solid ${G.border}` }}>
                  <span style={{ fontSize:13 }}>{g}</span>
                  <span style={{ fontSize:13,fontWeight:500,color:G.primary }}>{n} user{n!==1?"s":""}</span>
                </div>
              ))}
            </Card>
          </div>
        )}

        {tab==="settings"&&(
          <div>
            <Card style={{ marginBottom:12 }}>
              <p style={{ fontWeight:500,fontSize:14,margin:"0 0 10px" }}>Pricing config</p>
              {[["Free trial","30 days"],["Premium price","$10/month"],["Free features","Diagnosis + Daily Logging"],["Premium features","Meal Plan + Progress Reports"]].map(([k,v])=>(
                <div key={k} style={{ display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`0.5px solid ${G.border}` }}>
                  <span style={{ fontSize:13,color:G.textSec }}>{k}</span>
                  <span style={{ fontSize:13,fontWeight:500 }}>{v}</span>
                </div>
              ))}
            </Card>
            <Card style={{ marginBottom:12 }}>
              <p style={{ fontWeight:500,fontSize:14,margin:"0 0 6px" }}>Admin credentials</p>
              <p style={{ fontSize:12,color:G.textSec,margin:"0 0 8px",lineHeight:1.5 }}>To change credentials, edit the <code>ADMIN_EMAIL</code> and <code>ADMIN_PASS</code> constants at the top of <code>gocare_app.tsx</code>.</p>
              <p style={{ fontSize:13,fontWeight:500,margin:0 }}>Current email: <span style={{ color:G.primary }}>{ADMIN_EMAIL}</span></p>
            </Card>
            <Card>
              <p style={{ fontWeight:500,fontSize:14,margin:"0 0 6px" }}>Access admin panel</p>
              <p style={{ fontSize:12,color:G.textSec,margin:0,lineHeight:1.6 }}>From the main app: <strong>click the GoCare logo 5 times</strong> on the home screen → enter admin credentials.</p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// ── NAV ───────────────────────────────────────
const NAV=[
  {id:"home",     label:"Home",    icon:(a)=><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 9l7-6 7 6v8a1 1 0 01-1 1H4a1 1 0 01-1-1V9z" stroke="currentColor" strokeWidth={a?2:1.5} strokeLinejoin="round"/><path d="M7 17v-5h6v5" stroke="currentColor" strokeWidth={a?2:1.5} strokeLinejoin="round"/></svg>},
  {id:"diagnosis",label:"Diagnose",icon:(a)=><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth={a?2:1.5}/><path d="M10 7v6M7 10h6" stroke="currentColor" strokeWidth={a?2:1.5} strokeLinecap="round"/></svg>},
  {id:"weight",   label:"My Plan", icon:(a)=><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 14l4-4 3 3 5-6" stroke="currentColor" strokeWidth={a?2:1.5} strokeLinecap="round" strokeLinejoin="round"/></svg>},
  {id:"checkin",  label:"Log",     icon:(a)=><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="4" y="3" width="12" height="14" rx="3" stroke="currentColor" strokeWidth={a?2:1.5}/><path d="M7 8h6M7 11h4" stroke="currentColor" strokeWidth={a?2:1.5} strokeLinecap="round"/></svg>},
  {id:"progress", label:"Progress",icon:(a)=><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 13l4-4 3 3 4-5 3 2" stroke="currentColor" strokeWidth={a?2:1.5} strokeLinecap="round" strokeLinejoin="round"/></svg>},
  {id:"profile",  label:"Profile", icon:(a)=><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth={a?2:1.5}/><path d="M4 17c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="currentColor" strokeWidth={a?2:1.5} strokeLinecap="round"/></svg>},
];
const TITLES={home:null,diagnosis:"GoCare Diagnosis",weight:"My Weekly Plan",checkin:"Daily Log",progress:"Progress Report",profile:"My Profile"};

// ── ROOT ──────────────────────────────────────
export default function GoCareApp() {
  const [user,     setUser]     = useState(null);
  const [screen,   setScreen]   = useState("home");
  const [logs,     setLogs]     = useState([]);
  const [weekPlan, setWeekPlan] = useState(null);
  const [adminMode,setAdminMode]= useState(false);
  const [adminAuth,setAdminAuth]= useState(false);
  const logoTaps = useRef(0);

  const addLog = (log) => setLogs(p=>[...p,log]);
  const dailyPlan = weekPlan?(()=>{ const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]; return weekPlan.weekDays?.find(d=>d.day===days[new Date().getDay()])||null; })():null;

  function handleLogoClick() {
    logoTaps.current++;
    if(logoTaps.current>=5){ logoTaps.current=0; setAdminMode(true); }
  }

  if(adminMode) {
    if(!adminAuth) return (
      <div style={{ maxWidth:420,margin:"0 auto",fontFamily:"var(--font-sans)",color:G.text }}>
        <div style={{ background:G.bg,border:`0.5px solid ${G.border}`,borderRadius:20,overflow:"hidden",minHeight:400 }}>
          <AdminLogin onLogin={()=>setAdminAuth(true)} />
          <div style={{ textAlign:"center",paddingBottom:16 }}>
            <button onClick={()=>setAdminMode(false)} style={{ background:"none",border:"none",color:G.textSec,fontSize:12,cursor:"pointer" }}>← Back to GoCare</button>
          </div>
        </div>
      </div>
    );
    return (
      <div style={{ maxWidth:420,margin:"0 auto",fontFamily:"var(--font-sans)",color:G.text }}>
        <div style={{ background:G.bg,border:`0.5px solid ${G.border}`,borderRadius:20,overflow:"hidden",minHeight:680 }}>
          <AdminPanel onExit={()=>{ setAdminMode(false); setAdminAuth(false); }} />
        </div>
      </div>
    );
  }

  if(!user) return (
    <div style={{ maxWidth:420,margin:"0 auto",fontFamily:"var(--font-sans)",color:G.text }}>
      <div style={{ background:G.bg,border:`0.5px solid ${G.border}`,borderRadius:20,overflow:"hidden",minHeight:600 }}>
        <Onboarding onDone={(data)=>setUser(data)} />
      </div>
    </div>
  );

  if(screen==="upgrade") return (
    <div style={{ maxWidth:420,margin:"0 auto",fontFamily:"var(--font-sans)",color:G.text }}>
      <div style={{ background:G.bg,border:`0.5px solid ${G.border}`,borderRadius:20,overflow:"hidden",minHeight:600 }}>
        <Paywall user={user} onSubscribe={(updated)=>{ setUser({...user,...updated,subscribed:true}); setScreen("home"); }} onBack={()=>setScreen("home")} />
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth:420,margin:"0 auto",fontFamily:"var(--font-sans)",color:G.text }}>
      <div style={{ background:G.bg,border:`0.5px solid ${G.border}`,borderRadius:20,overflow:"hidden",minHeight:680,display:"flex",flexDirection:"column" }}>
        <div style={{ padding:"14px 18px 12px",borderBottom:`0.5px solid ${G.border}`,display:"flex",alignItems:"center",gap:10 }}>
          {screen!=="home"&&<button onClick={()=>setScreen("home")} style={{ background:"none",border:"none",cursor:"pointer",color:G.textSec,padding:0,display:"flex",alignItems:"center" }}><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M13 4l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button>}
          {screen==="home"?(
            <div style={{ display:"flex",alignItems:"center",gap:8,cursor:"pointer",userSelect:"none" }} onClick={handleLogoClick}>
              <div style={{ width:28,height:28,borderRadius:9,background:G.primary,display:"flex",alignItems:"center",justifyContent:"center" }}><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 1.5C7.5 1.5 3.5 4.5 3.5 8a4 4 0 008 0C11.5 4.5 7.5 1.5 7.5 1.5z" fill="white"/><path d="M5.5 8h4M7.5 6v4" stroke={G.primary} strokeWidth="1.2" strokeLinecap="round"/></svg></div>
              <span style={{ fontWeight:500,fontSize:18,color:G.primary }}>GoCare</span>
            </div>
          ):<h2 style={{ fontSize:16,fontWeight:500,margin:0 }}>{TITLES[screen]}</h2>}
          {screen==="home"&&(
            <div style={{ marginLeft:"auto" }}>
              {isPremium(user)
                ? <Tag label="⭐ Premium" color={G.purple} bg={G.purpleLight} />
                : <Tag label={`Trial: ${getTrialDaysLeft(user.joinedAt)}d`} color={G.accent} bg={G.accentLight} />
              }
            </div>
          )}
        </div>
        <div style={{ flex:1,padding:"14px 18px",overflowY:"auto" }}>
          {screen==="home"      &&<Dashboard user={user} logs={logs} dailyPlan={dailyPlan} setScreen={setScreen} />}
          {screen==="diagnosis" &&<Diagnosis user={user} />}
          {screen==="weight"    &&<WeightPlan user={user} weekPlan={weekPlan} setWeekPlan={setWeekPlan} setScreen={setScreen} />}
          {screen==="checkin"   &&<Checkin user={user} onLog={addLog} />}
          {screen==="progress"  &&<Progress user={user} logs={logs} setScreen={setScreen} />}
          {screen==="profile"   &&<Profile user={user} setUser={setUser} logs={logs} setScreen={setScreen} onReset={()=>{ setUser(null); setLogs([]); setWeekPlan(null); setScreen("home"); }} />}
        </div>
        <div style={{ borderTop:`0.5px solid ${G.border}`,display:"grid",gridTemplateColumns:"repeat(6,1fr)" }}>
          {NAV.map(n=>(
            <button key={n.id} onClick={()=>setScreen(n.id)} style={{ padding:"9px 2px 7px",background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2,color:screen===n.id?G.primary:G.textSec }}>
              {n.icon(screen===n.id)}
              <span style={{ fontSize:9.5 }}>{n.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
