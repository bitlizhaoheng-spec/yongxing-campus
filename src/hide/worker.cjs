'use strict';
// Private parent/child pipe only. The campus server owns all network I/O.
const {createInterface} = require('node:readline');
const {createGame} = require('./engine.cjs');
let game, humans;
createInterface({input:process.stdin, crlfDelay:Infinity}).on('line', line => {
  const {start, controlled, inputs, dt} = JSON.parse(line);
  if (start) {
    game = createGame(start);
    humans = start.names.map(Boolean);
  }
  for (let id = 0; id < 7; id++) {
    const here = controlled.includes(id);
    if (here !== humans[id]) game.bot(id, !here);
    humans[id] = here;
  }
  for (const [id, x, z, act] of inputs) {
    if (humans[id]) game.input(id, {x, z, act});
  }
  game.tick(dt);
  // Also keep the final score for anyone reconnecting during the result screen.
  const views = {};
  for (let id = 0; id < 7; id++) views[id] = game.view(id);
  process.stdout.write(JSON.stringify(views) + '\n');
});
