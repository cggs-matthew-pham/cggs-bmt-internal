// Get references to elements in the HTML using their IDs
let allTextArea = document.getElementById('allText');
let homeTextArea = document.getElementById('homeText');
let awayTextArea = document.getElementById('awayText');
let scoreTable = document.getElementById('scoreTable');
let resultsTable = document.getElementById('resultsTable');
let roundSelect = document.getElementById('roundSelect');

// Store match results for 5 rounds (empty at the start)
//let roundResults = Array.from({ length: 5 }, () => ({}));
let roundResults = [];
for (let i =0; i<5; i++) {
  roundResults.push({});
}

// Array to keep track of the score input for each row
let scores = [];

// Controls whether results are sorted by stats or shown in player order
let sortByStats = true;

// Turn a text box (like allText or homeText) into a list of player names
function parsePlayers(text) {
  
  // Split text area lines by return character, to create an array
  var lines = text.split('\n');

  // Setup an array for non empty and formatted lines (remove whitespace)
  var trimmedLines = [];
  
  // Loop through each array item to trim it, and only add non empty ones
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (line !== '') {
      trimmedLines.push(line);
    }
  }
  
  return trimmedLines;
}

// Update the visible score table when home/away players change
function updateScoreTable() {
  const home = parsePlayers(homeTextArea.value);
  const away = parsePlayers(awayTextArea.value);
  const maxRows = Math.max(home.length, away.length);

  // Make sure we have enough score rows (keep old scores if possible)
  var newScores = [];
  for (var i = 0; i < maxRows; i++) {
    // Check global scores array for existing scores, instead of initialising
    // Not sure if this works or is needed, just initialise scores
    if (scores[i]) {
      newScores.push(scores[i]);
    } else {
      newScores.push({ home: 0, away: 0 });
    }
  }
  scores = newScores;


  // Clear the table first
  scoreTable.innerHTML = '';

  // Create a new row for each match-up
  for (let i = 0; i < maxRows; i++) {
    let row = document.createElement('tr');
    // Create attributes for type, score values, and trigger function
    // type="number", value=[home/away score], onclick=updateScore 
    row.innerHTML = `
      <td>${home[i] || '-'}</td>
      <td><input type="number" min="0" value="${scores[i].home}" onchange="updateScore(${i}, 'home', this.value)" /></td>
      <td>${away[i] || '-'}</td>
      <td><input type="number" min="0" value="${scores[i].away}" onchange="updateScore(${i}, 'away', this.value)" /></td>
    `;
    scoreTable.appendChild(row);
  }
}

// Called when a number is changed in the score input
function updateScore(i, side, val) {
  scores[i][side] = parseInt(val) || 0;
}

// Save the current round's scores into the roundResults array
// TODO: Use this format -  {"P1": 21  , "P2": 17} instead of duplicating data
function saveRound() {
  const roundIndex = parseInt(roundSelect.value) - 1;
  const home = parsePlayers(homeTextArea.value);
  const away = parsePlayers(awayTextArea.value);
  const result = {}; // Will be in format {"P1": 21  , "P2": 17} ..  not [21,17]

  // Record match result from each row
  for (let i = 0; i < scores.length; i++) {
    if (home[i]) {
      //scores[i].home + " - " + 
      result[home[i]] = `${scores[i].home} - ${scores[i].away} vs ${away[i] || 'Bye'}`;
    }
    if (away[i]) {
      result[away[i]] = `${scores[i].away} - ${scores[i].home} vs ${home[i] || 'Bye'}`;
    }
  }

  // Save it into the round results (array of result objects with home & away player keys)
  roundResults[roundIndex] = result;
  console.log(JSON.stringify(roundResults));

  // Recalculate and display the table
  renderResultsTable();
}

// Calculate stats for each player (played, wins, total points, etc.)
// TODO: refactor this to use round results 
function computeStats(allPlayers) {
  return allPlayers.map(player => {
    let played = 0, wins = 0, forPts = 0, againstPts = 0;

    for (const round of roundResults) {
      const match = round[player];
      if (match) {
        // Match format: "21 - 15 vs Opponent"
        const m = match.match(/^(\d+)\s*-\s*(\d+)\s*vs\s*(.+)$/);
        if (m) {
          const [_, forStr, againstStr] = m;
          const forScore = parseInt(forStr);
          const againstScore = parseInt(againstStr);

          played++;
          forPts += forScore;
          againstPts += againstScore;
          if (forScore > againstScore) wins++;
        }
      }
    }

    return { player, played, wins, forPts, againstPts };
  });
}

// Show the full results/stats table at the bottom
function renderResultsTable() {
  const allPlayers = parsePlayers(allTextArea.value);
  let stats = computeStats(allPlayers);

  // Optional: sort by wins > points for > points against
  if (sortByStats) {
    // Using existing sort algorithm, but overriding the sort value by priority
    // Wins first, then for, then against...
    // Dodgy as it should calculating for - against, not sorting by for
    stats.sort((a, b) =>
      b.wins - a.wins || b.forPts - a.forPts || a.againstPts - b.againstPts
    );
  }

  resultsTable.innerHTML = '';

  // Build the results table row by row
  for (const stat of stats) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${stat.player}</td>
      ${roundResults.map(r => `<td>${r[stat.player] || ''}</td>`).join('')}
      <td>${stat.played}</td>
      <td>${stat.wins}</td>
      <td>${stat.forPts}</td>
      <td>${stat.againstPts}</td>
    `;
    resultsTable.appendChild(row);
  }
}

// Called when the toggle sort button is pressed
function toggleSort() {
  sortByStats = !sortByStats;
  renderResultsTable();
}

// Automatically update results when player names change
allTextArea.addEventListener('input', () => {
  renderResultsTable();
});
homeTextArea.addEventListener('input', updateScoreTable);
awayTextArea.addEventListener('input', updateScoreTable);

// Make functions globally accessible from HTML
window.saveRound = saveRound;
window.toggleSort = toggleSort;
window.updateScore = updateScore;

// Initialize tables on page load
updateScoreTable();
renderResultsTable();

