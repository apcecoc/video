import React from 'react';
import { Composition } from 'remotion';
import { Win10Facts, TOTAL_DURATION_FRAMES, FPS } from './Win10Facts';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Win10Facts"
      component={Win10Facts}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
