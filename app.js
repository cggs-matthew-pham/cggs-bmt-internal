const express = require('express');
const app = express();
const path = require('path');

app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.get('/', (req, res) => {
  res.render('match');
});

const PORT = process.env.PORT || 3000; // Railway sets process.env.PORT

app.listen(PORT, () => {
  console.log('Server running at http://localhost:3000');
});

