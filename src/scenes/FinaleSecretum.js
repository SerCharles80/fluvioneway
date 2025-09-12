// Importazione delle dipendenze necessarie
import Phaser from 'phaser';
import { createPrimaryButton } from '../utilita/bottonepri.js';
import { GameState } from '../stato/GameState.js';

/**
 * Scena finale del gioco Secretum
 * Gestisce la visualizzazione del video finale e dei crediti
 * Al termine passa alla scena di invio punteggio
 */
export class FinaleSecretum extends Phaser.Scene {
    constructor() {
        super({ key: 'FinaleSecretum' });
        this.creditsShown = false; // Flag per evitare la doppia visualizzazione dei crediti
    }

    /**
     * Carica le risorse necessarie per la scena finale
     */
    preload() {
        this.load.video('finalVideo', 'assets/video-finale.mp4', 'loadeddata', false, true);
        this.load.image('sfondoFinale', 'assets/sfondo-finale.png');
    }

    /**
     * Inizializza la scena e avvia il video finale
     */
    create() {
        this.creditsShown = false;
        this.cameras.main.fadeIn(500, 0, 0, 0); // Effetto di fade in dal nero
        
        // Crea e configura il video finale
        const video = this.add.video(this.cameras.main.centerX, this.cameras.main.centerY, 'finalVideo');
        video.setDisplaySize(this.cameras.main.width * 0.36, this.cameras.main.height * 0.2);
        video.setOrigin(0.5);
        video.play(false); // Riproduce il video una sola volta

        // Gestisce la fine del video con entrambi gli eventi per maggiore compatibilità
        video.on('complete', this.handleVideoComplete, this);
        video.on('ended', this.handleVideoComplete, this);
    }

    /**
     * Gestisce il completamento del video finale
     * Avvia la transizione verso i crediti
     */
    handleVideoComplete() {
        this.cameras.main.fadeOut(1000, 255, 255, 255); // Fade out al bianco
        
        // Previene la doppia esecuzione dei crediti
        if (!this.creditsShown) {
            this.creditsShown = true;
            this.time.delayedCall(1200, () => {
                this.cameras.main.fadeIn(1000); // Fade in per i crediti
                this.showCredits();
            });
        }
    }

    /**
     * Visualizza i crediti del gioco con scroll automatico
     * Al termine reindirizza alla scena di invio punteggio
     */
    showCredits() {
        // Aggiunge lo sfondo della scena finale
        const bg = this.add.image(0, 0, 'sfondoFinale')
            .setOrigin(0)
            .setDisplaySize(this.cameras.main.width, this.cameras.main.height);

        // Calcola le dimensioni del pannello dei crediti (70% dell'altezza schermo)
        const panelWidth = this.cameras.main.width * 0.9;
        const panelHeight = this.cameras.main.height * 0.7;
        const panelX = (this.cameras.main.width - panelWidth) / 2;
        const panelY = (this.cameras.main.height - panelHeight) / 2;

        // Disegna il pannello dei crediti con bordi arrotondati
        const panel = this.add.graphics();
        panel.fillStyle(0xFFFFFF, 0.9); // Sfondo bianco semi-trasparente
        panel.lineStyle(2, 0x00AAFF); // Bordo blu
        panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
        panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);

        // Crea una maschera per limitare la visualizzazione del testo al pannello
        const maskShape = this.make.graphics({});
        maskShape.fillRect(panelX, panelY, panelWidth, panelHeight);
        const mask = maskShape.createGeometryMask();

        // Testo completo dei crediti del gioco
        const creditsText = 
            "SECRETUM\nKey of Acquaviva\n\nUn progetto di:\nComune di Acquaviva Picena\nEmanuele Luciani\n\nCrediti:\n\nSviluppo Gioco\nTeam Secretum\n\nGame Design\nCarlo Carlini\n\nGrafica e illustrazioni\nAlessandro Ricci\n\nProgrammazione\nCarlini Carlo\n\nTesting\nTeam Secretum\n\nRingraziamenti Speciali\nComune di Acquaviva Picena\nPro Loco Acquaviva\nMuseo della Fortezza\nCittadini di Acquaviva\n\n© 2025 Tutti i diritti riservati";

        // Crea l'elemento di testo scorrevole
        const credits = this.add.text(
            panelX + panelWidth / 2,
            panelY + panelHeight, // Inizia dal fondo del pannello
            creditsText,
            {
                fontFamily: 'Poppins',
                fontSize: '22px',
                color: '#000000',
                align: 'center',
                lineSpacing: 10,
                padding: { x: 10, y: 0 }
            }
        ).setOrigin(0.5, 0);

        credits.setMask(mask); // Applica la maschera per il clipping

        // Animazione di scroll dei crediti verso l'alto
        this.tweens.add({
            targets: credits,
            y: panelY - credits.height, // Scorre fino a sparire completamente in alto
            duration: 20000, // 20 secondi di durata
            ease: 'Linear',
            onComplete: () => {
                // Al termine dello scroll dei crediti, passa alla scena di invio punteggio
                this.cameras.main.fadeOut(1000, 255, 255, 255);
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.scene.start('InvioPunteggio');
                });
            }
        });
    }

}