import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { GameState } from '../../stato/GameState.js';  // Ensure GameState is imported

export class FinePietaSegreta extends Phaser.Scene {
    constructor() {
        super({ key: 'FinePietaSegreta' });
    }

    preload() {
        // Carica l'immagine di saluto
        this.load.image('finePieta', 'assets/pietasegreta/fine-pietasegreta.png');
    }

    async create(data) {
        // Aggiorna il punteggio totale in GameState (che gestirà l'update del div HTML)
        GameState.addScore(data.score);
        GameState.currentScore = GameState.totalScore; // Aggiorna il punteggio corrente

        // Imposta lo sfondo e applica il fade in
        this.cameras.main.setBackgroundColor('#FFFBF5');
        this.cameras.main.fadeIn(500, 255, 251, 245);

        // Aggiungi l'immagine di saluto e adatta allo schermo
        const salutoImage = this.add.image(this.cameras.main.centerX, this.cameras.main.height * 0.1, 'finePieta')
            .setOrigin(0.5, 0);
        const scaleX = this.cameras.main.width / salutoImage.width;
        const scaleY = (this.cameras.main.height * 0.5) / salutoImage.height;
        const scale = Math.min(scaleX, scaleY);
        salutoImage.setScale(scale);

        // Mostra solo il punteggio di questo livello
        const scoreText = this.add.text(
            this.cameras.main.centerX,
            salutoImage.y + salutoImage.displayHeight + 40,
            `Punteggio livello: ${data.score}`, {
                fontFamily: 'Poppins',
                fontSize: '28px',
                color: '#343434',
                fontWeight: 'bold'
            }
        ).setOrigin(0.5);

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
        ).setOrigin(0.5);

        // Aggiorna GameState PRIMA di salvare
        GameState.elapsedTime = data.time; // oppure il valore corretto del tempo trascorso

        // —––––– SALVATAGGIO LOCALE –––––—
        const userId = localStorage.getItem('userId');
        if (userId) {
            const localStoragePrefix = `user_${userId}_`;
            const elapsed = GameState.elapsedTime;
            const score = GameState.currentScore;
            
            // Salva i dati nel localStorage associandoli all'ID utente
            localStorage.setItem(`${localStoragePrefix}lastCheckpoint`, 'Ftotem');
            localStorage.setItem(`${localStoragePrefix}lastElapsed`, elapsed);
            localStorage.setItem(`${localStoragePrefix}lastScore`, score);
            
            console.log('Dati salvati nel localStorage:', { checkpoint: 'Ftotem', elapsed, score });
        }
        // —––––––––––––––––––––––––––––––––––––—

        // Pulsante per proseguire al prossimo livello
        const continueButton = createPrimaryButton(
            this,
            this.cameras.main.centerX,
            timeText.y + 60,
            'Prossimo Livello',
            
            //versione con blocco
            () => this.scene.start('Ftotem')

            //versione senza blocco
            // () => this.scene.start('FortezzaGostIntro')
        );
        // Libera la cache dell'immagine quando la scena viene distrutta
        this.events.once(Phaser.Scenes.Events.DESTROY, () => {
            this.textures.remove('finePieta');
        });
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}