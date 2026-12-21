// keeps the games that are on the screen so the Save button can def find one
function makeCard(game) {
  const card = document.createElement('div');
  card.className = 'card';

  const img = document.createElement('img');
  img.src = game.image || '';
  img.alt = game.name;
  card.appendChild(img);

  const body = document.createElement('div');
  body.className = 'body';

  const title = document.createElement('h3');
  title.textContent = game.name;
  body.appendChild(title);

  const info = document.createElement('span');
  info.className = 'meta';
  info.textContent = 'Rating: ' + game.rating + ' | Released: ' + (game.released || 'TBA');
  body.appendChild(info);

  const genres = document.createElement('span');
  genres.className = 'meta';
  genres.textContent = game.genres.join(', ');
  body.appendChild(genres);

  const button = document.createElement('button');
  button.textContent = 'Save';
  button.onclick = function () {
    saveFavorite(game);
  };
  body.appendChild(button);

  card.appendChild(body);
  return card;
}

function showGames(games, elementId) {
  const box = document.getElementById(elementId);
  box.innerHTML = '';

  for (let i = 0; i < games.length; i++) {
    box.appendChild(makeCard(games[i]));
  }
}

async function saveFavorite(game) {
  const response = await fetch('/favorites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      gameId: game.id,
      name: game.name,
      image: game.image,
      rating: game.rating,
    }),
  });

  if (response.ok) {
    alert(game.name + ' was saved to your favorites!');
    if (document.getElementById('favorites')) {
      loadFavorites();
    }
  } else {
    // sends back message
    const result = await response.json();
    alert(result.message);
  }
}

// shows message on the page when something will fail
function showMessage(elementId, text) {
  document.getElementById(elementId).textContent = text;
}