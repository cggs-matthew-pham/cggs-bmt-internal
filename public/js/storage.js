// ===== Save current competition data to local storage =====
function saveCompetitionsToStorage() {
  // Convert the competitions array into a string and save it under the key "competitions"
  localStorage.setItem('competitions', JSON.stringify(competitions));
}

// ===== Load competition data from local storage =====

function parseCompetitionJson(comp) {
    var c = new Competition(comp.name);

    // Rebuild matches for each round
    for (var i = 0; i < comp.roundResults.length; i++) {
      c.roundResults[i] = comp.roundResults[i].map(createMatch);
    }

    c.players = comp.players || ""; // Restore player list text (if saved)
    return c;
}

function createMatch(m) {
  return new Match(m.homeName, m.awayName, m.homeScore, m.awayScore);
}

function loadCompetitionsFromStorage() {
  var stored = localStorage.getItem('competitions'); // Try to get the saved data
  if (stored) {
    var parsed = JSON.parse(stored); // Convert the JSON string back into objects

    // Rebuild each Competition and its Match objects from the parsed data
    competitions = parsed.map(parseCompetitionJson);
  }

  // Update the competition dropdown with the loaded data
  rebuildCompetitionSelect();
}

// ===== Save both player lists to local storage =====
function savePlayerListsToStorage() {
  localStorage.setItem('allGroupPlayers', allGroupPlayersTextArea.value);
  localStorage.setItem('allCompPlayers', allTextArea.value);
}

// ===== Load saved player lists from local storage (if available) =====
function loadPlayerListsFromStorage() {
  var group = localStorage.getItem('allGroupPlayers');
  var comp = localStorage.getItem('allCompPlayers');

  // If saved data exists, fill the text areas with it
  if (group) allGroupPlayersTextArea.value = group;
  if (comp) allTextArea.value = comp;
}

// ===== Clear all saved data from local storage =====
function clearStorage() {
  localStorage.removeItem('competitions');
  localStorage.removeItem('allGroupPlayers');
  localStorage.removeItem('allCompPlayers');
  alert('Saved data cleared. Refresh the page to start fresh.');
}

