{\rtf1\ansi\ansicpg1251\cocoartf2757
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx566\tx1133\tx1700\tx2267\tx2834\tx3401\tx3968\tx4535\tx5102\tx5669\tx6236\tx6803\pardirnatural\partightenfactor0

\f0\fs24 \cf0 (function(global)\{\
  function z(n,l)\{return String(n).padStart(l,'0');\}\
  function toSrtTime(ms)\{\
    const h=Math.floor(ms/3600000), m=Math.floor(ms%3600000/60000),\
          s=Math.floor(ms%60000/1000), ms3=Math.floor(ms%1000);\
    return `$\{z(h,2)\}:$\{z(m,2)\}:$\{z(s,2)\},$\{z(ms3,3)\}`;\
  \}\
  function fromSrtTime(s)\{\
    const m=/(\\d+):(\\d+):(\\d+),(\\d+)/.exec(s||""); if(!m) return 0;\
    return (+m[1])*3600000+(+m[2])*60000+(+m[3])*1000+(+m[4]);\
  \}\
  const SRT=\{\
    parse(text)\{\
      const blocks=text.replace(/\\r/g,'').trim().split(/\\n\\n+/), rows=[];\
      for(const b of blocks)\{\
        const lines=b.split('\\n');\
        const m=/(\\d+:\\d+:\\d+,\\d+)\\s+-->\\s+(\\d+:\\d+:\\d+,\\d+)/.exec(lines[1]||"");\
        const txt=lines.slice(2).join(' ').trim();\
        rows.push(\{inMs:fromSrtTime(m&&m[1]), outMs:fromSrtTime(m&&m[2]), text:txt\});\
      \}\
      return rows;\
    \},\
    stringify(rows)\{\
      return rows.map((r,i)=>[i+1,`$\{toSrtTime(r.inMs)\} --> $\{toSrtTime(r.outMs)\}`,r.text,""].join("\\n")).join("\\n");\
    \},\
    toSrtTime, fromSrtTime\
  \};\
  global.SRT=SRT;\
\})(this);\
}