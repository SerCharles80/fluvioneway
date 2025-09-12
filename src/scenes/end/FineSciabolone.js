import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { GameState } from '../../stato/GameState.js';  // Add this import

export class FineSciabolone extends Phaser.Scene {
    constructor() {
        super({ key: 'FineSciabolone' });
    }

    preload() {
        // Carica l'immagine di saluto
        this.load.image('salutoSciabolone', 'assets/sciabolone/fine-sciabolone.png');
    }

    create(data) {
        // Calcola il punteggio finale sottraendo il tempo in secondi
        const timeInSeconds = Math.floor(data.time / 1000);
        const finalScore = data.score - timeInSeconds;
        
        // Aggiorna il punteggio totale in GameState (che gestirà l'update del div HTML)
        GameState.addScore(finalScore);
        GameState.currentScore = GameState.totalScore;

        // —––––– SALVATAGGIO LOCALE FINALE –––––—
        const userId = localStorage.getItem('userId');
        if (userId) {
            const localStoragePrefix = `user_${userId}_`;
            const elapsed = GameState.elapsedTime;
            const score = GameState.currentScore;
            
            // Salva i dati finali nel localStorage E marca il gioco come completato
            localStorage.setItem(`${localStoragePrefix}lastCheckpoint`, 'FinaleSecretum');
            localStorage.setItem(`${localStoragePrefix}lastElapsed`, elapsed);
            localStorage.setItem(`${localStoragePrefix}lastScore`, score);
            localStorage.setItem(`${localStoragePrefix}gameCompleted`, 'true');
            
            console.log('Gioco COMPLETATO - dati salvati nel localStorage:', { elapsed, score, completed: true });
        }
        // —––––––––––––––––––––––––––––––––––––—

        // Imposta lo sfondo e fade in
        this.cameras.main.setBackgroundColor('#FFFBF5');
        this.cameras.main.fadeIn(500, 255, 251, 245);

        // Mostra l'immagine di saluto
        const salutoImage = this.add.image(this.cameras.main.centerX, this.cameras.main.height * 0.1, 'salutoSciabolone')
            .setOrigin(0.5, 0);
        const scaleX = this.cameras.main.width / salutoImage.width;
        const scaleY = (this.cameras.main.height * 0.6) / salutoImage.height;
        const scale = Math.min(scaleX, scaleY);
        salutoImage.setScale(scale);

        // Mostra solo il punteggio di questo livello
        const scoreText = this.add.text(
            this.cameras.main.centerX,
            salutoImage.y + salutoImage.displayHeight + 20,
            `Punteggio livello: ${finalScore}`, {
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

        // Pulsante per proseguire
        const continueButton = createPrimaryButton(
            this,
            this.cameras.main.centerX,
            timeText.y + 60,
            'Vai alla Fortezza',
            () => this.scene.start('FinaleSecretum')
        );
        // Libera la cache dell'immagine quando la scena viene distrutta
        this.events.once(Phaser.Scenes.Events.DESTROY, () => {
            this.textures.remove('salutoSciabolone');
        });
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}