async function loadGenres() {
  const response = await fetch('/genres');
  const genres = await response.json();
  const select = document.getElementById('genre');

  for (let i = 0; i < genres.length; i++) {
    const option = document.createElement('option');
    option.value = genres[i].slug;
    option.textContent = genres[i].name;
    select.appendChild(option);
  }
}

async function searchGames() {
  const search = document.getElementById('search').value;
  const genre = document.getElementById('genre').value;

  const response = await fetch('/games?search=' + search + '&genre=' + genre);
  const games = await response.json();
  showGames(games, 'results');
}

async function loadFeatured() {
  const response = await fetch('/games');
  const games = await response.json();
  const wrapper = document.getElementById('featured');

  for (let i = 0; i < games.length; i++) {
    const slide = document.createElement('div');
    slide.className = 'swiper-slide';
    slide.appendChild(makeCard(games[i]));
    wrapper.appendChild(slide);
  }

  // Swiper is the picture slider library
  new Swiper('.swiper', {
    slidesPerView: 'auto',
    spaceBetween: 15,
    pagination: { el: '.swiper-pagination', clickable: true },
  });
}

async function loadFavorites() {
  const response = await fetch('/favorites');
  const favorites = await response.json();
  const box = document.getElementById('favorites');
  box.innerHTML = '';

  if (favorites.length === 0) {
    box.textContent = 'You have not saved any games yet.';
    return;
  }

  for (let i = 0; i < favorites.length; i++) {
    const card = document.createElement('div');
    card.className = 'card';

    const img = document.createElement('img');
    img.src = favorites[i].image || '';
    img.alt = favorites[i].name;
    card.appendChild(img);

    const body = document.createElement('div');
    body.className = 'body';

    const title = document.createElement('h3');
    title.textContent = favorites[i].name;
    body.appendChild(title);

    const rating = document.createElement('span');
    rating.className = 'meta';
    rating.textContent = 'Rating: ' + favorites[i].rating;
    body.appendChild(rating);

    card.appendChild(body);
    box.appendChild(card);
  }
}

document.getElementById('search-form').addEventListener('submit', function (event) {
  event.preventDefault();
  searchGames();
});

loadGenres();
loadFeatured();
searchGames();
loadFavorites();