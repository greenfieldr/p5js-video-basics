import type p5 from 'p5';

export interface Scene {
  seconds: number;
  // frame counts from 0 inside the scene, frames is the length of the scene
  draw(p: p5, frame: number, frames: number): void;
}
