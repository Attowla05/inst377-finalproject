const questions = [
  {
    text: 'What sounds the most fun?',
    answers: [
      { label: 'Fast fights and explosions', genre: 'action' },
      { label: 'Solving puzzles', genre: 'puzzle' },
      { label: 'Being the hero of a story', genre: 'role-playing-games-rpg' },
      { label: 'Racing my friends', genre: 'racing' },
    ],
  },
  {
    text: 'How do you like to play?',
    answers: [
      { label: 'With friends, competitive', genre: 'shooter' },
      { label: 'Relaxed, at my own pace', genre: 'simulation' },
      { label: 'Slow and strategic', genre: 'strategy' },
      { label: 'Exploring new worlds', genre: 'adventure' },
    ],
  },
  {
    text: 'Pick a vibe',
    answers: [
      { label: 'Cozy', genre: 'simulation' },
      { label: 'Intense', genre: 'action' },
      { label: 'Mysterious', genre: 'adventure' },
      { label: 'Sporty', genre: 'sports' },
    ],
  },
];

const form = document.getElementById('quiz');
let chart;

// build the questions on the page
for (let i = 0; i < questions.length; i++) {
  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = questions[i].text;
  fieldset.appendChild(legend);

  for (let j = 0; j < questions[i].answers.length; j++) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'q' + i;
    radio.value = questions[i].answers[j].genre;
    radio.required = true;
    label.appendChild(radio);
    label.appendChild(document.createTextNode(' ' + questions[i].answers[j].label));
    fieldset.appendChild(label);
  }

  form.appendChild(fieldset);
}

const submitButton = document.createElement('button');
submitButton.type = 'submit';
submitButton.textContent = 'See my games';
form.appendChild(submitButton);

form.addEventListener('submit', async function (event) {
  event.preventDefault();

  // count how many times each genre was picked
  const counts = {};
  for (let i = 0; i < questions.length; i++) {
    const picked = form['q' + i].value;
    if (counts[picked]) {
      counts[picked] = counts[picked] + 1;
    } else {
      counts[picked] = 1;
    }
  }

  // find the genre with the most picks
  let topGenre = '';
  let topCount = 0;
  for (const genre in counts) {
    if (counts[genre] > topCount) {
      topGenre = genre;
      topCount = counts[genre];
    }
  }

  const response = await fetch('/games?genre=' + topGenre);
  const games = await response.json();

  document.getElementById('quiz-out').hidden = false;
  document.getElementById('quiz-title').textContent = 'Your top genre: ' + topGenre;
  showGames(games, 'quiz-games');

  const names = [];
  const ratings = [];
  for (let i = 0; i < games.length; i++) {
    names.push(games[i].name);
    ratings.push(games[i].rating);
  }

  if (chart) {
    chart.destroy();
  }

  // Chart.js draws the bar chart
  chart = new Chart(document.getElementById('chart'), {
    type: 'bar',
    data: {
      labels: names,
      datasets: [
        {
          label: 'Rating',
          data: ratings,
          backgroundColor: '#d95aff',
        },
      ],
    },
  });
});