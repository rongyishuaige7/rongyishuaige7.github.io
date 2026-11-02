// Isometric desk geometry, shared with the profile README hero (rongyishuaige7/scripts/render-svg.py).
// Desk space: x runs to the lower right, y to the lower left, z up. A box shows its y-max face (left),
// its x-max face (right) and its top; a plane maps flat 2D drawing onto one face, so labels, traces
// and the capture sit on the objects instead of floating over them.
export type Point3 = [number, number, number];
export type Face = "left" | "right" | "top";

const COS = Math.cos(Math.PI / 6);

/** Fixed places without trailing zeros, printed the same way as the README renderer. */
export function isoNumber(value: number, places = 2) {
  const text = value.toFixed(places).replace(/\.?0+$/, "");
  return text === "-0" ? "0" : text;
}

export function iso(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * COS, (x + y) / 2 - z];
}

/** Screen position of a desk point; a negative z sits that far below the point, as pools do. */
export function isoAt(x: number, y: number, z = 0): [string, string] {
  const [sx, sy] = iso(x, y, z);
  return [isoNumber(sx), isoNumber(sy)];
}

export function isoPoints(points: Point3[]) {
  return points.map((point) => isoAt(...point).join(",")).join(" ");
}

/** Faces in painting order: left, right, then the top drawn over both. */
export function isoBox(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Array<{ face: Face; points: string }> {
  return [
    { face: "left", points: isoPoints([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]) },
    { face: "right", points: isoPoints([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]) },
    { face: "top", points: isoPoints([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]) }
  ];
}

/** Map local (u, v) drawing units onto the desk plane spanned by unit vectors u and v. */
function isoMatrix(origin: Point3, u: Point3, v: Point3) {
  return `matrix(${[...iso(...u), ...iso(...v), ...iso(...origin)].map((value) => isoNumber(value, 4)).join(" ")})`;
}

export const topPlane = (x: number, y: number, z: number) => isoMatrix([x, y, z], [1, 0, 0], [0, 1, 0]);
/** The y-max face: local x runs along desk x, local y runs down from height z. */
export const frontPlane = (x: number, y: number, z: number) => isoMatrix([x, y, z], [1, 0, 0], [0, 0, -1]);
/** The x-max face: local x runs along desk y, local y runs down from height z. */
export const endPlane = (x: number, y: number, z: number) => isoMatrix([x, y, z], [0, 1, 0], [0, 0, -1]);
