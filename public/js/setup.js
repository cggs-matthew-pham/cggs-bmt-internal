// ===== Initial Setup =====
// Ensure that all global vars are setup before loading other JS files

// Get references to HTML elements
var allGroupPlayersTextArea = document.getElementById('allGroupPlayers');
var allTextArea = document.getElementById('allText');
var matchTextArea = document.getElementById('matchText');
var scoreTable = document.getElementById('scoreTable');
var resultsTable = document.getElementById('resultsTable');
var roundSelect = document.getElementById('roundSelect');
var competitionSelect = document.getElementById('competitionSelect');

// Create an array of competitions
var competitions = [new Competition("Comp 1")];

// Keep track of which competition is currently selected
var currentCompIndex = 0;

// Store score input for each match row
var scores = [];

// Toggle for sorting style
var sortByStats = true;


