import React from 'react';
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ENTRY_V2_ART, ENTRY_V2_BG, ENTRY_V2_DURATION_MS, ENTRY_V2_LAYERS, entryV2At } from '../../packages/domain/entry-v2';

const FPS = 60;

/** Art notebook only; the live apps resolve the actual hero-to-header geometry themselves. */
function ContinuousStudy() {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const state = entryV2At(frame * 1000 / fps);
  const widthArt = Math.min(width * 0.81, 340);
  const ratio = ENTRY_V2_ART.height / ENTRY_V2_ART.width;
  const scale = 1 - state.dock + state.dock * 82 / widthArt;
  const left = (width - widthArt) * (1 - state.dock) / 2 + 22 * state.dock;
  const top = (height * 0.465 - widthArt * ratio / 2) * (1 - state.dock) + 30 * state.dock;
  return (<AbsoluteFill style={{ background: ENTRY_V2_BG }}>
    <div style={{ position:'absolute', width: 260, height: 260, left: width/2 - 130, top: height*.465 - 130,
      background:'radial-gradient(circle, rgba(255,108,27,.28), transparent 68%)', opacity:state.glow }} />
    <div style={{ position:'absolute', left, top, width:widthArt, height:widthArt*ratio,
      opacity:1-state.handoff, transform:`scale(${scale})`, transformOrigin:'top left' }}>
      {ENTRY_V2_LAYERS.map(name => {
        const pose = state.layers[name];
        return <Img key={name} src={staticFile(`brand/entry-v2/${name}.png`)}
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:pose.opacity,
            transform:`translate(${pose.x * 100}%,${pose.y * 100}%) rotate(${pose.rotate}deg) scale(${pose.scale})` }} />;
      })}
    </div>
  </AbsoluteFill>);
}

function Compositions() {
  return <Composition id="KomiEntryV2Refresh" component={ContinuousStudy} width={390} height={844} fps={FPS}
    durationInFrames={Math.ceil(ENTRY_V2_DURATION_MS * FPS / 1000)} />;
}

registerRoot(Compositions);
