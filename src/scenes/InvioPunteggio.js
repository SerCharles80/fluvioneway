// Importazione delle dipendenze necessarie
import Phaser from 'phaser';
import { createPrimaryButton } from '../utilita/bottonepri.js';
import { GameState } from '../stato/GameState.js';

/**
 * Scena di invio punteggio
 * Gestisce la visualizzazione del punteggio finale, il controllo del punteggio esistente
 * e il salvataggio del punteggio finale nel database
 */
export class InvioPunteggio extends Phaser.Scene {
    constructor() {
        super({ key: 'InvioPunteggio' });
    }

    /**
     * Carica le risorse necessarie per la scena
     */
    preload() {
        this.load.image('sfondoFinale', 'assets/sfondo-finale.png');
    }

    /**
     * Inizializza la scena e gestisce il salvataggio del punteggio
     */
    create() {
        this.cameras.main.fadeIn(500, 255, 255, 255); // Effetto di fade in dal bianco
        
        // Aggiunge lo sfondo della scena
        const bg = this.add.image(0, 0, 'sfondoFinale')
            .setOrigin(0)
            .setDisplaySize(this.cameras.main.width, this.cameras.main.height);

        // Avvia immediatamente la gestione del punteggio
        this.handleScoreManagement();
    }

    /**
     * Gestisce la visualizzazione e il salvataggio del punteggio
     */
    handleScoreManagement() {
        // Calcola le dimensioni del pannello per il punteggio
        const panelWidth = this.cameras.main.width * 0.9;
        const panelHeight = this.cameras.main.height * 0.7;
        const panelX = (this.cameras.main.width - panelWidth) / 2;
        const panelY = (this.cameras.main.height - panelHeight) / 2;

        // Disegna il pannello del punteggio con bordi arrotondati
        const panel = this.add.graphics();
        panel.fillStyle(0xFFFFFF, 0.9); // Sfondo bianco semi-trasparente
        panel.lineStyle(2, 0x00AAFF); // Bordo blu
        panel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);
        panel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, 15);

        // Crea una maschera per limitare la visualizzazione del testo al pannello
        const maskShape = this.make.graphics({});
        maskShape.fillRect(panelX, panelY, panelWidth, panelHeight);
        const mask = maskShape.createGeometryMask();

        const messageWidth = this.cameras.main.width * 0.8;
                                
        // Messaggio di ringraziamento con punteggio ottenuto (inizialmente invisibile)
        const finalMessage = this.add.text(
            panelX + panelWidth / 2,
            panelY + panelHeight / 2 - 30, // Spostato più in alto
            `Grazie per aver giocato a\nSECRETUM Key of Acquaviva\n\n\nDurante il gioco hai totalizzato`,
            {
                fontFamily: 'Poppins',
                fontSize: '22px',
                color: '#000000',
                align: 'center',
                lineSpacing: 5,
                padding: { x: 10, y: 0 },
                wordWrap: { width: messageWidth }
            }
        ).setOrigin(0.1).setAlpha(0); // Invisibile all'inizio
        finalMessage.setMask(mask);
        
        // Testo separato per il punteggio con font aumentato di 3px e colore diverso (inizialmente invisibile)
        const scoreText = this.add.text(
            panelX + panelWidth / 2,
            panelY + panelHeight / 2 + 20, // Sotto il messaggio principale
            `${GameState.totalScore} punti`,
            {
                fontFamily: 'Poppins',
                fontSize: '25px', // 3px più grande del normale (22px + 3px)
                color: '#FF6B35', // Colore arancione per evidenziare
                align: 'center',
                fontWeight: 'bold'
            }
        ).setOrigin(0.5).setAlpha(0); // Invisibile all'inizio
        scoreText.setMask(mask);

        // === SISTEMA DI SALVATAGGIO PUNTEGGIO ===
        console.log('=== DEBUG INIZIO SALVATAGGIO PUNTEGGIO ===');
        
        // Recupera i dati dell'utente dal localStorage
        const userId = localStorage.getItem('userId');
        const sessionId = localStorage.getItem(`user_${userId}_sessionId`);

        // Verifica che i dati essenziali siano presenti
        if (!sessionId || !userId) {
            console.error('❌ ERRORE: Dati mancanti! userId:', userId, 'sessionId:', sessionId);
            return;
        }

        const finalScore = GameState.totalScore;
        const finalTime = GameState.elapsedTime;

        // CONTROLLO PUNTEGGIO ESISTENTE
        // Verifica se l'utente ha già un punteggio salvato nel database
        fetch(`https://secretumkey.it/wp-json/secretumkey/v1/user/${userId}/score`, {
            method: 'GET',
            headers: { 'X-API-KEY': 'fat05625-sepret-l7i8c9a0z7z9i6t9u4-fjao' }
        })
        .then(response => response.json())
        .then(data => {
            console.log('📊 Risposta controllo punteggio:', data);
            const existingScore = data.total_score || 0;
            
            // Ritarda di mezzo secondo prima di mostrare i risultati
            this.time.delayedCall(500, () => {
                if (existingScore > 0) {
                    // PUNTEGGIO ESISTENTE TROVATO
                    console.log('⚠️ Punteggio esistente trovato:', existingScore);
                    
                    // Mostra il messaggio di conferma per l'aggiornamento
                    finalMessage.setText(`Questo è il tuo punteggio attuale in classifica:`);
                    finalMessage.y = panelY + panelHeight / 2 - 160; // Spostiamo il messaggio più in alto
                    
                    // Crea testo separato per il punteggio attuale evidenziato (invisibile all'inizio)
                    const currentScoreText = this.add.text(
                        panelX + panelWidth / 2,
                        panelY + panelHeight / 2 - 110, // Sotto il messaggio
                        `${existingScore} punti`,
                        {
                            fontFamily: 'Poppins',
                            fontSize: '25px', // 3px più grande
                            color: '#0066CC', // Blu per il punteggio attuale
                            align: 'center',
                            fontWeight: 'bold'
                        }
                    ).setOrigin(0.5).setAlpha(0);
                    currentScoreText.setMask(mask);
                    
                    // Testo "Vuoi aggiornarlo con il nuovo?" (invisibile all'inizio)
                    const updateQuestionText = this.add.text(
                        panelX + panelWidth / 2,
                        panelY + panelHeight / 2 - 30, // Sotto il punteggio attuale
                        `Aggiorna con il nuovo\no torna al profilo`,
                        {
                            fontFamily: 'Poppins',
                            fontSize: '20px',
                            color: '#000000',
                            align: 'center'
                        }
                    ).setOrigin(0.5).setAlpha(0);
                    updateQuestionText.setMask(mask);
                    
                    // Nuovo punteggio evidenziato (invisibile all'inizio)
                    const newScoreText = this.add.text(
                        panelX + panelWidth / 2,
                        panelY + panelHeight / 2 + 10, // Sotto la domanda
                        `${finalScore} punti`,
                        {
                            fontFamily: 'Poppins',
                            fontSize: '25px', // 3px più grande
                            color: '#FF6B35', // Arancione per il nuovo punteggio
                            align: 'center',
                            fontWeight: 'bold'
                        }
                    ).setOrigin(0.5).setAlpha(0);
                    newScoreText.setMask(mask);
                    
                    // Crea il pulsante "Aggiorna" (invisibile all'inizio)
                    const updateButton = createPrimaryButton(
                        this,
                        panelX + panelWidth / 2, // Centrato
                        panelY + panelHeight - 120, // Spostato più in alto per avere 30px di margine
                        'Aggiorna',
                        () => {
                            console.log('👤 Utente ha confermato l\'aggiornamento del punteggio');
                            
                            // Fade out degli elementi attuali
                            this.tweens.add({
                                targets: [finalMessage, currentScoreText, updateQuestionText, newScoreText, updateButton, homeButton],
                                alpha: 0,
                                duration: 300,
                                onComplete: () => {
                                    // Dopo il fade out, aggiorna il messaggio e fai fade in
                                    finalMessage.setText(`Aggiornamento punteggio in corso...\n\nNuovo punteggio: ${finalScore} punti`);
                                    finalMessage.y = panelY + panelHeight / 2; // Centra il messaggio
                                    
                                    this.tweens.add({
                                        targets: finalMessage,
                                        alpha: 1,
                                        duration: 500,
                                        onComplete: () => {
                                            // Procede con il salvataggio dopo la conferma
                                            this.saveScoreToServer(finalScore, finalTime, userId, sessionId, panelY, panelHeight);
                                        }
                                    });
                                }
                            });
                        }
                    );
                    updateButton.setAlpha(0);
                    
                    // Crea il pulsante "Home" (invisibile all'inizio)
                    const homeButton = createPrimaryButton(
                        this,
                        panelX + panelWidth / 2, // Centrato
                        panelY + panelHeight - 60, // 30px di distanza dal pulsante Aggiorna
                        'Profilo',
                        () => {
                            console.log('🏠 Utente ha scelto di tornare alla home senza aggiornare');
                            window.location.href = 'https://secretumkey.it/mio-account/';
                        }
                    );
                    homeButton.setAlpha(0);
                    
                    // Fade in sequenziale degli elementi
                    this.tweens.add({
                        targets: finalMessage,
                        alpha: 1,
                        duration: 500,
                        onComplete: () => {
                            this.tweens.add({
                                targets: currentScoreText,
                                alpha: 1,
                                duration: 500,
                                onComplete: () => {
                                    this.tweens.add({
                                        targets: updateQuestionText,
                                        alpha: 1,
                                        duration: 500,
                                        onComplete: () => {
                                            this.tweens.add({
                                                targets: newScoreText,
                                                alpha: 1,
                                                duration: 500,
                                                onComplete: () => {
                                                    this.tweens.add({
                                                        targets: [updateButton, homeButton],
                                                        alpha: 1,
                                                        duration: 500
                                                    });
                                                }
                                            });
                                        }
                                    });
                                }
                            });
                        }
                    });
                } else {
                    // PRIMO PUNTEGGIO - Mostra 0 punti come punteggio attuale
                    console.log('✅ Primo punteggio per questo utente, punteggio attuale: 0');
                    
                    // Mostra il messaggio di conferma per l'aggiornamento con 0 punti
                    finalMessage.setText(`Questo è il tuo punteggio attuale in classifica:`);
                    finalMessage.y = panelY + panelHeight / 2 - 160; // Spostiamo il messaggio più in alto
                    
                    // Crea testo separato per il punteggio attuale evidenziato (0 punti) (invisibile all'inizio)
                    const currentScoreText = this.add.text(
                        panelX + panelWidth / 2,
                        panelY + panelHeight / 2 - 110, // Sotto il messaggio
                        `0 punti`,
                        {
                            fontFamily: 'Poppins',
                            fontSize: '25px', // 3px più grande
                            color: '#0066CC', // Blu per il punteggio attuale
                            align: 'center',
                            fontWeight: 'bold'
                        }
                    ).setOrigin(0.5).setAlpha(0);
                    currentScoreText.setMask(mask);
                    
                    // Testo "Vuoi aggiornarlo con il nuovo?" (invisibile all'inizio)
                    const updateQuestionText = this.add.text(
                        panelX + panelWidth / 2,
                        panelY + panelHeight / 2 - 30, // Sotto il punteggio attuale
                        `Salva il nuovo punteggio\no torna al profilo`,
                        {
                            fontFamily: 'Poppins',
                            fontSize: '20px',
                            color: '#000000',
                            align: 'center'
                        }
                    ).setOrigin(0.5).setAlpha(0);
                    updateQuestionText.setMask(mask);
                    
                    // Nuovo punteggio evidenziato (invisibile all'inizio)
                    const newScoreText = this.add.text(
                        panelX + panelWidth / 2,
                        panelY + panelHeight / 2 + 10, // Sotto la domanda
                        `${finalScore} punti`,
                        {
                            fontFamily: 'Poppins',
                            fontSize: '25px', // 3px più grande
                            color: '#FF6B35', // Arancione per il nuovo punteggio
                            align: 'center',
                            fontWeight: 'bold'
                        }
                    ).setOrigin(0.5).setAlpha(0);
                    newScoreText.setMask(mask);
                    
                    // Crea il pulsante "Salva" per il primo punteggio (invisibile all'inizio)
                    const updateButton = createPrimaryButton(
                        this,
                        panelX + panelWidth / 2, // Centrato
                        panelY + panelHeight - 120, // Spostato più in alto per avere 30px di margine
                        'Salva',
                        () => {
                            console.log('👤 Utente ha confermato il salvataggio del primo punteggio');
                            
                            // Fade out degli elementi attuali
                            this.tweens.add({
                                targets: [finalMessage, currentScoreText, updateQuestionText, newScoreText, updateButton, homeButton],
                                alpha: 0,
                                duration: 300,
                                onComplete: () => {
                                    // Dopo il fade out, aggiorna il messaggio e fai fade in
                                    finalMessage.setText(`Salvataggio punteggio in corso...\n\nPunteggio: ${finalScore} punti`);
                                    finalMessage.y = panelY + panelHeight / 2; // Centra il messaggio
                                    
                                    this.tweens.add({
                                        targets: finalMessage,
                                        alpha: 1,
                                        duration: 500,
                                        onComplete: () => {
                                            // Procede con il salvataggio
                                            this.saveScoreToServer(finalScore, finalTime, userId, sessionId, panelY, panelHeight);
                                        }
                                    });
                                }
                            });
                        }
                    );
                    updateButton.setAlpha(0);
                    
                    // Crea il pulsante "Profilo" (invisibile all'inizio)
                    const homeButton = createPrimaryButton(
                        this,
                        panelX + panelWidth / 2, // Centrato
                        panelY + panelHeight - 60, // 30px di distanza dal pulsante Salva
                        'Profilo',
                        () => {
                            console.log('🏠 Utente ha scelto di tornare al profilo senza salvare');
                            window.location.href = 'https://secretumkey.it/mio-account/';
                        }
                    );
                    homeButton.setAlpha(0);
                    
                    // Fade in sequenziale degli elementi
                    this.tweens.add({
                        targets: finalMessage,
                        alpha: 1,
                        duration: 500,
                        onComplete: () => {
                            this.tweens.add({
                                targets: currentScoreText,
                                alpha: 1,
                                duration: 500,
                                onComplete: () => {
                                    this.tweens.add({
                                        targets: updateQuestionText,
                                        alpha: 1,
                                        duration: 500,
                                        onComplete: () => {
                                            this.tweens.add({
                                                targets: newScoreText,
                                                alpha: 1,
                                                duration: 500,
                                                onComplete: () => {
                                                    this.tweens.add({
                                                        targets: [updateButton, homeButton],
                                                        alpha: 1,
                                                        duration: 500
                                                    });
                                                }
                                            });
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        })
        .catch(error => {
            // In caso di errore nel controllo, procede comunque con il salvataggio
            console.error('❌ Errore nel controllo punteggio esistente:', error);
            console.log('⚠️ Procedo comunque con il salvataggio...');
            this.saveScoreToServer(finalScore, finalTime, userId, sessionId, panelY, panelHeight);
        });
    }

    /**
     * Salva il punteggio finale nel database del server
     * Gestisce la sequenza: salvataggio sessione -> chiusura sessione -> trasferimento al profilo
     * 
     * @param {number} finalScore - Punteggio finale ottenuto
     * @param {number} finalTime - Tempo totale di gioco in secondi
     * @param {string} userId - ID dell'utente
     * @param {string} sessionId - ID della sessione di gioco
     * @param {number} panelY - Posizione Y del pannello (per posizionare il pulsante Home)
     * @param {number} panelHeight - Altezza del pannello
     */
    saveScoreToServer(finalScore, finalTime, userId, sessionId, panelY, panelHeight) {
        console.log('💾 Avvio salvataggio punteggio sul server...');
        
        // Prepara il payload per il salvataggio della sessione
        const savePayload = {
            session_id: parseInt(sessionId),
            checkpoint: 'game_completed', // Indica che il gioco è stato completato
            elapsed_time: finalTime,
            score: finalScore
        };

        console.log('📤 Payload per /session/save:', savePayload);

        // FASE 1: Salva la sessione con il punteggio finale
        fetch('https://secretumkey.it/wp-json/secretumkey/v1/session/save', {
            method: 'POST',
            credentials: 'include', // Include i cookie di autenticazione
            headers: { 
                'Content-Type': 'application/json',
                'X-API-KEY': 'fat05625-sepret-l7i8c9a0z7z9i6t9u4-fjao'
            },
            body: JSON.stringify(savePayload)
        })
        .then(response => {
            console.log('📡 Risposta /session/save - Status:', response.status);
            if (!response.ok) {
                throw new Error(`Errore HTTP ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('✅ Sessione salvata con successo:', data);
            
            // FASE 2: Chiude la sessione e trasferisce il punteggio al profilo utente
            console.log('📤 Avvio chiusura sessione...');
            return fetch('https://secretumkey.it/wp-json/secretumkey/v1/session/end', {
                method: 'POST',
                credentials: 'include',
                headers: { 
                    'Content-Type': 'application/json',
                    'X-API-KEY': 'fat05625-sepret-l7i8c9a0z7z9i6t9u4-fjao'
                },
                body: JSON.stringify({ session_id: parseInt(sessionId) })
            });
        })
        .then(response => {
            console.log('📡 Risposta /session/end - Status:', response.status);
            if (!response.ok) {
                throw new Error(`Errore HTTP ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('✅ Sessione chiusa e punteggio trasferito:', data);
            console.log('🎉 PROCESSO COMPLETATO: Punteggio salvato nel profilo utente!');
            
            // Mostra il pulsante Home per tornare all'account
            this.showHomeButton(panelY, panelHeight);
        })
        .catch(error => {
            // Gestisce eventuali errori durante il salvataggio
            console.error('❌ ERRORE durante il salvataggio:', error);
            console.error('📋 Dettagli errore:', error.message);
            
            // Mostra comunque il pulsante Home anche in caso di errore
            console.log('⚠️ Mostro il pulsante Home nonostante l\'errore');
            this.showHomeButton(panelY, panelHeight);
        });
    }

    /**
     * Crea e mostra il pulsante "Home" per tornare alla pagina del profilo utente
     * 
     * @param {number} panelY - Posizione Y del pannello dei crediti
     * @param {number} panelHeight - Altezza del pannello dei crediti
     */
    showHomeButton(panelY, panelHeight) {
        console.log('🏠 Creazione pulsante Home');
        createPrimaryButton(
            this,
            this.cameras.main.centerX,
            panelY + panelHeight + 40, // Posiziona sotto il pannello dei crediti
            'Home',
            () => { 
                console.log('🏠 Reindirizzamento alla pagina account...');
                window.location.href = 'https://secretumkey.it/mio-account/'; 
            }
        );
    }
}