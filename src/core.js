// Crop geometry for passport / ID photos from the head position.
export const STANDARDS = {
  icao: { width_mm: 35.0, height_mm: 45.0, head_min: 0.70, head_max: 0.80, head_target: 0.75 },
  us: { width_mm: 50.8, height_mm: 50.8, head_min: 0.50, head_max: 0.69, head_target: 0.60 },
  uk: { width_mm: 35.0, height_mm: 45.0, head_min: 0.64, head_max: 0.76, head_target: 0.70 },
};

const r2 = (v) => Math.round(v * 100) / 100;

export function planCrop(face, imageSize, standard = "icao", dpi = 600) {
  if (!(standard in STANDARDS)) return { ok: false, error: `standard must be one of ${Object.keys(STANDARDS).sort().join(", ")}` };
  const s = STANDARDS[standard];
  const headH = face.chin_y - face.crown_y;
  if (headH <= 0) return { ok: false, error: "chin_y must be below crown_y" };
  const cropH = headH / s.head_target;
  const cropW = (cropH * s.width_mm) / s.height_mm;
  const top = face.crown_y - (cropH - headH) * 0.4;
  const left = face.center_x - cropW / 2;
  const warnings = [];
  if (left < 0) warnings.push(`crop extends ${(-left).toFixed(0)} px past the left edge`);
  if (top < 0) warnings.push(`crop extends ${(-top).toFixed(0)} px past the top edge`);
  if (left + cropW > imageSize.width) warnings.push(`crop extends ${(left + cropW - imageSize.width).toFixed(0)} px past the right edge`);
  if (top + cropH > imageSize.height) warnings.push(`crop extends ${(top + cropH - imageSize.height).toFixed(0)} px past the bottom edge`);
  return {
    ok: true,
    standard,
    crop: { x: r2(left), y: r2(top), width: r2(cropW), height: r2(cropH) },
    output_px: { width: Math.floor((s.width_mm / 25.4) * dpi + 0.5), height: Math.floor((s.height_mm / 25.4) * dpi + 0.5) },
    head_share: s.head_target,
    allowed_head_share: [s.head_min, s.head_max],
    fits: warnings.length === 0,
    warnings,
  };
}
