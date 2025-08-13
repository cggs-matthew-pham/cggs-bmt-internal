// Updates the score input table based on matchups
function updateScoreTable() {
  var data = parseMatchups(matchTextArea.value);
  var home = data.home;
  var away = data.away;
  var maxRows = Math.max(home.length, away.length);

  // Ensure the scores array is the right length
  var newScores = [];
  for (var i = 0; i < maxRows; i++) {
    if (scores[i]) {
      newScores.push(scores[i]);
    } else {
      newScores.push({ home: 0, away: 0 });
    }
  }
  scores = newScores;

  // Create table score input rows for each matchup
  scoreTable.innerHTML = '';
  for (var i = 0; i < maxRows; i++) {
    var row = document.createElement('tr');
    row.innerHTML = `
      <td>${home[i] || '-'}</td>
      <td><input type="number" min="0" value="${scores[i].home}" onchange="updateScore(${i}, 'home', this.value)" /></td>
      <td>${away[i] || '-'}</td>
      <td><input type="number" min="0" value="${scores[i].away}" onchange="updateScore(${i}, 'away', this.value)" /></td>
    `;
    scoreTable.appendChild(row);
  }
}

// Updates a score value for a given match and side
function updateScore(i, side, val) {
  scores[i][side] = parseInt(val) || 0;
}

// Saves the current round of scores to the selected competition
function saveRound() {
  var roundIndex = parseInt(roundSelect.value) - 1;
  var data = parseMatchups(matchTextArea.value);
  var home = data.home;
  var away = data.away;
  var result = [];

  // Create Match objects for each pairing
  for (var i = 0; i < scores.length; i++) {
    var match = new Match(home[i], away[i], scores[i].home, scores[i].away);
    if (home[i] || away[i]) {
      result.push(match);
    }
  }

  competitions[currentCompIndex].roundResults[roundIndex] = result;
  competitions[currentCompIndex].players = allTextArea.value;
  renderResultsTable();
  renderCombinedStatsTable();
  saveCompetitionsToStorage();
}


// Calculates stats for players in the current competition
function computeStats(allPlayers) {
  if (!competitions[currentCompIndex] || !competitions[currentCompIndex].roundResults) return [];

  var statList = [];
  for (var i = 0; i < allPlayers.length; i++) {
    var player = allPlayers[i];
    var stats = new PlayerStats(player);

    // Loop through each round and match
    for (var j = 0; j < competitions[currentCompIndex].roundResults.length; j++) {
      var round = competitions[currentCompIndex].roundResults[j];
      for (var k = 0; k < round.length; k++) {
        var match = round[k];
        // Store match objects so that player is always first, to simplify calculations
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

// Calculates combined stats across all competitions for the group
function computeCombinedStats(groupPlayers) {
  var combinedStatsMap = {};

  // Initialize stats for each player
  for (var i = 0; i < groupPlayers.length; i++) {
    combinedStatsMap[groupPlayers[i]] = new PlayerStats(groupPlayers[i]);
  }

  // Accumulate stats from each competition
  for (var c = 0; c < competitions.length; c++) {
    // Similar algorithm to compute stats above (but called from within competition object)
    // Returing an array of PlayerStats objects
    var statsList = competitions[c].computeStats(groupPlayers);
    // Loop through array of objects (i.e. for each player)
    for (var s = 0; s < statsList.length; s++) {
      var stats = statsList[s];
      // Update existing stats (should always exist since that's the first step)
      // Validates if player is matched, otherwise, ignores the player
      var existing = combinedStatsMap[stats.player];
      if (existing) {
        existing.played += stats.played;
        existing.wins += stats.wins;
        existing.forPts += stats.forPts;
        existing.againstPts += stats.againstPts;
      }
    }
  }

  var result = [];
  for (var key in combinedStatsMap) {
    result.push(combinedStatsMap[key]);
  }
  return result;
}

function playerStatsSortValue(a, b) {
  // Sort by wins if they're different
  if (b.wins !== a.wins) { // if a and b 'wins' is different
    return b.wins - a.wins; // return difference between b and a
  } 
    
  // Tie breaker - use percentage
  return b.getPercentage() - a.getPercentage();
}

// Builds the current competition stats table
function renderResultsTable() {
  var allPlayers = parsePlayers(allTextArea.value);
  var stats = computeStats(allPlayers);

  // Sort players if sorting is enabled, using custom function for comparing the difference (2nd - 1st value)
  if (sortByStats) {
    stats.sort(playerStatsSortValue);
  }

  resultsTable.innerHTML = '';
  // Loop through player stat objects
  for (var i = 0; i < stats.length; i++) {
    var stat = stats[i];
    var row = document.createElement('tr');
    var rowHTML = `<td>${stat.player}</td>`;

    // Display match results for each round
    // Loop through current competition's rounds
    for (var j = 0; j < competitions[currentCompIndex].roundResults.length; j++) {
      var round = competitions[currentCompIndex].roundResults[j];
      var found = false;
      // Loop through matches for the round (early exit when a player is matched)
      for (var k = 0; k < round.length; k++) {
        var match = round[k];
        if (match.homeName === stat.player || match.awayName === stat.player) {
          rowHTML += `<td>${match.getFormatted(stat.player)}</td>`;
          found = true;
          break;
        }
      }
      if (!found) rowHTML += '<td></td>';
    }

    // Add overall stat columns (leverage calculation of stats, to just display each stat property)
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

// Builds the combined stats table for all group players across competitions
function renderCombinedStatsTable() {
  var groupPlayers = parsePlayers(allGroupPlayersTextArea.value);

  // Complex calculations done here, to create updated combined player stats objects
  var stats = computeCombinedStats(groupPlayers);
  var container = document.getElementById("combinedResultsTable");

  container.innerHTML = '';
  // Loop through player stats
  for (var i = 0; i < stats.length; i++) {
    var stat = stats[i];
    var row = document.createElement("tr");
    row.innerHTML = `
      <td>${stat.player}</td>
      <td>${stat.played}</td>
      <td>${stat.wins}</td>
      <td>${stat.forPts}</td>
      <td>${stat.againstPts}</td>
      <td>${stat.getFormattedPercentage()}%</td>
    `;
    container.appendChild(row);
  }
}

// Toggles between sorting by stats or by original player order
function toggleSort() {
  sortByStats = !sortByStats;
  document.getElementById("btnSort").textContent = sortByStats ? "Sort by player order" : "Sort by stats";
  renderResultsTable();
}

// Adds a new competition and updates the UI
function addCompetition() {
  var newIndex = competitions.length;
  var newName = "Comp " + (newIndex + 1);
  competitions.push(new Competition(newName));
  // Reset select dropdown, and automatically select the new comp
  rebuildCompetitionSelect();
  competitionSelect.value = newIndex;
  // Use the updated index to change competition UI (next function)
  changeCompetition(newIndex);
  // Update local storage
  saveCompetitionsToStorage();
}

// Switches to the selected competition
// updating players text area, and calling updates on score tables and results
function changeCompetition(index) {
  currentCompIndex = parseInt(index);
  allTextArea.value = competitions[currentCompIndex].players || "";
  updateScoreTable();
  renderResultsTable();
}

// Rebuilds the competition dropdown menu
// Get each competition and create an option element inside the select element
function rebuildCompetitionSelect() {
  var select = document.getElementById("competitionSelect");
  select.innerHTML = '';
  for (var i = 0; i < competitions.length; i++) {
    var option = document.createElement("option");
    option.value = i;
    option.textContent = competitions[i].name;
    select.appendChild(option);
  }
  select.value = currentCompIndex;
}


