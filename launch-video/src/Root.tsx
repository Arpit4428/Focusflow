import React from 'react';
import { Composition } from 'remotion';
import { TOTAL_LAUNCH_FRAMES, VeyroLaunch } from './VeyroLaunch';
import { CANVAS_H, CANVAS_W, FPS } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VeyroLaunch"
        component={VeyroLaunch}
        durationInFrames={TOTAL_LAUNCH_FRAMES}
        fps={FPS}
        width={CANVAS_W}
        height={CANVAS_H}
      />
    </>
  );
};
