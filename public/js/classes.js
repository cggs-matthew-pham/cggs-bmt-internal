// ===== Match class =====
// Stores info about one match between two players
function Match(homeName, awayName, homeScore = 0, awayScore = 0) {
  this.homeName = homeName;     // Player 1 (home)
  this.awayName = awayName;     // Player 2 (away)
  this.homeScore = homeScore;   // Score for home player
  this.awayScore = awayScore;   // Score for away player

  // Returns a formatted string for one player (e.g. "21 - 19 vs Bob")
  this.getFormatted = function (player) {
    if (player === this.homeName) {
      return this.homeScore + " - " + this.awayScore + " vs " + (this.awayName || 'Bye');
    } else if (player === this.awayName) {
      return this.awayScore + " - " + this.homeScore + " vs " + (this.homeName || 'Bye');
    }
    return '';
  };

  // Returns scores as an object like { "Alice": 21, "Bob": 19 } //'{"name":"John", "age":30, "car":null}'
  this.getScores = function () {
    var obj = {};
    if (this.homeName) obj[this.homeName] = this.homeScore;
    if (this.awayName) obj[this.awayName] = this.awayScore;
    return obj;
  };
}

// ===== PlayerStats class =====
// Tracks stats for one player across many matches
function PlayerStats(player) {
  this.player = player;     // Player's name
  this.played = 0;          // Total number of matches played
  this.wins = 0;            // Number of matches won
  this.forPts = 0;          // Total points scored by this player
  this.againstPts = 0;      // Total points scored by opponents

  // Adds a match result (points scored by this player and opponent)
  this.addMatch = function (forScore, againstScore) {
    this.played++;
    this.forPts += forScore;
    this.againstPts += againstScore;
    if (forScore > againstScore) {
      this.wins++;
    }
  };

  // Calculates the percentage of points won
  this.getPercentage = function () {
    var total = this.forPts + this.againstPts;
    return total > 0 ? (this.forPts / total) * 100 : 0;
  };

  // Returns percentage with 1 decimal (e.g. "58.3")
  this.getFormattedPercentage = function () {
    return this.getPercentage().toFixed(1);
  };
}

// ===== Competition class =====
// Stores all the rounds and players for one competition
function Competition(name) {
  this.name = name;                       // e.g. "Comp 1"
  this.roundResults = [[], [], [], [], []]; // 5 rounds, each with a list of Match objects
  this.players = "";                      // Saved list of players as plain text

  // Calculates stats for every player in this competition
  this.computeStats = function (allPlayers) {
    var statList = [];

    for (var i = 0; i < allPlayers.length; i++) {
      var player = allPlayers[i];
      var stats = new PlayerStats(player);  // Create a fresh stat tracker

      // Loop through each round
      for (var j = 0; j < this.roundResults.length; j++) {
        var round = this.roundResults[j];

        // Loop through each match in the round
        for (var k = 0; k < round.length; k++) {
          var match = round[k];

          // Check if this player played in the match
          if (match.homeName === player) {
            stats.addMatch(match.homeScore, match.awayScore);
          } else if (match.awayName === player) {
            stats.addMatch(match.awayScore, match.homeScore);
          }
        }
      }

      statList.push(stats); // Add stats to the list
    }

    return statList;
  };
}

