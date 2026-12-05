import type { KurukshetraScene } from '../../bowobharata/KurukshetraScene';
import type { WarState } from '../engine';

/** The scene's game handle (KurukshetraScene's `game`), as the war's layers use it. */
export type SceneGame = NonNullable<KurukshetraScene['game']>;

/**
 * One part of the war in the scene: drawn from the engine's state each frame (`time`: the scene's clock, s), then freed.
 * `sync` is declared as a method, which TypeScript compares bivariantly: the runtime holds layers with narrower states.
 */
export interface WarLayer {
  sync(s: WarState, time: number): void;
  dispose(): void;
}
