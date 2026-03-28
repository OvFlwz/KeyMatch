const select = document.getElementById("keySelect");
const results = document.getElementById("resultat");
const canvas = document.getElementById("camelotWheel");
const ctx = canvas.getContext("2d");

// Variables pour l'analyse en lot
let currentFiles = [];
let isCancelled = false;
let processedCount = 0;
let debugCount = 0;
let batchResultsData = []; // Stocker les résultats pour l'export
let debugMode = false; // Mode debug activé/désactivé

// Éléments DOM pour l'analyse en lot
const dropZone = document.getElementById('dropZone');
const analyzeBtn = document.getElementById('analyzeBtn');
const exportBtn = document.getElementById('exportBtn');
const playlistBtn = document.getElementById('playlistBtn');
const debugBtn = document.getElementById('debugBtn');
const clearBtn = document.getElementById('clearBtn');
const batchResults = document.getElementById('batchResults');

// Système de notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Ajouter au body
    document.body.appendChild(notification);
    
    // Animation d'entrée
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// Mappings des notes musicales
const notesMap = {
    "1A": "Ab Major", "2A": "Eb Major", "3A": "Bb Major", "4A": "F Major", "5A": "C Major", "6A": "G Major",
    "7A": "D Major", "8A": "A Major", "9A": "E Major", "10A": "B Major", "11A": "F# Major", "12A": "C# Major",
    "1B": "G Minor", "2B": "D Minor", "3B": "A Minor", "4B": "E Minor", "5B": "B Minor", "6B": "F# Minor",
    "7B": "C# Minor", "8B": "G# Minor", "9B": "D# Minor", "10B": "A# Minor", "11B": "F Minor", "12B": "C Minor"
};

// Camelot Wheel - Clés majeures (A) et mineures (B)
const clesMajeures = ["1A", "2A", "3A", "4A", "5A", "6A", "7A", "8A", "9A", "10A", "11A", "12A"];
const clesMineurs = ["1B", "2B", "3B", "4B", "5B", "6B", "7B", "8B", "9B", "10B", "11B", "12B"];

// Générer les clés automatiquement
clesMajeures.forEach(cle => {
    const option = document.createElement("option");
    option.value = cle;
    option.textContent = cle;
    select.appendChild(option);
});

clesMineurs.forEach(cle => {
    const option = document.createElement("option");
    option.value = cle;
    option.textContent = cle;
    select.appendChild(option);
});

// Fonction pour dessiner la roue Camelot
function drawCamelotWheel(selectedKey) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 150;
    const innerRadius = 100;
    
    // Arrière-plan
    ctx.fillStyle = "rgba(15, 15, 15, 0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Cercle externe
    ctx.strokeStyle = "#ff0055";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
    
    // Cercle interne
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    // Dessiner les 12 positions majeures (extérieur) et mineures (intérieur)
    for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI * 2 / 12) - Math.PI / 2;
        
        // Clé majeure (extérieur)
        const majorKey = clesMajeures[i];
        const outerX = centerX + radius * Math.cos(angle);
        const outerY = centerY + radius * Math.sin(angle);
        
        // Colorer si sélectionnée
        if (selectedKey === majorKey) {
            ctx.fillStyle = "#ff0055";
            ctx.beginPath();
            ctx.arc(outerX, outerY, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "white";
        } else {
            ctx.fillStyle = "white";
        }
        
        ctx.font = "bold 14px Segoe UI";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(majorKey, outerX, outerY);
        
        // Clé mineure (intérieur)
        const minorKey = clesMineurs[i];
        const innerX = centerX + innerRadius * Math.cos(angle);
        const innerY = centerY + innerRadius * Math.sin(angle);
        
        if (selectedKey === minorKey) {
            ctx.fillStyle = "#ff0055";
            ctx.beginPath();
            ctx.arc(innerX, innerY, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "white";
        } else {
            ctx.fillStyle = "#ccc";
        }
        
        ctx.fillText(minorKey, innerX, innerY);
    }
    
    // Texte au centre
    ctx.fillStyle = "#ff0055";
    ctx.font = "bold 16px Segoe UI";
    ctx.fillText("Roue de Camelot", centerX, centerY);
}

function findMatches() {
    let key = select.value;
    let number = parseInt(key);
    let letter = key.includes("A") ? "A" : "B";

    // Calcul des clés compatibles
    let plus = (number % 12) + 1;
    let minus = (number - 2 + 12) % 12 + 1;
    let relative = letter === "A" ? number + "B" : number + "A";
    let energyBoost = plus + (letter === "A" ? "B" : "A");
    let energyDrop = minus + (letter === "A" ? "B" : "A");

    plus = plus > 12 ? plus - 12 : plus;
    minus = minus < 1 ? minus + 12 : minus;
    
    // Redessiner la roue avec la clé sélectionnée
    drawCamelotWheel(key);

    results.innerHTML = `
        <div class="key-card">
            <h2>🎵 Clés compatibles avec ${key}</h2>
            
            <div class="note-info">
                🎹 Note musicale : <strong>${notesMap[key]}</strong>
            </div>
            
            <div class="key-same">
                🎯 Identique : <strong>${key}</strong> (${notesMap[key]})
            </div>
            <div class="explanation">
                ${notesMap[key]} - Parfait pour les transitions sans changement tonal
            </div>
            
            <div class="key-adjacent">
                <div>🔀 Adjacent +1 : <strong>${plus}${letter}</strong> (${notesMap[plus + letter]})</div>
                <div>🔀 Adjacent -1 : <strong>${minus}${letter}</strong> (${notesMap[minus + letter]})</div>
            </div>
            <div class="explanation">
                Les clés adjacentes sont éloignées d'une position sur la roue Camelot. Elles offrent une transition douce et naturelle.
            </div>
            
            <div class="key-relative">
                🌗 Relative : <strong>${relative}</strong> (${notesMap[relative]})
            </div>
            <div class="explanation">
                Votre clé relative mineure/majeure. Même tonalité mais sentiment différent.
            </div>
            
            <div class="key-energy">
                <div>⚡ Energy Boost : <strong>${energyBoost}</strong> (${notesMap[energyBoost]})</div>
                <div>🧊 Energy Drop : <strong>${energyDrop}</strong> (${notesMap[energyDrop]})</div>
            </div>
            <div class="explanation">
                Energy Boost augmente l'intensité en passant au mineur/majeur opposé. Energy Drop réduit l'énergie tout en restant harmonique.
            </div>
        </div>
    `;
}

// Fonction pour changer le mode thème
function toggleTheme() {
    document.body.classList.toggle("light-mode");
    const themeBtn = document.getElementById("themeToggle");
    themeBtn.textContent = document.body.classList.contains("light-mode") ? "🌙" : "☀️";
    // Redessiner la roue après le changement de thème
    drawCamelotWheel(select.value);
}

// Initialiser la roue Camelot
drawCamelotWheel(null);

// Mapping des clés vers le format Camelot
function normalizeKey(key) {
    if (!key) return null;

    const keyStr = key.toString().trim().toUpperCase();

    // Si c'est déjà au format Camelot (ex: "8A", "3B")
    if (/^\d+[AB]$/.test(keyStr)) {
        return keyStr;
    }

    // Mapping étendu des noms de notes vers Camelot
    const keyMappings = {
        // Majeures - formats standards
        'C': '5A', 'C#': '12A', 'DB': '12A', 'D': '7A', 'D#': '2A', 'EB': '2A',
        'E': '9A', 'F': '4A', 'F#': '11A', 'GB': '11A', 'G': '6A', 'G#': '1A', 'AB': '1A',
        'A': '8A', 'A#': '3A', 'BB': '3A', 'B': '10A',

        // Mineures - formats standards
        'CM': '5B', 'C#M': '12B', 'DBM': '12B', 'DM': '7B', 'D#M': '2B', 'EBM': '2B',
        'EM': '9B', 'FM': '4B', 'F#M': '11B', 'GBM': '11B', 'GM': '6B', 'G#M': '1B', 'ABM': '1B',
        'AM': '8B', 'A#M': '3B', 'BBM': '3B', 'BM': '10B',

        // Mineures avec "MINOR"
        'C MINOR': '5B', 'C# MINOR': '12B', 'D MINOR': '7B', 'D# MINOR': '2B',
        'E MINOR': '9B', 'F MINOR': '4B', 'F# MINOR': '11B', 'G MINOR': '6B',
        'G# MINOR': '1B', 'A MINOR': '8B', 'A# MINOR': '3B', 'B MINOR': '10B',

        // Formats Engine DJ spécifiques
        'C MAJOR': '5A', 'C# MAJOR': '12A', 'D MAJOR': '7A', 'D# MAJOR': '2A',
        'E MAJOR': '9A', 'F MAJOR': '4A', 'F# MAJOR': '11A', 'G MAJOR': '6A',
        'G# MAJOR': '1A', 'A MAJOR': '8A', 'A# MAJOR': '3A', 'B MAJOR': '10A',

        'C MINOR': '5B', 'C# MINOR': '12B', 'D MINOR': '7B', 'D# MINOR': '2B',
        'E MINOR': '9B', 'F MINOR': '4B', 'F# MINOR': '11B', 'G MINOR': '6B',
        'G# MINOR': '1B', 'A MINOR': '8B', 'A# MINOR': '3B', 'B MINOR': '10B',

        // Formats Open Key Notation (1d, 2d, etc.)
        '1D': '5A', '2D': '12A', '3D': '7A', '4D': '2A', '5D': '9A', '6D': '4A',
        '7D': '11A', '8D': '6A', '9D': '1A', '10D': '8A', '11D': '3A', '12D': '10A',
        '1M': '5B', '2M': '12B', '3M': '7B', '4M': '2B', '5M': '9B', '6M': '4B',
        '7M': '11B', '8M': '6B', '9M': '1B', '10M': '8B', '11M': '3B', '12M': '10B',

        // Formats avec espaces et variations
        'C MAJ': '5A', 'C MIN': '5B', 'C# MAJ': '12A', 'C# MIN': '12B',
        'D MAJ': '7A', 'D MIN': '7B', 'D# MAJ': '2A', 'D# MIN': '2B',
        'E MAJ': '9A', 'E MIN': '9B', 'F MAJ': '4A', 'F MIN': '4B',
        'F# MAJ': '11A', 'F# MIN': '11B', 'G MAJ': '6A', 'G MIN': '6B',
        'G# MAJ': '1A', 'G# MIN': '1B', 'A MAJ': '8A', 'A MIN': '8B',
        'A# MAJ': '3A', 'A# MIN': '3B', 'B MAJ': '10A', 'B MIN': '10B'
    };

    // Chercher dans le mapping exact
    if (keyMappings[keyStr]) {
        return keyMappings[keyStr];
    }

    // Chercher des correspondances partielles (plus flexible)
    for (const [pattern, camelot] of Object.entries(keyMappings)) {
        if (keyStr.includes(pattern) || pattern.includes(keyStr)) {
            return camelot;
        }
    }

    // Essayer de parser des formats comme "8A" ou "3B" même avec espaces
    const cleanKey = keyStr.replace(/\s+/g, '');
    if (/^\d+[AB]$/.test(cleanKey)) {
        return cleanKey;
    }

    // Essayer de parser des formats comme "C major" ou "A minor"
    const noteMatch = keyStr.match(/^([A-G]#?)\s*(MAJ|MIN|MAJOR|MINOR|M)?$/i);
    if (noteMatch) {
        const note = noteMatch[1].toUpperCase();
        const type = noteMatch[2] ? noteMatch[2].toUpperCase() : '';
        const isMinor = type.includes('MIN');
        const mappingKey = isMinor ? `${note}M` : note;
        if (keyMappings[mappingKey]) {
            return keyMappings[mappingKey];
        }
    }

    // Si on ne trouve pas, retourner null au lieu de la clé originale
    console.log('Clé non reconnue:', keyStr, '(fichier:', arguments[1] || 'inconnu', ')');
    return null;
}

// Vérifier si music-metadata est chargé
console.log('parseBlob loaded:', typeof parseBlob);
console.log('MusicMetadata loaded:', typeof MusicMetadata);

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files);
    handleFileSelection(files);
});

fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    handleFileSelection(files);
});

function handleFileSelection(files) {
    console.log('Files received:', files.length);
    const audioFiles = files.filter(file => {
        const ext = file.name.toLowerCase().split('.').pop();
        const isAudio = ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a'].includes(ext) || file.type.startsWith('audio/');
        return isAudio;
    });
    
    console.log('Audio files found:', audioFiles.length);
    
    if (audioFiles.length > 0) {
        currentFiles = audioFiles;
        const displayCount = Math.min(audioFiles.length, 200);
        const willLimit = audioFiles.length > 200;
        dropZone.innerHTML = `
            <p>${audioFiles.length} fichier(s) audio détecté(s)</p>
            <p>${willLimit ? `Seuls les ${displayCount} premiers seront analysés` : 'Cliquez sur "Analyser" pour commencer l\'analyse des métadonnées'}</p>
        `;
        analyzeBtn.style.display = 'block';
        batchResults.innerHTML = '';
    } else {
        dropZone.innerHTML = `
            <p>Aucun fichier audio trouvé</p>
            <p>Glissez-déposez un dossier contenant des fichiers audio</p>
            <p>ou</p>
            <button onclick="document.getElementById('fileInput').click()" class="upload-btn">📂 Sélectionner un dossier</button>
        `;
        analyzeBtn.style.display = 'none';
        currentFiles = [];
    }
}

async function analyzeFiles() {
    if (currentFiles.length === 0) {
        alert('Aucun fichier à analyser');
        return;
    }
    
    // Réinitialiser le compteur debug
    debugCount = 0;
    
    // Remettre le bouton upload
    dropZone.innerHTML = `
        <p>Glissez-déposez un dossier ici pour analyser les clés de vos morceaux</p>
        <p>ou</p>
        <input type="file" id="fileInput" webkitdirectory multiple style="display: none;">
        <button onclick="document.getElementById('fileInput').click()" class="upload-btn">📂 Sélectionner un dossier</button>
    `;
    analyzeBtn.style.display = 'none';
    
    // Limiter le nombre total de fichiers
    const maxFiles = 200; // Limite raisonnable
    const filesToProcess = currentFiles.slice(0, maxFiles);
    
    if (currentFiles.length > maxFiles) {
        alert(`Trop de fichiers détectés. Seuls les ${maxFiles} premiers seront analysés.`);
    }

    // Traiter par lots pour éviter de bloquer l'interface
    const batchSize = 10; // Traiter 10 fichiers à la fois
    const batches = [];
    
    for (let i = 0; i < filesToProcess.length; i += batchSize) {
        batches.push(filesToProcess.slice(i, i + batchSize));
    }
    
    batchResults.innerHTML = `
        <div id="progress-container">
            <h3>Analyse en cours...</h3>
            <div class="progress-bar">
                <div id="progress-fill" class="progress-fill"></div>
            </div>
            <p id="progress-text">0 / ${filesToProcess.length} fichiers traités</p>
            <button id="cancel-btn" class="cancel-btn">❌ Annuler</button>
        </div>
    `;
    
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    const cancelBtn = document.getElementById('cancel-btn');
    
    let isCancelled = false;
    let processedCount = 0;
    
    cancelBtn.addEventListener('click', () => {
        isCancelled = true;
        batchResults.innerHTML = '<p class="error">Analyse annulée par l\'utilisateur</p>';
    });
    
    const results = [];
    
    for (let i = 0; i < batches.length && !isCancelled; i++) {
        const batch = batches[i];
        console.log(`Traitement du lot ${i + 1}/${batches.length} (${batch.length} fichiers)`);
        
        // Traiter les fichiers du lot en parallèle mais avec une limite
        const batchPromises = batch.map(async (file) => {
            try {
                const metadata = await getBasicMetadata(file);
                processedCount++;
                
                // Mettre à jour la progression
                const progress = (processedCount / filesToProcess.length) * 100;
                progressFill.style.width = progress + '%';
                progressText.textContent = `${processedCount} / ${filesToProcess.length} fichiers traités`;
                
                return metadata;
            } catch (error) {
                console.error('Erreur lors de l\'analyse de', file.name, ':', error.message || error);
                processedCount++;
                
                const progress = (processedCount / filesToProcess.length) * 100;
                progressFill.style.width = progress + '%';
                progressText.textContent = `${processedCount} / ${filesToProcess.length} fichiers traités`;
                
                return {
                    title: file.name,
                    artist: 'Erreur d\'analyse',
                    key: 'Non analysable',
                    fileName: file.name
                };
            }
        });
        
        // Attendre que tous les fichiers du lot soient traités
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
        
        // Petite pause entre les lots pour laisser respirer l'interface
        if (i < batches.length - 1 && !isCancelled) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }
    
    if (!isCancelled) {
        batchResultsData = results; // Stocker les résultats
        displayBatchResults(results);
        exportBtn.style.display = 'inline-block'; // Afficher le bouton d'export
        playlistBtn.style.display = 'inline-block'; // Afficher le bouton playlist
        debugBtn.style.display = 'inline-block'; // Afficher le bouton debug
        currentFiles = []; // Réinitialiser
    }
}

async function getBasicMetadata(file) {
    try {
        // Timeout de 5 secondes par fichier pour éviter les blocages
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Timeout')), 5000);
        });

        const metadataPromise = readID3Tags(file);
        const metadata = await Promise.race([metadataPromise, timeoutPromise]);

        // Debug: afficher les tags trouvés pour les premiers fichiers seulement
        if (metadata.allTags && debugCount < 5) {
            console.log(`Tags dans ${file.name} (fichier ${debugCount + 1}):`, metadata.allTags);
            debugCount++;
        }

        return {
            title: metadata.title || file.name.replace(/\.[^/.]+$/, ""), // Enlever l'extension
            artist: metadata.artist || 'Artiste inconnu',
            key: normalizeKey(metadata.key, file.name) || 'Non détectée',
            bpm: metadata.bpm || 'Non détecté',
            fileName: file.name,
            fileSize: file.size,
            lastModified: file.lastModified
        };
    } catch (error) {
        console.log('Erreur de lecture des métadonnées pour', file.name, ':', error.message);
        // Fallback aux informations de base
        return {
            title: file.name.replace(/\.[^/.]+$/, ""),
            artist: 'Non analysé',
            key: 'Non détectée',
            bpm: 'Non détecté',
            fileName: file.name,
            fileSize: file.size,
            lastModified: file.lastModified
        };
    }
}

async function readID3Tags(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const buffer = e.target.result;
                const view = new DataView(buffer);
                
                // Vérifier si c'est un tag ID3v2
                const hasID3v2 = view.getUint8(0) === 0x49 && view.getUint8(1) === 0x44 && view.getUint8(2) === 0x33;
                
                console.log(`${file.name}: ID3v2 présent = ${hasID3v2}`);
                
                let metadata = { title: null, artist: null, key: null, bpm: null };
                
                if (hasID3v2) {
                    metadata = parseID3v2(buffer);
                }
                
                // Vérifier aussi ID3v1 (maintenant à la fin du buffer combiné, après les 20KB)
                const id3v1Offset = 20480; // Après les 20KB du début
                if (buffer.byteLength > id3v1Offset + 128) {
                    const hasID3v1 = view.getUint8(id3v1Offset) === 0x54 && 
                                   view.getUint8(id3v1Offset + 1) === 0x41 && 
                                   view.getUint8(id3v1Offset + 2) === 0x47;
                    
                    console.log(`${file.name}: ID3v1 présent = ${hasID3v1}`);
                    
                    if (hasID3v1) {
                        const id3v1Data = parseID3v1(view, id3v1Offset);
                        // Fusionner avec les données ID3v2 (ID3v2 prioritaire)
                        metadata = { ...id3v1Data, ...metadata };
                    }
                }
                
                // Pour les fichiers WAV, chercher des métadonnées RIFF (dans les 20KB du début)
                if (file.name.toLowerCase().endsWith('.wav')) {
                    const riffView = new DataView(buffer, 0, Math.min(20480, buffer.byteLength));
                    const riffData = parseRIFFMetadata(riffView);
                    if (riffData.key) {
                        metadata.key = metadata.key || riffData.key;
                    }
                    console.log(`${file.name}: RIFF metadata:`, riffData);
                }
                
                // Chercher des tags Vorbis Comment (dans les 20KB du début)
                if (file.name.toLowerCase().endsWith('.ogg') || file.name.toLowerCase().endsWith('.flac')) {
                    const vorbisView = new DataView(buffer, 0, Math.min(20480, buffer.byteLength));
                    const vorbisData = parseVorbisComment(vorbisView);
                    if (vorbisData.key) {
                        metadata.key = metadata.key || vorbisData.key;
                    }
                    console.log(`${file.name}: Vorbis metadata:`, vorbisData);
                }
                
                // Chercher des tags APEv2 (dans la partie fin du buffer)
                const apeOffset = 20480;
                if (buffer.byteLength > apeOffset + 32) {
                    const apeTag = String.fromCharCode(
                        view.getUint8(apeOffset),
                        view.getUint8(apeOffset + 1),
                        view.getUint8(apeOffset + 2),
                        view.getUint8(apeOffset + 3),
                        view.getUint8(apeOffset + 4),
                        view.getUint8(apeOffset + 5),
                        view.getUint8(apeOffset + 6),
                        view.getUint8(apeOffset + 7)
                    );
                    
                    if (apeTag === 'APETAGEX') {
                        console.log(`${file.name}: Tag APEv2 détecté`);
                        const apeData = parseAPEv2(view, buffer.byteLength);
                        if (apeData.key) {
                            metadata.key = metadata.key || apeData.key;
                        }
                    }
                }
                
                resolve(metadata);
            } catch (error) {
                reject(error);
            }
        };
        
        reader.onerror = function() {
            reject(new Error('Erreur de lecture du fichier'));
        };
        
        // Lire le début ET la fin du fichier pour couvrir tous les formats de métadonnées
        const startBlob = file.slice(0, 20480); // 20KB du début
        const endBlob = file.slice(-1024); // 1KB de la fin
        
        // Combiner les deux
        const combinedBlob = new Blob([startBlob, endBlob]);
        reader.readAsArrayBuffer(combinedBlob);
    });
}

function parseID3v2(buffer) {
    const view = new DataView(buffer);
    const metadata = {};
    
    // Vérifier si c'est un tag ID3v2
    if (view.getUint8(0) === 0x49 && view.getUint8(1) === 0x44 && view.getUint8(2) === 0x33) {
        // ID3v2 tag trouvé
        const majorVersion = view.getUint8(3);
        const minorVersion = view.getUint8(4);
        
        // Taille du tag (7 bits par byte, big-endian)
        const size = ((view.getUint8(6) & 0x7F) << 21) |
                    ((view.getUint8(7) & 0x7F) << 14) |
                    ((view.getUint8(8) & 0x7F) << 7) |
                    (view.getUint8(9) & 0x7F);
        
        let offset = 10; // Après l'en-tête
        
        // Parser les frames
        while (offset < size + 10 && offset < buffer.byteLength - 10) {
            try {
                const frame = parseFrame(view, offset, majorVersion);
                if (frame) {
                    offset += frame.size + 10; // 10 = taille de l'en-tête du frame
                    
                    // Mapper les frames aux propriétés
                    switch (frame.id) {
                        case 'TIT2': // Title
                            metadata.title = frame.text;
                            break;
                        case 'TPE1': // Artist
                            metadata.artist = frame.text;
                            break;
                        case 'TKEY': // Key
                            metadata.key = metadata.key || frame.text;
                            break;
                        case 'TBPM': // BPM
                            metadata.bpm = frame.text;
                            break;
                        case 'TCON': // Genre
                            metadata.genre = frame.text;
                            break;
                        // Tags personnalisés Engine DJ et autres logiciels
                        case 'TXXX': // User defined text
                            if (frame.description) {
                                const desc = frame.description.toLowerCase();
                                if (desc.includes('key') || desc.includes('tonality') || desc.includes('initialkey') ||
                                    desc.includes('camelot') || desc.includes('openkey')) {
                                    metadata.key = metadata.key || frame.text;
                                }
                                if (desc.includes('bpm') || desc.includes('tempo')) {
                                    metadata.bpm = metadata.bpm || frame.text;
                                }
                            }
                            break;
                        case 'COMM': // Comments
                            if (frame.text && !metadata.key) {
                                // Chercher des clés dans les commentaires
                                const commentText = frame.text.toLowerCase();
                                const keyPatterns = [
                                    /\b(\d+[AB])\b/g, // 8A, 3B
                                    /\b([A-G]#?\s*(?:MAJ|MIN|MAJOR|MINOR|M)?)\b/gi, // C MAJ, A MIN
                                    /\b(\d+[DM])\b/g // 1d, 2m (Open Key)
                                ];
                                for (const pattern of keyPatterns) {
                                    const match = commentText.match(pattern);
                                    if (match) {
                                        metadata.key = metadata.key || match[0].toUpperCase();
                                        console.log(`Clé trouvée dans commentaire pour ${file.name}: ${metadata.key}`);
                                        break;
                                    }
                                }
                            }
                            break;
                        case 'USLT': // Unsynchronized lyrics
                            if (frame.text && !metadata.key) {
                                // Chercher dans les paroles aussi
                                const lyricsText = frame.text.toLowerCase();
                                const keyMatch = lyricsText.match(/\b(\d+[AB])\b/g);
                                if (keyMatch) {
                                    metadata.key = metadata.key || keyMatch[0].toUpperCase();
                                    console.log(`Clé trouvée dans paroles pour ${file.name}: ${metadata.key}`);
                                }
                            }
                            break;
                        default:
                            // Stocker tous les tags pour debugging
                            if (!metadata.allTags) metadata.allTags = {};
                            metadata.allTags[frame.id] = frame.text;
                    }
                } else {
                    break;
                }
            } catch (e) {
                break;
            }
        }
    }
    
    return metadata;
}

function parseVorbisComment(view) {
    const metadata = {};
    
    try {
        // Chercher la signature OggS
        for (let i = 0; i < Math.min(view.byteLength - 4, 1000); i++) {
            if (view.getUint8(i) === 0x4F && view.getUint8(i+1) === 0x67 && 
                view.getUint8(i+2) === 0x67 && view.getUint8(i+3) === 0x53) {
                
                console.log('Signature OggS trouvée à offset', i);
                
                // Chercher le packet Vorbis Comment
                let offset = i + 27; // Après l'en-tête Ogg
                if (offset < view.byteLength - 7) {
                    const vorbisSig = String.fromCharCode(
                        view.getUint8(offset), view.getUint8(offset+1), 
                        view.getUint8(offset+2), view.getUint8(offset+3),
                        view.getUint8(offset+4), view.getUint8(offset+5),
                        view.getUint8(offset+6)
                    );
                    
                    if (vorbisSig === '\x03vorbis') {
                        console.log('Packet Vorbis Comment trouvé');
                        offset += 7;
                        
                        // Lire le vendor string
                        const vendorLength = view.getUint32(offset, true);
                        offset += 4 + vendorLength;
                        
                        // Lire le nombre de commentaires
                        const commentCount = view.getUint32(offset, true);
                        offset += 4;
                        
                        // Lire les commentaires
                        for (let c = 0; c < commentCount && c < 50; c++) {
                            if (offset >= view.byteLength - 4) break;
                            
                            const commentLength = view.getUint32(offset, true);
                            offset += 4;
                            
                            let comment = '';
                            for (let j = 0; j < commentLength && j < 200; j++) {
                                const byte = view.getUint8(offset + j);
                                if (byte === 0) break;
                                comment += String.fromCharCode(byte);
                            }
                            
                            offset += commentLength;
                            
                            // Vérifier si c'est une clé
                            const equalIndex = comment.indexOf('=');
                            if (equalIndex > 0) {
                                const key = comment.substring(0, equalIndex).toLowerCase();
                                const value = comment.substring(equalIndex + 1);
                                
                                if (key === 'key' || key === 'initialkey' || key.includes('key')) {
                                    metadata.key = value.trim();
                                    console.log('Clé Vorbis trouvée:', metadata.key);
                                }
                            }
                        }
                        break;
                    }
                }
            }
        }
        
    } catch (error) {
        console.error('Erreur parsing Vorbis:', error);
    }
    
    return metadata;
}

function parseAPEv2(view, fileSize) {
    const metadata = {};
    
    try {
        // APEv2 tag est à la fin du fichier
        let offset = fileSize - 32;
        
        // Lire l'en-tête APEv2
        const version = view.getUint32(offset + 8, true);
        const tagSize = view.getUint32(offset + 12, true);
        const itemCount = view.getUint32(offset + 16, true);
        
        console.log(`APEv2: version=${version}, size=${tagSize}, items=${itemCount}`);
        
        // Position du début des items
        const itemsStart = fileSize - tagSize;
        offset = itemsStart;
        
        for (let i = 0; i < itemCount; i++) {
            if (offset >= fileSize - 32) break;
            
            // Lire la taille du nom
            const nameSize = view.getUint32(offset, true);
            offset += 4;
            
            // Lire la taille de la valeur
            const valueSize = view.getUint32(offset, true);
            offset += 4;
            
            // Lire les flags
            const flags = view.getUint32(offset, true);
            offset += 4;
            
            // Lire le nom
            let name = '';
            for (let j = 0; j < nameSize; j++) {
                const byte = view.getUint8(offset + j);
                if (byte === 0) break;
                name += String.fromCharCode(byte);
            }
            offset += nameSize;
            
            // Lire la valeur
            let value = '';
            for (let j = 0; j < valueSize; j++) {
                const byte = view.getUint8(offset + j);
                if (byte === 0) break;
                value += String.fromCharCode(byte);
            }
            offset += valueSize;
            
            // Vérifier si c'est une clé
            const nameLower = name.toLowerCase();
            if (nameLower.includes('key') || nameLower.includes('initialkey') || nameLower === 'key') {
                metadata.key = value.trim();
                console.log('Clé APEv2 trouvée:', name, '=', metadata.key);
            }
        }
        
    } catch (error) {
        console.error('Erreur parsing APEv2:', error);
    }
    
    return metadata;
}

function parseRIFFMetadata(view) {
    const metadata = {};
    
    try {
        // Vérifier si c'est un fichier RIFF
        if (view.byteLength < 12) return metadata;
        
        const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
        const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
        
        if (riff !== 'RIFF' || wave !== 'WAVE') {
            return metadata;
        }
        
        console.log('Fichier RIFF/WAVE détecté');
        
        let offset = 12;
        
        // Parser les chunks RIFF
        while (offset < view.byteLength - 8) {
            const chunkId = String.fromCharCode(
                view.getUint8(offset), 
                view.getUint8(offset + 1), 
                view.getUint8(offset + 2), 
                view.getUint8(offset + 3)
            );
            const chunkSize = view.getUint32(offset + 4, true);
            
            if (chunkId === 'LIST') {
                // Chunk LIST peut contenir des métadonnées
                const listType = String.fromCharCode(
                    view.getUint8(offset + 8),
                    view.getUint8(offset + 9), 
                    view.getUint8(offset + 10),
                    view.getUint8(offset + 11)
                );
                
                if (listType === 'INFO') {
                    // Parser les sous-chunks INFO
                    let infoOffset = offset + 12;
                    while (infoOffset < offset + 8 + chunkSize) {
                        if (infoOffset >= view.byteLength - 8) break;
                        
                        const subChunkId = String.fromCharCode(
                            view.getUint8(infoOffset),
                            view.getUint8(infoOffset + 1),
                            view.getUint8(infoOffset + 2),
                            view.getUint8(infoOffset + 3)
                        );
                        const subChunkSize = view.getUint32(infoOffset + 4, true);
                        
                        if (subChunkId === 'IKEY' || subChunkId === 'key' || subChunkId === 'KEY') {
                            // Chunk de clé trouvé
                            let keyText = '';
                            for (let i = 0; i < subChunkSize - 1 && i < 50; i++) {
                                const byte = view.getUint8(infoOffset + 8 + i);
                                if (byte === 0) break;
                                keyText += String.fromCharCode(byte);
                            }
                            metadata.key = keyText.trim();
                            console.log('Clé RIFF trouvée:', metadata.key);
                        }
                        
                        infoOffset += 8 + subChunkSize;
                        // Padding
                        if (subChunkSize % 2 === 1) infoOffset += 1;
                    }
                }
            }
            
            offset += 8 + chunkSize;
            // Padding pour chunks impairs
            if (chunkSize % 2 === 1) offset += 1;
        }
        
    } catch (error) {
        console.error('Erreur parsing RIFF:', error);
    }
    
    return metadata;
}

function parseID3v1(view, offset) {
    const metadata = {};
    
    try {
        // ID3v1 tag structure (128 bytes)
        // TAG (3) + Title (30) + Artist (30) + Album (30) + Year (4) + Comment (28) + Zero (1) + Track (1) + Genre (1)
        
        // Title (bytes 3-32)
        let title = '';
        for (let i = 3; i < 33; i++) {
            const byte = view.getUint8(offset + i);
            if (byte === 0) break;
            title += String.fromCharCode(byte);
        }
        metadata.title = title.trim() || null;
        
        // Artist (bytes 33-62)
        let artist = '';
        for (let i = 33; i < 63; i++) {
            const byte = view.getUint8(offset + i);
            if (byte === 0) break;
            artist += String.fromCharCode(byte);
        }
        metadata.artist = artist.trim() || null;
        
        // Album (bytes 63-92) - peut contenir des infos de clé parfois
        let album = '';
        for (let i = 63; i < 93; i++) {
            const byte = view.getUint8(offset + i);
            if (byte === 0) break;
            album += String.fromCharCode(byte);
        }
        const albumStr = album.trim();
        if (albumStr && /^\d+[AB]$/.test(albumStr)) {
            metadata.key = albumStr; // Parfois la clé est dans le champ album
        }
        
        // Comment (bytes 93-120) - peut aussi contenir des infos
        let comment = '';
        for (let i = 93; i < 121; i++) {
            const byte = view.getUint8(offset + i);
            if (byte === 0) break;
            comment += String.fromCharCode(byte);
        }
        const commentStr = comment.trim();
        if (commentStr && /^\d+[AB]$/.test(commentStr)) {
            metadata.key = metadata.key || commentStr;
        }
        
        console.log('ID3v1 parsed:', { title: metadata.title, artist: metadata.artist, album: albumStr, comment: commentStr });
        
    } catch (error) {
        console.error('Erreur parsing ID3v1:', error);
    }
    
    return metadata;
}

function parseFrame(view, offset, version) {
    // Vérifier qu'il y a assez de données
    if (offset + 10 > view.byteLength) return null;
    
    const id = String.fromCharCode(view.getUint8(offset), view.getUint8(offset+1), view.getUint8(offset+2), view.getUint8(offset+3));
    
    let size;
    if (version >= 4) {
        // ID3v2.4+ : taille sur 4 bytes, 7 bits par byte
        size = ((view.getUint8(offset+4) & 0x7F) << 21) |
               ((view.getUint8(offset+5) & 0x7F) << 14) |
               ((view.getUint8(offset+6) & 0x7F) << 7) |
               (view.getUint8(offset+7) & 0x7F);
    } else {
        // ID3v2.2/2.3 : taille sur 4 bytes, big-endian
        size = (view.getUint8(offset+4) << 24) |
               (view.getUint8(offset+5) << 16) |
               (view.getUint8(offset+6) << 8) |
               view.getUint8(offset+7);
    }
    
    const flags = view.getUint16(offset+8, false);
    
    // Extraire le texte (commence après l'en-tête du frame)
    const textOffset = offset + 10;
    if (textOffset + 1 < view.byteLength) {
        const encoding = view.getUint8(textOffset);
        
        if (id === 'TXXX') {
            // Frame TXXX (User defined text) a une structure spéciale
            // Format: encoding + description + 0x00 + value
            let descOffset = textOffset + 1;
            let description = '';
            let text = '';
            
            // Lire la description
            if (encoding === 0 || encoding === 3) { // ISO-8859-1 ou UTF-8
                while (descOffset < textOffset + size && view.getUint8(descOffset) !== 0) {
                    description += String.fromCharCode(view.getUint8(descOffset));
                    descOffset++;
                }
                descOffset++; // Skip null terminator
                
                // Lire la valeur
                while (descOffset < textOffset + size && descOffset < view.byteLength) {
                    const byte = view.getUint8(descOffset);
                    if (byte === 0) break;
                    text += String.fromCharCode(byte);
                    descOffset++;
                }
            }
            
            return {
                id: id,
                size: size,
                text: text.trim(),
                description: description.trim()
            };
        } else {
            // Frames texte normales
            let text = '';
            
            if (encoding === 0 || encoding === 3) { // ISO-8859-1 ou UTF-8
                for (let i = textOffset + 1; i < textOffset + size && i < view.byteLength; i++) {
                    const byte = view.getUint8(i);
                    if (byte === 0) break; // Null terminator
                    text += String.fromCharCode(byte);
                }
            } else if (encoding === 1) { // UTF-16
                // Pour simplifier, on skip les frames UTF-16
                text = '';
            }
            
            return {
                id: id,
                size: size,
                text: text.trim()
            };
        }
    }
    
    return null;
}


function displayBatchResults(results) {
    // Supprimer les doublons basés sur le nom de fichier et la taille
    const uniqueResults = [];
    const seenFiles = new Set();

    results.forEach(track => {
        const fileKey = `${track.fileName}_${track.fileSize}_${track.lastModified}`;
        if (!seenFiles.has(fileKey)) {
            seenFiles.add(fileKey);
            uniqueResults.push(track);
        } else {
            console.log('Doublon détecté et supprimé:', track.fileName);
        }
    });

    const groupedByKey = {};
    let totalWithKey = 0;
    let totalWithBPM = 0;
    let totalDuplicates = results.length - uniqueResults.length;

    uniqueResults.forEach(track => {
        const key = track.key || 'Non détectée';
        if (!groupedByKey[key]) {
            groupedByKey[key] = [];
        }
        groupedByKey[key].push(track);

        if (track.key && track.key !== 'Non détectée') totalWithKey++;
        if (track.bpm && track.bpm !== 'Non détecté') totalWithBPM++;
    });

    let html = '<h3>Résultats de l\'analyse</h3>';
    html += `<p>${uniqueResults.length} fichiers audio analysés</p>`;

    if (totalDuplicates > 0) {
        html += `<p class="warning">⚠️ ${totalDuplicates} doublon(s) détecté(s) et supprimé(s)</p>`;
    }

    html += `<div class="stats-summary">
        <div class="stat-item">🎹 Clés détectées: ${totalWithKey}/${uniqueResults.length}</div>
        <div class="stat-item">🎵 BPM détectés: ${totalWithBPM}/${uniqueResults.length}</div>
    </div>`;

    // Afficher les informations de debug si activé
    if (debugMode && uniqueResults.length > 0) {
        html += '<div class="debug-info">';
        html += '<h4>🔍 Informations de debug (5 premiers fichiers)</h4>';
        const debugTracks = uniqueResults.slice(0, 5);
        debugTracks.forEach((track, index) => {
            html += `<div class="debug-track">
                <strong>${index + 1}. ${track.fileName}</strong><br>
                <small>Taille: ${(track.fileSize / 1024 / 1024).toFixed(2)} MB | Clé trouvée: "${track.key || 'null'}" | BPM trouvé: "${track.bpm || 'null'}"</small>
            </div>`;
        });
        html += '</div>';
    }

    html += '<div class="key-summary">';
    for (const [key, tracks] of Object.entries(groupedByKey)) {
        html += `<div class="key-group">
            <h4>${key}: ${tracks.length} morceau(s)</h4>
            <ul>`;

        // Limiter l'affichage à 20 fichiers par groupe pour éviter une liste trop longue
        const displayTracks = tracks.slice(0, 20);
        displayTracks.forEach(track => {
            const displayTitle = track.title.length > 50 ? track.title.substring(0, 50) + '...' : track.title;
            const bpmInfo = track.bpm && track.bpm !== 'Non détecté' ? ` (${track.bpm} BPM)` : '';
            html += `<li title="${track.title} - ${track.artist}${bpmInfo}">${displayTitle}${bpmInfo}</li>`;
        });

        if (tracks.length > 20) {
            html += `<li><em>... et ${tracks.length - 20} autres</em></li>`;
        }

        html += '</ul></div>';
    }
    html += '</div>';


    batchResults.innerHTML = html;
}

function toggleDebug() {
    debugMode = !debugMode;
    debugBtn.textContent = debugMode ? '🔍 Debug ON' : '🔍 Debug';
    debugBtn.classList.toggle('debug-active', debugMode);

    // Réafficher les résultats avec/sans debug
    if (batchResultsData.length > 0) {
        displayBatchResults(batchResultsData);
    }

    showNotification(`Mode debug ${debugMode ? 'activé' : 'désactivé'}`, 'info');
}

function exportResults() {
    if (batchResultsData.length === 0) {
        alert('Aucun résultat à exporter');
        return;
    }
    
    // Créer le contenu CSV
    let csv = 'Titre,Artiste,Clé,BPM,Fichier\n';
    batchResultsData.forEach(track => {
        const title = `"${(track.title || '').replace(/"/g, '""')}"`;
        const artist = `"${(track.artist || '').replace(/"/g, '""')}"`;
        const key = `"${(track.key || '').replace(/"/g, '""')}"`;
        const bpm = `"${(track.bpm || '').replace(/"/g, '""')}"`;
        const fileName = `"${(track.fileName || '').replace(/"/g, '""')}"`;
        csv += `${title},${artist},${key},${bpm},${fileName}\n`;
    });
    
    // Créer et télécharger le fichier
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `keymatch_results_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Résultats exportés avec succès !', 'success');
}

function generatePlaylist() {
    if (batchResultsData.length === 0) {
        alert('Aucune donnée disponible pour générer une playlist');
        return;
    }
    
    // Demander à l'utilisateur de choisir une clé de départ
    const availableKeys = [...new Set(batchResultsData.map(track => track.key).filter(key => key && key !== 'Non détectée'))];
    
    if (availableKeys.length === 0) {
        alert('Aucune clé détectée dans les fichiers analysés');
        return;
    }
    
    const startKey = prompt(`Choisissez une clé de départ pour la playlist :\n${availableKeys.join(', ')}`);
    
    if (!startKey || !availableKeys.includes(startKey)) {
        alert('Clé invalide');
        return;
    }
    
    // Générer une playlist compatible
    const playlist = createCompatiblePlaylist(batchResultsData, startKey);
    
    // Afficher la playlist
    displayPlaylist(playlist, startKey);
}

function createCompatiblePlaylist(tracks, startKey) {
    const playlist = [];
    const usedTracks = new Set();
    
    // Commencer par la clé choisie
    const startTracks = tracks.filter(track => track.key === startKey && !usedTracks.has(track.fileName));
    if (startTracks.length > 0) {
        const randomTrack = startTracks[Math.floor(Math.random() * startTracks.length)];
        playlist.push(randomTrack);
        usedTracks.add(randomTrack.fileName);
    }
    
    // Fonction pour obtenir les clés compatibles
    function getCompatibleKeys(key) {
        if (!key || key === 'Non détectée') return [];
        
        const number = parseInt(key);
        const letter = key.includes("A") ? "A" : "B";
        
        const plus = (number % 12) + 1;
        const minus = (number - 2 + 12) % 12 + 1;
        const relative = letter === "A" ? number + "B" : number + "A";
        const energyBoost = plus + (letter === "A" ? "B" : "A");
        const energyDrop = minus + (letter === "A" ? "B" : "A");
        
        return [key, plus + letter, minus + letter, relative, energyBoost, energyDrop]
            .map(k => k > 12 ? k - 12 : k)
            .filter((k, i, arr) => arr.indexOf(k) === i); // Supprimer les doublons
    }
    
    // Construire la playlist en ajoutant des pistes compatibles
    let currentKey = startKey;
    const maxLength = Math.min(20, tracks.length); // Limiter à 20 pistes
    
    while (playlist.length < maxLength) {
        const compatibleKeys = getCompatibleKeys(currentKey);
        const compatibleTracks = tracks.filter(track => 
            compatibleKeys.includes(track.key) && 
            !usedTracks.has(track.fileName) &&
            track.key !== 'Non détectée'
        );
        
        if (compatibleTracks.length === 0) break;
        
        const nextTrack = compatibleTracks[Math.floor(Math.random() * compatibleTracks.length)];
        playlist.push(nextTrack);
        usedTracks.add(nextTrack.fileName);
        currentKey = nextTrack.key;
    }
    
    return playlist;
}

function displayPlaylist(playlist, startKey) {
    let html = `<h3>🎵 Playlist compatible (départ: ${startKey})</h3>`;
    html += `<p>${playlist.length} pistes générées</p>`;
    
    html += '<div class="playlist-container">';
    html += '<ol class="playlist">';
    
    playlist.forEach((track, index) => {
        const bpmInfo = track.bpm && track.bpm !== 'Non détecté' ? ` - ${track.bpm} BPM` : '';
        html += `<li class="playlist-item">
            <span class="track-number">${index + 1}.</span>
            <span class="track-info">
                <strong>${track.title}</strong> - ${track.artist} 
                <span class="track-key">(${track.key}${bpmInfo})</span>
            </span>
        </li>`;
    });
    
    html += '</ol>';
    html += '</div>';
    
    // Ajouter un bouton pour exporter la playlist
    html += `<button onclick="exportPlaylist(${JSON.stringify(playlist).replace(/"/g, '&quot;')})" class="export-playlist-btn">📄 Exporter la playlist</button>`;
    
    batchResults.innerHTML = html;
}

function exportPlaylist(playlist) {
    let content = 'Playlist KeyMatch - Clés compatibles\n\n';
    playlist.forEach((track, index) => {
        const bpmInfo = track.bpm && track.bpm !== 'Non détecté' ? ` - ${track.bpm} BPM` : '';
        content += `${index + 1}. ${track.title} - ${track.artist} (${track.key}${bpmInfo})\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `keymatch_playlist_${new Date().toISOString().split('T')[0]}.txt`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Playlist exportée avec succès !', 'success');
}

function clearResults() {
    // Réinitialiser l'interface
    dropZone.innerHTML = `
        <p>Glissez-déposez un dossier ici pour analyser les clés de vos morceaux</p>
        <p>ou</p>
        <input type="file" id="fileInput" webkitdirectory multiple style="display: none;">
        <button onclick="document.getElementById('fileInput').click()" class="upload-btn">📂 Sélectionner un dossier</button>
    `;

    // Masquer les boutons
    analyzeBtn.style.display = 'none';
    exportBtn.style.display = 'none';
    playlistBtn.style.display = 'none';
    debugBtn.style.display = 'none';
    clearBtn.style.display = 'none';

    // Effacer les résultats
    batchResults.innerHTML = '';

    // Réinitialiser les variables
    batchResultsData = [];
    currentFiles = [];
    isCancelled = false;
    processedCount = 0;
    debugCount = 0;
    debugMode = false;
    debugBtn.textContent = '🔍 Debug';
    debugBtn.classList.remove('debug-active');
}

// Fonction de test pour vérifier le parsing d'une clé spécifique
function testKeyNormalization(testKey) {
    const result = normalizeKey(testKey);
    console.log(`Test: "${testKey}" -> "${result}"`);
    return result;
}

// Exposer la fonction de test dans la console pour debug
window.testKeyNormalization = testKeyNormalization; 


