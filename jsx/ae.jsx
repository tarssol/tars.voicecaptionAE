{\rtf1\ansi\ansicpg1251\cocoartf2757
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx566\tx1133\tx1700\tx2267\tx2834\tx3401\tx3968\tx4535\tx5102\tx5669\tx6236\tx6803\pardirnatural\partightenfactor0

\f0\fs24 \cf0 (function()\{\
  function activeComp()\{\
    var p=app.project, it=p&&p.activeItem;\
    if(!(it && it instanceof CompItem)) throw "Open a comp/precomp";\
    return it;\
  \}\
\
  function VC_listFonts()\{\
    var out=[]; try\{\
      var fs=app.fonts||[]; for(var i=1;i<=fs.length;i++)\{ out.push(fs[i].postScriptName||fs[i].name); \}\
    \}catch(e)\{\}\
    return JSON.stringify(out);\
  \}\
\
  function createTextLayer(comp,text,inMs,outMs)\{\
    var l=comp.layers.addText(text);\
    l.inPoint=inMs/1000.0; l.outPoint=outMs/1000.0;\
    var t=l.property("Source Text").value;\
    t.fontSize=90; t.applyStroke=true; t.strokeColor=[0,0,0]; t.strokeWidth=6; t.fillColor=[1,1,1];\
    t.justification=ParagraphJustification.LEFT_JUSTIFY;\
    l.property("Source Text").setValue(t);\
    l.property("Position").setValue([comp.width/2, comp.height-180]);\
    return l;\
  \}\
\
  function VC_importToAE(json)\{\
    app.beginUndoGroup("Import Captions");\
    var comp=activeComp(); var rows=JSON.parse(json||"[]");\
    for(var i=0;i<rows.length;i++)\{ var r=rows[i]; createTextLayer(comp,r.text,r.inMs,r.outMs); \}\
    app.endUndoGroup(); return "OK";\
  \}\
\
  function VC_applyKaraoke()\{\
    app.beginUndoGroup("Apply Karaoke");\
    var comp=activeComp(), sel=comp.selectedLayers;\
    for(var i=0;i<sel.length;i++)\{\
      var l=sel[i]; if(!l.Text) continue;\
      var anim=l.Text.Animators.addProperty("ADBE Text Animator"); anim.name="Karaoke";\
      var fill=anim.Properties.addProperty("ADBE Text Fill Color"); fill.setValue([0,1,0]);\
      var selr=anim.Selectors.addProperty("ADBE Text Selector");\
      selr.property("ADBE Text Percent Start").setValue(0);\
      selr.property("ADBE Text Percent End").expression="t=inPoint; d=(outPoint-inPoint); p=clamp((time-t)/d,0,1); p*100;";\
    \}\
    app.endUndoGroup(); return "OK";\
  \}\
  function VC_removeKaraoke()\{\
    app.beginUndoGroup("Remove Karaoke");\
    var comp=activeComp(), sel=comp.selectedLayers;\
    for(var i=0;i<sel.length;i++)\{\
      var a=sel[i].Text; if(!a) continue;\
      for(var j=a.numProperties;j>=1;j--)\{\
        var p=a.property(j); if(p.matchName==="ADBE Text Animator" && p.name==="Karaoke") p.remove();\
      \}\
    \}\
    app.endUndoGroup(); return "OK";\
  \}\
\
  function makeBoxUnder(layer, padX, padY, round, color)\{\
    var comp=layer.containingComp;\
    var rect=layer.sourceRectAtTime(layer.inPoint,true);\
    var sh=comp.layers.addShape(); sh.name="CaptionBox";\
    var grp=sh.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");\
    var r=grp.addProperty("ADBE Vector Shape - Rect");\
    r.property("ADBE Vector Rect Size").setValue([rect.width+padX*2, rect.height+padY*2]);\
    r.property("ADBE Vector Rect Position").setValue([rect.left+rect.width/2, rect.top+rect.height/2]);\
    r.property("ADBE Vector Rect Roundness").setValue(round);\
    var fill=grp.addProperty("ADBE Vector Graphic - Fill"); fill.property("ADBE Vector Fill Color").setValue(color);\
    sh.moveBefore(layer); sh.inPoint=layer.inPoint; sh.outPoint=layer.outPoint; return sh;\
  \}\
  function VC_applyAccentBox()\{ app.beginUndoGroup("Accent Box");\
    var comp=activeComp(), sel=comp.selectedLayers; for(var i=0;i<sel.length;i++)\{ if(sel[i].Text) makeBoxUnder(sel[i],40,20,20,[0.07,0.18,0.9]); \}\
    app.endUndoGroup(); return "OK"; \}\
  function VC_applyAdaptiveBox()\{ app.beginUndoGroup("Adaptive Box");\
    var comp=activeComp(), sel=comp.selectedLayers; for(var i=0;i<sel.length;i++)\{ if(sel[i].Text) makeBoxUnder(sel[i],60,28,28,[1,1,1]); \}\
    app.endUndoGroup(); return "OK"; \}\
  function VC_applyTextbox()\{ app.beginUndoGroup("Textbox");\
    var comp=activeComp(), sel=comp.selectedLayers; for(var i=0;i<sel.length;i++)\{ if(sel[i].Text) makeBoxUnder(sel[i],50,24,8,[0.05,0.05,0.25]); \}\
    app.endUndoGroup(); return "OK"; \}\
\
  function VC_exportWorkAreaWav(path)\{\
    var comp=activeComp();\
    var rq=app.project.renderQueue, it=rq.items.add(comp);\
    it.timeSpanStart=comp.workAreaStart; it.timeSpanDuration=comp.workAreaDuration;\
    var mod=it.outputModule(1); mod.applyTemplate("Lossless"); mod.file=new File(path);\
    rq.queueInAME=false; rq.render(); return path;\
  \}\
\
  function VC_importAudioToComp(path)\{\
    app.beginUndoGroup("Import Audio");\
    var proj=app.project, fi=new File(path), io=new ImportOptions(fi), ft=proj.importFile(io);\
    var comp=activeComp(); var l=comp.layers.add(ft); l.startTime=comp.time;\
    app.endUndoGroup(); return "OK";\
  \}\
\
  $.global.VC_listFonts=VC_listFonts;\
  $.global.VC_importToAE=VC_importToAE;\
  $.global.VC_applyKaraoke=VC_applyKaraoke;\
  $.global.VC_removeKaraoke=VC_removeKaraoke;\
  $.global.VC_applyAccentBox=VC_applyAccentBox;\
  $.global.VC_applyAdaptiveBox=VC_applyAdaptiveBox;\
  $.global.VC_applyTextbox=VC_applyTextbox;\
  $.global.VC_exportWorkAreaWav=VC_exportWorkAreaWav;\
  $.global.VC_importAudioToComp=VC_importAudioToComp;\
\})();\
}