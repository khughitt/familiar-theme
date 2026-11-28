// The gate's exact bounds. "Bounded" is an adjective; these are the contract.
//
// PROVENANCE (spec §1). The per-asset and descriptor limits derive from
// themes/cats measured at 2c6f865, with roughly 4× headroom and rounding.
// The three pack-wide constants derive from MAX_MEMBERS. The measurements
// below give future recalibrations a baseline. The two animation limits
// preserve the existing bounds from theme/animation.js.
//
// Nothing here accepts an override. A limit callers can raise is an adjective
// again.
export const LIMITS = Object.freeze({
  MAX_MEMBERS: 64,
  // The plan budgets a conservative 13 entries per member and one per locale.
  MAX_ENTRY_COUNT: 1024,              // 64 × 13 + 8 = 840 entries, rounded up
  // Per member: 2,841,695 encoded and 11,572,854 decoded bytes, from the cats
  // measurement. Each locale is budgeted at the per-asset ceilings.
  // 64 × 2,841,695 + 8 × 8,388,608 = 248,977,344 bytes, rounded up to 256 MiB.
  MAX_TOTAL_BYTES: 268_435_456,
  MAX_DESCRIPTOR_BYTES: 131_072,      // 128 KiB per YAML file, measured 25,905; ~5.1×
  // 8 MiB per PNG, about 4.5× the measured 1,862,125 bytes (persian/source.png).
  MAX_ASSET_BYTES: 8_388_608,
  // Measured 1536. The side cap catches an excessive single dimension even
  // when the pixel count fits.
  MAX_ASSET_SIDE: 4096,
  // Measured 1,572,864; ~5.3×. At four bytes per pixel, an asset decodes to at most 32 MiB.
  MAX_ASSET_PIXELS: 8_388_608,
  // 64 × 11,572,854 + 8 × 33,554,432 = 1,009,098,112 bytes, rounded up to 1 GiB.
  MAX_DECODED_TOTAL: 1_073_741_824,
  AUTHORED_FRAME_MAX: 64,
  ANIMATION_DECODED_BYTES_MAX: 134_217_728, // 128 MiB per member
});
