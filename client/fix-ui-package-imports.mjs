import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory() && !filePath.includes('node_modules')) {
            getFiles(filePath, fileList);
        } else if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
            fileList.push(filePath);
        }
    }
    return fileList;
}

const srcDir = path.resolve(__dirname, 'src');
const files = getFiles(srcDir);

let totalChanges = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf-8');
    const initialContent = content;

    // Replace @/shared/ui with @dylan/ui
    content = content.replace(/from\s+['"]@\/shared\/ui['"]/g, "from '@dylan/ui'");
    content = content.replace(/from\s+['"]@\/shared\/ui\/(.*)['"]/g, "from '@dylan/ui/$1'");

    if (content !== initialContent) {
        fs.writeFileSync(file, content, 'utf-8');
        totalChanges++;
        console.log(`Updated UI imports in ${file}`);
    }
});

console.log(`Total files updated for UI extraction: ${totalChanges}`);
