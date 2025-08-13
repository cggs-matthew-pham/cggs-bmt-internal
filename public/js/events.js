// ===== Event Listeners =====

// When the "Group Players" text area changes, save the list to local storage
allGroupPlayersTextArea.addEventListener('input', savePlayerListsToStorage);

// When the "Competition Players" text area changes:
allTextArea.addEventListener('input', function () {
  renderResultsTable();        // Recalculate and update the stats table
  renderCombinedStatsTable(); // Update the combined stats for all comps
  savePlayerListsToStorage();  // Save the new list to local storage
});

// When the matchups text area changes, update the score input table
matchTextArea.addEventListener('input', updateScoreTable);

// When the user selects a different competition from the dropdown
competitionSelect.addEventListener('change', function () {
  changeCompetition(this.value); // Load the selected competition's data
});


