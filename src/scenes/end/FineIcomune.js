import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { GameState } from '../../stato/GameState.js';  // Add this import

export class FineIcomune extends Phaser.Scene {
    constructor() {
        super({ key: 'FineIcomune' });
    }

    preload() {
        // Carica l'immagine di saluto
        this.load.image('salutoIcomune', 'assets/icomune/esultanza-icomume.png');
    }

    async create(data) {
        // Calcola il punteggio finale sottraendo il tempo in secondi
        const timeInSeconds = Math.floor(data.time / 1000);
        const finalScore = data.score - timeInSeconds;
        
        // Aggiorna il punteggio totale in GameState (che gestirà l'update del div HTML)
        GameState.addScore(finalScore);
        GameState.currentScore = GameState.totalScore; // Aggiorna il punteggio corrente

        // Imposta lo sfondo e fade in
        this.cameras.main.setBackgroundColor('#FFFBF5');
        this.cameras.main.fadeIn(500, 255, 251, 245);

        // Mostra l'immagine di saluto
        const salutoImage = this.add.image(this.cameras.main.centerX, this.cameras.main.height * 0.1, 'salutoIcomune')
            .setOrigin(0.5, 0);
        const scaleX = this.cameras.main.width / salutoImage.width;
        const scaleY = (this.cameras.main.height * 0.6) / salutoImage.height;
        const scale = Math.min(scaleX, scaleY);
        salutoImage.setScale(scale);

        // Crea i testi e il pulsante ma li rende invisibili inizialmente
        const scoreText = this.add.text(
            this.cameras.main.centerX,
            salutoImage.y + salutoImage.displayHeight + 20,
            `Punteggio livello: ${finalScore}`, {
                fontFamily: 'Poppins',
                fontSize: '28px',
                color: '#343434',
                fontWeight: 'bold'
            }
        ).setOrigin(0.5).setAlpha(0); // Invisibile all'inizio

        // Mostra il tempo impiegato
        const timeText = this.add.text(
            this.cameras.main.centerX, 
            scoreText.y + 40,
            `Tempo di gioco: ${this.formatTime(data.time)}`, {
                fontFamily: 'Poppins',
                fontSize: '24px',
                color: '#343434',
                fontWeight: 'bold'
            }
        ).setOrigin(0.5).setAlpha(0); // Invisibile all'inizio

        // Aggiorna GameState PRIMA di salvare
        GameState.elapsedTime = data.time; // oppure il valore corretto del tempo trascorso

        // —––––– AGGIORNO DISPLAY E INTEGRAZIONE SESSIONE –––––—
        // 1) Mostra subito il totale accumulato (incluso primo livello)
        GameState.updateDisplay();

        // 2) Preleva il cumulato
        const elapsed = GameState.elapsedTime;    // secondi complessivi
        const score   = GameState.currentScore;   // punteggio complessivo

        try {
        // 3) Salva su server + fallback locale
        await Session.saveSession('DchiesaSanRocco', elapsed, score);
        console.log('SessionManager: saved checkpoint DchiesaSanRocco', { elapsed, score });
        
        // AGGIUNGI QUESTO BLOCCO:
        localStorage.setItem('sk_lastCheckpoint', 'DchiesaSanRocco');
        localStorage.setItem('sk_lastElapsed', elapsed);
        localStorage.setItem('sk_lastScore', score);

        // 4) Pausa la sessione
        const pausedAt = await Session.pauseCheckpoint('DchiesaSanRocco');
        console.log('SessionManager: paused at', pausedAt);
        } catch (e) {
        console.warn('SessionManager error on save/pause:', e.message);
        }
        // —––––––––––––––––––––––––––––––––––––––––––––––––––––––––—

        // —––––– SALVATAGGIO LOCALE –––––—
        const userId = localStorage.getItem('userId');
        if (userId) {
            const localStoragePrefix = `user_${userId}_`;
            const elapsed = GameState.elapsedTime;
            const score = GameState.currentScore;
            
            // Salva i dati nel localStorage associandoli all'ID utente
            localStorage.setItem(`${localStoragePrefix}lastCheckpoint`, 'DchiesaSanRocco');
            localStorage.setItem(`${localStoragePrefix}lastElapsed`, elapsed);
            localStorage.setItem(`${localStoragePrefix}lastScore`, score);
            
            console.log('Dati salvati nel localStorage:', { checkpoint: 'DchiesaSanRocco', elapsed, score });
        }
        // —––––––––––––––––––––––––––––––––––––—

        // Crea il pulsante ma lo rende invisibile inizialmente
        const continueButton = createPrimaryButton(
            this,
            this.cameras.main.centerX,
            timeText.y + 60,
            'Prossimo Livello',

            //versione con blocco
            () => this.scene.start('DchiesaSanRocco')

            //versione senza blocco
            // () => this.scene.start('DecoPuzzleIntro')
        );
        continueButton.setAlpha(0); // Invisibile all'inizio

        // FADE IN DEGLI ELEMENTI DOPO IL COMPLETAMENTO DEL SALVATAGGIO
        // Anima l'apparizione degli elementi con fade in sequenziale
        this.tweens.add({
            targets: scoreText,
            alpha: 1,
            duration: 600,
            ease: 'Power2.easeOut',
            onComplete: () => {
                // Quando il primo testo è apparso, fai apparire il secondo
                this.tweens.add({
                    targets: timeText,
                    alpha: 1,
                    duration: 600,
                    ease: 'Power2.easeOut',
                    onComplete: () => {
                        // Quando il secondo testo è apparso, fai apparire il pulsante
                        this.tweens.add({
                            targets: continueButton,
                            alpha: 1,
                            duration: 600,
                            ease: 'Power2.easeOut'
                        });
                    }
                });
            }
        });

        // Libera la cache dell'immagine quando la scena viene distrutta
        this.events.once(Phaser.Scenes.Events.DESTROY, () => {
            this.textures.remove('salutoIcomune');
        });
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}