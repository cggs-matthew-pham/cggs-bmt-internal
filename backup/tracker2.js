// ======= Class Definitions =======

// Class to store information about a single match between two players
class Match {
  constructor(homeName, awayName, homeScore = 0, awayScore = 0) {
    this.homeName = homeName;
    this.awayName = awayName;
    this.homeScore = homeScore;
    this.awayScore = awayScore;
  }

  // Get text description for a specific player
  getFormatted(player) {
    if (player === this.homeName) {
      return this.homeScore + " - " + this.awayScore + " vs " + (this.awayName || 'Bye');
    } else if (player === this.awayName) {
      return this.awayScore + " - " + this.homeScore + " vs " + (this.homeName || 'Bye');
    }
    return '';
  }

  // Return a simplified object storing scores like { "P1": 21, "P2": 17 }
  getScores() {
    let obj = {};
    if (this.homeName) obj[this.homeName] = this.homeScore;
    if (this.awayName) obj[this.awayName] = this.awayScore;
    return obj;
  }
}

// Class to store and calculate player statistics
class PlayerStats {
  constructor(player) {
    this.player = player;
    this.played = 0;
    this.wins = 0;
    this.forPts = 0;
    this.againstPts = 0;
  }

  // Add a result from one match
  addMatch(forScore, againstScore) {
    this.played++;
    this.forPts += forScore;
    this.againstPts += againstScore;
    if (forScore > againstScore) {
      this.wins++;
    }
  }

  // Get win percentage based on total points
  getPercentage() {
    let total = this.forPts + this.againstPts;
    return total > 0 ? (this.forPts / total) * 100 : 0;
  }

  // Format percentage to 1 decimal place
  getFormattedPercentage() {
    return this.getPercentage().toFixed(1);
  }
}

// Class to store all data for one competition (5 rounds of matches and player stats)
class Competition {
  constructor(name) {
    this.name = name; // Name of the competition (e.g. "Comp 1")
    
    // Each round stores a list of Match objects
    this.roundResults = [[], [], [], [], []]; // 5 empty rounds to start with
  }

  // Calculate stats for all players in this competition
  computeStats(allPlayers) {
    let statList = [];

    // Go through every player
    for (let i = 0; i < allPlayers.length; i++) {
      let player = allPlayers[i];
      let stats = new PlayerStats(player); // Start with zero stats

      // Loop through each round
      for (let j = 0; j < this.roundResults.length; j++) {
        let round = this.roundResults[j];

        // Loop through each match in the round
        for (let k = 0; k < round.length; k++) {
          let match = round[k];

          // Check if the player was home or away, and add their score
          if (match.homeName === player) {
            stats.addMatch(match.homeScore, match.awayScore);
          } else if (match.awayName === player) {
            stats.addMatch(match.awayScore, match.homeScore);
          }
        }
      }

      statList.push(stats); // Add this player's final stats
    }

    return statList;
  }
}


// ======= Setup =======

// Get references to HTML elements
let allTextArea = document.getElementById('allText');
let matchTextArea = document.getElementById('matchText');
let scoreTable = document.getElementById('scoreTable');
let resultsTable = document.getElementById('resultsTable');
let roundSelect = document.getElementById('roundSelect');
let competitionSelect = document.getElementById('competitionSelect')

// Create an array of competitions
let competitions = [
  new Competition("Comp 1"),
];

// Keep track of which competition is currently selected (default to first one)
let currentCompIndex = 0;

// Store score input for each match row
let scores = [];

// Toggle for sorting style
let sortByStats = true;

// ======= Helper Functions =======

// Add competition to an array, so that results can be tracked across the term
function addCompetition() {
  const newIndex = competitions.length;
  const newName = `Competition ${newIndex + 1}`;
  competitions.push(new Competition(newName));

  // Add a new option to the dropdown
  const select = document.getElementById("competitionSelect");
  const option = document.createElement("option");
  option.value = newIndex;
  option.textContent = newName;
  select.appendChild(option);

  // Switch to the new competition automatically
  select.value = newIndex;
  changeCompetition(newIndex);
}

function changeCompetition(index) {
  currentCompIndex = parseInt(index);
  updateScoreTable();      // Rebuild the score input table
  renderResultsTable();    // Recalculate and show updated stats
}


// Convert a text area into a trimmed list of player names
function parsePlayers(text) {
  let lines = text.split('\n');
  let trimmedLines = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (line !== '') {
      trimmedLines.push(line);
    }
  }

  return trimmedLines;
}

// Convert a text area into two corresponding arrays
function parseMatchups(text) {
  const lines = text.split('\n');
  const home = [];
  const away = [];

  for (let line of lines) {
    let [h, a] = line.split('-').map(s => s.trim());
    if (h || a) {
      home.push(h || '');
      away.push(a || '');
    }
  }

  return { home, away };
}


// Update the table of matchups based on player names and score inputs
function updateScoreTable() {
  const { home, away } = parseMatchups(matchTextArea.value);
  const maxRows = Math.max(home.length, away.length);

  // Make sure the score array has enough entries
  let newScores = [];
  for (let i = 0; i < maxRows; i++) {
    if (scores[i]) {
      newScores.push(scores[i]); // Keep existing scores
    } else {
      newScores.push({ home: 0, away: 0 }); // New row starts with 0s
    }
  }
  scores = newScores;

  // Clear the old table
  scoreTable.innerHTML = '';

  // Create a row for each matchup
  for (let i = 0; i < maxRows; i++) {
    let row = document.createElement('tr');
    row.innerHTML = `
      <td>${home[i] || '-'}</td>
      <td><input type="number" min="0" value="${scores[i].home}" onchange="updateScore(${i}, 'home', this.value)" /></td>
      <td>${away[i] || '-'}</td>
      <td><input type="number" min="0" value="${scores[i].away}" onchange="updateScore(${i}, 'away', this.value)" /></td>
    `;
    scoreTable.appendChild(row);
  }
}

// Update score array when a number input changes
function updateScore(i, side, val) {
  scores[i][side] = parseInt(val) || 0;
}

// Save the current round of scores
function saveRound() {
  const roundIndex = parseInt(roundSelect.value) - 1;
  const { home, away } = parseMatchups(matchTextArea.value);
  let result = [];

  // Record results from each matchup row
  for (let i = 0; i < scores.length; i++) {
    const match = new Match(home[i], away[i], scores[i].home, scores[i].away);
    if (home[i] || away[i]) {
      result.push(match);
    }
  }

  // Save Match objects to the selected round
  competitions[currentCompIndex].roundResults[roundIndex] = result;

  // Update display
  renderResultsTable();
  renderCombinedStatsTable();
}


// Calculate statistics for all players
function computeStats(allPlayers) {
  if (!competitions[currentCompIndex]) return [];
  if (!competitions[currentCompIndex].roundResults) return [];

  let statList = [];

  for (let i = 0; i < allPlayers.length; i++) {
    let player = allPlayers[i];
    let stats = new PlayerStats(player);

    for (let j = 0; j < competitions[currentCompIndex].roundResults.length; j++) {
      let round = competitions[currentCompIndex].roundResults[j];

      for (let k = 0; k < round.length; k++) {
        let match = round[k];

        if (match.homeName === player) {
          stats.addMatch(match.homeScore, match.awayScore);
        } else if (match.awayName === player) {
          stats.addMatch(match.awayScore, match.homeScore);
        }
      }
    }

    statList.push(stats);
  }

  return statList;
}

// This function adds up a player's stats across all competitions
function computeCombinedStats(allPlayers) {
  let combinedStatsMap = {}; // Use an object to store stats per player by name

  // Go through every competition
  for (let comp of competitions) {
    // Get the stats from that competition
    let statsList = comp.computeStats(allPlayers);

    // Go through each player's stats in that competition
    for (let stats of statsList) {
      // If we haven't seen this player yet, create a new stats object
      if (!combinedStatsMap[stats.player]) {
        combinedStatsMap[stats.player] = new PlayerStats(stats.player);
      }

      // Add this competition's stats to the combined total
      combinedStatsMap[stats.player].played += stats.played;
      combinedStatsMap[stats.player].wins += stats.wins;
      combinedStatsMap[stats.player].forPts += stats.forPts;
      combinedStatsMap[stats.player].againstPts += stats.againstPts;
    }
  }
  // Return the combined stats as a list (not a map)
  return Object.values(combinedStatsMap);
}



// Show results table at the bottom of the page
function renderResultsTable() {
  const allPlayers = parsePlayers(allTextArea.value);
  let stats = computeStats(allPlayers);

  // Sort players if toggled on
  if (sortByStats) {
    for (let i = 0; i < stats.length - 1; i++) {
      for (let j = i + 1; j < stats.length; j++) {
        let a = stats[i];
        let b = stats[j];

        // Sort by wins, then percentage
        if (
          b.wins > a.wins ||
          (b.wins === a.wins && b.getPercentage() > a.getPercentage())
        ) {
          stats[i] = b;
          stats[j] = a;
        }
      }
    }
  }

  // Clear table before rendering
  resultsTable.innerHTML = '';

  // Add rows to the table
  for (let i = 0; i < stats.length; i++) {
    let stat = stats[i];
    let row = document.createElement('tr');

    // Build one row of data
    let rowHTML = `<td>${stat.player}</td>`;

    // Add results from each round (using getFormatted)
    for (let j = 0; j < competitions[currentCompIndex].roundResults.length; j++) {
      let round = competitions[currentCompIndex].roundResults[j];
      let found = false;
      for (let k = 0; k < round.length; k++) {
        let match = round[k];
        if (match.homeName === stat.player || match.awayName === stat.player) {
          rowHTML += `<td>${match.getFormatted(stat.player)}</td>`;
          found = true;
          break;
        }
      }
      if (!found) {
        rowHTML += `<td></td>`;
      }
    }


    // Add overall stats
    rowHTML += `
      <td>${stat.played}</td>
      <td>${stat.wins}</td>
      <td>${stat.forPts}</td>
      <td>${stat.againstPts}</td>
      <td>${stat.getFormattedPercentage()}%</td>
    `;

    row.innerHTML = rowHTML;
    resultsTable.appendChild(row);
  }
}

// This function creates a table showing combined stats for all players
function renderCombinedStatsTable() {
  const allPlayers = parsePlayers(allTextArea.value); // Get player names from text box
  const stats = computeCombinedStats(allPlayers);     // Get combined stats
  const container = document.getElementById("combinedResultsTable"); // Find the table body

  container.innerHTML = ''; // Clear the old table

  // Add one row per player
  for (let stat of stats) {
    const row = document.createElement("tr"); // Create a new table row

    // Fill in the row with the player's name and stats
    row.innerHTML = `
      <td>${stat.player}</td>
      <td>${stat.played}</td>
      <td>${stat.wins}</td>
      <td>${stat.forPts}</td>
      <td>${stat.againstPts}</td>
      <td>${stat.getFormattedPercentage()}%</td>
    `;

    container.appendChild(row); // Add row to the table
  }
}


// Toggle sorting between player order and score stats (Default is player order)
function toggleSort() {
  sortByStats = !sortByStats;
  // Use ternary IF operator to toggle text on the sort button, depending on the current state
  document.getElementById("btnSort").textContent = sortByStats ? "Sort by player order" : "Sort by stats";
  renderResultsTable();
}

// ======= Event Listeners =======

// Update tables when text areas change
// Whenever the player list changes, update both result tables
allTextArea.addEventListener('input', function () {
  renderResultsTable();        // Update current comp stats
  renderCombinedStatsTable(); // Update total stats
});
matchTextArea.addEventListener('input', updateScoreTable);
competitionSelect.addEventListener('change', function () {
  changeCompetition(this.value);
});


// Make functions available to inline HTML events
window.saveRound = saveRound;
window.toggleSort = toggleSort;
window.updateScore = updateScore;

// ======= Initial Load =======

// Draw the initial empty tables
updateScoreTable();
renderResultsTable();
renderCombinedStatsTable(); // Show combined stats right away

