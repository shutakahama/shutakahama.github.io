function createRoadScenery(centerOfRoad, cues, end) {
  const campus = cues.find(cue => cue.kind === 'campus')?.z ?? end * 0.34;
  const city = Math.max(campus, cues.find(cue => cue.kind === 'city')?.z ?? end * 0.62);
  const coastlines = cues.filter(cue => cue.kind === 'coast');
  const shrineGrounds = cues.filter(cue => cue.kind === 'shrine');
  const fieldSpacing = 7;
  const sides = [-1, 1];
  const fields = ['#b2c38f', '#c8ce9c', '#a4bab0', '#b8c9a4'];
  const plantings = ['#9bad7e', '#b1bc89', '#89a991', '#a0b791'];
  const hills = [
    [[-0.1, 0.19], [0.07, 0.48], [0.19, 0.83], [0.29, 0.46], [0.42, 0.72], [0.54, 0.34],
      [0.67, 0.64], [0.80, 0.96], [0.95, 0.48], [1.12, 0.69]],
    [[-0.13, 0.42], [0.02, 0.68], [0.17, 0.33], [0.25, 0.48], [0.38, 0.15], [0.50, 0.45],
      [0.62, 0.25], [0.75, 0.48], [0.87, 0.29], [1.03, 0.55], [1.12, 0.21]],
  ];
  const places = [];

  function mixAt(z, from, to) {
    const t = Math.max(0, Math.min(1, (z - from) / (to - from)));
    return t * t * (3 - 2 * t);
  }

  function coastAt(z) {
    return coastlines.reduce((water, shore) =>
      Math.max(water, 1 - mixAt(Math.abs(z - shore.z), 6.5, 22)), 0);
  }

  function random(index, salt) {
    const value = Math.sin(index * 71.367 + salt * 93.733) * 27931.432;
    return value - Math.floor(value);
  }

  function add(name, z, offset, scale, yaw) {
    places.push({ mesh: roadObjects.get(name), z, x: centerOfRoad(z) + offset, scale, yaw, roadside: true });
  }

  for (let zone = 0; zone * fieldSpacing < end + 55; zone++) {
    const start = zone * fieldSpacing;
    for (const side of sides) {
      const seed = zone * 2 + (side === 1 ? 1 : 0);
      const z = start + 1.5 + random(seed, 1) * 3.9;
      if (side === 1 && coastAt(z) > 0.52) continue;
      const development = mixAt(z, campus - 24, city + 5);
      const choice = random(seed, 2);
      const yaw = (random(seed, 3) - 0.5) * 0.65;
      const besideShrine = side === 1 && shrineGrounds.some(shrine => Math.abs(z - shrine.z) < 4.6);
      if (choice < development * 0.94 && !besideShrine) {
        const cityFrontage = seed % 3 === 0 ? 'townhouse' : 'apartment';
        const nearBuilding = development < 0.57 ? 'farmhouse' : cityFrontage;
        add(nearBuilding, z, side * (2.95 + random(seed, 4) * 1.75), 0.91 + random(seed, 5) * 0.33, yaw);
        if (development > 0.62) {
          const distantBuilding = seed % 3 === 0 ? 'tower' : 'office';
          add(distantBuilding, z + 2.7, side * (6.1 + random(seed, 6) * 3.5), 0.98 + random(seed, 7) * 0.62, yaw);
          if (seed % 3 !== 1) {
            add('tower', z + 9.3, side * (11.7 + random(seed, 5) * 4.2), 1.35 + random(seed, 8) * 0.68, yaw);
          }
        }
      } else if (random(seed, 5) < 0.78) {
        const variety = random(seed, 6) < 0.38 ? 'cedar' : 'woodland';
        add(variety, z, side * (2.65 + random(seed, 7) * 3.4), 0.68 + random(seed, 8) * 0.57, yaw);
        if (development < 0.4) {
          add(variety, z + 1.25, side * (6.9 + random(seed, 4) * 3), 0.96 + random(seed, 9) * 0.55, yaw);
        }
      }
    }
  }

  for (const { kind, z } of cues) {
    if (kind === 'commute') add('busStop', z + 0.8, -2.15, 0.9, 0.08);
    if (kind === 'cherry') {
      add('cherry', z + 0.7, -2.35, 1.15, 0.14);
      add('cherry', z + 2.7, 2.65, 0.95, -0.18);
    }
    if (kind === 'shrine') {
      add('torii', z + 1, 2.23, 1.03, -0.19);
      add('cedar', z + 2.1, 3.6, 1.18, 0.06);
    }
  }

  function polygon(context, points, color) {
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length; index++) context.lineTo(points[index].x, points[index].y);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  }

  function drawHills(context, camera, width, height, horizon) {
    const cityView = mixAt(camera, campus - 3, city + 15);
    const rise = Math.min(height * 0.137, width * 0.19) * (1 - 0.54 * cityView);
    const baseY = horizon + rise * 0.34;
    context.globalAlpha = 1 - 0.52 * cityView;
    for (const [index, ridge] of hills.entries()) {
      const drift = Math.sin(camera * (0.032 + index * 0.018)) * width * (0.026 + index * 0.019);
      const peaks = ridge.map(([x, y]) => ({ x: x * width + drift, y: baseY - y * rise }));
      polygon(context, [...peaks, { x: peaks.at(-1).x, y: baseY }, { x: peaks[0].x, y: baseY }],
        index === 0 ? '#cad8d3' : '#b5c8bd');
      for (let peak = 1; peak < peaks.length - 1; peak += 2) {
        const tip = peaks[peak];
        polygon(context, [tip, peaks[peak + 1], { x: tip.x + width * 0.055, y: baseY }, { x: tip.x - 0.013 * width, y: baseY }],
          index === 0 ? '#c0d0cb' : '#abc1b2');
      }
    }
    context.globalAlpha = 1;
  }

  function drawGround(context, camera, near, halfRoad, project, width, height, horizon) {
    drawHills(context, camera, width, height, horizon);
    const atmosphere = context.createLinearGradient(0, horizon, 0, height);
    const urban = mixAt(camera, campus - 3, city + 15);
    atmosphere.addColorStop(0, 'rgba(239, 235, 222, 0)');
    atmosphere.addColorStop(0.065, '#e0e3d2');
    atmosphere.addColorStop(1, `rgb(${211 + 8 * urban}, ${220 - 7 * urban}, ${189 + 16 * urban})`);
    context.fillStyle = atmosphere;
    context.fillRect(0, horizon, width, height - horizon);

    const first = Math.floor((camera + near) / fieldSpacing);
    const last = first + 12;
    for (let field = last; field >= first; field--) {
      const start = field * fieldSpacing;
      const end = start + fieldSpacing;
      const development = mixAt(start, campus - 24, city + 5);
      const fog = 1 - mixAt(start - camera, 12, 92);
      const coast = coastAt(start + fieldSpacing / 2);
      for (const side of sides) {
        const tile = (z0, z1, inner, outer, color) => {
          const front = Math.max(z0, camera + near);
          if (front >= z1) return;
          const a = centerOfRoad(front);
          const b = centerOfRoad(z1);
          polygon(context, [project(a + side * inner, 0, front), project(a + side * outer, 0, front),
            project(b + side * outer, 0, z1), project(b + side * inner, 0, z1)], color);
        };

        if (development < 1) {
          const variant = Math.floor(random(field, side + 9) * fields.length);
          context.globalAlpha = fog * (1 - development * 0.94);
          tile(start, end, halfRoad + 0.18, 1.98, '#b6c39a');
          tile(start + 0.22, end - 0.24, 2.1, 9.4, fields[variant]);
          tile(start + 0.22, end - 0.24, 9.7, 15.3, fields[(variant + 2) % fields.length]);
          for (let row = 0; row < 6; row++) {
            const offset = 2.48 + row * 1.07;
            tile(start + 0.58, end - 0.58, offset, offset + 0.14, plantings[variant]);
          }
          if (side === 1 && variant === 2) {
            tile(start, end, 1.78, 2.05, '#a0bdb8');
          }
        }
        if (development > 0) {
          context.globalAlpha = fog * development;
          tile(start, end, halfRoad + 0.02, halfRoad + 0.7, '#eae4da');
          tile(start + 0.18, end - 0.22, halfRoad + 0.75, 11.2, '#d5d0c9');
          tile(start + 0.34, end - 0.36, 2.7, 6.8, '#dad6ce');
        }
        if (side === 1 && coast > 0) {
          context.globalAlpha = fog * coast;
          tile(start, end, 2.28, 3.09, '#dbd4ae');
          tile(start, end, 3.09, 11, '#a2c6ca');
          tile(start, end, 11, 64, '#90b7c5');
          tile(start + 1.6, start + 1.85, 3.38, 8.9, '#c1d8d7');
          tile(start + 3.27, start + 3.58, 7.6, 14.9, '#afcdd2');
        }
      }
    }
    context.globalAlpha = 1;
  }

  return { drawGround, places };
}
