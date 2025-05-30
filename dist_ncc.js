// 使用 ncc 打包 node_modules 依赖
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

execSync('npm run build', { stdio: 'inherit' });
execSync('ncc build dist/main.js -q -a -m -o dist_ncc', { stdio: 'inherit' });

const outputDir = path.join(__dirname, 'dist_ncc');
fs.existsSync(outputDir) || fs.mkdirSync(outputDir);

const filesToDelete = ['icons', 'directory.html', 'style.css'];
filesToDelete.forEach(file => {
    const filePath = path.join(outputDir, file);
    fs.existsSync(filePath) && fs.rmSync(filePath, { recursive: true });
});

const copyFiles = [
    { src: path.join(__dirname, 'node_modules', '@img'), dest: path.join(outputDir, 'node_modules', '@img') },
    { src: path.join(__dirname, 'node_modules', 'piemap-napi', 'Bin'), dest: path.join(outputDir, 'Bin') },
    { src: path.join(__dirname, 'node_modules', 'piemap-napi', 'node'), dest: path.join(outputDir, 'node') },
    { src: path.join(__dirname, 'node_modules', 'piemap-napi', 'Profiles'), dest: path.join(outputDir, 'Profiles') },
    { src: path.join(__dirname, 'node_modules', 'piemap-napi', 'Resource'), dest: path.join(outputDir, 'Resource') }
];

copyFiles.forEach(({ src, dest }) => fs.cpSync(src, dest, { recursive: true }));
