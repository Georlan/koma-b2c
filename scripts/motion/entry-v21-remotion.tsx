import React from 'react';
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ENTRY_V2_ART, ENTRY_V2_LAYERS } from '../../packages/domain/entry-v2';
import { ENTRY_V21_DEFAULTS, entryV21At, entryV21DurationMs, type EntryV21Settings } from '../../packages/domain/entry-v21';

const FPS = 60;
type Settings = { settings: EntryV21Settings; speed: number; studySurface?: boolean };
const brand = (tone: 'dark'|'light') => staticFile(`brand/komi/komi-wordmark-${tone}.png`);

function StudyPanel({ settings, time, width, height, studySurface }: {
  settings: EntryV21Settings; time: number; width: number; height: number; studySurface?: boolean;
}) {
  const scene = entryV21At(time,settings,true);
  const ratio = ENTRY_V2_ART.height / ENTRY_V2_ART.width;
  const artWidth = Math.min(width * .72,360)*settings.startScale;
  const artHeight = artWidth * ratio;
  const x = (width - artWidth) / 2 + settings.startX * width;
  const y = height * .47 - artHeight / 2 + settings.startY * height;
  const targetX = width*.044 + settings.endX*width;
  const targetY = height*.014 + settings.endY*height;
  const markWidth = width*.23*settings.endScale;
  const bend = Math.sin(Math.PI*scene.dock);
  const focus = x+(targetX-x)*scene.dock+9*bend;
  const rise = y+(targetY-y)*scene.dock-32*bend;
  return (<AbsoluteFill style={{ background: settings.background, overflow:'hidden' }}>
    {studySurface && <>
      <AbsoluteFill style={{ background: '#fcf1e3' }}>
        <div style={{ position:'absolute', left:width*.044, top:height*.014, width:width*.23, height:width*.23*ratio, opacity:scene.handoff }}>
          <Img src={brand('light')} style={{ width:'100%', height:'100%' }} />
        </div>
        <div style={{ position:'absolute', inset:`${height*.15}px ${width*.045}px auto`, height:height*.14,
          borderRadius:12, background:'#e8c59c' }} />
        <div style={{ position:'absolute', inset:`${height*.34}px ${width*.045}px auto`, height:height*.35,
          borderTop:'1px solid #ccb8a4',borderBottom:'1px solid #ccb8a4' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{background:settings.background,opacity:1-scene.reveal}} />
    </>}
    <div style={{ position:'absolute', width:artWidth, height:artHeight, left:focus, top:rise,
      opacity:1-scene.handoff,
      transformOrigin:'top left', transform:`scale(${1+scene.dock*(markWidth/artWidth-1)})` }}>
      <div style={{position:'absolute',inset:0,opacity:1}}>
        {ENTRY_V2_LAYERS.map(name=>{
          const p=scene.layers[name];
          const src=staticFile(`brand/entry-v2/${name}.png`);
          const mask = name==='left' || name==='right' || name==='face' || name==='accents';
          const custom = mask && settings.letterColor!==ENTRY_V21_DEFAULTS.letterColor;
          const style = {position:'absolute',inset:0,width:'100%',height:'100%',opacity:p.opacity,
            transform:`translate(${p.x*100}%,${p.y*100}%) rotate(${p.rotate}deg) scale(${p.scale})`} as const;
          return custom ? <div key={name} style={{...style, background:settings.letterColor, mask:`url(${src}) center / contain no-repeat`}} />
            : <Img key={name} src={src} style={style}/>;
        })}
      </div>
      {studySurface && <Img src={brand('light')} style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:scene.letterMix}}/>}
    </div>
  </AbsoluteFill>);
}

function OpeningStudy({ settings, speed, studySurface }: Settings) {
  const {width,height,fps}=useVideoConfig();
  return <StudyPanel settings={settings} time={useCurrentFrame()*1000/fps*speed}
    width={width} height={height} studySurface={studySurface} />;
}

function Alternatives() {
  const ms=useCurrentFrame()*1000/FPS;
  return (<AbsoluteFill style={{background:'#100d0f', color:'#fff5e9', fontFamily:'sans-serif'}}>
    {(['gradual','covered'] as const).map((treatment,i)=>(<div key={treatment} style={{position:'absolute',left:18+402*i,top:0,width:390}}>
      <div style={{fontSize:20,height:46,display:'flex',alignItems:'center'}}>
        {i===0?'A · Revelação mais cedo':'B · Encaixe antes da revelação'}
      </div>
      <div style={{position:'relative',height:844,overflow:'hidden'}}>
        <StudyPanel settings={{...ENTRY_V21_DEFAULTS,treatment}} time={ms} width={390} height={844} studySurface/>
      </div>
      <div style={{marginTop:7,fontSize:15}}>Superfície de estudo • {(Math.min(ms,2000)/1000).toFixed(2)} s</div>
    </div>))}
  </AbsoluteFill>);
}

function Compositions() {
  return <>
    {([['KomiEntryV21',1],['KomiEntryV21Slow',.5]] as const).map(([id,speed])=>
      <Composition key={id} id={id} component={OpeningStudy} width={390} height={844} fps={FPS}
        durationInFrames={Math.ceil(2000*FPS/1000/speed)}
        defaultProps={{settings:ENTRY_V21_DEFAULTS,speed}}
        calculateMetadata={({props})=>({durationInFrames:Math.ceil(entryV21DurationMs(props.settings)*FPS/1000/props.speed)})}/>)}
    <Composition id="KomiEntryV21Alternativas" component={Alternatives} width={828} height={918} fps={FPS} durationInFrames={120}/>
  </>;
}
registerRoot(Compositions);
