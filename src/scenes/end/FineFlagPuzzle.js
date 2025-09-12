import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { GameState } from '../../stato/GameState.js';

export class FineFlagPuzzle extends Phaser.Scene {
    constructor() {
        super({ key: 'FineFlagPuzzle' });
    }

    preload() {
        // Carica l'immagine di saluto senza riferimenti audio
        this.load.image('salutoFlag', 'assets/flagpuzzle/esultanza-flagpuzle.png');
    }

    async create(data) {
        const timeInSeconds = Math.floor(data.time / 1000);
        const finalScore = data.score - timeInSeconds;
        
        GameState.addScore(finalScore);
        GameState.currentScore = GameState.totalScore;
        
        this.cameras.main.setBackgroundColor('#FFFBF5');
        this.cameras.main.fadeIn(500, 255, 251, 245);

        // Aggiunge l'immagine di saluto centrata in alto
        const salutoImage = this.add.image(
            this.cameras.main.centerX,
            this.cameras.main.height * 0.1,
            'salutoFlag'
        ).setOrigin(0.5, 0);
        const scaleX = this.cameras.main.width / salutoImage.width;
        const scaleY = (this.cameras.main.height * 0.6) / salutoImage.height;
        salutoImage.setScale(Math.min(scaleX, scaleY));
                
        // Mostra il punteggio di livello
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

        // Mostra il tempo di gioco formattato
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

        // —––––– SALVATAGGIO LOCALE –––––—
        const userId = localStorage.getItem('userId');
        if (userId) {
            const localStoragePrefix = `user_${userId}_`;
            const elapsed = GameState.elapsedTime;
            const score = GameState.currentScore;
            
            // Salva i dati nel localStorage associandoli all'ID utente
            localStorage.setItem(`${localStoragePrefix}lastCheckpoint`, 'CpalazzoChiappini');
            localStorage.setItem(`${localStoragePrefix}lastElapsed`, elapsed);
            localStorage.setItem(`${localStoragePrefix}lastScore`, score);
            
            console.log('Dati salvati nel localStorage:', { checkpoint: 'CpalazzoChiappini', elapsed, score });
        }
        // —––––– INTEGRAZIONE SESSIONE –––––—
            // const elapsed = GameState.elapsedTime;    // secondi
            // const score   = GameState.currentScore;   // punteggio corrente
            // try {
            // await Session.saveSession('CpalazzoChiappini', elapsed, score);
            // console.log('SessionManager: saved checkpoint CpalazzoChiappini', { elapsed, score });

            // localStorage.setItem('sk_lastCheckpoint', 'CpalazzoChiappini');
            // localStorage.setItem('sk_lastElapsed', elapsed);
            // localStorage.setItem('sk_lastScore', score);

            // const pausedAt = await Session.pauseCheckpoint('CpalazzoChiappini');
            // console.log('SessionManager: paused at', pausedAt);
            // } catch (e) {
            // console.warn('SessionManager error on save/pause:', e.message);
            // }
            // —––––––––––––––––––––––––––––––––––––—
            


        // Pulsante "Prossimo Livello" che passa alla scena introduttiva del livello successivo
        const continueButton = createPrimaryButton(
            this,
            this.cameras.main.centerX,
            timeText.y + 60,
            'Prossimo Livello',

            //versione con blocco
            () => this.scene.start('CpalazzoChiappini')

            //versione sbloccata
            // () => this.scene.start('IcomuneIntro')
        );

        
        // Libera la cache dell'immagine quando la scena viene distrutta
        this.events.once(Phaser.Scenes.Events.DESTROY, () => {
            this.textures.remove('salutoFlag');
        });
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}