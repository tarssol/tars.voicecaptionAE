{\rtf1\ansi\ansicpg1251\cocoartf2757
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx566\tx1133\tx1700\tx2267\tx2834\tx3401\tx3968\tx4535\tx5102\tx5669\tx6236\tx6803\pardirnatural\partightenfactor0

\f0\fs24 \cf0 const $=(q)=>document.querySelector(q);\
const $$=(q)=>Array.from(document.querySelectorAll(q));\
const state=\{ rows:[], voices:[], transcript:"" \};\
\
// Tabs\
$$("button.tab").forEach(btn=>\{\
  btn.onclick=()=>\{\
    $$(".tab").forEach(b=>b.classList.remove("active"));\
    $$(".tab-pane").forEach(p=>p.classList.remove("active"));\
    btn.classList.add("active");\
    $("#tab-"+btn.dataset.tab).classList.add("active");\
  \};\
\});\
\
// Helpers\
const toSrtTime=(ms)=>SRT.toSrtTime(ms);\
const fromSrtTime=(s)=>SRT.fromSrtTime(s);\
\
function renderTable()\{\
  const tb=$("#tbl tbody"); tb.innerHTML="";\
  state.rows.forEach((r,i)=>\{\
    const tr=document.createElement("tr");\
    tr.innerHTML=`<td>$\{i+1\}</td>\
      <td contenteditable data-k="in">$\{toSrtTime(r.inMs)\}</td>\
      <td contenteditable data-k="out">$\{toSrtTime(r.outMs)\}</td>\
      <td contenteditable data-k="text">$\{r.text\}</td>`;\
    tr.oninput=(e)=>\{\
      const k=e.target.dataset.k;\
      if(k==="in") r.inMs=fromSrtTime(e.target.textContent);\
      if(k==="out") r.outMs=fromSrtTime(e.target.textContent);\
      if(k==="text") r.text=e.target.textContent;\
    \};\
    tb.appendChild(tr);\
  \});\
\}\
\
// -------- Generate --------\
$("#btn-load-voices").onclick=async()=>\{\
  try\{\
    const r=await fetch("http://127.0.0.1:5142/voices");\
    state.voices=await r.json();\
    const sel=$("#sel-voice"); sel.innerHTML="";\
    state.voices.forEach(v=>\{\
      const o=document.createElement("option");\
      o.value=v.voice_id; o.textContent=`$\{v.name\} ($\{v.category||"voice"\})`;\
      sel.appendChild(o);\
    \});\
  \}catch(e)\{ alert("Proxy \uc0\u1085 \u1077  \u1079 \u1072 \u1087 \u1091 \u1097 \u1077 \u1085 \u1080 \u1081  (/voices)"); \}\
\};\
\
$("#btn-tts").onclick=async()=>\{\
  const text=$("#ta-text").value.trim(); if(!text) return;\
  const voiceId=$("#sel-voice").value||"";\
  const rate=parseFloat($("#inp-rate").value||"1.0");\
  try\{\
    const r=await fetch("http://127.0.0.1:5142/tts",\{method:"POST",headers:\{"Content-Type":"application/json"\},body:JSON.stringify(\{text,voice_id:voiceId,rate\})\});\
    const \{path,error\}=await r.json(); if(error) return alert(error);\
    window.__ae.callJsx("VC_importAudioToComp",[path],(res)=>console.log("AE",res));\
  \}catch(e)\{ alert("Proxy \uc0\u1085 \u1077  \u1079 \u1072 \u1087 \u1091 \u1097 \u1077 \u1085 \u1080 \u1081  (/tts)"); \}\
\};\
\
$("#btn-generate-rows").onclick=()=>\{\
  const words=$("#ta-text").value.trim().split(/\\s+/).filter(Boolean);\
  const dur=Math.max(words.length*350,3000), start=0;\
  state.rows=words.map((w,i)=>\{\
    const inMs=start+Math.round((i*dur)/words.length);\
    const outMs=start+Math.round(((i+1)*dur)/words.length);\
    return \{inMs,outMs,text:w\};\
  \});\
  renderTable();\
\};\
\
// -------- Transcriptions --------\
$("#btn-transcribe").onclick=()=>\{\
  const dlg=window.cep && cep.fs ? cep.fs.showSaveDialogEx("Save WAV","","audio.wav","WAV") : \{data:"/tmp/audio.wav"\};\
  if(!dlg || !dlg.data) return;\
  window.__ae.callJsx("VC_exportWorkAreaWav",[dlg.data],async (wavPath)=>\{\
    try\{\
      const r=await fetch("http://127.0.0.1:5142/asr",\{method:"POST",headers:\{"Content-Type":"application/json"\},body:JSON.stringify(\{wavPath\})\});\
      const j=await r.json(); if(j.error) return alert(j.error);\
      state.transcript=j.text||""; state.rows=j.rows||[];\
      $("#tx-transcript").textContent=state.transcript;\
      renderTable();\
      $$("button.tab").find(b=>b.dataset.tab==="captions").click();\
    \}catch(e)\{ alert("Proxy \uc0\u1085 \u1077  \u1079 \u1072 \u1087 \u1091 \u1097 \u1077 \u1085 \u1080 \u1081  (/asr)"); \}\
  \});\
\};\
\
// -------- Captions Panel: I/O --------\
$("#btn-import-srt").onclick=async()=>\{\
  const f=$("#file-srt").files[0]; if(!f) return alert("Choose .srt file");\
  const text=await f.text(); state.rows=SRT.parse(text); renderTable();\
\};\
$("#btn-export-srt").onclick=()=>\{\
  const blob=new Blob([SRT.stringify(state.rows)],\{type:"text/plain;charset=utf-8"\});\
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="captions.srt"; a.click();\
\};\
\
// -------- Captions tools --------\
$("#btn-remove-chars").onclick=()=>\{\
  const rm=$("#inp-remove-chars").value||";:()\\"\'94\'ab\'bb<>\\\\,.";\
  const rx=new RegExp("["+rm.replace(/[[\\]\{\}()*+?.\\\\^$|]/g,"\\\\$&")+"]","g");\
  state.rows.forEach(r=> r.text=r.text.replace(rx,""));\
  renderTable();\
\};\
$("#btn-apply-karaoke").onclick=()=>window.__ae.callJsx("VC_applyKaraoke",[],()=>\{\});\
$("#btn-remove-karaoke").onclick=()=>window.__ae.callJsx("VC_removeKaraoke",[],()=>\{\});\
$("#btn-accent-box").onclick   =()=>window.__ae.callJsx("VC_applyAccentBox",[],()=>\{\});\
$("#btn-adaptive-box").onclick =()=>window.__ae.callJsx("VC_applyAdaptiveBox",[],()=>\{\});\
$("#btn-text-box").onclick     =()=>window.__ae.callJsx("VC_applyTextbox",[],()=>\{\});\
$("#btn-split").onclick=()=>\{\
  const out=[]; state.rows.forEach(r=>\{\
    const i=r.text.indexOf(" ",Math.floor(r.text.length/2));\
    if(i>0)\{ const t1=r.text.slice(0,i).trim(), t2=r.text.slice(i+1).trim();\
      const mid=Math.round((r.inMs+r.outMs)/2);\
      out.push(\{inMs:r.inMs,outMs:mid,text:t1\});\
      out.push(\{inMs:mid+30,outMs:r.outMs,text:t2\});\
    \} else out.push(r);\
  \}); state.rows=out; renderTable();\
\};\
$("#btn-align").onclick=()=>\{\
  for(let i=1;i<state.rows.length;i++)\{\
    if(state.rows[i].inMs<=state.rows[i-1].outMs)\{\
      state.rows[i].inMs=state.rows[i-1].outMs+30;\
      if(state.rows[i].outMs<=state.rows[i].inMs) state.rows[i].outMs=state.rows[i].inMs+120;\
    \}\
  \} renderTable();\
\};\
$("#btn-import-ae").onclick=()=>\{\
  window.__ae.callJsx("VC_importToAE",[JSON.stringify(state.rows)],(r)=>console.log("AE",r));\
\};\
\
// \uc0\u1055 \u1086 \u1095 \u1072 \u1090 \u1082 \u1086 \u1074 \u1077  \u1086 \u1090 \u1088 \u1080 \u1084 \u1072 \u1085 \u1085 \u1103  \u1089 \u1087 \u1080 \u1089 \u1082 \u1091  \u1096 \u1088 \u1080 \u1092 \u1090 \u1110 \u1074  (\u1085 \u1077  \u1082 \u1088 \u1080 \u1090 \u1080 \u1095 \u1085 \u1086 , \u1084 \u1086 \u1078 \u1077  \u1087 \u1086 \u1074 \u1077 \u1088 \u1085 \u1091 \u1090 \u1080  [])\
window.__ae.callJsx("VC_listFonts",[],(json)=>\{\
  try\{\
    const fonts=JSON.parse(json||"[]"); const sel=$("#sel-font");\
    fonts.forEach(f=>\{ const o=document.createElement("option"); o.textContent=f; sel.appendChild(o); \});\
  \}catch(e)\{\}\
\});\
}