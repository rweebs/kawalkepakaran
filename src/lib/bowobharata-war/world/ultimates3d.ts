// The ultimates' light in the scene: the Brahmastra's fan ahead of the chariot and the Chakra's ring round it, and while the
// Chakra winds up a glow of the layer's own beside Krishna's prabha. Each one's opacity is its light in the engine's state
// (eased over at least 0.6 s) shaped by `shapeLight`: held well under 1 and slow off dark, so the additive light neither
// saturates under the tone mapping nor leaps to half its brightness in the first frames. The fan's own colours fall to black
// at its point, its far edge and its sides, so it reads as light and what it clears shows through it. The fan keeps the yaw
// it was fired along and its point stays on the chariot: left where it fired, a chariot that drives on (on touch it always
// does) carries the camera inside the wedge within half a second, and the sheet seen from above washes the lower half of
// the frame whatever its colours are. The ring turns slowly. The prabha's own materials are never written: the chariot's
// update rewrites them after the frame listeners run.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { groundHeight } from '../../bowobharata/stage-math';
import { fxLayer, glowSprite } from '../../bowobharata/scene/effects';
import { HULL } from '../../bowobharata-game/collide';
import { disposeGroup } from '../../bowobharata-game/world/dispose';
import { WAR } from '../tuning';
import type { SceneGame, WarLayer } from './types';

/** How fast the Chakra's ring turns (rev/s): well under the 0.5 rev/s it may never pass. */
export const RING_TURN = 0.25;
/** The fan rises from `lift` m over the ground under the chariot to `rise` m more at its far edge. */
export const FAN = { lift: 1.2, rise: 6, inner: 0.6, color: '#ffd98a' } as const;
/**
 * The ring: a tube round the chariot `lift` m over the ground, with `teeth` points `tooth` m long outward so its turn shows.
 * Its teeth pass any fixed point teeth × RING_TURN times a second: 2, the comfort rule's bound.
 */
export const RING = { tube: 0.22, lift: 1.4, teeth: 8, tooth: 0.8, color: '#9ec8ff' } as const;
const GLOW = { color: '#ffe6a0', size: 3.2 } as const;
/**
 * What is seen of a light: opacity = peak × light^power. The peak keeps the additive glow from saturating to a flat white;
 * the power keeps the lit region from reaching half its brightness in the light's first tenth of a second.
 */
export const LIGHT = { peak: 0.45, power: 2 } as const;
/** The opacity of a light (0 to 1, anything else held to it): 0 at 0, rising with it, LIGHT.peak at 1. */
export function shapeLight(light: number): number {
  const x = light > 0 ? (light < 1 ? light : 1) : 0;
  return LIGHT.peak * x ** LIGHT.power;
}
/** The fan's rows from its point to its far edge, and its columns across the arc. */
const FAN_ROWS = 6;
const FAN_COLS = 32;
/** The longest step of scene time one sync turns the ring by (s), so a long gap between syncs cannot jump it. */
const MAX_STEP = 0.1;

/**
 * A fan along +x with its point at the origin: the Brahmastra's arc (WAR's arcDeg and range), sloping up as it widens. Its
 * vertex colours are its brightness: full in its middle row in the middle of the arc, falling smoothly to black at its
 * point (where the chariot stands), at the far edge and at both sides (additive, so black adds no light and no sort is
 * needed).
 */
function fanGeo(): THREE.BufferGeometry {
  const arc = (WAR.brahmastra.arcDeg * Math.PI) / 180;
  // A cylinder's side runs from +z (theta 0) toward +x; this one is open and wedge-shaped, its middle turned onto +x.
  const geo = new THREE.CylinderGeometry(WAR.brahmastra.range, FAN.inner, FAN.rise, FAN_COLS, FAN_ROWS, true, -arc / 2, arc);
  // Its vertices row by row from the top (the far edge, row 0) to the bottom (the point), FAN_COLS + 1 to a row.
  const n = geo.getAttribute('position').count;
  const rgb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / (FAN_COLS + 1));
    const col = i % (FAN_COLS + 1);
    const near = row / FAN_ROWS;
    const across = Math.sin((Math.PI * col) / FAN_COLS);
    const v = Math.sin(Math.PI * near) * across;
    rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
  return geo.translate(0, FAN.rise / 2, 0).rotateY(Math.PI / 2);
}

/** A flat ring of the Chakra's radius round the origin, with teeth pointing outward. */
function ringGeo(): THREE.BufferGeometry {
  const r = WAR.chakra.radius;
  const parts: THREE.BufferGeometry[] = [new THREE.TorusGeometry(r, RING.tube, 6, 160).rotateX(Math.PI / 2)];
  for (let i = 0; i < RING.teeth; i++) {
    parts.push(new THREE.ConeGeometry(0.3, RING.tooth, 4).rotateZ(-Math.PI / 2).translate(r + RING.tooth / 2, 0, 0).rotateY((i / RING.teeth) * Math.PI * 2));
  }
  const merged = mergeGeometries(parts)!;
  for (const p of parts) p.dispose();
  return merged;
}

/** An additive glow material: its colour times its opacity is its light; fog off so it reads from afar. */
const glowMat = (color: string, vertexColors = false) =>
  new THREE.MeshBasicMaterial({ color, vertexColors, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });

/**
 * Adds `brahmastra-light` and `chakra-ring` to the game's root under a `war-ultimates` group, on FX_LAYER, and `chakra-glow`
 * beside the object named `prabha` in Krishna's group on the game's chariot (none when there is no such prabha).
 */
export function createUltimates(game: SceneGame): WarLayer {
  const group = new THREE.Group();
  group.name = 'war-ultimates';
  game.root.add(group);
  const fanMat = glowMat(FAN.color, true);
  const fan = fxLayer(new THREE.Mesh(fanGeo(), fanMat));
  fan.name = 'brahmastra-light';
  const ringMat = glowMat(RING.color);
  const ring = fxLayer(new THREE.Mesh(ringGeo(), ringMat));
  ring.name = 'chakra-ring';
  for (const m of [fan, ring]) {
    m.visible = false;
    m.frustumCulled = false;
    m.renderOrder = 1;
    group.add(m);
  }

  const prabha = game.chariot.root.getObjectByName('krishna')?.getObjectByName('prabha');
  const glow = prabha?.parent ? glowSprite(game.textures.glow, GLOW.color, GLOW.size, 0) : null;
  if (glow && prabha?.parent) {
    glow.name = 'chakra-glow';
    glow.visible = false;
    glow.position.copy(prabha.position);
    prabha.parent.add(glow);
  }

  let turn = 0;
  let lastTime = NaN;
  let disposed = false;

  return {
    sync(s, time) {
      const b = s.brahmastra;
      fanMat.opacity = shapeLight(b.light);
      fan.visible = b.light > 0;
      fan.position.set(s.car.x, groundHeight(s.car.x, s.car.z) + FAN.lift, s.car.z);
      fan.rotation.y = b.yaw;

      const c = s.chakra;
      const dt = time >= lastTime ? Math.min(time - lastTime, MAX_STEP) : 0;
      lastTime = time;
      turn = (turn + dt * RING_TURN * Math.PI * 2) % (Math.PI * 2);
      // Round the hull's middle, where the engine measures the Chakra's reach from.
      const x = s.car.x + Math.cos(s.car.yaw) * HULL.offsets[1];
      const z = s.car.z - Math.sin(s.car.yaw) * HULL.offsets[1];
      ring.position.set(x, groundHeight(x, z) + RING.lift, z);
      ring.rotation.y = turn;
      ringMat.opacity = shapeLight(c.light);
      ring.visible = c.light > 0;
      if (glow) {
        glow.material.opacity = shapeLight(c.light);
        glow.visible = c.light > 0;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeGroup(group);
      group.removeFromParent();
      if (glow) {
        glow.removeFromParent();
        glow.material.dispose();
      }
    },
  };
}
