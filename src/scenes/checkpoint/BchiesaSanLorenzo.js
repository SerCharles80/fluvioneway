import Phaser from 'phaser';
import { createPrimaryButton } from '../../utilita/bottonepri.js';
import { processQRCode } from './ZelencoLink.js';
import { GameState } from '../../stato/GameState.js';

export class BchiesaSanLorenzo extends Phaser.Scene {
    constructor() {
        super({ key: 'BchiesaSanLorenzo' });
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
            'Checkpoint n.1!',
            {
                fontFamily: 'Poppins',
                fontSize: '28px',
                color: '#000000ff',
                fontWeight: 'bold',
                align: 'center'
            }
        ).setOrigin(0.5);

    // Recupera l'ID utente dal localStorage
    const userId = localStorage.getItem('userId');

    if (!userId) {
        console.error('User ID not found in localStorage.');
        return;
    }

    // Recupera i dati salvati nel localStorage associati all'ID utente
    const localStoragePrefix = `user_${userId}_`;
    const lastCheckpoint = localStorage.getItem(`${localStoragePrefix}lastCheckpoint`);
    const lastElapsed = localStorage.getItem(`${localStoragePrefix}lastElapsed`);
    const lastScore = localStorage.getItem(`${localStoragePrefix}lastScore`);

    // Aggiorna lo stato del gioco se i dati sono presenti
    if (lastCheckpoint && lastElapsed && lastScore) {
        console.log('Ripristino dati salvati dal localStorage:', {
            checkpoint: lastCheckpoint,
            elapsed: lastElapsed,
            score: lastScore
        });

        GameState.elapsedTime = parseFloat(lastElapsed); // Converte il tempo in numero
        GameState.currentScore = parseInt(lastScore, 10); // Converte il punteggio in intero
        GameState.totalScore = GameState.currentScore; // Aggiorna il punteggio totale
        GameState.updateDisplay();
    }

    // Controllo di sblocco del checkpoint
    const unlocked = localStorage.getItem('checkpoint_BchiesaSanLorenzo_unlocked') === 'true';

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
            console.log('Risultato processQRCode:', result);
            if (result === "ok") {
                this.qrScanned = true;
                if (window.onQRScanComplete) window.onQRScanComplete();
                
                try {
                    // Aggiorna localStorage per indicare che il checkpoint è sbloccato
                    const elapsed = GameState.elapsedTime;
                    const score = GameState.currentScore;
                    localStorage.setItem('checkpoint_BchiesaSanLorenzo_unlocked', 'true');
                    console.log('Checkpoint sbloccato:', localStorage.getItem('checkpoint_BchiesaSanLorenzo_unlocked'));
                
                    // Invia il punteggio al server tramite sk_session_end
                    await sendScoreToLeaderboard(userId, score);
                    
                    // Nascondi il pulsante "Avvia Scanner" e mostra il pulsante "Continua"
                    actionButton.setVisible(false);
                    createPrimaryButton(
                        this,
                        this.cameras.main.centerX,
                        panelY + panelHeight + 40,
                        'Continua',
                        () => { this.proceedToNextScene(); }
                    );
                } catch (err) {
                    console.error('Errore durante l\'aggiornamento del localStorage:', err.message);
                }

                this.time.delayedCall(100, () => { this.proceedToNextScene(); });
                return;
            } else if (result === "alreadyScanned") {
                if (window.onQRScanComplete) window.onQRScanComplete();
                text.setText("Eih, il codice è stato già usato! Trova un nuovo QR code in un altro punto d'interesse.");
                panel.clear();
                panel.fillStyle(0xFFFFFF, 0.9);
                panel.lineStyle(2, 0xFF0000); // Imposta bordo rosso
                panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                this.time.delayedCall(5000, () => { this.scene.restart(); });
                return;
            } else if (result === "invalid") {
                if (window.onQRScanComplete) window.onQRScanComplete();
                text.setText("Ooops! questo codice non fa parte di Secretum.");
                panel.clear();
                panel.fillStyle(0xFFFFFF, 0.9);
                panel.lineStyle(2, 0xFF0000); // Imposta bordo rosso
                panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                this.time.delayedCall(5000, () => { this.scene.restart(); });
                return;
            } else if (result === "codiceIniziale") {
                if (window.onQRScanComplete) window.onQRScanComplete();
                text.setText("Questo è il codice iniziale, trova un codice di sblocco del gioco per proseguire!");
                panel.clear();
                panel.fillStyle(0xFFFFFF, 0.9);
                panel.lineStyle(2, 0xFF0000); // Imposta bordo rosso
                panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
                this.time.delayedCall(5000, () => { this.scene.restart(); });
                return;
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
            this.scene.start('SweetPeachInstructions'); 
        });
    }
    
}
async function sendScoreToLeaderboard(userId, score) {
    try {
        console.log('[SEND] Invio punteggio a /api/sk_session_end:', { userId, score });
        const response = await fetch('/api/sk_session_end', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId, score }),
        });

        console.log('[SEND] Status risposta:', response.status);

        if (!response.ok) {
            throw new Error(`Errore durante l'aggiornamento della classifica: ${response.statusText}`);
        }

        const result = await response.json();
        console.log('[SEND] Risposta JSON dal server:', result);
        console.log('Classifica aggiornata con successo:', result);
    } catch (err) {
        console.error('[SEND] Errore durante l\'invio dei dati al server:', err.message);
    }
}