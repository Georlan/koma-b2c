import React from 'react';
import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ENTRY_V1_CANVAS, ENTRY_V1_DEFAULTS, ENTRY_V1_FRAMES, entryV1FrameAt, entryV1Timeline, type EntryV1Settings } from '../../packages/domain/entry-v1';

const FPS = 60;
type Props = { settings: EntryV1Settings; source: 'approved' | 'qa' };

function OpeningV1({ settings, source }: Props) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const elapsed = frame * 1000 / fps;
  const pose = source === 'approved'
    ? { index: Math.min(5, Math.floor(elapsed / 180)), opacity: 1 }
    : entryV1FrameAt(elapsed, settings);
  const fit = Math.min(width / ENTRY_V1_CANVAS.width, height / ENTRY_V1_CANVAS.height);
  const fittedWidth = ENTRY_V1_CANVAS.width * fit;
  const fittedHeight = ENTRY_V1_CANVAS.height * fit;
  return (
    <AbsoluteFill style={{ backgroundColor: settings.background, alignItems: 'center', justifyContent: 'center' }}>
      <Img
        src={staticFile(`brand/entry-v1/${ENTRY_V1_FRAMES[pose.index]}`)}
        style={{
          width: fittedWidth,
          height: fittedHeight,
          opacity: pose.opacity,
          transform: `translate(${fittedWidth * settings.offsetX}px,${fittedHeight * settings.offsetY}px) scale(${settings.scale})`,
        }}
      />
    </AbsoluteFill>
  );
}

function EntryV1Compositions() {
  const settings = { ...ENTRY_V1_DEFAULTS };
  return (
    <>
      <Composition id="KomiEntryV1QA" component={OpeningV1} fps={FPS} width={390} height={844}
        durationInFrames={Math.ceil(entryV1Timeline(settings).totalMs * FPS / 1000)}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.ceil(entryV1Timeline(props.settings).totalMs * FPS / 1000)) })}
        defaultProps={{ settings, source: 'qa' }} />
      <Composition id="KomiEntryV1OriginalCycle" component={OpeningV1} fps={FPS} width={380} height={680}
        durationInFrames={Math.ceil(1080 * FPS / 1000)} defaultProps={{ settings, source: 'approved' }} />
    </>
  );
}

registerRoot(EntryV1Compositions);
