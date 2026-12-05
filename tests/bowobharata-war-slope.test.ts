// The chariot body's pose on a slope (world/slope.ts): level on level ground, and on the pavilion mound laid through the
// ground under both wheels and under the team, so no wheel hangs off its axle and the pole meets the horses (Task 14).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PAVILION, groundHeight } from '../src/lib/bowobharata/stage-math';
import { CONTACTS, slopePose, type SlopePose } from '../src/lib/bowobharata-war/world/slope';

/** A point of the posed body (its own frame) in the world: rolled, then pitched, then turned to the yaw, over (x, pose.y, z). */
function bodyToWorld(x: number, z: number, yaw: number, p: SlopePose, px: number, py: number, pz: number): [number, number, number] {
  const ry = py * Math.cos(p.roll) - pz * Math.sin(p.roll);
  const rz = py * Math.sin(p.roll) + pz * Math.cos(p.roll);
  const qx = px * Math.cos(p.pitch) - ry * Math.sin(p.pitch);
  const qy = px * Math.sin(p.pitch) + ry * Math.cos(p.pitch);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [x + qx * c + rz * s, p.y + qy, z - qx * s + rz * c];
}

/** The ground under a point of a root's yawed frame (+x ahead, +z right). */
function groundAt(x: number, z: number, yaw: number, lx: number, lz: number, ground = groundHeight): number {
  return ground(x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw));
}

/** How far the posed body's wheel contact points (its floor under each hub) lie from the ground under them, at worst. */
function wheelGap(x: number, z: number, yaw: number, p: SlopePose, ground = groundHeight): number {
  let worst = 0;
  for (const side of [-1, 1]) {
    const [wx, wy, wz] = bodyToWorld(x, z, yaw, p, CONTACTS.wheelX, 0, side * CONTACTS.wheelZ);
    worst = Math.max(worst, Math.abs(wy - ground(wx, wz)));
  }
  return worst;
}

/** How far the body's floor lies from the team's mean ground, under the team (where the horses stand and the yoke rides). */
function teamGap(x: number, z: number, yaw: number, p: SlopePose, ground = groundHeight): number {
  let team = 0;
  for (const tz of CONTACTS.teamZ) team += groundAt(x, z, yaw, CONTACTS.teamX, tz, ground);
  team /= CONTACTS.teamZ.length;
  // The body's point that lands over the team's middle: at z 0 only the pitch moves it along.
  const [, y] = bodyToWorld(x, z, yaw, p, CONTACTS.teamX / Math.cos(p.pitch), 0, 0);
  return Math.abs(y - team);
}

/** Positions over the whole mound, from its flat top through its steepest ring (8 m out) to its foot, at 16 headings. */
function moundSamples(): { x: number; z: number; yaw: number }[] {
  const out: { x: number; z: number; yaw: number }[] = [];
  for (let r = 4; r <= 12; r += 0.5) for (let a = 0; a < 24; a++) for (let k = 0; k < 16; k++) {
    out.push({ x: PAVILION.x + r * Math.cos((a * Math.PI) / 12), z: PAVILION.z + r * Math.sin((a * Math.PI) / 12), yaw: (k * Math.PI) / 8 - 0.3 });
  }
  return out;
}

describe('slopePose', () => {
  it('on level ground is the identity: the ground’s height, no pitch, no roll', () => {
    const p = slopePose(12.5, -40, 1.1, { y: 9, pitch: 9, roll: 9 }, () => 2.5);
    expect([p.y, Math.abs(p.pitch), Math.abs(p.roll)]).toEqual([2.5, 0, 0]);
  });

  it('on a plane lies on it, nose up the rise and its top tipped away from the higher side', () => {
    // Ahead (+x at yaw 0) the ground rises 0.3 m a metre; to the right (+z) it rises 0.2 m a metre.
    const plane = (x: number, z: number) => 1 + 0.3 * x + 0.2 * z;
    const p = slopePose(4, 6, 0, { y: 0, pitch: 0, roll: 0 }, plane);
    expect(p.y).toBeCloseTo(plane(4, 6), 9);
    expect(p.pitch).toBeCloseTo(Math.atan(0.3), 9);
    // Higher on its right: the body's top tips to its left (-z), a negative roll.
    expect(p.roll).toBeLessThan(0);
    expect(p.roll).toBeCloseTo(-Math.atan(0.2 * Math.cos(Math.atan(0.3))), 9);
    expect(wheelGap(4, 6, 0, p, plane)).toBeLessThan(1e-9);
    expect(teamGap(4, 6, 0, p, plane)).toBeLessThan(1e-9);
    // Turned half round, the same rise lies behind and to its left: nose down, top tipped right.
    const back = slopePose(4, 6, Math.PI, { y: 0, pitch: 0, roll: 0 }, plane);
    expect(back.pitch).toBeCloseTo(-Math.atan(0.3), 9);
    expect(back.roll).toBeGreaterThan(0);
    expect(wheelGap(4, 6, Math.PI, back, plane)).toBeLessThan(1e-9);
  });

  it('on the pavilion mound puts both wheels on the ground within 0.02 m and the floor on the team’s ground within 0.05 m (the old seam: 0.742 m and 2.19 m)', () => {
    const p: SlopePose = { y: 0, pitch: 0, roll: 0 };
    let wheels = 0;
    let team = 0;
    let oldWheels = 0;
    let oldTeam = 0;
    let steepest = 0;
    for (const s of moundSamples()) {
      slopePose(s.x, s.z, s.yaw, p);
      wheels = Math.max(wheels, wheelGap(s.x, s.z, s.yaw, p));
      team = Math.max(team, teamGap(s.x, s.z, s.yaw, p));
      steepest = Math.max(steepest, Math.abs(p.pitch), Math.abs(p.roll));
      // The seam it replaces: wheels and team each on their own ground, the body at the root's.
      const root = groundHeight(s.x, s.z);
      for (const side of [-1, 1]) oldWheels = Math.max(oldWheels, Math.abs(groundAt(s.x, s.z, s.yaw, CONTACTS.wheelX, side * CONTACTS.wheelZ) - root));
      let t = 0;
      for (const tz of CONTACTS.teamZ) t += groundAt(s.x, s.z, s.yaw, CONTACTS.teamX, tz);
      oldTeam = Math.max(oldTeam, Math.abs(t / CONTACTS.teamZ.length - root));
    }
    expect(wheels).toBeLessThan(0.02);
    expect(team).toBeLessThan(0.05);
    expect(oldWheels, 'the samples reach the mound’s steep ring').toBeGreaterThan(0.742);
    expect(oldTeam, 'the samples reach the mound’s steep ring').toBeGreaterThan(2.19);
    expect(steepest, 'the mound tilts the body hard').toBeGreaterThan(0.5);
  });

  it('makes nothing: it writes into the pose it is given', () => {
    const p: SlopePose = { y: 0, pitch: 0, roll: 0 };
    expect(slopePose(PAVILION.x + 8, PAVILION.z, 2, p)).toBe(p);
  });

  it('lays the bosses’ chariot frame (not only their wheels and horses), every frame', () => {
    const bosses = readFileSync('src/lib/bowobharata-war/world/bosses3d.ts', 'utf8');
    expect(bosses).toMatch(/slopePose\(boss\.x, boss\.z, boss\.yaw, pose\);\s*car\.frame\.position\.y = pose\.y - root\.position\.y;\s*car\.frame\.rotation\.set\(pose\.roll, 0, pose\.pitch, 'ZYX'\);/);
  });
});
