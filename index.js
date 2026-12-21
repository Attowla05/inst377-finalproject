// Imports - week13
const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config(); //from .env

//POST request
app.use(bodyParser.json());
// everything in the public folder to the browser
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

const rawgKey = process.env.RAWG_API_KEY;

//our home page
app.get('/', (req, res) => {
  res.sendFile('public/index.html', { root: __dirname });
});

//search the games from RAWG
app.get('/games', async (req, res) => {
  console.log('Attempting to get games from RAWG');

  const search = req.query.search || '';
  const genre = req.query.genre || '';
  const page = req.query.page || 1;

  const url =
    `https://api.rawg.io/api/games?key=${rawgKey}` +
    `&page_size=12&page=${page}` +
    `&search=${encodeURIComponent(search)}` +
    `&genres=${encodeURIComponent(genre)}`;

  const response = await fetch(url);

  if (!response.ok) {
    console.log(`RAWG Error: ${response.status}`);
    res.statusCode = 500;
    res.json({ message: 'An error occurred when attempting to retrieve games' });
    return;
  }

  const data = await response.json();

  const games = data.results.map((g) => ({
    id: g.id,
    name: g.name,
    image: g.background_image,
    released: g.released,
    rating: g.rating,
    genres: g.genres.map((x) => x.name),
  }));

  console.log(`Received ${games.length} games`);
  res.json(games);
});

// External API route: genres for the dropdown
app.get('/genres', async (req, res) => {
  console.log('Attempting to get genres from RAWG');

  const response = await fetch(`https://api.rawg.io/api/genres?key=${rawgKey}`);

  if (!response.ok) {
    res.statusCode = 500;
    res.json({ message: 'An error occurred when attempting to retrieve genres' });
    return;
  }

  const data = await response.json();
  res.json(data.results.map((g) => ({ name: g.name, slug: g.slug })));
});

// Database read route: get saved favorites
app.get('/favorites', async (req, res) => {
  console.log('Attempting to get all Favorites');

  const { data, error } = await supabase.from('favorites').select();

  if (error) {
     if (error.code === '23505') {
      res.statusCode = 409;
      res.json({ message: 'That game is already in your favorites' });
      return;
    }
    res.statusCode = 500;
    res.json({ message: 'An error occurred when attempting to save your data' });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

// Database write route: save a favorite
app.post('/favorites', async (req, res) => {
  console.log('Attempting to add Favorite');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const gameId = req.body.gameId;
  const name = req.body.name;
  const image = req.body.image;
  const rating = req.body.rating;

  if (!gameId || !name) {
    res.statusCode = 400;
    res.json({ message: 'A game id and name are required' });
    return;
  }

  const { data, error } = await supabase
    .from('favorites')
    .insert([{ game_id: gameId, name: name, image: image, rating: rating }])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({ message: 'An error occurred when attempting to save your data' });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});