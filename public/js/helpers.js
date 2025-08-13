// ===== Helpers =====

// Remove extra spaces from each line
function trimLine(line) {
  return line.trim();
}

// Turn a text area into a list of player names
// Each line becomes one player's name (empty lines are ignored)
function parsePlayers(text) {
  return text
    .split('\n')            // Split the text into lines
    .map(trimLine)
    .filter(Boolean);       // Keep only non-empty lines
}

// Turn a text area into two lists: home players and away players
// Example input line: "Alice - Bob"
function parseSingleMatchup(s) {
    return s.trim();
}

function parseMatchups(text) {
  var lines = text.split('\n');
  var home = [], away = [];

  lines.forEach(function (line) {
    // Split each line at the dash, then trim each part
    var parts = line.split('-').map(parseSingleMatchup);

    // Add to home and away arrays, or blank if missing
    home.push(parts[0] || '');
    away.push(parts[1] || '');
  });
  
  return { home: home, away: away }; // Return both lists
}

