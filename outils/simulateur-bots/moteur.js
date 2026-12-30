/* ou est le moteur du jeu : la copie moteur/ si elle existe, sinon le depot qui contient ce dossier (outils/simulateur-bots) */
const fs = require('fs'), path = require('path'), copie = path.join(__dirname, 'moteur');
module.exports = fs.existsSync(path.join(copie, 'ml', 'bot', 'piloter.js')) ? copie : path.join(__dirname, '..', '..');
