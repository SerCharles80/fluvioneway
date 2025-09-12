const allowedLinks = [
    'https://secretumkey.it/',
	'https://secretumkey.it/chiesa-san-nicolo/',
	'https://secretumkey.it/chiesa-san-lorenzo/',
	'https://secretumkey.it/palazzo-chiappini/',
	'https://secretumkey.it/chiesa-san-rocco/',
	'https://secretumkey.it/porta-vecchia/',
	'https://secretumkey.it/punto-informativo/',
	'https://secretumkey.it/fortezza/',
    'https://secretumkey.it/bonus-fortezza/',
	'https://secretumkey.it/bonus-museo/'
];

// Funzioni per gestire i QR scansionati in localStorage
function getScannedLinks() {
    const stored = localStorage.getItem('sk_scannedLinks');
    return stored ? new Set(JSON.parse(stored)) : new Set();
}
function saveScannedLinks(set) {
    localStorage.setItem('sk_scannedLinks', JSON.stringify(Array.from(set)));
}

const scannedLinks = getScannedLinks();

export function processQRCode(qrData) {
    const scannedLinks = getScannedLinks(); // <-- LEGGI SEMPRE DA LOCALSTORAGE
    if (qrData === "https://secretumkey.it/") {
        return "codiceIniziale";
    }
    if (allowedLinks.includes(qrData)) {
        if (!scannedLinks.has(qrData)) {
            scannedLinks.add(qrData);
            saveScannedLinks(scannedLinks);
            return "ok";
        } else {
            return "alreadyScanned";
        }
    }
    return "invalid";
}