#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const requiredFiles = [
  'README.md',
  'DEPLOYMENT.md',
  'project-info.json',
  '.gitignore',
  'start.sh',
  'start.bat',
  'backend/package.json',
  'backend/src/app.js',
  'backend/init-db.sql',
  'backend/.env.example',
  'frontend/package.json',
  'frontend/src/App.tsx',
  'frontend/index.html',
  'frontend/vite.config.ts'
];

console.log('🔍 检查项目文件...\n');

let allExists = true;

requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  const status = exists ? '✅' : '❌';
  console.log(`${status} ${file}`);
  if (!exists) allExists = false;
});

console.log('\n' + '='.repeat(50));

if (allExists) {
  console.log('✅ 所有必需文件都存在！');
  console.log('\n📝 接下来：');
  console.log('1. 创建 MySQL 数据库: mysql -u root -p < backend/init-db.sql');
  console.log('2. 配置 backend/.env 文件');
  console.log('3. 运行 ./start.sh 或 start.bat 启动项目');
} else {
  console.log('❌ 缺少一些文件，请检查项目结构');
}

console.log('\n');
