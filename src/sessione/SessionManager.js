// Chiave API per autenticare le richieste verso il backend
const API_KEY = 'fat05625-sepret-l7i8c9a0z7z9i6t9u4-fjao';
// URL base dell'API REST del backend
const API_BASE = 'https://secretumkey.it/wp-json/secretumkey/v1';

// Variabile per memorizzare l'ID della sessione corrente
let sessionId = null;
// Variabile per memorizzare l'ID dell'utente corrente
let userId = null;

// Oggetto principale che gestisce la sessione utente e le interazioni con il backend
const Session = {
    /**
     * Esegue una richiesta API al backend.
     * @param {string} path - Il percorso relativo dell'endpoint API.
     * @param {object} options - Opzioni fetch (metodo, body, headers, ecc).
     * @returns {Promise<object>} - Risposta JSON dal backend.
     */
    async apiRequest(path, options = {}) {
        const defaultHeaders = {
            'Content-Type': 'application/json',
            'X-API-KEY': API_KEY
        };
        const mergedHeaders = { ...defaultHeaders, ...(options.headers || {}) };
        const fetchOptions = {
            ...options,
            credentials: 'include',
            headers: mergedHeaders
        };

        console.log('Request:', { // Aggiunto log
            url: API_BASE + path,
            method: options.method || 'GET',
            headers: mergedHeaders,
            body: options.body
        });

        const res = await fetch(API_BASE + path, fetchOptions);

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            console.error('Dettagli errore:', { // Aggiunto log
                url: API_BASE + path,
                stato: res.status,
                testoStato: res.statusText,
                headers: Object.fromEntries([...res.headers.entries()]),
                risposta: err
            });
            throw new Error(err.message || `HTTP ${res.status}`);
        }
        const data = await res.json(); // Aggiunto log
        console.log('Response data:', data);
        return data;
    },

    /**
     * Effettua il login dell'utente con username e password.
     * Salva l'userId ottenuto dal backend.
     * @param {string} username
     * @param {string} password
     * @returns {Promise<string>} - Restituisce l'userId.
     */
    async login(username, password) {
        console.log('SessionManager: login called', username, password); // Aggiunto log
        const data = await this.apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        userId = data.user_id;
        localStorage.setItem('sk_userId', userId);
        console.log('SessionManager: logged in user', userId);
        return userId;
    },

    /**
     * Avvia una nuova sessione per l'utente specificato.
     * Salva il sessionId ottenuto dal backend.
     * @param {string} userId
     * @returns {Promise<string>} - Restituisce il sessionId.
     */
    async startSession(userId) {
        console.log('SessionManager: startSession called', userId); // Aggiunto log
        if (!userId) throw new Error('Utente non loggato');
        const data = await this.apiRequest('/session/start', {
            method: 'POST',
            body: JSON.stringify({ user_id: userId })
        });
        sessionId = data.session_id;
        localStorage.setItem('sk_sessionId', sessionId);
        console.log('SessionManager: session started', sessionId);
        return sessionId;
    },

    /**
     * Salva lo stato corrente della sessione (checkpoint, tempo trascorso, punteggio).
     * Aggiorna anche i dati in localStorage.
     * @param {string} checkpoint
     * @param {number} elapsedTime
     * @param {number} score
     */
    async saveSession(checkpoint, elapsedTime, score) {
        console.log('SessionManager: saveSession called', checkpoint, elapsedTime, score); // Aggiunto log
        if (!sessionId) throw new Error('Sessione non avviata');
        await this.apiRequest('/session/save', {
            method: 'POST',
            body: JSON.stringify({ session_id: sessionId, checkpoint, elapsed_time: elapsedTime, score })
        });
        localStorage.setItem('sk_lastCheckpoint', checkpoint);
        localStorage.setItem('sk_lastElapsed', elapsedTime);
        localStorage.setItem('sk_lastScore', score);
        console.log(`SessionManager: saved checkpoint=${checkpoint}`);
    },

    /**
     * Aggiunge un bonus alla sessione corrente.
     * @param {string} bonusType - Tipo di bonus.
     * @param {number} bonusValue - Valore del bonus.
     */
    async addBonus(bonusType, bonusValue) {
        console.log('SessionManager: addBonus called', bonusType, bonusValue); // Aggiunto log
        if (!sessionId) throw new Error('Sessione non avviata');
        const data = await this.apiRequest('/session/bonus', {
            method: 'POST',
            body: JSON.stringify({ session_id: sessionId, bonus_type: bonusType, bonus_value: bonusValue })
        });
        console.log('SessionManager: bonus added', data.bonus_id);
    },

    /**
     * Mette in pausa la sessione al checkpoint specificato.
     * Aggiorna anche i dati in localStorage.
     * @param {string} checkpoint
     * @param {number} elapsedTime
     * @param {number} score
     * @returns {Promise<string>} - Restituisce il timestamp della pausa.
     */
    async pauseCheckpoint(checkpoint, elapsedTime, score) {
        console.log('SessionManager: pauseCheckpoint called', checkpoint, elapsedTime, score); // Aggiunto log
        if (!sessionId) throw new Error('Sessione non avviata');
        const data = await this.apiRequest(`/session/${sessionId}/pause`, {
            method: 'POST',
            body: JSON.stringify({ checkpoint })
        });
        localStorage.setItem('sk_lastCheckpoint', checkpoint);
        if (elapsedTime !== undefined) localStorage.setItem('sk_lastElapsed', elapsedTime);
        if (score !== undefined) localStorage.setItem('sk_lastScore', score);
        console.log('SessionManager: paused at', data.paused_at);
        return data.paused_at;
    },

    /**
     * Riprende una sessione per l'utente specificato.
     * Se il backend non risponde, tenta di recuperare i dati da localStorage.
     * @param {string} userId
     * @returns {Promise<object>} - Dati della sessione ripresa.
     */
    async resumeSession(userId) {
        console.log('SessionManager: resumeSession called', userId); // Aggiunto log
        try {
            const data = await this.apiRequest(`/session/resume?user_id=${userId}`, { method: 'GET' });
            sessionId = data.id;
            userId = data.user_id;
            console.log('SessionManager: resumed session from server', data);
            return data;
        } catch (err) {
            const sid = localStorage.getItem('sk_sessionId');
            const chk = localStorage.getItem('sk_lastCheckpoint');
            const elapsed = localStorage.getItem('sk_lastElapsed');
            const score = localStorage.getItem('sk_lastScore');
            if (sid && chk && elapsed !== null && score !== null) {
                sessionId = sid;
                userId = localStorage.getItem('sk_userId');
                const fallback = {
                    id: sid,
                    user_id: userId,
                    current_checkpoint: chk,
                    elapsed_time: Number(elapsed),
                    score: Number(score)
                };
                console.log('SessionManager: resumed session from localStorage', fallback);
                return fallback;
            }
            throw err;
        }
    },

    /**
     * Gestisce la scansione di un QR code durante la sessione.
     * @param {string} checkpoint
     * @param {string} qrCode
     * @returns {Promise<object>} - Risposta dal backend.
     */
    async handleQrScan(checkpoint, qrCode) {
        console.log('SessionManager: handleQrScan called', checkpoint, qrCode); // Aggiunto log
        if (!sessionId) throw new Error('Sessione non avviata');
        const data = await this.apiRequest(`/session/${sessionId}/scan`, {
            method: 'POST',
            body: JSON.stringify({ checkpoint, qr_code: qrCode })
        });
        console.log('SessionManager: QR scan OK', data);
        return data;
    },

    /**
     * Termina la sessione corrente e restituisce il punteggio totale.
     * @returns {Promise<number>} - Punteggio totale della sessione.
     */
    async endSession() {
        console.log('SessionManager: endSession called'); // Aggiunto log
        if (!sessionId) throw new Error('Sessione non avviata');
        const data = await this.apiRequest('/session/end', {
            method: 'POST',
            body: JSON.stringify({ session_id: sessionId })
        });
        console.log('SessionManager: session ended, total_score=', data.total_score);
        return data.total_score;
    }
};

// Esporta l'oggetto Session per l'utilizzo in altri moduli
const SessionExport = Session;

export { Session };

// Log di caricamento del modulo
console.log('SessionManager loaded and available as ES6 module');