// KÔMI | Cozinha em movimento, edição 01. Desenhos, curvas e som originais.
// node scripts/renaissance/discovery-films.mjs [--frames <pasta>]
// Offline. Requer Chromium do Playwright e FFmpeg com x264 e AAC.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ids = ['brasa', 'raiz', 'lima'];
const fps = 24, duration = 8, hz = 48000;
const sample = process.argv[2] === '--frames';
const output = sample ? process.argv[3] : 'apps/web/public/renaissance/media';
mkdirSync(output, {recursive: true});

function draw({scene, t, alternate}) {
  const c = document.querySelector('canvas');
  c.width = 540; c.height = 960;
  const g = c.getContext('2d');
  const tau = 2 * Math.PI, loop = tau*t/8, pulse = Math.sin(loop);
  const ink = '#271b1a', ivory = '#ffedbc', citrus = '#ffce3e';
  const colors = [['#d84725','#f8632b','#8b241d'],['#193d39','#26584c','#152a2b'],['#31608b','#3778a2','#1f3451']][scene];
  const [paper,light,deep] = alternate ? ['#242323','#433534','#171619'] : colors;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const disc = (x,y,w,h,color,angle=0) => {
    g.fillStyle=color; g.beginPath(); g.ellipse(x,y,w,h,angle,0,tau); g.fill();
  };
  const move = (x,y,a=0,z=1) => {g.save();g.translate(x,y);g.rotate(a);g.scale(z,z)};
  const end = () => g.restore();
  const path = (d,fill,stroke,width=4) => {
    const shape=new Path2D(d);
    if(fill) {g.fillStyle=fill;g.fill(shape)}
    if(stroke) {g.lineWidth=width;g.strokeStyle=stroke;g.stroke(shape)}
  };
  const ease = v => .5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,v)));
  const step = (a,b) => ease((t-a)/(b-a));
  const phase = (a,b,c,d) => step(a,b)-step(c,d);
  let seed = 91374;
  const random = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296);
  const dots = (d,count,box,colors,scale) => {
    g.save();g.clip(new Path2D(d));
    for(let i=0;i<count;i++) {
      const [x,y,w,h] = box;
      disc(x+w*random(),y+h*random(),(.4+random())*scale,(.2+random()*.7)*scale,colors[i%colors.length],random()*tau);
    }
    end();
  };
  const glint = (x,y,size,phase) => {
    move(x,y,.22+.13*Math.sin(loop*3+phase),size*(.76+.24*Math.cos(loop*3+phase)));
    path('M0-21 Q2-2 15 0 Q2 2 0 21 Q-2 2-15 0 Q-2-2 0-21',ivory);end();
  };
  // Block-printed horizon and off-register rays.
  g.fillStyle=paper;g.fillRect(0,0,540,960);
  move(260,380);
  for(let i=0;i<18;i++) {
    g.rotate(tau/18);
    path('M0 0 L-72 -800 L72 -800Z',light);
  }
  end();
  for(let x=0;x<560;x+=12)for(let y=0;y<960;y+=12){
    const r = 2.5*Math.max(0,(Math.hypot(x-260,y-390)-120)/390);
    disc(x+(y%24?0:6),y,r,r,deep+'77');
  }
  const leaf = (x,y,angle,size) => {
    move(x,y,angle,size);
    path('M0 0Q-40-32 4-68Q38-26 0 0','#b3c543',ink,3);
    path('M0 0Q20-35 4-68Q38-26 0 0','#499450');
    path('M0 1L4-54 M2-25L-10-38 M3-34L15-45',null,'#226349',2);
    end();
  };
  const cheese = () => {
    const outline='M-171-6 Q-148-37-26-40 L161-16Q197 13 144 12 Q111 13 104 23 L77 50Q69 55 59 41Q34 8-9 17Q-44 19-53 10L-84 2Q-120 43-130 31Q-151 9-171 12Q-188 9-171-6';
    path(outline,citrus,ink,5);
    path('M-158 0 Q-60-22 16 0 Q71 17 73 40L99 17Q54 10 16-1L92-10Q-2-33-158 0','#ff9024');
    path('M-150-3 Q-106-19-69-13 M120 3 L147 0',null,ivory,4);
  };
  const patty = () => {
    const shape='M-165-12 Q-141-29-8-27 Q156-35 166-17Q187-14 179 6Q185 36 153 29 Q137 39 119 34Q74 49 56 39 Q32 53 5 42Q-15 56-39 41Q-60 47-86 38Q-141 40-151 25Q-184 29-176 7Q-190 0-165-12';
    path(shape,'#582315',ink,6);
    dots(shape,190,[-185,-16,380,61],['#ab4a25',ink,'#79381d','#e67b34'],4);
    path('M-154 7 L-146 11 M-113 21 L-104 19 M-47 17L-38 13 M149 16L155 11',null,'#ffc76e',4);
  };
  function burger(){
    const split = phase(.45,1.7,3.75,4.45);
    const pop = phase(4.4,4.5,4.5,4.8);
    const turn = phase(4.7,5.6,6.7,7.9);
    move(256,385+9*pulse,.06-.18*turn,1+.09*turn);
    disc(-5,175+split*48,180-12*split,17,deep);
    // The bands follow the same separation cue. Their individual contacts fall on the beat.
    const layer = (level,h,offset) => {
      const lift=phase(.45+offset,1.65+offset,3.5+offset,4.15+offset);
      move(lift*level*7,h+level*32*lift+pop*10,-.055*level*lift);
    };
    layer(1.45,97,.02);
    path('M-165-19Q0-57 164-16Q180 41 126 48Q0 78-121 48Q-167 40-165-19','#c9611e',ink,6);
    path('M-162-10Q5 35 164-10Q151 20 115 22Q-90 53-150 16','#fbb14b');
    path('M-137 25Q-90 44-13 43',null,ivory,5);end();
    layer(.75,65,.06);patty();end();
    layer(.2,57,.1);cheese();end();
    layer(-.6,12,.15);patty();end();
    layer(-1.3,1,.21);cheese();end();
    layer(-1.85,-31,.24);
    for (let i=0;i<5;i++){
      move(-117+i*57,7*Math.sin(i*2),-.31+.27*(i%3));
      const ring='M-35 4 C-85-30 67-21 42 7Q32 25-27 16';
      path(ring,null,ink,17);path(ring,null,'#bc4d28',11);path('M-23 14Q4 19 31 10',null,'#ffb168',3);end();
    } end();
    layer(-2.55,-57,.32);
    const bun='M-170-4Q-166-115-1-115Q147-115 169-8Q178 27 114 29Q-46 48-143 19Q-176 12-170-4';
    path(bun,'#e47b25',ink,6);
    path('M-159-16Q-153-95-2-108Q109-107 150-35Q92 12-159-16','#fba332');
    path('M-164 0Q-52 36 155-14Q153 25 48 27Q-128 35-164 0','#bb4e17');
    dots(bun,100,[-162,-93,328,118],['#e6822e','#b45517','#ffd281'],1.3);
    path('M-135-49Q-104-86-36-93 M-21-95L-8-96',null,'#ffe399',8);
    for(let i=0;i<29;i++){
      const x=130*Math.cos(i*2.4)*Math.sqrt(i/29), y=-52+42*Math.sin(i*2.4)*Math.sqrt(i/29);
      const a=random()*tau;disc(x,y+3,7,3,'#a5531c',a);disc(x,y,7,3,ivory,a);
    }
    end();end();
    glint(81,192,1.32,2);glint(449,290,.8,0);glint(114,543,1,0);glint(130,151,.6,5);
    for(let i=0;i<3;i++){
      move(163+100*i,201-86*split+5*Math.sin(loop*4+i),.18, .85);
      g.globalAlpha=(.6+.33*Math.sin(loop*3+i))*(1-step(3.5,4.1)+step(4.9,5.7));
      path('M0-13 C-29-34 17-38-6-64',null,ivory,7);end();
    }
  }
  function lunch(){
    const zoom = phase(.4,1.4,6,7.9);
    move(254,367,.05+loop-.14*pulse,.94+.09*zoom);
    disc(0,15,210,210,deep);
    disc(0,0,211,211,ink);disc(0,0,206,206,ivory);
    disc(0,0,195,195,'#207c7e');disc(0,0,188,188,ivory);
    disc(0,0,173,173,'#ce9061');disc(0,4,171,168,'#ffe6aa');
    for(let i=0;i<58;i++){g.rotate(tau/58);disc(0,182,2.6,2.6,'#c94729')}
    for(let i=0;i<350;i++){
      const angle=random()*tau, r=80*Math.sqrt(random());
      disc(47+Math.cos(angle)*r,-63+Math.sin(angle)*r,9,4,['#faf2d4','#fffeea','#ebae6a'][i%3],random()*tau);
    }
    for(let i=0;i<48;i++){
      const angle=random()*tau,r=62*Math.sqrt(random());
      move(-70+Math.cos(angle)*r,-65+Math.sin(angle)*r,random()*tau);
      disc(0,0,13,8,'#63411c');disc(-1,1,11,6,'#c0b348');disc(1,2,4,2,'#72462b');end();
    }
    for(let i=0;i<9;i++) leaf(40,19,.17+.24*i,1.4);
    for(let i=0;i<3;i++) {
      move(92+31*Math.sin(i*2),33+i*30,-.5*i);
      disc(0,0,31,31,ink);disc(0,0,28,28,'#bd3118');disc(0,0,21,21,'#ff6039');
      for(let j=0;j<3;j++){g.rotate(tau/3);disc(0,14,3,7,'#ffbc5d')}
      end();
    }
    move(-40,46,.42,1+.08*Math.sin(loop*3));
    const chicken='M-115-14 Q-125-50-65-58Q44-94 104-32Q120 32 58 36Q3 57-29 75Q-99 91-115-14';
    path(chicken,'#dd6828',ink,6);
    path('M-90-30Q-62-55 21-58Q83-46 92-27Q8 34-32 56Q-101 82-90-30','#ffac44');
    g.save();g.clip(new Path2D(chicken));
    for(let i=0;i<6;i++){
      move(i*36-104,0,-.41);
      path('M-4-69Q-20 0 4 70L9 60Q-1 0 2-64','#81311d');end();
    }
    end();
    dots(chicken,125,[-130,-68,245,147],['#5d3021','#ffbf6d','#f8cb64'],2);
    path('M-104-12Q-104 20-65 52 M42-48Q71-43 78-28',null,ivory,6);
    end();
    for(let j=0;j<3;j++) leaf(-38,39,.32+1.7*j,.59);
    end();
    glint(90,177,1.4,2);glint(429,540,1,1.7);glint(422,209,1.1,3);
    for(let i=0;i<4;i++){
      const angle=loop+i*tau/4;
      leaf(250+221*Math.cos(angle),362+248*Math.sin(angle),angle*2,.65);
    }
  }
  const lime=(x,y,a,scale)=>{
    move(x,y,a,scale);
    disc(0,0,80,80,ink);disc(0,0,76,76,'#347442');disc(0,0,68,68,ivory);
    for(let i=0;i<9;i++){
      g.rotate(tau/9);
      path('M0-59Q16-59 31-50Q37-48 33-43L7-8Q4-6 3-11L-4-54Q-5-59 0-59','#bdd443');
      path('M6-45L10-25 M17-39L13-24',null,'#f7ed6d',4);
    }
    end();
  };
  function juice(){
    const dive=phase(.4,1.5,2,2.45);
    const spill=phase(2.4,2.58,2.58,3.45);

    const drift=phase(3,4,6.1,7.85);
    move(256,399,.03+.05*pulse,1+.06*drift);
    disc(0,203,150,19,deep);
    for(let i=0;i<3;i++)leaf(-74,-134,-.23-i*.72,1.35);
    path('M47 21L76-233L133-276',null,ink,27);
    path('M47 21L76-233L133-276',null,'#fa6641',18);
    for(let i=0;i<5;i++){move(74-i*3,-224+i*27,.1);path('M-7 5L9-6',null,ivory,8);end()}
    path('M-136-171L-108 165Q-100 218 90 184Q112 180 113 145L136-171Q0-226-136-171','#d3f9edaa',ink,6);
    path('M-123-126L-96 153Q0 196 102 156L124-126Z','#b2c843');
    path('M-119-25L-96 153Q0 196 102 156L116-25Z','#f3d347');
    disc(1,-125+spill*9,123,23+spill*7,'#fff498');
    for(let i=0;i<3;i++){
      move(-62+i*60,-85+12*Math.sin(loop*3+i*3)-spill*(25-i*4),.4*Math.cos(loop*2+i));
      path('M-35-24Q-34-36-14-35L29-30Q34-29 31 28Q27 32-16 31Q-35 28-35-24','#e4fff0a6','#fffaca',4);
      path('M-22 1L-21-21L11-20',null,'#fffce5',6);end();
    }
    lime(-19+16*pulse,24+30*Math.sin(loop*2)-221*dive-.15*spill,.5*loop,1);
    leaf(-75,97,1.32+.16*pulse,.84);leaf(66,37,.7+.23*pulse,.73);
    for(let i=0;i<40;i++){
      const x=random()*165-79, y=140-((i*49+t*65)%260);
      disc(x,y,3+i%3,3+i%3,'#fffacbab');
    }
    path('M-113-155L-98 76 M-96 105L-91 138 M119-141L99 91 M-110-177Q1-199 92-180',null,'#fffbed',9);
    if(spill>0) for(let i=0;i<9;i++)disc((i-4)*41,-135-spill*(80+35*Math.cos(i*3)),8*spill,19*spill,'#ffe670',.13*i);
    lime(109,157,-.34*loop,.77);
    end();glint(73,207,1.24,2);glint(415,238,.84,0);glint(96,546,1,1);
  }
  [burger,lunch,juice][scene]();
  if(alternate) {
    g.strokeStyle=ivory;g.lineWidth=4;g.strokeRect(34,55,472,848);
  }
  return c.toDataURL('image/png').split(',')[1];
}

// Three related arrangements. A plucked major ninth anchors the eight-second loop.
// Distinct mono layers make the mix reproducible on a single phone speaker.
function sound(scene){
  const count = duration*hz;
  const tracks = Object.fromEntries(['bass','pluck','pulse','foley'].map(track=>[track,new Float32Array(count)]));
  const tau = Math.PI*2;
  let seed=603;
  const noise=()=> ((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648 - 1);
  const emit=(track,start,length,fn)=>{
    const n=Math.round(length*hz), off=Math.round(start*hz);
    for(let i=0;i<n && i+off<count;i++){
      const attack=Math.min(1,i/(hz*.003)), release=Math.min(1,(n-i)/(hz*.025));
      tracks[track][i+off] += attack*release*fn(i/hz);
    }
  };
  const pitch = key => 440*2**((key-69)/12);
  const note=(key,time,amp=.22,span=.65)=>{
    const f=tau*pitch(key);
    emit('pluck',time,span,t=>amp*Math.exp(-6*t)*(Math.sin(f*t)+.28*Math.sin(f*2.01*t)+.14*Math.sin(f*3*t)));
    emit('pluck',time+.155,span,t=>amp*.18*Math.exp(-7*t)*Math.sin(f*t));
  };
  const harmony=[
    [45, 61,64,68,71], [42,61,64,68,69], [38,62,66,69,73], [40,59,62,66,68],
  ];
  for(let bar=0;bar<4;bar++){
    const chord=harmony[(bar+scene)%4];
    for (const [offset,semi] of [[0,0],[.77,12],[1.25,7]]){
      const f=tau*pitch(chord[0]+semi);
      emit('bass',bar*2+offset,.65,t=>.19*Math.exp(-5*t)*(Math.sin(f*t)+.5*Math.sin(f*2*t)));
    }
    for(let i=1;i<5;i++)note(chord[i],bar*2+.24+i*.017,.085);
    for(const [k,index] of [[.50,3],[.87,2],[1.5,4],[1.7,3]]){
      note(chord[(index+scene)%4+1]+12,bar*2+k,.09);
    }
    for(let i=0;i<8;i++){
      const at=bar*2+i*.25+(i%2?.025:0);
      if(i===0||i===5)emit('pulse',at,.32,t=>.19*Math.exp(-17*t)*Math.sin(tau*(68*t+.65*(1-Math.exp(-55*t)))));
      if(i===2||i===6)emit('pulse',at,.13,t=>(.15*Math.sin(tau*650*t)+.07*noise())*Math.exp(-45*t));
      let prev=0;
      emit('pulse',at,.10,t=>{const n=noise();const y=(n-prev)*Math.exp(-41*t)*(i%2?.028:.017);prev=n;return y});
    }
  }
  if(scene===0) {
    for(const at of [1.7,4.2,4.45])emit('foley',at,.32,t=>.23*Math.exp(-16*t)*Math.sin(tau*(164*t+.45*Math.sin(27*t))));
    for(let i=0;i<155;i++)emit('foley',4+noise()*.82,.018,t=>.03*noise()*Math.exp(-200*t));
  } else if(scene===1){
    for(const at of [1.35,3.35,5.35])emit('foley',at,.5,t=>.115*Math.exp(-10*t)*Math.sin(tau*880*t));
  } else {
    for(const at of [2.36,2.52,2.76])emit('foley',at,.2,t=>.18*Math.exp(-15*t)*Math.sin(tau*(414*t+780*t*t)));
    for(let i=0;i<24;i++)emit('foley',2.89+noise()*.57,.065,t=>.038*noise()*Math.exp(-32*t));
  }
  const mix = new Float32Array(count);
  for(const track of Object.values(tracks))for(let i=0;i<count;i++)mix[i]+=track[i];
  for(let i=0;i<count;i++)mix[i]*=Math.max(0,Math.min(1,(count-i)/(hz*.13)));
  return {...tracks,mix};
}

const browser=await chromium.launch();
try {
const page=await browser.newPage();
await page.setContent('<canvas></canvas>');
for (const [scene,id] of ids.entries()){
  const frame=async(t,alternate=false)=> Buffer.from(await page.evaluate(draw,{scene,t,alternate}),'base64');
  if(sample){
    for(const [i,t] of [0,1.5,2.5,4.5,6,7.98].entries())writeFileSync(join(output,id+i+'.png'),await frame(t));
    writeFileSync(join(output,id+'-alt.png'),await frame(0,true));
    continue;
  }
  const scratch=mkdtempSync(join(tmpdir(),'komi-discovery-'));
  try {
    const {mix,...stems}=sound(scene);
    const audioFile=join(scratch,'mix.f32');
    writeFileSync(audioFile,Buffer.from(mix.buffer));
    if(process.env.KOMI_STEMS){
      mkdirSync(process.env.KOMI_STEMS,{recursive:true});
      for(const [track,data] of Object.entries({...stems,mix})){
        const wav=spawn('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(hz),'-i','-','-c:a','pcm_s24le',join(process.env.KOMI_STEMS,id+'-'+track+'.wav')]);
        wav.stdin.end(Buffer.from(data.buffer));
        if((await once(wav,'close'))[0])throw Error('Falha ao exportar canais WAV');
      }
    }
    await frame(0);
    const jpeg=await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.78).split(',')[1]);
    writeFileSync(join(output,id+'.jpg'),Buffer.from(jpeg,'base64'));
    const render=spawn('ffmpeg',[
      '-v','error','-y','-f','image2pipe','-framerate',String(fps),'-i','-',
      '-f','f32le','-ar',String(hz),'-i',audioFile,
      '-threads','3','-c:v','libx264','-crf','24','-preset','slow','-pix_fmt','yuv420p','-g',String(fps*2),
      '-c:a','aac','-b:a','80k','-movflags','+faststart',join(output,id+'.mp4')
    ],{stdio:['pipe','ignore','inherit']});
    for(let i=0;i<duration*fps;i++){
      if(!render.stdin.write(await frame(i/fps))) await once(render.stdin,'drain');
    }
    render.stdin.end();
    if((await once(render,'close'))[0])throw Error('Falha ao codificar '+id);
  } finally {rmSync(scratch,{recursive:true})}

}
} finally {await browser.close()}
