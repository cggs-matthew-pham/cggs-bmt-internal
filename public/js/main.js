// ===== Main Setup =====

// When the page loads, pull saved player lists and competitions from local storage
loadPlayerListsFromStorage();
loadCompetitionsFromStorage();

// Build the initial score input and stats tables
updateScoreTable();
renderResultsTable();
renderCombinedStatsTable();

// ===== Make functions available globally =====
// These lines expose functions to the global window object,
// allowing them to be called from inline HTML (e.g. onclick="...").
// This is especially important when your app uses multiple separate <script> files,
// since each script file doesn't automatically share its local functions with others.

window.saveRound = saveRound;           // Used when clicking the "Save Round" button
window.toggleSort = toggleSort;         // Used when clicking the "Sort" toggle button
window.updateScore = updateScore;       // Called when score inputs change
window.addCompetition = addCompetition; // Used for adding a new competition
window.clearStorage = clearStorage;     // Used for resetting all saved data

