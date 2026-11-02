import assert from "node:assert/strict";
import test from "node:test";
import { endPlane, frontPlane, isoAt, isoBox, isoNumber, topPlane } from "../src/scripts/iso-desk.ts";

// Expected strings are copied from the profile README hero (assets/hero-dark.svg), so the homepage
// desk and the README desk stay one drawing.
test("numbers print like the README renderer", () => {
  assert.equal(isoNumber(0.866025, 4), "0.866");
  assert.equal(isoNumber(-0.001), "0");
  assert.equal(isoNumber(96.994), "96.99");
  assert.equal(isoNumber(64), "64");
});

test("the drive body paints left, right, then top with the README points", () => {
  assert.deepEqual(isoBox(0, 0, 0, 176, 64, 24), [
    { face: "left", points: "-55.43,32 96.99,120 96.99,96 -55.43,8" },
    { face: "right", points: "152.42,88 96.99,120 96.99,96 152.42,64" },
    { face: "top", points: "0,-24 152.42,64 96.99,96 -55.43,8" }
  ]);
});

test("planes map local drawing onto the three faces", () => {
  assert.equal(topPlane(0, 0, 24), "matrix(0.866 0.5 -0.866 0.5 0 -24)");
  assert.equal(topPlane(176, 12, 19), "matrix(0.866 0.5 -0.866 0.5 142.0282 75)");
  assert.equal(endPlane(208, 12, 19), "matrix(-0.866 0.5 0 1 169.741 91)");
  assert.equal(frontPlane(0, 12, 172), "matrix(0.866 0.5 0 1 -10.3923 -166)");
  assert.deepEqual(isoAt(172, 24, 10), ["128.17", "88"]);
});
