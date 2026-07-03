const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

// Create an SVG icon - a simple sudoku grid
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#FFF8E7" rx="40"/>
  <!-- Grid lines -->
  ${(() => {
    let lines = '';
    const pad = 50;
    const cell = (512 - pad * 2) / 9;
    for (let i = 0; i <= 9; i++) {
      const x = pad + i * cell;
      const y = pad + i * cell;
      const w = (i % 3 === 0) ? 6 : 3;
      if (i <= 9) {
        lines += `<line x1="${x}" y1="${pad}" x2="${x}" y2="${512-pad}" stroke="#000" stroke-width="${w}" stroke-linecap="square"/>`;
        lines += `<line x1="${pad}" y1="${y}" x2="${512-pad}" y2="${y}" stroke="#000" stroke-width="${w}" stroke-linecap="square"/>`;
      }
    }
    return lines;
  })()}
  <!-- Numbers -->
  <text x="106" y="130" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">5</text>
  <text x="163" y="130" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">3</text>
  <text x="277" y="130" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">7</text>
  
  <text x="106" y="187" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">6</text>
  <text x="220" y="187" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">1</text>
  <text x="277" y="187" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">9</text>
  <text x="334" y="187" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">5</text>
  
  <text x="163" y="244" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">9</text>
  <text x="220" y="244" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">8</text>
  <text x="391" y="244" font-size="36" font-weight="bold" fill="#1a1a1a" font-family="sans-serif" text-anchor="middle">6</text>

  <text x="106" y="301" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">8</text>
  <text x="277" y="301" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">6</text>
  <text x="448" y="301" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">3</text>
  
  <text x="106" y="358" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">4</text>
  <text x="220" y="358" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">8</text>
  <text x="334" y="358" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">3</text>
  <text x="448" y="358" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">1</text>

  <text x="106" y="415" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">7</text>
  <text x="277" y="415" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">2</text>
  <text x="448" y="415" font-size="36" font-weight="bold" fill="#2563EB" font-family="sans-serif" text-anchor="middle">6</text>
</svg>`;

async function generate() {
  // Generate 1024x1024 icon
  await sharp(Buffer.from(svgIcon))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));
  console.log('Created icon.png (1024x1024)');

  // Generate adaptive-icon (same for simplicity)
  await sharp(Buffer.from(svgIcon))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon.png'));
  console.log('Created adaptive-icon.png (1024x1024)');

  // Generate favicon
  await sharp(Buffer.from(svgIcon))
    .resize(48, 48)
    .png()
    .toFile(path.join(assetsDir, 'favicon.png'));
  console.log('Created favicon.png (48x48)');

  console.log('All icons generated!');
}

generate().catch(console.error);
