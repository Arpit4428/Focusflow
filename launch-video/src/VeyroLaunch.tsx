import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { Scene1HeroIntro } from './scenes/Scene1HeroIntro';
import { Scene2StopwatchStudio } from './scenes/Scene2StopwatchStudio';
import { Scene3DashboardFocus } from './scenes/Scene3DashboardFocus';
import { Scene4GraphsInsights } from './scenes/Scene4GraphsInsights';
import { Scene5ThemeCalendar } from './scenes/Scene5ThemeCalendar';
import { Scene6LaunchOutro } from './scenes/Scene6LaunchOutro';
import { DARK_THEME } from './theme';

const TRANSITION_FRAMES = 18;

export const SCENE_DURATIONS = {
  intro: 318,
  stopwatch: 378,
  dashboard: 408,
  graphs: 438,
  calendarTheme: 348,
  outro: 240,
} as const;

export const TOTAL_LAUNCH_FRAMES =
  SCENE_DURATIONS.intro +
  SCENE_DURATIONS.stopwatch +
  SCENE_DURATIONS.dashboard +
  SCENE_DURATIONS.graphs +
  SCENE_DURATIONS.calendarTheme +
  SCENE_DURATIONS.outro -
  5 * TRANSITION_FRAMES; // 2130 - 90 = 2040 frames (68.0s @ 30fps)

export const VeyroLaunch: React.FC = () => {
  const transitionTiming = linearTiming({ durationInFrames: TRANSITION_FRAMES });

  return (
    <AbsoluteFill style={{ backgroundColor: DARK_THEME.bg }}>
      <Audio src={staticFile('audio/soundtrack.wav')} volume={0.88} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.intro}>
          <Scene1HeroIntro />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.stopwatch}>
          <Scene2StopwatchStudio />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.dashboard}>
          <Scene3DashboardFocus />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.graphs}>
          <Scene4GraphsInsights />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence
          durationInFrames={SCENE_DURATIONS.calendarTheme}
        >
          <Scene5ThemeCalendar />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.outro}>
          <Scene6LaunchOutro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
