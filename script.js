const spinBtn = document.getElementById('spin-btn');
const playerContainer = document.getElementById('player-container');
const placeholder = document.getElementById('player-placeholder');
const loadingView = document.getElementById('loading-view');
const loadingText = document.getElementById('loading-text');
const freqMeter = document.getElementById('freq-meter');
const blobContainer = document.getElementById('blob-container');
const spotifyPlayer = document.getElementById('spotify-player');
const pills = document.querySelectorAll('.pill');

const blob1 = document.getElementById('blob1');
const blob2 = document.getElementById('blob2');
const blob3 = document.getElementById('blob3');

const openFavsBtn = document.getElementById('open-favs-btn');
const closeFavsBtn = document.getElementById('close-favs-btn');
const favModal = document.getElementById('fav-modal');
const favList = document.getElementById('fav-list');
const favCount = document.getElementById('fav-count');

let selectedGenre = 'all';
let currentTrack = null;
let favorites = JSON.parse(localStorage.getItem('vibes_favorites')) || [];
let playedHistory = JSON.parse(localStorage.getItem('vibes_played_history')) || [];

// Arama Esnasında Değişen Durum Metinleri
const loadingPhrases = [
    "frekans taranıyor...",
    "akustik iz eşleşiyor...",
    "doğru tını yakalandı..."
];

const genreColors = {
    all:   ['#1db954', '#7b2cbf', '#ff007f'],
    pop:   ['#ff007f', '#ff758c', '#7b2cbf'],
    rock:  ['#e63946', '#ff5400', '#111111'],
    rap:   ['#ffb703', '#fb8500', '#8338ec'],
    edm:   ['#00f5d4', '#00bbf9', '#f15bb5'],
    indie: ['#4ea8de', '#560bad', '#3a0ca3'],
    metal: ['#d90429', '#343a40', '#9d0208'],
    rnb:   ['#9b5de5', '#f15bb5', '#3a0ca3'],
    jazz:  ['#ffb703', '#d4a373', '#ccd5ae'],
    lofi:  ['#a8dadc', '#457b9d', '#e07a5f']
};

const icons = {
    heartOutline: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    heartSolid: `<svg width="16" height="16" viewBox="0 0 24 24" fill="#ff007f" stroke="#ff007f" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    play: `<svg width="13" height="13" viewBox="0 0 24 24" fill="#ffffff"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4d4d" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`
};

updateFavCount();

pills.forEach(pill => {
    pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        selectedGenre = pill.getAttribute('data-genre');
        updateDynamicBackground(selectedGenre);
    });
});

const genreTerms = {
    all: ['top hits 2024', 'popular songs', 'billboard hot 100', 'global top hits'],
    pop: ['pop hits 2024', 'top pop songs', 'popular pop'],
    rock: ['classic rock hits', 'top rock songs', 'popular rock'],
    rap: ['top hip hop', 'rap hits', 'popular trap'],
    edm: ['top edm', 'electronic hits', 'dance festival hits'],
    indie: ['indie hits', 'popular indie alternative', 'trending indie'],
    metal: ['heavy metal classics', 'top metal songs'],
    rnb: ['top rnb hits', 'soul classics', 'popular r&b'],
    jazz: ['best jazz songs', 'smooth jazz hits'],
    lofi: ['best lofi beats', 'chillhop hits']
};

spinBtn.addEventListener('click', async () => {
    spinBtn.disabled = true;
    spinBtn.innerHTML = '<span class="btn-text">ARANIYOR...</span>';

    // Ortam Efektini Başlat (Arka plan bulutları canlanır)
    blobContainer.classList.add('active-search');
    placeholder.classList.add('hidden');
    spotifyPlayer.classList.add('hidden');
    loadingView.classList.remove('hidden');
    playerContainer.classList.add('searching');

    let phraseIndex = 0;
    loadingText.innerText = loadingPhrases[0];

    // Frekans Sayacını Dinamik Olarak Değiştir (Radyo Taraması Efekti)
    const freqInterval = setInterval(() => {
        const randomFreq = (88 + Math.random() * 20).toFixed(1);
        freqMeter.innerText = `${randomFreq} MHz`;
    }, 100);

    const textInterval = setInterval(() => {
        phraseIndex = (phraseIndex + 1) % loadingPhrases.length;
        loadingText.innerText = loadingPhrases[phraseIndex];
    }, 500);

    const terms = genreTerms[selectedGenre] || genreTerms.all;
    const randomTerm = terms[Math.floor(Math.random() * terms.length)];

    try {
        const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(randomTerm)}&entity=song&limit=100`);
        const data = await response.json();
        const validTracks = data.results.filter(t => t.previewUrl);

        setTimeout(() => {
            clearInterval(freqInterval);
            clearInterval(textInterval);

            // Ortam Efektlerini Kapat
            blobContainer.classList.remove('active-search');
            loadingView.classList.add('hidden');
            playerContainer.classList.remove('searching');

            if (validTracks.length > 0) {
                currentTrack = selectSmartTrack(validTracks);
                renderPlayer(currentTrack);
                updateDynamicBackground(selectedGenre);
            } else {
                alert("Şarkı bulunamadı, tekrar deneyin.");
                placeholder.classList.remove('hidden');
            }

            spinBtn.disabled = false;
            spinBtn.innerHTML = '<span class="btn-text">ŞARKI BUL</span>';
        }, 1600);

    } catch (err) {
        clearInterval(freqInterval);
        clearInterval(textInterval);
        blobContainer.classList.remove('active-search');
        loadingView.classList.add('hidden');
        playerContainer.classList.remove('searching');
        placeholder.classList.remove('hidden');
        console.error("Arama hatası:", err);
        alert("Bağlantı hatası yaşandı.");
        spinBtn.disabled = false;
        spinBtn.innerHTML = '<span class="btn-text">ŞARKI BUL</span>';
    }
});

function selectSmartTrack(tracks) {
    let availableTracks = tracks.filter(t => !playedHistory.includes(t.trackId));

    if (availableTracks.length === 0) {
        playedHistory = [];
        availableTracks = tracks;
    }

    const topPopularLimit = Math.max(3, Math.floor(availableTracks.length * 0.35));
    const popularPool = availableTracks.slice(0, topPopularLimit);
    const widerPool = availableTracks.slice(topPopularLimit);

    let chosenTrack;

    if (Math.random() < 0.75 && popularPool.length > 0) {
        chosenTrack = popularPool[Math.floor(Math.random() * popularPool.length)];
    } else if (widerPool.length > 0) {
        chosenTrack = widerPool[Math.floor(Math.random() * widerPool.length)];
    } else {
        chosenTrack = availableTracks[Math.floor(Math.random() * availableTracks.length)];
    }

    playedHistory.push(chosenTrack.trackId);
    if (playedHistory.length > 80) playedHistory.shift();
    localStorage.setItem('vibes_played_history', JSON.stringify(playedHistory));

    return chosenTrack;
}

function updateDynamicBackground(genre) {
    const colors = genreColors[genre] || genreColors.all;
    blob1.style.background = colors[0];
    blob2.style.background = colors[1];
    blob3.style.background = colors[2];
}

/* YENİLENMİŞ ELEGANT ŞARKI ÇERÇEVESİ (KAPAĞIN ARKASINDAN ÇIKAN MİNİ PLAK) */
function renderPlayer(track) {
    const artworkUrl = track.artworkUrl100.replace('100x100bb', '300x300bb');
    const isFav = favorites.some(item => item.trackId === track.trackId);

    spotifyPlayer.classList.remove('hidden');

    spotifyPlayer.innerHTML = `
        <div class="track-card">
            <div class="track-cover-wrap">
                <div class="peek-vinyl">
                    <div class="peek-vinyl-core"></div>
                </div>
                <img class="track-cover" src="${artworkUrl}" alt="${track.trackName}">
            </div>

            <div class="track-details">
                <span class="track-badge">ŞİMDİ ÇALIYOR</span>
                <h3 class="track-title">${track.trackName}</h3>
                <p class="track-artist">${track.artistName}</p>
                <audio id="main-audio-player" class="custom-audio-player" controls>
                    <source src="${track.previewUrl}" type="audio/m4a">
                </audio>
            </div>

            <button id="heart-btn" class="action-icon-btn ${isFav ? 'active' : ''}" title="Favorilere Ekle">
                ${isFav ? icons.heartSolid : icons.heartOutline}
            </button>
        </div>
    `;

    const audioEl = document.getElementById('main-audio-player');
    if (audioEl) {
        audioEl.play().catch(e => console.log("Otomatik çalma engellendi.", e));
    }

    document.getElementById('heart-btn').addEventListener('click', () => toggleFavorite(track));
}

function toggleFavorite(track) {
    const index = favorites.findIndex(item => item.trackId === track.trackId);

    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push({
            trackId: track.trackId,
            trackName: track.trackName,
            artistName: track.artistName,
            artworkUrl: track.artworkUrl100,
            previewUrl: track.previewUrl
        });
    }

    localStorage.setItem('vibes_favorites', JSON.stringify(favorites));
    updateFavCount();

    if (currentTrack && currentTrack.trackId === track.trackId) {
        renderPlayer(currentTrack);
    }
    renderFavList();
}

function updateFavCount() {
    favCount.innerText = favorites.length;
}

openFavsBtn.addEventListener('click', () => {
    renderFavList();
    favModal.classList.remove('hidden');
});

closeFavsBtn.addEventListener('click', () => {
    favModal.classList.add('hidden');
});

function renderFavList() {
    if (favorites.length === 0) {
        favList.innerHTML = '<p style="text-align:center; color:#666666; padding:20px; font-size:12px;">Henüz favori şarkı eklemedin.</p>';
        return;
    }

    favList.innerHTML = favorites.map(track => `
        <div class="fav-item">
            <img src="${track.artworkUrl}" alt="${track.trackName}">
            <div class="fav-info">
                <div class="fav-title">${track.trackName}</div>
                <div class="fav-artist">${track.artistName}</div>
            </div>
            <button class="fav-icon-btn" onclick="playFavTrack('${track.previewUrl}')" title="Çal">
                ${icons.play}
            </button>
            <button class="fav-icon-btn remove-btn" onclick="removeFav(${track.trackId})" title="Sil">
                ${icons.trash}
            </button>
        </div>
    `).join('');
}

window.removeFav = function(trackId) {
    favorites = favorites.filter(item => item.trackId !== trackId);
    localStorage.setItem('vibes_favorites', JSON.stringify(favorites));
    updateFavCount();
    renderFavList();
    if (currentTrack && currentTrack.trackId === trackId) {
        renderPlayer(currentTrack);
    }
};

window.playFavTrack = function(url) {
    const audioEl = document.getElementById('main-audio-player');
    if (audioEl) {
        audioEl.src = url;
        audioEl.play();
    } else {
        alert("Önce ana ekranda bir kez arama yapın.");
    }
};