import fs from 'fs';
import path from 'path';

const dirsToScan = ['components', 'pages', 'services'];
const extensions = ['.tsx', '.ts'];

let allFiles = [];

function walkSync(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      walkSync(filepath);
    } else {
      if (extensions.some(ext => filepath.endsWith(ext))) {
        allFiles.push(filepath);
      }
    }
  }
}

for (const dir of dirsToScan) {
  walkSync(dir);
}

for (const file of allFiles) {
  try {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    // Remaining old colors found in modals, detail pages, etc.
    content = content.replace(/#0a0a0f/ig, '#0F172A');
    content = content.replace(/#16161c/ig, '#1E293B');
    content = content.replace(/#F0C850/ig, '#10B981');
    content = content.replace(/#FFE08A/ig, '#34D399');
    content = content.replace(/#C9A83A/ig, '#059669');
    content = content.replace(/#F0F0F5/ig, '#F8FAFC');
    content = content.replace(/#1E1E1E/ig, '#1E293B');
    content = content.replace(/#121212/ig, '#0F172A');
    content = content.replace(/#0a0a0a/ig, '#0F172A');
    content = content.replace(/#F3D360/ig, '#10B981');
    
    // Replace hardcoded rounded values that are sharp
    content = content.replace(/rounded-md/g, 'rounded-xl');
    content = content.replace(/rounded-lg/g, 'rounded-2xl');

    if (content !== original) {
      fs.writeFileSync(file, content, 'utf8');
      console.log('Updated: ' + file);
    }
  } catch (err) {
    console.error(`Error processing ${file}: ${err.message}`);
  }
}
