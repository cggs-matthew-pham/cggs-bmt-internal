function generatePlayerTable() {
  const container = document.getElementById('playerTableContainer');
  container.innerHTML = ''; // Clear old table

  const lines = document.getElementById('allPlayers').value.split('\n');
  const players = lines.map(name => name.trim()).filter(name => name !== '');

  if (players.length === 0) {
    alert("Please enter player names.");
    return;
  }

  const table = document.createElement('table');
  const header = document.createElement('tr');
  header.innerHTML = `
    <th>Player Name</th>
    <th>Not Assigned</th>
    <th>Comp 1</th>
    <th>Comp 2</th>
  `;
  table.appendChild(header);

  players.forEach((player, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${player}</td>
      <td><input type="radio" name="player_${index}" value="none" checked></td>
      <td><input type="radio" name="player_${index}" value="comp1"></td>
      <td><input type="radio" name="player_${index}" value="comp2"></td>
    `;
    row.dataset.player = player;
    table.appendChild(row);
  });

  container.appendChild(table);
}

function saveCompetitions() {
  const comp1 = [];
  const comp2 = [];
  const rows = document.querySelectorAll('#playerTableContainer table tr');

  rows.forEach((row, i) => {
    if (i === 0) return; // Skip header
    const player = row.dataset.player;
    const selected = row.querySelector('input[type="radio"]:checked');
    if (selected) {
      if (selected.value === 'comp1') comp1.push(player);
      if (selected.value === 'comp2') comp2.push(player);
    }
  });

  document.getElementById('comp1Players').value = comp1.join('\n');
  document.getElementById('comp2Players').value = comp2.join('\n');
}

