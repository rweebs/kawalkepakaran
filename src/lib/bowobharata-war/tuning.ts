// The war mode's numbers: metres, seconds, metres per second and hit points. These are starting values; playtest may
// change the numbers but never the names, which later modules read. The case game's DRIVE and CHASE still drive the
// chariot and its camera.
export const WAR = {
  player: { hp: 100, hitGrace: 0.4 },
  gandiva: { reload: 0.35, speed: 70, gravity: 9.8, life: 2.5, from: { up: 2.65, ahead: -0.07 } }, // from: Arjuna's bow hand at aim yaw 0
  snap: { coneDeg: 12 /* half-angle: ±12° of the aim yaw */, range: 80 },
  units: {
    foot: { hp: 1, speed: 2.4, reach: 4, damage: 4, every: 1.6 },
    archer: { hp: 1, speed: 2.0, reach: 38, damage: 5, every: 3.2, telegraph: 1.0 },
    shield: { hp: 2, speed: 1.6, reach: 4, damage: 4, every: 1.8 },
    keepOff: 3,           // m from any hull circle
    fall: 0.6, fade: 0.9, // fall + fade = 1.5 s
    cap: { desktop: 400, mobile: 220 },
  },
  enemyArrow: { speed: 32, gravity: 9.8, hitR: 1.6, life: 3 },
  vijaya: { damage: 6 },
  brahmastra: { full: 40, arcDeg: 70 /* full width: ±35° of the aim yaw */, range: 60, bossDamage: 0.35, ease: 0.8 },
  chakra: { windup: 1.6, radius: 22, bossDamage: 0.25, ease: 0.8 },
  waves: { every: 25, sizes: [30, 40, 50, 60] },
  score: { unit: 10, boss: 500, hpPoint: 2 },
  dice: { tumble: 1.4 /* s: one throw, eased */, stake: 0.6 /* s: a staked token dims */ },
} as const;
