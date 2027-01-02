const roadObjects = (() => {
  const pale = [220, 216, 223];
  const slate = [96, 108, 133];
  const navy = [50, 52, 78];
  const cream = [249, 227, 189];
  const gold = [221, 156, 67];
  const orange = [210, 108, 78];

  function triangle(mesh, points, color, doubleSided = false) {
    const [a, b, c] = points;
    const u = b.map((value, axis) => value - a[axis]);
    const v = c.map((value, axis) => value - a[axis]);
    const normal = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const length = Math.hypot(...normal);
    if (!length) return;
    const light = (-0.36 * normal[0] + 0.72 * normal[1] - 0.58 * normal[2]) / length;
    const tone = 0.87 + 0.24 * light + ((mesh.length % 5) - 2) * 0.025;
    const rgb = color.map(channel => Math.min(255, Math.round(channel * tone)));
    mesh.push({ points, fill: `rgb(${rgb.join(', ')})`, doubleSided });
  }

  function rings(mesh, sections, sides, color, angle = 0, caps = true) {
    const rows = sections.map(([y, x, z, radiusX, radiusZ]) =>
      Array.from({ length: sides }, (_, side) => {
        const theta = angle + side / sides * Math.PI * 2;
        return [x + Math.cos(theta) * radiusX, y, z + Math.sin(theta) * radiusZ];
      })
    );
    for (let row = 0; row < rows.length - 1; row++) {
      const lower = rows[row];
      const upper = rows[row + 1];
      for (let side = 0; side < sides; side++) {
        const next = (side + 1) % sides;
        triangle(mesh, [lower[side], upper[side], upper[next]], color);
        triangle(mesh, [lower[side], upper[next], lower[next]], color);
      }
    }
    if (!caps) return;
    const first = rows[0];
    const last = rows.at(-1);
    const [bottomY, bottomX, bottomZ] = sections[0];
    const [topY, topX, topZ] = sections.at(-1);
    for (let side = 0; side < sides; side++) {
      const next = (side + 1) % sides;
      triangle(mesh, [[bottomX, bottomY, bottomZ], first[side], first[next]], color);
      triangle(mesh, [[topX, topY, topZ], last[next], last[side]], color);
    }
  }

  function block(mesh, x, y, z, width, height, depth, color) {
    const xRadius = width * Math.SQRT1_2;
    const zRadius = depth * Math.SQRT1_2;
    rings(mesh, [[y, x, z, xRadius, zRadius], [y + height, x, z, xRadius, zRadius]], 4, color, Math.PI / 4);
  }

  function panel(mesh, [a, b, c, d], color) {
    triangle(mesh, [a, b, c], color, true);
    triangle(mesh, [a, c, d], color, true);
  }

  const paint = [];
  block(paint, 0, 0, 0, 1.35, 0.15, 0.93, navy);
  block(paint, -0.46, 0.15, 0.17, 0.1, 0.73, 0.12, slate);
  block(paint, 0.46, 0.15, 0.17, 0.1, 0.73, 0.12, slate);
  block(paint, 0, 0.68, 0.12, 1.16, 0.11, 0.57, pale);
  const inks = [[215, 92, 138], [79, 152, 194], [239, 179, 64]];
  for (const [index, color] of inks.entries()) {
    const x = (index - 1) * 0.37;
    rings(paint, [[0.79, x, 0.05, 0.15, 0.16], [1.13, x, 0.05, 0.17, 0.17], [1.2, x, 0.05, 0.13, 0.14]], 6, color);
    rings(paint, [[0.57, x, 0.04, 0.026, 0.026], [0.75, x, 0.04, 0.035, 0.035]], 5, color);
  }
  rings(paint, [[0.15, 0, -0.2, 0.22, 0.19], [0.22, 0, -0.2, 0.24, 0.22]], 7, cream);

  const microscope = [];
  rings(microscope, [[0, 0, 0, 0.67, 0.42], [0.13, 0, 0, 0.64, 0.38]], 7, navy);
  rings(microscope, [[0.11, 0.32, 0.03, 0.15, 0.25], [0.55, 0.42, 0.03, 0.16, 0.24], [0.95, 0.29, 0.03, 0.17, 0.22], [1.16, 0.03, 0.03, 0.22, 0.21]], 6, pale);
  block(microscope, -0.21, 0.42, -0.045, 0.7, 0.11, 0.5, slate);
  block(microscope, -0.23, 0.53, -0.035, 0.36, 0.026, 0.22, [144, 204, 196]);
  rings(microscope, [[0.65, -0.24, -0.04, 0.087, 0.1], [0.86, -0.19, -0.035, 0.145, 0.14], [1.22, -0.007, -0.035, 0.17, 0.16], [1.35, 0.06, -0.035, 0.12, 0.12]], 7, slate);
  rings(microscope, [[1.33, 0.06, -0.035, 0.12, 0.12], [1.51, 0.14, -0.035, 0.12, 0.12], [1.55, 0.16, -0.035, 0.143, 0.145]], 7, navy);

  const sushi = [];
  block(sushi, 0, 0, 0, 1.46, 0.13, 0.88, slate);
  const toppings = [orange, [195, 80, 119]];
  for (const [index, color] of toppings.entries()) {
    const x = (index - 0.5) * 0.69;
    rings(sushi, [[0.13, x, 0, 0.26, 0.27], [0.31, x, 0, 0.3, 0.3], [0.48, x, 0, 0.23, 0.26]], 6, cream);
    rings(sushi, [[0.43, x, 0, 0.33, 0.27], [0.59, x, 0.06, 0.3, 0.27], [0.65, x, 0.07, 0.25, 0.22]], 6, color);
    panel(sushi, [[x - 0.22, 0.632, -0.037], [x - 0.09, 0.649, -0.09], [x + 0.23, 0.641, 0.103], [x + 0.16, 0.647, 0.147]], cream);
  }

  const trophy = [];
  rings(trophy, [[0, 0, 0, 0.46, 0.33], [0.16, 0, 0, 0.46, 0.33], [0.24, 0, 0, 0.35, 0.27]], 7, navy);
  rings(trophy, [[0.23, 0, 0, 0.26, 0.23], [0.32, 0, 0, 0.17, 0.15], [0.66, 0, 0, 0.13, 0.12]], 7, gold);
  rings(trophy, [[0.51, 0, 0, 0.14, 0.14], [0.72, 0, 0, 0.33, 0.27], [1, 0, 0, 0.45, 0.35], [1.3, 0, 0, 0.53, 0.36]], 8, gold, 0, false);
  for (const side of [-1, 1]) {
    rings(trophy, [[0.73, side * 0.28, 0, 0.055, 0.068], [0.83, side * 0.51, 0, 0.08, 0.08], [1.04, side * 0.67, 0, 0.085, 0.077], [1.21, side * 0.64, 0, 0.075, 0.075], [1.28, side * 0.48, 0, 0.077, 0.077]], 5, gold);
  }
  for (let side = 0; side < 8; side++) {
    const a = side / 8 * Math.PI * 2;
    const b = (side + 1) / 8 * Math.PI * 2;
    triangle(trophy, [[0, 1.275, 0], [0.48 * Math.cos(b), 1.3, 0.33 * Math.sin(b)], [0.48 * Math.cos(a), 1.3, 0.33 * Math.sin(a)]], [164, 105, 42]);
  }
  rings(trophy, [[1.28, 0, 0, 0.535, 0.365], [1.33, 0, 0, 0.535, 0.365]], 8, gold, 0, false);

  const magnifier = [];
  rings(magnifier, [[0, 0, 0, 0.53, 0.32], [0.13, 0, 0, 0.49, 0.29]], 7, slate);
  rings(magnifier, [[0.12, -0.35, 0.095, 0.1, 0.093], [0.58, -0.085, 0, 0.08, 0.08]], 6, navy);
  const glassPoint = (side, radius, depth) => {
    const angle = side * Math.PI * 2 / 10;
    return [0.16 + radius * Math.cos(angle), 0.92 + radius * Math.sin(angle), depth];
  };
  for (let side = 0; side < 10; side++) {
    const next = side + 1;
    const outer = glassPoint(side, 0.45, -0.15);
    const outerNext = glassPoint(next, 0.45, -0.15);
    const inner = glassPoint(side, 0.34, -0.15);
    const innerNext = glassPoint(next, 0.34, -0.15);
    panel(magnifier, [outer, outerNext, glassPoint(next, 0.45, 0.02), glassPoint(side, 0.45, 0.02)], gold);
    panel(magnifier, [outer, outerNext, innerNext, inner], gold);
    triangle(magnifier, [[0.16, 0.92, -0.09], glassPoint(side, 0.34, -0.09), glassPoint(next, 0.34, -0.09)], [156, 213, 224], true);
  }
  panel(magnifier, [[-0.04, 1.04, -0.16], [0.02, 1.17, -0.16], [0.25, 1.17, -0.16], [0.19, 1.13, -0.16]], [222, 244, 249]);

  const chat = [];
  rings(chat, [[0, 0, 0, 0.56, 0.37], [0.14, 0, 0, 0.53, 0.34]], 7, slate);
  block(chat, 0.13, 0.28, 0.14, 0.12, 0.32, 0.12, navy);
  block(chat, 0.24, 0.25, 0.16, 0.83, 0.47, 0.2, [92, 167, 191]);
  triangle(chat, [[0.44, 0.32, 0.05], [0.61, 0.32, 0.05], [0.61, 0.17, 0.05]], [92, 167, 191], true);
  block(chat, -0.28, 0.52, -0.11, 0.81, 0.52, 0.23, [77, 163, 126]);
  triangle(chat, [[-0.59, 0.59, -0.24], [-0.38, 0.59, -0.24], [-0.59, 0.38, -0.24]], [77, 163, 126], true);
  for (const x of [-0.49, -0.29, -0.09]) block(chat, x, 0.738, -0.245, 0.093, 0.085, 0.022, pale);

  const lectern = [];
  rings(lectern, [[0, 0, 0, 0.62, 0.43], [0.14, 0, 0, 0.59, 0.41]], 7, navy);
  rings(lectern, [[0.14, 0, 0.05, 0.34, 0.28], [0.9, 0, 0.03, 0.36, 0.3]], 4, slate, Math.PI / 4);
  block(lectern, 0, 0.85, 0.015, 0.88, 0.16, 0.63, [111, 95, 165]);
  block(lectern, -0.025, 1.015, -0.015, 0.47, 0.023, 0.31, pale);
  rings(lectern, [[1.01, -0.24, 0.19, 0.026, 0.028], [1.25, -0.23, 0.12, 0.025, 0.025], [1.34, -0.19, 0.025, 0.055, 0.048]], 5, navy);
  block(lectern, 0, 0.53, -0.18, 0.39, 0.17, 0.05, [170, 155, 214]);

  const steel = [];
  const scraps = [
    [-0.41, 0, -0.22, 0.42, 0.29, 0.26, 1.1, [107, 119, 137]],
    [0.24, 0.01, -0.15, 0.56, 0.36, 0.27, 0.42, [126, 140, 151]],
    [-0.06, 0.06, 0.28, 0.62, 0.38, 0.29, 0.1, [152, 165, 174]],
    [-0.35, 0.24, 0.09, 0.4, 0.3, 0.32, -0.3, [177, 182, 188]],
    [0.25, 0.31, 0.17, 0.38, 0.3, 0.41, 0.8, [121, 132, 151]],
    [0.01, 0.49, -0.1, 0.32, 0.27, 0.44, 0.32, [189, 178, 166]],
  ];
  for (const [x, y, z, radiusX, radiusZ, rise, turn, color] of scraps) {
    rings(steel, [[y, x, z, radiusX, radiusZ], [y + rise * 0.46, x + 0.08, z - 0.06, radiusX * 0.87, radiusZ * 0.76], [y + rise, x - 0.12, z + 0.08, radiusX * 0.55, radiusZ * 0.65]], 4, color, turn);
  }

  const book = [];
  rings(book, [[0, 0, 0, 0.59, 0.35], [0.14, 0, 0, 0.56, 0.31]], 7, navy);
  block(book, 0, 0.14, 0.1, 0.15, 0.25, 0.13, slate);
  for (const side of [-1, 1]) {
    const cover = [[0, 0.33, 0.14], [side * 0.67, 0.24, -0.14], [side * 0.67, 1.1, -0.14], [0, 1.25, 0.14]];
    const page = [[side * 0.025, 0.395, 0.115], [side * 0.59, 0.31, -0.165], [side * 0.59, 1.05, -0.165], [side * 0.025, 1.18, 0.115]];
    for (let edge = 0; edge < cover.length; edge++) {
      const next = (edge + 1) % cover.length;
      panel(book, [cover[edge], cover[next], page[next], page[edge]], [112, 86, 163]);
    }
    panel(book, page, cream);
    for (const y of [0.56, 0.69, 0.82, 0.95]) {
      panel(book, [[side * 0.1, y, 0.065], [side * 0.49, y - 0.075, -0.128], [side * 0.49, y - 0.051, -0.128], [side * 0.1, y + 0.024, 0.065]], slate);
    }
  }

  const fish = [];
  rings(fish, [[0, 0, 0, 0.51, 0.35], [0.13, 0, 0, 0.47, 0.32]], 7, [105, 91, 134]);
  rings(fish, [[0.13, 0.05, 0, 0.07, 0.07], [0.42, 0.05, 0, 0.047, 0.048]], 5, pale);
  const profile = [
    [-0.78, 0.72, 0.075, 0.08], [-0.55, 0.75, 0.25, 0.21],
    [-0.16, 0.77, 0.34, 0.3], [0.23, 0.73, 0.26, 0.23], [0.6, 0.66, 0.088, 0.073],
  ];
  const fishSides = 8;
  const fishRows = profile.map(([x, y, radiusY, radiusZ]) => Array.from({ length: fishSides }, (_, side) => {
    const angle = (side + 0.25) * Math.PI * 2 / fishSides;
    return [x, y + radiusY * Math.cos(angle), radiusZ * Math.sin(angle)];
  }));
  for (let row = 0; row < fishRows.length - 1; row++) {
    for (let side = 0; side < fishSides; side++) {
      const next = (side + 1) % fishSides;
      const color = (row + side) % 4 === 0 || (row === 1 && side > 4) ? orange : [239, 224, 211];
      const first = fishRows[row][side];
      const last = fishRows[row + 1][next];
      triangle(fish, [first, fishRows[row][next], last], color);
      triangle(fish, [first, last, fishRows[row + 1][side]], color);
    }
  }
  triangle(fish, [[0.55, 0.66, -0.065], [1.04, 1.05, 0.045], [0.87, 0.65, 0.04]], orange, true);
  triangle(fish, [[0.55, 0.66, -0.065], [0.87, 0.65, 0.04], [1.02, 0.26, 0.055]], orange, true);
  triangle(fish, [[-0.08, 1.01, 0], [0.27, 1.25, 0.025], [0.4, 0.92, 0]], orange, true);
  triangle(fish, [[-0.28, 0.65, -0.28], [0.1, 0.44, -0.46], [0.18, 0.61, -0.2]], orange, true);
  triangle(fish, [[-0.62, 0.8, -0.17], [-0.53, 0.87, -0.216], [-0.485, 0.8, -0.235]], navy, true);

  const watercolor = [];
  block(watercolor, 0, 0, 0, 1.43, 0.12, 0.78, navy);
  rings(watercolor, [[0.12, -0.14, 0.035, 0.49, 0.32], [0.22, -0.14, 0.035, 0.48, 0.31]], 8, cream);
  for (const [x, z, color] of [[-0.44, 0.02, orange], [-0.31, -0.14, gold], [-0.1, -0.17, slate], [0.1, -0.06, [93, 155, 123]]]) {
    rings(watercolor, [[0.214, x, z, 0.09, 0.074], [0.272, x, z, 0.073, 0.059]], 6, color);
  }
  rings(watercolor, [[0.12, 0.43, 0.14, 0.05, 0.05], [0.77, 0.27, 0.14, 0.045, 0.045]], 6, orange);
  rings(watercolor, [[0.76, 0.27, 0.14, 0.06, 0.06], [0.94, 0.23, 0.14, 0.082, 0.073], [1.08, 0.2, 0.14, 0.025, 0.025]], 6, slate);

  const microphone = [];
  rings(microphone, [[0, 0, 0, 0.51, 0.34], [0.13, 0, 0, 0.48, 0.32]], 7, navy);
  rings(microphone, [[0.13, -0.17, 0.07, 0.07, 0.072], [0.79, 0.1, 0, 0.076, 0.074], [0.99, 0.19, -0.03, 0.115, 0.12]], 7, slate);
  rings(microphone, [[0.88, 0.145, -0.02, 0.115, 0.12], [1.04, 0.21, -0.05, 0.19, 0.18], [1.21, 0.27, -0.08, 0.15, 0.14], [1.32, 0.29, -0.09, 0.07, 0.065]], 7, pale);

  const chorus = [-0.43, 0, 0.43].flatMap((position, index) => {
    const scale = index === 1 ? 0.88 : 0.67;
    const depth = index === 1 ? 0.15 : -0.15;
    return microphone.map(face => ({
      ...face,
      points: face.points.map(([x, y, z]) => [x * scale + position, y * scale, z * scale + depth]),
    }));
  });

  const campus = [];
  block(campus, 0, 0, 0, 1.5, 0.12, 0.85, slate);
  block(campus, 0, 0.12, 0.04, 1.34, 0.14, 0.62, pale);
  block(campus, 0, 0.26, 0.08, 1.17, 0.53, 0.46, [170, 113, 104]);
  block(campus, 0, 0.25, -0.16, 0.25, 0.36, 0.06, navy);
  block(campus, 0, 0.78, 0.04, 0.49, 0.31, 0.39, [170, 113, 104]);
  rings(campus, [[1.09, 0, 0.04, 0.39, 0.31], [1.29, 0, 0.04, 0.055, 0.053]], 4, slate, Math.PI / 4);
  for (const x of [-0.4, 0.4]) block(campus, x, 0.47, -0.17, 0.15, 0.18, 0.055, cream);

  const terminal = [];
  rings(terminal, [[0, 0, 0, 0.59, 0.37], [0.14, 0, 0, 0.56, 0.36]], 7, slate);
  block(terminal, 0, 0.14, 0.09, 1.35, 0.14, 0.74, navy);
  block(terminal, 0, 0.28, 0.28, 1.22, 0.79, 0.14, navy);
  block(terminal, 0, 0.38, 0.2, 1.06, 0.58, 0.06, [66, 126, 178]);
  for (const [y, w] of [[0.79, 0.63], [0.65, 0.32], [0.51, 0.5]]) {
    block(terminal, -0.37 + w / 2, y, 0.159, w, 0.032, 0.023, pale);
  }

  const heritage = [];
  block(heritage, 0, 0, 0, 1.4, 0.12, 0.85, slate);
  block(heritage, 0, 0.12, 0.03, 1.26, 0.12, 0.72, cream);
  for (const x of [-0.43, -0.145, 0.145, 0.43]) {
    rings(heritage, [[0.24, x, -0.085, 0.081, 0.085], [0.81, x, -0.085, 0.078, 0.074]], 6, pale);
  }
  block(heritage, 0, 0.8, 0.02, 1.27, 0.13, 0.62, pale);
  rings(heritage, [[0.93, 0, 0.02, 0.99, 0.45], [1.2, 0, 0.02, 0.06, 0.27]], 4, gold, Math.PI / 4);

  const statistics = [];
  block(statistics, 0, 0, 0, 1.38, 0.14, 0.76, navy);
  for (const [x, height, color] of [[-0.42, 0.39, slate], [0, 0.73, [90, 142, 191]], [0.42, 1.14, gold]]) {
    block(statistics, x, 0.14, 0.04, 0.31, height, 0.38, color);
  }

  const finishLine = [];
  block(finishLine, 0, 0, 0, 1.48, 0.11, 0.74, slate);
  for (const side of [-1, 1]) block(finishLine, side * 0.59, 0.11, 0.055, 0.125, 1.12, 0.19, navy);
  block(finishLine, 0, 0.94, 0.045, 1.3, 0.29, 0.15, pale);
  for (let column = 0; column < 7; column++) {
    const x = (column - 3) * 0.16;
    const y = column % 2 === 0 ? 1.025 : 0.963;
    block(finishLine, x, y, -0.04, 0.16, 0.066, 0.023, [141, 107, 173]);
  }

  const cradle = [];
  const pink = [214, 148, 163];
  for (const z of [-0.26, 0.26]) {
    block(cradle, 0, 0, z, 1.03, 0.1, 0.1, gold);
    block(cradle, 0, 0.1, z, 0.63, 0.18, 0.12, gold);
  }
  rings(cradle, [[0.24, 0, 0, 0.46, 0.29], [0.48, 0, 0, 0.69, 0.39]], 8, cream);
  rings(cradle, [[0.45, 0, 0, 0.65, 0.37], [0.51, 0, 0, 0.69, 0.39]], 8, gold);
  rings(cradle, [[0.5, -0.14, 0, 0.39, 0.28], [0.62, -0.16, 0, 0.32, 0.22]], 8, pink);
  rings(cradle, [[0.5, 0.3, 0, 0.16, 0.16], [0.67, 0.31, 0, 0.18, 0.18], [0.74, 0.31, 0, 0.11, 0.12]], 8, [239, 193, 156]);

  const oboe = [];
  block(oboe, 0, 0, 0, 0.85, 0.1, 0.54, slate);
  rings(oboe, [[0.1, -0.29, 0, 0.17, 0.17], [0.27, -0.23, 0, 0.095, 0.09],
    [0.48, -0.15, 0, 0.083, 0.078], [1.35, 0.19, 0, 0.06, 0.055]], 8, navy);
  rings(oboe, [[1.32, 0.18, 0, 0.035, 0.035], [1.55, 0.27, 0, 0.037, 0.022]], 6, cream);
  for (const y of [0.38, 0.54, 0.7, 0.86, 1.02, 1.18]) {
    const x = -0.29 + (y - 0.1) * 0.384;
    block(oboe, x, y, -0.081, 0.105, 0.046, 0.039, pale);
  }

  const dormitory = [];
  const brick = [170, 102, 71];
  block(dormitory, 0, 0, 0, 1.52, 0.12, 0.85, slate);
  block(dormitory, -0.12, 0.12, 0.04, 1.21, 0.86, 0.61, brick);
  block(dormitory, -0.19, 0.98, 0.12, 0.76, 0.22, 0.47, brick);
  block(dormitory, 0.58, 0.12, 0.08, 0.23, 0.96, 0.61, cream);
  for (const y of [0.35, 0.67]) {
    block(dormitory, -0.09, y, -0.29, 1.16, 0.055, 0.11, pale);
    for (const x of [-0.46, -0.12, 0.22]) block(dormitory, x, y + 0.065, -0.274, 0.19, 0.14, 0.045, slate);
  }

  const wedding = [];
  const skin = [235, 192, 154];
  const silk = [247, 238, 220];
  const red = [181, 69, 78];
  rings(wedding, [[0, -0.38, 0, 0.32, 0.2], [0.73, -0.38, 0, 0.21, 0.15]], 8, slate);
  for (const x of [-0.54, -0.38, -0.22]) {
    triangle(wedding, [[x, 0.035, -0.183], [x + 0.033, 0.035, -0.183], [-0.38, 0.68, -0.154]], navy, true);
  }
  rings(wedding, [[0.55, -0.38, 0, 0.28, 0.19], [0.99, -0.38, 0, 0.31, 0.18], [1.12, -0.38, 0, 0.17, 0.13]], 8, navy);
  triangle(wedding, [[-0.53, 1.085, -0.12], [-0.22, 1.085, -0.12], [-0.36, 0.74, -0.198]], silk, true);
  rings(wedding, [[1.09, -0.38, 0, 0.096, 0.1], [1.3, -0.38, 0, 0.155, 0.14], [1.46, -0.38, 0.02, 0.116, 0.112]], 8, skin);
  rings(wedding, [[1.35, -0.38, 0.03, 0.155, 0.122], [1.46, -0.38, 0.023, 0.14, 0.12], [1.52, -0.38, 0.01, 0.086, 0.079]], 8, navy);

  rings(wedding, [[0, 0.39, 0.02, 0.36, 0.25], [0.1, 0.39, 0.01, 0.36, 0.25]], 8, red);
  rings(wedding, [[0.065, 0.39, 0.01, 0.35, 0.24], [0.72, 0.39, 0, 0.22, 0.16],
    [0.96, 0.39, 0, 0.28, 0.17], [1.08, 0.38, 0, 0.17, 0.13]], 8, silk);
  triangle(wedding, [[0.21, 1.04, -0.126], [0.53, 1.04, -0.126], [0.35, 0.71, -0.167]], red, true);
  block(wedding, 0.43, 0.57, 0.16, 0.34, 0.23, 0.16, cream);
  rings(wedding, [[1.07, 0.38, 0.035, 0.21, 0.152], [1.35, 0.38, 0.025, 0.235, 0.182],
    [1.51, 0.38, 0.015, 0.17, 0.13], [1.56, 0.38, 0.01, 0.08, 0.067]], 8, silk);
  rings(wedding, [[1.095, 0.38, -0.139, 0.081, 0.045], [1.24, 0.38, -0.14, 0.118, 0.055],
    [1.37, 0.38, -0.144, 0.072, 0.032]], 8, skin);

  const marker = [];
  rings(marker, [[0, 0, 0, 0.29, 0.26], [0.23, 0, 0, 0.32, 0.3], [0.97, 0, 0, 0.22, 0.2]], 5, [142, 126, 181]);
  rings(marker, [[0.97, 0, 0, 0.22, 0.2], [1.22, 0, 0, 0.13, 0.13]], 5, pale);

  function tree(leaves, tips) {
    const mesh = [];
    block(mesh, 0, 0, 0, 0.12, 0.68, 0.12, [137, 113, 93]);
    rings(mesh, [[0.48, 0, 0, 0.26, 0.28], [0.79, -0.03, 0, 0.59, 0.47],
      [1.27, 0.06, 0.035, 0.40, 0.39], [1.66, -0.08, 0.05, 0.06, 0.07]], 6, leaves);
    rings(mesh, [[0.65, 0.3, 0.09, 0.22, 0.16], [0.93, 0.39, 0.11, 0.36, 0.31],
      [1.29, 0.31, 0.12, 0.05, 0.06]], 5, tips);
    return mesh;
  }

  const woodland = tree([139, 162, 121], [160, 176, 129]);
  const cherry = tree([217, 167, 173], [231, 191, 191]);
  const cedar = [];
  block(cedar, 0, 0, 0, 0.1, 0.61, 0.1, [128, 113, 96]);
  for (const [y, radius] of [[0.34, 0.51], [0.74, 0.43], [1.14, 0.3]]) {
    rings(cedar, [[y, 0, 0, radius, radius], [y + 0.79, 0.02, 0.04, 0.025, 0.025]], 6, [119, 151, 131]);
  }

  const farmhouse = [];
  block(farmhouse, 0, 0, 0, 1.26, 0.64, 0.91, [206, 186, 158]);
  rings(farmhouse, [[0.63, 0, 0, 1.0, 0.76], [1.06, 0, 0, 0.53, 0.02]], 4, [129, 125, 129], Math.PI / 4);
  block(farmhouse, 0.24, 0, -0.45, 0.24, 0.41, 0.04, [130, 114, 104]);
  block(farmhouse, -0.24, 0.26, -0.45, 0.29, 0.22, 0.04, [149, 169, 164]);

  function building(width, floors, wall, glazing) {
    const mesh = [];
    const floorHeight = 0.45;
    const height = floors * floorHeight;
    block(mesh, 0, 0, 0, width, height, 1.1, wall);
    block(mesh, 0, height, 0, width + 0.075, 0.13, 1.16, wall);
    block(mesh, width * 0.18, height + 0.13, 0.16, width * 0.33, 0.22, 0.45, wall);
    for (let floor = 0; floor < floors; floor++) {
      const y = 0.17 + floor * floorHeight;
      const z = -0.552;
      panel(mesh, [[width * -0.34, y, z], [width * 0.34, y, z],
        [width * 0.34, y + 0.16, z], [width * -0.34, y + 0.16, z]], glazing);
    }
    return mesh;
  }

  const townhouse = building(1.52, 2, [210, 191, 169], [154, 159, 150]);
  const apartment = building(1.36, 4, [190, 181, 179], [155, 161, 169]);
  const office = building(1.13, 7, [171, 183, 193], [137, 158, 179]);
  const tower = building(1.29, 9, [177, 176, 195], [146, 152, 176]);

  const torii = [];
  const vermilion = [177, 107, 94];
  for (const x of [-0.48, 0.48]) {
    block(torii, x, 0, 0, 0.17, 0.14, 0.2, slate);
    rings(torii, [[0.13, x, 0, 0.092, 0.092], [1.3, x * 0.92, 0, 0.071, 0.071]], 7, vermilion);
  }
  block(torii, 0, 0.99, 0, 1.18, 0.1, 0.13, vermilion);
  block(torii, 0, 1.25, 0, 1.42, 0.13, 0.21, vermilion);
  block(torii, 0, 1.38, 0, 1.56, 0.08, 0.25, [116, 101, 111]);

  const schoolBus = [];
  const busGreen = [97, 153, 145];
  const busGlass = [129, 170, 179];
  for (const x of [-0.365, 0.365]) {
    for (const z of [-0.46, 0.46]) block(schoolBus, x, 0, z, 0.15, 0.26, 0.25, navy);
  }
  block(schoolBus, 0, 0.13, 0, 0.79, 0.27, 1.49, busGreen);
  block(schoolBus, 0, 0.40, 0.035, 0.76, 0.39, 1.42, cream);
  block(schoolBus, 0, 0.77, 0.035, 0.79, 0.075, 1.45, pale);
  block(schoolBus, 0, 0.49, -0.686, 0.64, 0.20, 0.035, busGlass);
  for (const x of [-0.38, 0.38]) {
    for (const z of [-0.4, 0.02, 0.44]) block(schoolBus, x, 0.49, z, 0.028, 0.19, 0.32, busGlass);
  }
  for (const x of [-0.28, 0.28]) block(schoolBus, x, 0.265, -0.757, 0.12, 0.075, 0.043, cream);

  const busStop = [];
  block(busStop, -0.38, 0, 0, 0.06, 1.14, 0.06, slate);
  rings(busStop, [[0.91, -0.38, 0, 0.16, 0.06], [1.19, -0.38, 0, 0.17, 0.06]], 8, busGreen);
  for (const x of [-0.03, 0.55]) block(busStop, x, 0, 0, 0.075, 0.34, 0.16, slate);
  block(busStop, 0.26, 0.33, 0, 0.71, 0.09, 0.29, [167, 131, 98]);

  const tennis = [];
  const racketPoint = (x, y, z) => [0.12 + x * 0.32 + y * 0.085, 0.98 + y * 0.43, z];
  rings(tennis, [[0, -0.23, 0, 0.078, 0.066], [0.29, -0.15, 0, 0.061, 0.061]], 6, navy);
  rings(tennis, [[0.26, -0.16, 0, 0.035, 0.03], [0.64, 0.027, 0, 0.055, 0.03]], 6, busGreen);
  for (let side = 0; side < 12; side++) {
    const angle = side * Math.PI / 6;
    const next = (side + 1) * Math.PI / 6;
    panel(tennis, [racketPoint(Math.cos(angle), Math.sin(angle), -0.01),
      racketPoint(Math.cos(next), Math.sin(next), -0.01),
      racketPoint(Math.cos(next) * 0.84, Math.sin(next) * 0.86, -0.01),
      racketPoint(Math.cos(angle) * 0.84, Math.sin(angle) * 0.86, -0.01)], busGreen);
  }
  for (const offset of [-0.54, -0.27, 0, 0.27, 0.54]) {
    const span = Math.sqrt(0.84 ** 2 - offset ** 2);
    panel(tennis, [racketPoint(offset, -span, 0), racketPoint(offset + 0.025, -span, 0),
      racketPoint(offset + 0.025, span, 0), racketPoint(offset, span, 0)], cream);
    panel(tennis, [racketPoint(-span, offset, 0), racketPoint(span, offset, 0),
      racketPoint(span, offset + 0.023, 0), racketPoint(-span, offset + 0.023, 0)], cream);
  }
  rings(tennis, [[0, 0.45, -0.16, 0.05, 0.05], [0.12, 0.45, -0.16, 0.12, 0.12],
    [0.23, 0.45, -0.16, 0.045, 0.045]], 8, [238, 231, 212]);

  const application = [];
  block(application, 0, 0, 0, 1.21, 0.12, 0.62, slate);
  block(application, 0, 0.12, 0.06, 0.96, 1.13, 0.16, [146, 158, 178]);
  block(application, 0, 0.19, -0.033, 0.82, 0.99, 0.048, [249, 239, 220]);
  block(application, 0, 1.12, -0.07, 0.36, 0.16, 0.09, navy);
  for (const [y, width] of [[0.92, 0.48], [0.76, 0.61], [0.61, 0.54]]) {
    block(application, -0.30 + width / 2, y, -0.065, width, 0.043, 0.025, slate);
  }
  panel(application, [[0.05, 0.46, -0.064], [0.11, 0.5, -0.064], [0.35, 0.26, -0.064], [0.29, 0.22, -0.064]], orange);
  panel(application, [[0.29, 0.5, -0.067], [0.35, 0.46, -0.067], [0.11, 0.22, -0.067], [0.05, 0.26, -0.067]], orange);

  return new Map(Object.entries({
    watercolor, book, microphone, campus, paint, microscope, sushi, terminal, heritage, trophy,
    magnifier, chat, statistics, finishLine, lectern, steel, chorus, fish, cradle, oboe, dormitory, wedding, marker,
    woodland, cherry, cedar, farmhouse, townhouse, apartment, office, tower, torii, schoolBus, busStop, tennis, application,
  }));
})();
