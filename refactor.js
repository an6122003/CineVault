import fs from 'fs';
import path from 'path';

const dirsToScan = ['components', 'pages', 'services', 'public', '.'];
const extensions = ['.ts', '.tsx', '.html', '.json'];

let allFiles = [];

function walkSync(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      if (!['node_modules', 'dist', '.git', 'android'].includes(file)) {
        walkSync(filepath);
      }
    } else {
      if (extensions.some(ext => filepath.endsWith(ext))) {
        allFiles.push(filepath);
      }
    }
  }
}

for (const dir of dirsToScan) {
  if (dir === '.') {
    const files = fs.readdirSync('.');
    for (const f of files) {
      if (fs.statSync(f).isFile() && extensions.some(ext => f.endsWith(ext))) {
        allFiles.push(f);
      }
    }
  } else {
    walkSync(dir);
  }
}

allFiles = [...new Set(allFiles)];

for (const file of allFiles) {
  if (file.endsWith('refactor.js')) continue;

  try {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    // 1. Global Brand Replacement
    content = content.replace(/Lọ Phim/g, 'CineVault');
    content = content.replace(/Lo Phim/g, 'CineVault');
    content = content.replace(/LỌ PHIM/g, 'CineVault');
    content = content.replace(/lophim/g, 'cinevault');

    // 2. Logo Logic Replacement
    // Use typographic gradient logo
    const tvLogo = '<span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-blue tracking-tighter text-2xl md:text-3xl">CineVault</span>';
    
    // Pattern 1: Image followed by text span
    const imgPlusSpan = /<img[^>]*src=["']\/Assets\/logo(-no-text)?(\.webp|\.png)["'][^>]*>\s*<span[^>]*>CineVault<\/span>/ig;
    content = content.replace(imgPlusSpan, tvLogo);
    
    // Pattern 2: Image inside an element without text, or just standalone
    const standaloneImg = /<img[^>]*src=["']\/Assets\/logo(-no-text)?(\.webp|\.png)["'][^>]*>/ig;
    content = content.replace(standaloneImg, tvLogo);

    // 3. UI Redesign: Sharp to Rounded
    if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      content = content.replace(/rounded-md/g, 'rounded-xl');
      content = content.replace(/rounded-lg/g, 'rounded-2xl');
      content = content.replace(/rounded-sm/g, 'rounded-xl');
      content = content.replace(/rounded\s/g, 'rounded-xl ');
      
      // 4. Color replacements for background and surface
      content = content.replace(/bg-\[#0a0a0a\]/g, 'bg-background');
      content = content.replace(/bg-\[#121212\]/g, 'bg-background');
      content = content.replace(/bg-\[#1E1E1E\]/g, 'bg-surface');
      content = content.replace(/bg-black\/60/g, 'bg-surface/70');
    }

    if (file.endsWith('manifest.json')) {
      content = content.replace(/"name":\s*"CineVaultMovieAppV2"/, '"name": "CineVault"');
    }

    if (content !== original) {
      fs.writeFileSync(file, content, 'utf8');
      console.log('Updated: ' + file);
    }
  } catch (err) {
    console.error(`Error processing ${file}: ${err.message}`);
  }
}
