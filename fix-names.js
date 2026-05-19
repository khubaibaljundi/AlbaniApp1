const fs = require('fs');
let code = fs.readFileSync('lib/mock-data.ts', 'utf8');

const replacements = {
  "Halaqah Ustadz Yusuf Qardhawi": "Halaqah Rian Hidayat",
  "Halaqah Ustadz Muhammad Hanif": "Halaqah Muhammad Khubaib Al Jundi",
  "Halaqah Ustadz Ahmad Fadhil": "Halaqah Muhammad Abdurrahman",
  "Halaqah Ustadz Ibrahim Khalil": "Halaqah Habib Abdullah",
  "Halaqah Ustadzah Fatimah Rahim": "Halaqah Annisa Azzahra Mirizon",
  "Halaqah Ustadzah Aisyah Latif": "Halaqah Romzi Anggara",
  "Ustadz Yusuf Qardhawi": "Rian Hidayat",
  "Ustadz Muhammad Hanif": "Muhammad Khubaib Al Jundi",
  "Ustadz Ahmad Fadhil": "Muhammad Abdurrahman",
  "Ustadz Ibrahim Khalil": "Habib Abdullah",
  "Ustadzah Fatimah Rahim": "Annisa Azzahra Mirizon",
  "Ustadzah Aisyah Latif": "Romzi Anggara",
  "Ustadz Hamzah Syakir": "Loven Intresno",
};

for (const [oldName, newName] of Object.entries(replacements)) {
  code = code.split(oldName).join(newName);
}

fs.writeFileSync('lib/mock-data.ts', code);
console.log('Names replaced');
