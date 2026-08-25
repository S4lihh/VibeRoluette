// DOM Elementleri
const spinBtn = document.getElementById('spin-btn');
const spinLabel = spinBtn.querySelector('.spin-label');
const stageCard = document.getElementById('stage-card');
const coverContainer = document.getElementById('cover-container');
const mainCover = document.getElementById('main-cover');
const emptyCover = document.getElementById('empty-cover');
const defaultVinylIcon = document.getElementById('default-vinyl-icon');
const eqLoader = document.getElementById('eq-loader');

const trackName = document.getElementById('track-name');
const artistName = document.getElementById('artist-name');
const statusText = document.getElementById('status-text');
const playerZone = document.getElementById('player-zone');
const audioElement = document.getElementById('audio-element');
const heartBtn = document.getElementById('heart-btn');
const shareBtn = document.getElementById('share-btn');

const desktopGenreBtns = document.querySelectorAll('.genre-btn');
const mobileGenreChips = document.querySelectorAll('.chip');

const openFavsBtn = document.getElementById('open-favs-btn');
const mobileFavBtn = document.getElementById('mobile-fav-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const favModal = document.getElementById('fav-modal');
const favListContainer = document.getElementById('fav-list-container');
const favCountBadge = document.getElementById('fav-count');
const favCountMobile = document.getElementById('fav-count-mobile');

let selectedGenre = 'all';
let currentTrack = null;
let favorites = JSON.parse(localStorage.getItem('vibes_favorites_v4')) || [];
let playedTrackIds = new Set(JSON.parse(localStorage.getItem('vibes_played_ids_v4')) || []);

// 12 GENİŞ VE POPÜLER ŞARKI HAVUZU
const genreQueries = {
    all: ['Billboard Hot 100', 'Global Chart Hits', 'The Weeknd', 'Taylor Swift', 'Dua Lipa', 'Bruno Mars', 'Coldplay', 'Drake', 'Eminem', 'Rihanna', 'Ed Sheeran', 'Post Malone', 'Kendrick Lamar', 'Billie Eilish'],
    pop: ['Top Pop Songs', 'Pop Hits 2024', 'Taylor Swift', 'Dua Lipa', 'Ariana Grande', 'Billie Eilish', 'Olivia Rodrigo', 'Harry Styles', 'Katy Perry', 'Lady Gaga', 'Bruno Mars', 'Beyoncé', 'Justin Bieber'],
    rap: ['Top Hip Hop Hits', 'Rap Classics', 'Drake', 'Eminem', 'Kendrick Lamar', 'Travis Scott', 'Kanye West', '21 Savage', 'J. Cole', 'Post Malone', '50 Cent', 'Tupac', 'Jay-Z'],
    rock: ['Classic Rock Hits', 'Queen', 'Nirvana', 'AC/DC', 'Guns N Roses', 'Linkin Park', 'Red Hot Chili Peppers', 'Coldplay', 'Metallica', 'Arctic Monkeys', 'Foo Fighters', 'The Beatles'],
    edm: ['EDM Hits', 'Calvin Harris', 'David Guetta', 'Avicii', 'Tiësto', 'Swedish House Mafia', 'Martin Garrix', 'Daft Punk', 'Kygo', 'Skrillex', 'Marshmello'],
    indie: ['Indie Rock Hits', 'Arctic Monkeys', 'The Neighbourhood', 'Lana Del Rey', 'Tame Impala', 'Hozier', 'The 1975', 'Gorillaz', 'Florence and the Machine', 'Radiohead'],
    rnb: ['Top R&B Hits', 'The Weeknd', 'Frank Ocean', 'SZA', 'Beyoncé', 'Alicia Keys', 'Usher', 'Bruno Mars', 'Daniel Caesar', 'H.E.R.', 'John Legend'],
    jazz: ['Miles Davis', 'John Coltrane', 'Chet Baker', 'Ella Fitzgerald', 'Louis Armstrong', 'Bill Evans', 'Jazz Essentials', 'Norah Jones', 'Dave Brubeck', 'Frank Sinatra', 'Nina Simone'],
    classical: ['Mozart', 'Beethoven', 'Chopin', 'Johann Sebastian Bach', 'Vivaldi', 'Tchaikovsky', 'Classical Essentials', 'Ludovico Einaudi', 'Debussy'],
    funk: ['Daft Punk', 'Earth Wind & Fire', 'Stevie Wonder', 'Bruno Mars', 'Jamiroquai', 'Funk Classics', 'Kool & The Gang', 'Bee Gees', 'Chic'],
    metal: ['Heavy Metal Hits', 'Metallica', 'Iron Maiden', 'Rammstein', 'Slipknot', 'System of a Down', 'Megadeth', 'Pantera', 'Avenged Sevenfold', 'Black Sabbath'],
    lofi: ['Best Lofi Beats', 'Lofi Hip Hop', 'Chill Beats', 'Chillhop Essentials', 'Lofi Study']
};

updateFavBadges();

// Tür Seçimleri
desktopGenreBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        desktopGenreBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedGenre = btn.getAttribute('data-genre');
        syncMobileChip(selectedGenre);
    });
});

mobileGenreChips.forEach(chip => {
    chip.addEventListener('click', () => {
        mobileGenreChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        selectedGenre = chip.getAttribute('data-genre');
        syncDesktopBtn(selectedGenre);
    });
});

function syncMobileChip(genre) {
    mobileGenreChips.forEach(c => c.classList.toggle('active', c.getAttribute('data-genre') === genre));
}

function syncDesktopBtn(genre) {
    desktopGenreBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-genre') === genre));
}

// Efektli Şarkı Arama
spinBtn.addEventListener('click', async () => {
    // 1. Arama Efektlerini Başlat
    spinBtn.disabled = true;
    spinLabel.innerText = 'ARANIYOR...';
    statusText.innerText = 'Frekans Taranıyor';
    
    stageCard.classList.add('is-searching');
    mainCover.classList.add('hidden');
    emptyCover.classList.remove('hidden');
    defaultVinylIcon.classList.add('hidden');
    eqLoader.classList.remove('hidden');

    trackName.innerText = 'Aranıyor...';
    artistName.innerText = 'Popüler parça getiriliyor';

    const queries = genreQueries[selectedGenre] || genreQueries.all;
    const randomQuery = queries[Math.floor(Math.random() * queries.length)];

    try {
        const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(randomQuery)}&entity=song&limit=120`);
        const data = await response.json();
        
        const validTracks = data.results.filter(t => t.previewUrl);
        let unplayedTracks = validTracks.filter(t => !playedTrackIds.has(t.trackId));

        if (unplayedTracks.length === 0) {
            playedTrackIds.clear();
            unplayedTracks = validTracks;
        }

        // Efektin hissedilmesi için çok kısa bir gecikme
        setTimeout(() => {
            if (unplayedTracks.length > 0) {
                currentTrack = unplayedTracks[Math.floor(Math.random() * unplayedTracks.length)];
                playedTrackIds.add(currentTrack.trackId);
                localStorage.setItem('vibes_played_ids_v4', JSON.stringify([...playedTrackIds]));

                displayTrack(currentTrack);
            } else {
                trackName.innerText = 'Şarkı Bulunamadı';
                artistName.innerText = 'Lütfen tekrar deneyin';
                statusText.innerText = 'Hata';
            }

            stopSearchEffects();
        }, 700);

    } catch (err) {
        trackName.innerText = 'Bağlantı Hatası';
        artistName.innerText = 'İnternet erişiminizi kontrol edin';
        statusText.innerText = 'Hata';
        stopSearchEffects();
    }
});

function stopSearchEffects() {
    stageCard.classList.remove('is-searching');
    eqLoader.classList.add('hidden');
    defaultVinylIcon.classList.remove('hidden');
    spinBtn.disabled = false;
    spinLabel.innerText = 'RASTGELE ŞARKI BUL';
}

function getHighResArtwork(url) {
    if (!url) return '';
    return url.replace(/\/100x100[a-z0-9\-]*\./i, '/600x600bb.');
}

// Şarkıyı Ekrana Pop-In Efektiyle Basma
function displayTrack(track) {
    const artworkUrl = getHighResArtwork(track.artworkUrl100 || track.artworkUrl60);

    mainCover.src = artworkUrl;
    
    mainCover.onload = () => {
        emptyCover.classList.add('hidden');
        mainCover.classList.remove('hidden');
        mainCover.classList.remove('track-pop-in');
        void mainCover.offsetWidth; // Trigger Reflow
        mainCover.classList.add('track-pop-in');
    };

    mainCover.onerror = () => {
        mainCover.classList.add('hidden');
        emptyCover.classList.remove('hidden');
    };

    trackName.innerText = track.trackName;
    artistName.innerText = track.artistName;
    statusText.innerText = 'Şu An Çalıyor';

    audioElement.src = track.previewUrl;
    playerZone.classList.remove('hidden');

    audioElement.play().catch(() => {
        statusText.innerText = 'Oynatmaya Basın';
    });

    checkHeartState();
}

// Favoriler & Paylaşım
heartBtn.addEventListener('click', () => {
    if (!currentTrack) return;

    const index = favorites.findIndex(t => t.trackId === currentTrack.trackId);
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push({
            trackId: currentTrack.trackId,
            trackName: currentTrack.trackName,
            artistName: currentTrack.artistName,
            artworkUrl: getHighResArtwork(currentTrack.artworkUrl100 || currentTrack.artworkUrl60),
            previewUrl: currentTrack.previewUrl
        });
    }

    localStorage.setItem('vibes_favorites_v4', JSON.stringify(favorites));
    updateFavBadges();
    checkHeartState();
});

shareBtn.addEventListener('click', () => {
    if (!currentTrack) return;
    navigator.clipboard.writeText(`${currentTrack.trackName} - ${currentTrack.artistName}`);
    statusText.innerText = 'Kopyalandı!';
    setTimeout(() => { statusText.innerText = 'Şu An Çalıyor'; }, 2000);
});

function checkHeartState() {
    if (!currentTrack) return;
    const isFav = favorites.some(t => t.trackId === currentTrack.trackId);
    heartBtn.classList.toggle('active-heart', isFav);
}

function updateFavBadges() {
    favCountBadge.innerText = favorites.length;
    favCountMobile.innerText = favorites.length;
}

// Modal Kontrolleri
const toggleModal = (show) => {
    if (show) renderFavoritesList();
    favModal.classList.toggle('hidden', !show);
};

openFavsBtn.addEventListener('click', () => toggleModal(true));
mobileFavBtn.addEventListener('click', () => toggleModal(true));
closeModalBtn.addEventListener('click', () => toggleModal(false));

function renderFavoritesList() {
    if (favorites.length === 0) {
        favListContainer.innerHTML = '<p style="text-align:center; color:var(--text-sub); padding:20px;">Henüz favori şarkı eklemedin.</p>';
        return;
    }

    favListContainer.innerHTML = favorites.map(track => `
        <div class="fav-item">
            <img src="${track.artworkUrl}" alt="Cover">
            <div class="fav-info">
                <div class="fav-title">${track.trackName}</div>
                <div class="fav-artist">${track.artistName}</div>
            </div>
            <div class="fav-actions">
                <button onclick="playFromFavList(${track.trackId})">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                </button>
                <button onclick="removeFromFavList(${track.trackId})">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
        </div>
    `).join('');
}

window.playFromFavList = function(trackId) {
    const track = favorites.find(t => t.trackId === trackId);
    if (track) {
        currentTrack = track;
        displayTrack(track);
        toggleModal(false);
    }
};

window.removeFromFavList = function(trackId) {
    favorites = favorites.filter(t => t.trackId !== trackId);
    localStorage.setItem('vibes_favorites_v4', JSON.stringify(favorites));
    updateFavBadges();
    renderFavoritesList();
    checkHeartState();
};
