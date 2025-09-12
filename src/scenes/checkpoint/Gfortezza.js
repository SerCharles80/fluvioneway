import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { processQRCode } from './ZelencoLink.js';
import { GameState } from '../../stato/GameState.js';

export class Gfortezza extends Phaser.Scene {
    constructor() {
        super({ key: 'Gfortezza' });
        this.qrScanned = false;
    }

    preload() {
        this.load.image('mappaQR', 'assets/checkpoint/cartina-punti-gioco.png');
    }

    async create() {
        this.cameras.main.fadeIn(300);
        this.cameras.main.setBackgroundColor('#FFFBF5');

        // Aggiungi il titolo del checkpoint
        const checkpointTitle = this.add.text(
            this.cameras.main.centerX,
            20,
            'Checkpoint n.6!',
            {
                fontFamily: 'Poppins',
                fontSize: '28px',
                color: '#000000ff',
                fontWeight: 'bold',
                align: 'center'
            }
        ).setOrigin(0.5);

        // RIPRISTINO DATI DAL LOCALSTORAGE
        const userId = localStorage.getItem('userId');
        if (userId) {
            const localStoragePrefix = `user_${userId}_`;
            const lastElapsed = localStorage.getItem(`${localStoragePrefix}lastElapsed`);
            const lastScore = localStorage.getItem(`${localStoragePrefix}lastScore`);
            
            // RIPRISTINA SOLO SE GameState È VUOTO (riavvio del browser)
            if (GameState.totalScore === 0 || GameState.currentScore === 0) {
                if (lastElapsed) {
                    GameState.elapsedTime = parseInt(lastElapsed);
                }
                if (lastScore) {
                    GameState.currentScore = parseInt(lastScore);
                    GameState.totalScore = parseInt(lastScore);
                }
                console.log('Ripristino dati dal localStorage (riavvio):', {
                    elapsed: lastElapsed,
                    score: lastScore,
                    gameStateScore: GameState.currentScore
                });
            } else {
                console.log('GameState già popolato, mantengo i valori correnti:', {
                    currentScore: GameState.currentScore,
                    totalScore: GameState.totalScore
                });
            }
            
            // AGGIORNA IL CHECKPOINT CORRENTE QUANDO ARRIVI IN QUESTA SCENA
            localStorage.setItem(`${localStoragePrefix}lastCheckpoint`, 'Gfortezza');
        }

        // Mostra il punteggio/tempo (gestito da GameState)
        GameState.updateDisplay();

        //controllo di sblocco del checkpoint
        const unlocked = localStorage.getItem('checkpoint_Gfortezza_unlocked') === 'true';
        const mapWidth = this.cameras.main.width * 0.9;
        const map = this.add.image(this.cameras.main.centerX, 50, 'mappaQR').setOrigin(0.5, 0);
        const scale = mapWidth / map.width;
        map.setScale(scale);
        const panelWidth = this.cameras.main.width * 0.8;
        const panelHeight = 200;
        const panelX = (this.cameras.main.width - panelWidth) / 2;
        const panelY = map.y + map.displayHeight + 20;
        const panel = this.add.graphics();
        panel.fillStyle(0xFFFFFF, 0.9);
        panel.lineStyle(2, 0x00AAFF);
        panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
        panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
        const text = this.add.text(
            panelX + panelWidth / 2,
            panelY + panelHeight / 2,
            'Per proseguire, trova e scansiona\n uno dei QR di gioco nei punti di interesse',
            { fontFamily: 'Poppins', fontSize: '22px', color: '#000000', align: 'center', lineSpacing: 10, wordWrap: { width: panelWidth - 60 }, padding: { x: 20, y: 20 } }
        ).setOrigin(0.5);

        let actionButton;
        if (unlocked) {
            actionButton = createPrimaryButton(
                this,
                this.cameras.main.centerX,
                panelY + panelHeight + 40,
                'Continua',
                () => { this.proceedToNextScene(); }
            );
        } else {
            actionButton = createPrimaryButton(
                this,
                this.cameras.main.centerX,
                panelY + panelHeight + 40,
                'Avvia Scanner',
                () => {
                    if (typeof window.startQRScanner === 'function') {
                        this.game.pause();
                        const canvas = this.game.canvas;
                        canvas.style.display = 'none';
                        window.startQRScanner();
                        window.onQRScanComplete = () => {
                            canvas.style.display = 'block';
                            this.game.resume();
                            this.tweens.add({ targets: [map, panel, text, actionButton], alpha: 1, duration: 300 });
                        };
                    } else {
                        console.error('Scanner QR non disponibile');
                    }
                }
            );
        }

        window.handleQRCode = async (qrData) => {
            const result = processQRCode(qrData);
            if (result === "ok") {
                this.qrScanned = true;
                if (window.onQRScanComplete) window.onQRScanComplete();

                // RIMUOVI TUTTO IL BLOCCO Session - solo salvataggio locale
                console.log('QR scan successful for Gfortezza');
                localStorage.setItem('checkpoint_Gfortezza_unlocked', 'true');

                actionButton.setVisible(false);
                createPrimaryButton(
                    this,
                    this.cameras.main.centerX,
                    panelY + panelHeight + 40,
                    'Continua',
                    () => { this.proceedToNextScene(); }
                );

                this.time.delayedCall(100, () => { this.proceedToNextScene(); });
            } else if (result === "alreadyScanned") {
                if (window.onQRScanComplete) window.onQRScanComplete();
                text.setText("Eih, il codice è stato già usato! Trova un nuovo QR code in un altro punto d'interesse.");
                panel.clear();
                panel.fillStyle(0xFFFFFF, 0.9);
                panel.lineStyle(2, 0xFF0000);
                panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                this.time.delayedCall(5000, () => { this.scene.restart(); });
            } else if (result === "invalid") {
                if (window.onQRScanComplete) window.onQRScanComplete();
                text.setText("Ooops! questo codice non fa parte di Secretum.");
                panel.clear();
                panel.fillStyle(0xFFFFFF, 0.9);
                panel.lineStyle(2, 0xFF0000);
                panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                this.time.delayedCall(5000, () => { this.scene.restart(); });
            } else if (result === "codiceIniziale") {
                if (window.onQRScanComplete) window.onQRScanComplete();
                text.setText("Questo è il codice iniziale, trova un codice di sblocco del gioco per proseguire!");
                panel.clear();
                panel.fillStyle(0xFFFFFF, 0.9);
                panel.lineStyle(2, 0xFF0000);
                panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                this.time.delayedCall(5000, () => { this.scene.restart(); });
            }
        };
        this.events.on('shutdown', () => { 
            delete window.handleQRCode; 
            delete window.onQRScanComplete; 
        });
    }

    proceedToNextScene() {
        this.cameras.main.fadeOut(500);
        this.cameras.main.once('camerafadeoutcomplete', () => { 
            this.scene.start('SciaboloneIntro'); 
        });
    }
}
