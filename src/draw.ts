import type p5 from 'p5';
import { colors, fonts, safe, type Rgb } from './stage';

export type Token = string | [text: string, color: Rgb];

export function headline(p: p5, text: string): void {
  p.noStroke();
  p.fill(...colors.text);
  p.textFont(fonts.heading);
  p.textSize(88);
  p.textLeading(100);
  p.textAlign(p.LEFT, p.TOP);
  p.text(text, safe.x, 336);
}

// plain strings are muted, a [text, color] pair brings its own colour
export function tokens(p: p5, x: number, y: number, size: number, parts: Token[]): void {
  p.noStroke();
  p.textFont(fonts.code);
  p.textSize(size);
  p.textAlign(p.LEFT, p.BASELINE);
  let at = x;
  for (const part of parts) {
    const [text, color] = typeof part === 'string' ? [part, colors.muted] : part;
    p.fill(...color);
    p.text(text, at, y);
    at += p.fontWidth(text);
  }
}

export function code(p: p5, line: number, parts: Token[]): void {
  tokens(p, safe.x, 1392 + line * 54, 38, parts);
}
