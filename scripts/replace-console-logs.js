/**
 * Script to replace console.log calls with logger utility
 * Run with: node scripts/replace-console-logs.js
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

// Get current directory in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get all TypeScript files in the src directory
const srcDir = path.join(__dirname, '..', 'src');
const files = execSync(`find ${srcDir} -type f -name "*.ts" -o -name "*.tsx" | grep -v "node_modules" | grep -v "test"`)
  .toString()
  .trim()
  .split('\n');

// Patterns to replace
const replacements = [
  {
    pattern: /console\.log\(/g,
    replacement: 'logger.log('
  },
  {
    pattern: /console\.error\(/g,
    replacement: 'logger.error('
  },
  {
    pattern: /console\.warn\(/g,
    replacement: 'logger.warn('
  },
  {
    pattern: /console\.info\(/g,
    replacement: 'logger.info('
  },
  {
    pattern: /console\.debug\(/g,
    replacement: 'logger.debug('
  }
];

// Import pattern to add
const loggerImport = "import { logger } from '@/utils/logger';";

// Counter for modified files
let modifiedFiles = 0;

// Process each file
files.forEach(filePath => {
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;
  let needsImport = false;
  
  // Apply replacements
  replacements.forEach(({ pattern, replacement }) => {
    if (pattern.test(content)) {
      content = content.replace(pattern, replacement);
      needsImport = true;
    }
  });
  
  // Add import if needed and not already present
  if (needsImport && !content.includes("import { logger }") && !content.includes("from '@/utils/logger'")) {
    // Find a good place to add the import
    const importLines = content.match(/import .* from ['"].*['"]/g) || [];
    if (importLines.length > 0) {
      // Add after the last import
      const lastImport = importLines[importLines.length - 1];
      content = content.replace(lastImport, `${lastImport}\n${loggerImport}`);
    } else {
      // Add at the beginning of the file
      content = `${loggerImport}\n\n${content}`;
    }
  }
  
  // Write changes if content was modified
  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    modifiedFiles++;
    console.log(`Modified: ${filePath}`);
  }
});

console.log(`\nReplaced console.log calls with logger utility in ${modifiedFiles} files.`);
