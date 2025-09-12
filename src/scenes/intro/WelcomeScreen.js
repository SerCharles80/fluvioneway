import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { GameState } from '../../stato/GameState.js';
import { Session } from '../../sessione/SessionManager.js';

export class WelcomeScreen extends Phaser.Scene {
    constructor() {
        super({ key: 'WelcomeScreen' });
    }

    preload() {
        // Carica l'immagine di spiegazione del gioco
        this.load.image('spiegazioneWheris', 'assets/wherisacquaviva/spiegazione-gioco-1.png');
    }

    async create() {

        // Imposta lo sfondo
        this.cameras.main.setBackgroundColor('#FFFBF5');
        this.cameras.main.fadeIn(500, 255, 251, 245);

        // Aggiungi il titolo del gioco sopra l'immagine di spiegazione
        const titleText = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.height * 0.13,
            'WherisAcquaviva',
            {
                fontFamily: 'Poppins',
                fontSize: '32px',
                color: '#000000',
                wordWrap: { width: this.cameras.main.width * 0.8 }
            }
        ).setOrigin(0.5);

        // Aggiungi l'immagine di spiegazione del gioco
        const spiegazioneImage = this.add.image(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            'spiegazioneWheris'
        ).setOrigin(0.5);
        spiegazioneImage.setScale(Math.min(
            this.cameras.main.width / spiegazioneImage.width,
            this.cameras.main.height / spiegazioneImage.height
        ));

        // Funzione per recuperare il valore di un query parameter dall'URL
        function getParameterByName(name, url = window.location.href) {
            name = name.replace(/[\[\]]/g, '\\$&');
            var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
                results = regex.exec(url);
            if (!results) return null;
            if (!results[2]) return '';
            return decodeURIComponent(results[2].replace(/\+/g, ' '));
        }

        let userId = getParameterByName('userId'); // Recupera l'ID utente dalla query string

        if (!userId) {
            console.error('User ID not found in URL.');
            // Gestisci il caso in cui l'ID utente non è presente nell'URL
            // Potresti reindirizzare l'utente alla pagina di login o mostrare un messaggio di errore
            return;
        }

        // Memorizza l'ID utente nel localStorage
        localStorage.setItem('userId', userId);
        // Recupera i dati salvati nel localStorage associati all'ID utente
        const localStoragePrefix = `user_${userId}_`;
        const lastCheckpoint = localStorage.getItem(`${localStoragePrefix}lastCheckpoint`);
        const gameCompleted = localStorage.getItem(`${localStoragePrefix}gameCompleted`);
        const lastElapsed = localStorage.getItem(`${localStoragePrefix}lastElapsed`);
        const lastScore = localStorage.getItem(`${localStoragePrefix}lastScore`);

        // Controlla se l'utente ha già un punteggio salvato nel database
        try {
            const response = await fetch(`https://secretumkey.it/wp-json/secretumkey/v1/user/${userId}/score`, {
                headers: { 'X-API-KEY': 'fat05625-sepret-l7i8c9a0z7z9i6t9u4-fjao' }
            });
            
            if (response.ok) {
                const data = await response.json();
                
                if (data.total_score > 0) {
                    // Utente ha un punteggio salvato → Mostra "Riavvia Gioco"
                    console.log('Utente ha punteggio salvato:', data.total_score);
                    
                    // Aggiorna GameState con il punteggio esistente
                    GameState.elapsedTime = parseInt(lastElapsed) || 0;
                    GameState.currentScore = data.total_score;
                    GameState.totalScore = data.total_score;
                    GameState.updateDisplay();
                    
                    // Crea il pulsante "Riavvia Gioco" per utenti che hanno già un punteggio
                    const restartButton = createPrimaryButton(
                        this,
                        this.cameras.main.centerX,
                        this.cameras.main.centerY + (spiegazioneImage.displayHeight / 2) + 30,
                        'Riavvia Gioco',
                        () => {
                            // Pulisci SOLO punteggio e tempo, mantieni i checkpoint sbloccati
                            const userId = localStorage.getItem('userId');
                            
                            // RIMUOVI solo i dati di progresso, NON i checkpoint sbloccati
                            localStorage.removeItem(`user_${userId}_gameCompleted`);
                            localStorage.removeItem(`user_${userId}_lastCheckpoint`);
                            localStorage.removeItem(`user_${userId}_lastElapsed`);
                            localStorage.removeItem(`user_${userId}_lastScore`);
                            
                            // MANTIENI tutti i checkpoint_*_unlocked per evitare QR scan
                            console.log('✅ Checkpoint mantenuti sbloccati per il riavvio');
                            
                            // Resetta GameState
                            GameState.elapsedTime = 0;
                            GameState.currentScore = 0;
                            GameState.totalScore = 0;
                            GameState.updateDisplay();
                            
                            // Avvia il gioco dall'inizio
                            this.cameras.main.fadeOut(500, 255, 251, 245);
                            this.cameras.main.once('camerafadeoutcomplete', () => {
                                this.scene.start('WherisAcquaviva');
                            });
                        }
                    );
                    
                    // Aggiungi la scritta sotto il pulsante
                    const infoText = this.add.text(
                        this.cameras.main.centerX,
                        this.cameras.main.centerY + (spiegazioneImage.displayHeight / 2) + 90,
                        'Potrai ripetere tutti i livelli senza bisogno\ndi scannerizzare i QR-code dei Checkpoint',
                        {
                            fontFamily: 'Poppins',
                            fontSize: '13px',
                            color: '#111111ff',
                            align: 'center',
                            lineSpacing: 5,
                            wordWrap: { width: this.cameras.main.width * 0.8 }
                        }
                    ).setOrigin(0.5);
                    
                    return; // Esci dalla funzione, non creare altri pulsanti
                } else {
                    console.log('Utente non ha ancora un punteggio salvato');
                }
            }
        } catch (error) {
            console.error('Errore nel controllo punteggio:', error);
            // Continua con il flusso normale in caso di errore
        }

        if (gameCompleted === 'true' || lastCheckpoint === 'FinaleSecretum') {
            // Fallback: controllo locale per gioco completato
            GameState.elapsedTime = parseInt(lastElapsed) || 0;
            GameState.currentScore = parseInt(lastScore) || 0;
            GameState.totalScore = parseInt(lastScore) || 0;
            GameState.updateDisplay();
            
            // Crea il pulsante "Riavvia Gioco" per utenti che hanno già completato localmente
            const restartButton = createPrimaryButton(
                this,
                this.cameras.main.centerX,
                this.cameras.main.centerY + (spiegazioneImage.displayHeight / 2) + 30,
                'Riavvia Gioco',
                () => {
                    // Pulisci SOLO punteggio e tempo, mantieni i checkpoint sbloccati
                    const userId = localStorage.getItem('userId');
                    
                    // RIMUOVI solo i dati di progresso, NON i checkpoint sbloccati
                    localStorage.removeItem(`user_${userId}_gameCompleted`);
                    localStorage.removeItem(`user_${userId}_lastCheckpoint`);
                    localStorage.removeItem(`user_${userId}_lastElapsed`);
                    localStorage.removeItem(`user_${userId}_lastScore`);
                    
                    // MANTIENI tutti i checkpoint_*_unlocked per evitare QR scan
                    console.log('✅ Checkpoint mantenuti sbloccati per il riavvio');
                    
                    // Resetta GameState
                    GameState.elapsedTime = 0;
                    GameState.currentScore = 0;
                    GameState.totalScore = 0;
                    GameState.updateDisplay();
                    
                    // Avvia il gioco dall'inizio
                    this.cameras.main.fadeOut(500, 255, 251, 245);
                    this.cameras.main.once('camerafadeoutcomplete', () => {
                        this.scene.start('WherisAcquaviva');
                    });
                }
            );
            
            // Aggiungi la scritta sotto il pulsante
            const infoText = this.add.text(
                this.cameras.main.centerX,
                this.cameras.main.centerY + (spiegazioneImage.displayHeight / 2) + 90,
                'Potrai ripetere tutti i livelli senza bisogno\ndi scannerizzare i QR-code dei Checkpoint',
                {
                    fontFamily: 'Poppins',
                    fontSize: '13px',
                    color: '#111111ff',
                    align: 'center',
                    lineSpacing: 5,
                    wordWrap: { width: this.cameras.main.width * 0.8 }
                }
            ).setOrigin(0.5);
            
            return; // Esci dalla funzione, non creare altri pulsanti
        }

        if (lastCheckpoint && lastElapsed && lastScore) {
            console.log('Ripristino dati salvati dal localStorage:', {
                checkpoint: lastCheckpoint,
                elapsed: lastElapsed,
                score: lastScore
            });

    // Aggiorna lo stato del gioco
    GameState.elapsedTime = parseFloat(lastElapsed); // Converte il tempo in numero
    GameState.currentScore = parseInt(lastScore, 10); // Converte il punteggio in intero
    GameState.updateDisplay();

    // Porta l'utente al checkpoint salvato
    return this.scene.start(lastCheckpoint);
}

        let sid;

        try {
            const sess = await Session.resumeSession(userId);
            console.log('SessionManager: resumed session', sess);

            if (sess && sess.id) {
                // SALVA L'ID SESSIONE NEL LOCALSTORAGE
                localStorage.setItem(`user_${userId}_sessionId`, sess.id);
                console.log('✅ Session ID salvato nel localStorage:', {
                    userId: userId,
                    sessionId: sess.id,
                    key: `user_${userId}_sessionId`
                });
                
                GameState.elapsedTime = sess.elapsed_time || 0;
                GameState.currentScore = sess.score || 0;
                GameState.totalScore = sess.score || 0;
                GameState.updateDisplay();
            }
            sid = sess.id;
        } catch (e) {
            console.log('SessionManager: no session to resume:', e.message);
        }

        if (!sid) {
            try {
                sid = await Session.startSession(userId);
                console.log('SessionManager: new session started', sid);

                // SALVA ANCHE IL NUOVO SESSION ID
                if (sid) {
                    localStorage.setItem(`user_${userId}_sessionId`, sid);
                    console.log('✅ Nuovo Session ID salvato nel localStorage:', {
                        userId: userId,
                        sessionId: sid,
                        key: `user_${userId}_sessionId`
                    });
                }

                GameState.elapsedTime  = 0;
                GameState.currentScore = 0;
                GameState.updateDisplay();
            } catch (e) {
                console.warn('SessionManager: startSession failed', e.message);
            }
        }
        // Crea il pulsante di avvio
        this.startButton = createPrimaryButton(
            this,
            this.cameras.main.centerX,
            this.cameras.main.centerY + (spiegazioneImage.displayHeight / 2) + 30,
            'Partenza!!',
            () => {
                this.cameras.main.fadeOut(500, 255, 251, 245);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('WherisAcquaviva');
                });
            }
        );
        // Rimuovi la texture solo quando la scena viene distrutta
        this.events.once(Phaser.Scenes.Events.DESTROY, () => {
            this.textures.remove('spiegazioneWheris');
        });

    }
}