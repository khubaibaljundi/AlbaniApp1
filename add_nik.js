const fs = require('fs');
const file = 'c:\\Users\\khuba\\albaniapp-project (1)\\lib\\mock-data.ts';
let content = fs.readFileSync(file, 'utf8');

// Add nik to interface Santri
if (!content.includes('nik: string;')) {
  content = content.replace(/export interface Santri \{([\s\S]*?)nama: string;/, 'export interface Santri {$1nik: string;\n  nama: string;');
}

// Add nik to each santri data
content = content.replace(/(\{ id: "SN-\d+", )nama: /g, (match, p1) => {
  const randomNik = "320101" + Math.floor(1000000000 + Math.random() * 9000000000).toString();
  return `${p1}nik: "${randomNik}", nama: `;
});

fs.writeFileSync(file, content);
console.log('mock-data.ts updated with NIK');
