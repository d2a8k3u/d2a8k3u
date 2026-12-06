import assert from "node:assert/strict";
import { test } from "node:test";
import { spikeRaster } from "../raster.ts";

test("the same seed draws the same raster so a nightly refresh leaves the hero unchanged", () => {
  const shape = { rows: 4, spikesPerRow: 5, xStart: 0, xEnd: 100 };
  assert.deepEqual(spikeRaster(7, shape), spikeRaster(7, shape));
});
