import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { GameState } from '../../stato/GameState.js';

export class FineWerisAcquaviva extends Phaser.Scene {
    constructor() {
        super({ key: 'FineWerisAcquaviva' });
    }

    preload() {
        this.load.image('saluto', 'assets/wherisacquaviva/esultanza-wherise.png');
    }

    async create(data) {
        const timeInSeconds = Math.floor(data.time / 1000);
        const finalScore = data.score - timeInSeconds;
        
        GameState.addScore(finalScore);
        GameState.currentScore = GameState.totalScore;

        this.cameras.main.setBackgroundColor('#FFFBF5');
        this.cameras.main.fadeIn(500, 255, 251, 245);

        const salutoImage = this.add.image(this.cameras.main.centerX, this.cameras.main.height * 0.1, 'saluto')
            .setOrigin(0.5, 0);
        const scaleX = this.cameras.main.width / salutoImage.width;
        const scaleY = (this.cameras.main.height * 0.6) / salutoImage.height;
        const scale = Math.min(scaleX, scaleY);
        salutoImage.setScale(scale);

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

            // Calcola il tempo totale trascorso
            const elapsed = GameState.elapsedTime; // secondi complessivi
            const score = GameState.currentScore; // punteggio complessivo

            // Recupera l'ID utente dal localStorage
            const userId = localStorage.getItem('userId');

            if (!userId) {
                console.error('User ID not found in localStorage.');
                return;
            }

            // Crea un prefisso per le chiavi del localStorage basato sull'ID utente
            const localStoragePrefix = `user_${userId}_`;

            // Salva i dati nel localStorage associandoli all'ID utente
            localStorage.setItem(`${localStoragePrefix}lastCheckpoint`, 'BchiesaSanLorenzo');
            localStorage.setItem(`${localStoragePrefix}lastElapsed`, elapsed);
            localStorage.setItem(`${localStoragePrefix}lastScore`, score);

            console.log('Session data saved to localStorage:', {
                checkpoint: 'BchiesaSanLorenzo',
                elapsed,
                score
            });

        //pulsante prosegui
        const continueButton = createPrimaryButton(
            this,
            this.cameras.main.centerX,
            timeText.y + 60,
            'Prossimo Livello',
            
            //con blocco
            () => this.scene.start('BchiesaSanLorenzo'),
            
            //senza blocco
            //() => this.scene.start('SweetPeachInstructions'), 
        );
        this.events.once(Phaser.Scenes.Events.DESTROY, () => {
            this.textures.remove('saluto');
        });
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}
