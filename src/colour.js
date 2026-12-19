// Rough image-wide ink colour. Never associate a medicine identity with these pixels.
export function colourHint(canvas, english) {
  const sample = document.createElement('canvas');
  sample.width = sample.height = 48;
  const ctx = sample.getContext('2d');
  ctx.drawImage(canvas, 0, 0, 48, 48);
  const b = ctx.getImageData(0, 0, 48, 48).data;
  const colours = [
    ['रातो', 'Red'],
    ['सुन्तला रङ', 'Orange'],
    ['पहेंलो', 'Yellow'],
    ['हरियो', 'Green'],
    ['आकाशे निलो', 'Turquoise'],
    ['निलो', 'Blue'],
    ['बैजनी', 'Purple'],
    ['गुलाबी', 'Pink'],
  ];
  const counts = colours.map(() => 0);
  for (let i = 0; i < b.length; i += 4) {
    const [r, g, v] = [b[i], b[i + 1], b[i + 2]],
      m = Math.max(r, g, v),
      d = m - Math.min(r, g, v);
    if (m < 70 || d < 65 || d / m < 0.37) continue;
    const hue = ((m === r ? (g - v) / d : m === g ? 2 + (v - r) / d : 4 + (r - g) / d) * 60 + 360) % 360;
    const group = hue >= 340 ? 0 : [17, 42, 66, 158, 195, 253, 294, 340].findIndex((t) => hue < t);
    counts[group]++;
  }
  const most = Math.max(...counts);
  return most >= 180 && most > counts.reduce((n, c) => n + c, 0) * 0.54
    ? colours[counts.indexOf(most)][english ? 1 : 0]
    : '';
}
