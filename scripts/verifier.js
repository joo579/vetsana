// Vérifie que le code de l'écran ne contient pas d'erreur de syntaxe
// avant de fabriquer une version (sinon le programme afficherait un écran vide).
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../app/index.html', 'utf8');
const code = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
try { new vm.Script(code, { filename: 'app/index.html' }); console.log('Écran : OK'); }
catch (e) { console.error('Erreur dans app/index.html :', e.message); process.exit(1); }
