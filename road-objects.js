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

  const marker = [];
  rings(marker, [[0, 0, 0, 0.29, 0.26], [0.23, 0, 0, 0.32, 0.3], [0.97, 0, 0, 0.22, 0.2]], 5, [142, 126, 181]);
  rings(marker, [[0.97, 0, 0, 0.22, 0.2], [1.22, 0, 0, 0.13, 0.13]], 5, pale);

  return new Map(Object.entries({ paint, microscope, trophy, steel, fish, marker }));
})();
