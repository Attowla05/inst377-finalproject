async function rollGame() {
  // pick a random page of results, then a random game from that page
  const page = Math.floor(Math.random() * 20) + 1;

  const response = await fetch('/games?page=' + page);
  const games = await response.json();

  const index = Math.floor(Math.random() * games.length);
  showGames([games[index]], 'pick');
}

document.getElementById('roll').addEventListener('click', rollGame);

rollGame();