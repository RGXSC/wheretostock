/* Do the pages of the suite still tell a room the same thing?

   Since December 2026 the fast forward is two pages: simulate.html, the big
   screen (the code to scan, then every combination with and without the
   pool - the last slide of the deck that is now archive/simulate-deck.html),
   and fastforward.html, the season the room plays on its phones. "The deck"
   below is simulate.html.

   play.html is the standalone player. It began as slide 8 of simulate.html,
   lifted out so participants could open it from one link; the deck has since
   dropped the Monte Carlo entirely, so the simulation engine now lives in
   play.html alone and there is nothing left to drift about it.

   What the two files still share is the MATRIX: the same grid of
   sell-through against launch push, drawn by the same four functions. Both
   files are self-contained by design - no imports, no build step - so those
   four exist twice and nothing in a browser would ever notice the copies
   disagreeing. The failure that costs us is silent: the deck's grid and the
   player's grid shade the same number differently, in front of a room.

   Run it with `node check-drift.mjs` after touching either file. No
   dependencies; it reads the two HTML files as text.

   Whitespace and indentation are ignored - the two files nest the engine
   differently. Anything else is drift. */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/* Every declaration in both files starts at column 0, so a function ends
   where the next one begins. Brace counting was tried first and is wrong:
   braces inside strings and regexes throw the count off. */
function pull(src, name, file){
  const start = src.search(new RegExp('^function ' + name + '\\s*\\(', 'm'));
  if(start < 0) return { file, name, missing:true };
  const rest = src.slice(start + 1);
  const nxt = rest.search(/^(?:function |const |let |var |\/\*)/m);
  const body = (nxt < 0 ? rest : rest.slice(0, nxt));
  return { file, name, code:('f' + body).replace(/\s+/g, ' ').trim() };
}

/* What genuinely still exists in both files. The other fifteen went with the
   Monte Carlo when the deck dropped it - they are play.html's alone now, and
   listing them here would only report them missing for ever.

   `heat` has no caller in simulate.html and has not had one for a while. It
   stays in both files and stays on this list on purpose: it is the colour
   ramp the matrix would use, and letting a dead copy drift is how you get a
   surprise the day something calls it again. */
const SHARED = ['heat', 'matrix', 'key', 'best'];

const deck = readFileSync(join(HERE, 'simulate.html'), 'utf8');
const play = readFileSync(join(HERE, 'play.html'), 'utf8');
const game = readFileSync(join(HERE, 'index.html'), 'utf8');
const phone = readFileSync(join(HERE, 'fastforward.html'), 'utf8');
const debrief = readFileSync(join(HERE, 'summary.html'), 'utf8');

/* THE FIXED-COST RULE lives in all four engines and in none of the shared
   functions, so the check above cannot see it. It is 45% of forecast sales
   ROUNDED UP to the nearest 10 000 - the rounding is what turns 117 000 into
   the 120 000 a briefing can say out loud.

   play.html took the raw product for a while, so the SAME 650-unit board cost
   292 500 there and 300 000 in the deck: a 7 500 € disagreement between two
   pages shown in one session. Nothing in a browser notices, which is exactly
   why it is pinned here. */
const RULE = /Math\.ceil\(\s*ECON\.fixedPct\s*\*\s*\w+\s*\*\s*ECON\.price\s*\/\s*10000\s*\)\s*\*\s*10000/;

const ENGINES = [['index.html', game], ['simulate.html', deck], ['play.html', play], ['fastforward.html', phone]];
const unrounded = ENGINES.filter(function(e){ return !RULE.test(e[1]); });
/* Guard the guard. A pattern that matches nothing would report every engine
   as unrounded, and one that matched everything would report none - either
   way the check would be theatre. If NO engine matches, the pattern is what
   broke, not the engines. */
if(unrounded.length === ENGINES.length)
  console.log('PATTERN  no engine matches the fixed-cost rule at all — the check\'s\n'
            + '         regex is probably what needs updating, not the engines');

/* THE SEASON. Since November 2026 the deck plays the game's own board: the
   same five bags in the same two boutiques, each cell's forecast the game's
   two pieces a week, and each cell's demand the game's weekly table summed
   over the season. That is what lets a room put its own result beside the
   deck's figures - and it is two literals in two files, which nothing in a
   browser compares. The week-by-week SHAPE belongs to the game alone and can
   change freely; the season totals cannot change in one file only. */
function literal(src, name, open, close){
  const at = src.search(new RegExp('^const ' + name + ' = \\' + open, 'm'));
  if(at < 0) return null;
  const from = src.indexOf(open, at), to = src.indexOf('\n' + close + ';', from);
  if(to < 0) return null;
  try{ return new Function('return (' + src.slice(from, to + 2) + ')')(); }catch(err){ return null; }
}
const seasonOff = [];
{
  const gameBags = literal(game, 'BAGS', '[', ']'), gameDemand = literal(game, 'DEMAND', '{', '}');
  const deckBags = literal(deck, 'BAGS', '[', ']'), deckDemand = literal(deck, 'DEMAND', '[', ']');
  const deckForecast = literal(deck, 'FORECAST', '[', ']');
  const weeks = Number((game.match(/^const WEEKS = (\d+);/m) || [])[1]);
  const stores = (game.match(/^const STORES = \{\s*A:'([^']+)',\s*B:'([^']+)'\s*\};/m) || []).slice(1);
  const boutiques = (deck.match(/^const BOUTIQUES = \[([^\]]*)\];/m) || ['', ''])[1]
    .split(',').map(function(x){ return x.trim().replace(/^'|'$/g, ''); }).filter(Boolean);
  const sum = function(a){ return a.reduce(function(x, y){ return x + y; }, 0); };
  if(!gameBags || !gameDemand || !deckBags || !deckDemand || !deckForecast || !weeks || stores.length !== 2){
    seasonOff.push('could not read the two boards — the check\'s parsing is probably what needs updating');
  }else{
    if(boutiques.join('/') !== stores.join('/'))
      seasonOff.push('boutiques: the deck has ' + boutiques.join(', ') + ', the game ' + stores.join(', '));
    if(deckBags.length !== gameBags.length)
      seasonOff.push('bags: the deck has ' + deckBags.length + ', the game ' + gameBags.length);
    gameBags.forEach(function(b, i){
      const d = gameDemand[b.key];
      if(!d || !deckBags[i] || !deckDemand[i] || !deckForecast[i]) return;
      if(deckBags[i].name !== b.name)
        seasonOff.push('bag ' + (i + 1) + ': the deck calls it ' + deckBags[i].name + ', the game ' + b.name);
      const want = [sum(d.A), sum(d.B)];
      if(d.A.length !== weeks || d.B.length !== weeks)
        seasonOff.push(b.name + ': the game\'s table does not have ' + weeks + ' weeks');
      if(deckDemand[i].join('/') !== want.join('/'))
        seasonOff.push(b.name + ' demand: the deck has ' + deckDemand[i].join(' / ')
                     + ', the game\'s season sums to ' + want.join(' / '));
      if(deckForecast[i].join('/') !== [2 * weeks, 2 * weeks].join('/'))
        seasonOff.push(b.name + ' forecast: the deck has ' + deckForecast[i].join(' / ')
                     + ', the game plans ' + 2 * weeks + ' per boutique');
    });
  }
}

/* THE PHONE PAGE plays the game's season WEEK BY WEEK - not its totals, as
   the big screen does - so it carries a third copy of the board, the whole
   weekly table included, the game's production rule, the squares of the big
   screen, their colours and the words of its pool switch. Nothing in a browser
   compares any of them, and each one out of step is a figure, a colour or an
   explanation that disagrees between a phone and the screen in front of the
   room. The figures of the 40 squares, with the pool and without, and the
   colour each one ends up with are compared by the online site's tests
   (tests/fastforward.py of RGXSC/SoldOut), which open the two pages. */
const phoneOff = [];
{
  const same = function(a, b){ return JSON.stringify(a) === JSON.stringify(b); };
  const one = function(src, re){ const m = src.match(re); return m ? m[1].replace(/\s+/g, ' ').trim() : null; };
  const gameBags = literal(game, 'BAGS', '[', ']'), phoneBags = literal(phone, 'BAGS', '[', ']');
  const gameDemand = literal(game, 'DEMAND', '{', '}'), phoneDemand = literal(phone, 'DEMAND', '{', '}');
  if(!gameBags || !phoneBags || !gameDemand || !phoneDemand){
    phoneOff.push('could not read the two boards — the check\'s parsing is probably what needs updating');
  }else{
    if(!same(gameBags, phoneBags)) phoneOff.push('the bags (key, name, colour) are not the game\'s');
    if(!same(gameDemand, phoneDemand)) phoneOff.push('the weekly demand table is not the game\'s');
  }
  ['WEEKS', 'FORECAST_PER_BAG', 'SHIP_CAP'].forEach(function(k){
    const re = new RegExp('^const ' + k + ' = ([^;]+);', 'm');
    const a = one(game, re), b = one(phone, re);
    if(a === null || a !== b) phoneOff.push(k + ': the game has ' + a + ', the phone page ' + b);
  });
  ['price', 'cost', 'fixedPct'].forEach(function(k){
    const re = new RegExp('\\b' + k + ':\\s*([0-9.]+)');
    const a = one(game.slice(game.indexOf('const ECON = {')), re), b = one(phone.slice(phone.indexOf('const ECON = {')), re);
    if(a === null || a !== b) phoneOff.push('ECON.' + k + ': the game has ' + a + ', the phone page ' + b);
  });
  const pg = pull(game, 'producedPerBag', 'index.html'), pp = pull(phone, 'producedPerBag', 'fastforward.html');
  if(pg.missing || pp.missing || pg.code !== pp.code) phoneOff.push('producedPerBag is not the game\'s');
  /* the five colours of the squares, the two thresholds, the words of the key and of the pool switch */
  ['best', 'near', 'rest', 'worst', 'low'].forEach(function(k){
    const re = new RegExp('^\\s*\\.mcell\\.' + k + '\\{([^}]+)\\}', 'm');
    if(one(deck, re) === null || one(deck, re) !== one(phone, re)) phoneOff.push('.mcell.' + k + ' (the colour of a square) is not the big screen\'s');
  });
  const marks = function(src){ return [/Math\.abs\(hi\) \* ([0-9.]+)/, /\(hi - lo\) \* ([0-9.]+)/].map(function(re){ return one(src, re); }); };
  if(marks(deck).indexOf(null) >= 0 || !same(marks(deck), marks(phone))) phoneOff.push('the thresholds of the colours: the big screen has ' + marks(deck).join(' and ') + ', the phone page ' + marks(phone).join(' and '));
  const words = function(src, re){ const t = one(src, re); return t === null ? null : t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); };
  if(words(deck, /<span class="swsub">([\s\S]*?)<\/span>/) === null || words(deck, /<span class="swsub">([\s\S]*?)<\/span>/) !== words(phone, /<span class="swsub">([\s\S]*?)<\/span>/))
    phoneOff.push('the pool switch is not explained in the words of the big screen');
  if(words(deck, /<div class="mlegend">([\s\S]*?)<\/div>/) === null || words(deck, /<div class="mlegend">([\s\S]*?)<\/div>/) !== words(phone, /<div class="mlegend">([\s\S]*?)<\/div>/))
    phoneOff.push('the key of the colours is not the big screen\'s');
  ['ST_LEVELS', 'SP_LEVELS'].forEach(function(k){
    const re = new RegExp('^const ' + k + ' = (\\[[^\\]]*\\]);', 'm');
    if(one(deck, re) === null || one(deck, re) !== one(phone, re)) phoneOff.push(k + ': the phone page does not play the squares of the big screen');
  });
  /* the short address of the online site; that it leads to the phone page is
     checked there (firebase.json, tests/e2e.py of RGXSC/SoldOut) */
  const url = (deck.match(/^const PHONE_URL = '([^']+)';/m) || [])[1];
  if(url !== 'https://sold-out-exp.web.app/fast') phoneOff.push('the code on the big screen points at ' + url + ', not at the short address of the phone page');
}

/* THE SEASON IN AN E-MAIL. The game writes a season as a short code
   (seasonCode) and the debrief works the table out of it (readCodes): two
   halves of one format, in two files. Seasons played here by the game's own
   functions, at random and stopped anywhere, go through both with what mail
   programs do to a text in between, and must come back as the very table the
   game exports. */
const mailOff = [];
let mailed = 0;
{
  const whole = function(src, name){           /* a declaration as it is written, comments and line ends kept */
    const at = src.search(new RegExp('^(?:function|const) ' + name + '\\b', 'm'));
    if(at < 0) throw new Error('no ' + name);
    const nxt = src.slice(at + 1).search(/^(?:function |const |let |var |\/\*|[A-Z]+\.)/m);
    return src.slice(at, nxt < 0 ? src.length : at + 1 + nxt);
  };
  try{
    const G = new Function(['WEEKS', 'FORECAST_PER_BAG', 'ECON', 'STORES', 'SN', 'BAGS', 'FORECAST_TOTAL', 'DEMAND', 'demandOf', 'zeros',
        'producedPerBag', 'splitStock', 'newState', 'beginWeek', 'doSell', 'doShip', 'closeWeek', 'buildTable', 'toTSV',
        'B62', 'hexOf', 'sealOf', 'seasonCode'].map(function(n){ return whole(game, n); }).join('\n')
      + '\nECON.fixed = Math.ceil(ECON.fixedPct * FORECAST_TOTAL * ECON.price / 10000) * 10000;'
      + '\nlet state = null; const save = function(){}, showScreen = save, renderEnd = save, renderGame = save, animateArrivals = save, maybeHint = save;'
      + '\nreturn { play:function(team, st, sp, stop, dice){ state = newState(team, "Run " + (1 + dice(3))); const per = producedPerBag(st), x = splitStock(per, sp);'
      + ' state.setup = { sellThrough:st, storePct:sp, perBag:per, perStore:x.store, central:x.central };'
      + ' BAGS.forEach(function(b, i){ state.stock.W[i] = x.central; state.transit.A[i] = state.transit.B[i] = x.store; }); state.week = 1; beginWeek();'
      + ' while(!state.finished && state.week <= stop){ doSell(); if(state.step === "allocate"){ BAGS.forEach(function(b, i){ const w = state.stock.W[i];'
      + ' state.ship.A[i] = dice(Math.min(w, 9) + 1); state.ship.B[i] = dice(Math.min(w - state.ship.A[i], 9) + 1); }); doShip(); } closeWeek(); } },'
      + ' table:function(){ return toTSV(buildTable()); }, code:function(){ return seasonCode(); } };')();
    const D = new Function(['CODE_BAGS', 'CODE_SHOPS', 'CODE_HEAD', 'B62', 'sealOf', 'unhex', 'readCodes'].map(function(n){ return whole(debrief, n); }).join('\n')
      + '\nreturn readCodes;')();
    let seed = 7; const dice = function(n){ seed = (seed * 48271) % 2147483647; return seed % n; };
    const TEAMS = ['Lions', 'Équipe d\'Été', 'Tokyo 東京', '5" Heels', 'a-b-END', 'Team 3'];
    const TRIPS = [function(c){ return c; }, function(c){ return c.replace(/.{1,60}/g, '> $&\r\n'); }, function(c){ return c.replace(/.{1,72}/g, '$&=\r\n'); },
                   function(c){ return 'Hi Roberto,\n\nour results - at last!\n\n' + c.replace(/.{1,60}/g, '$&\u00a0\n') + '\n--\nMarie\n+33 1 23-45'; },
                   function(c){ return c.replace(/-/g, '\u2011').replace(/.{1,40}/g, '$&\u200b '); }];
    const room = [];
    for(let k = 0; k < 180; k++){
      G.play(TEAMS[dice(TEAMS.length)], 60 + 10 * dice(5), 30 + 10 * dice(7), k % 3 ? 13 : 1 + dice(13), dice);
      const table = G.table(), code = G.code(), back = D(TRIPS[k % TRIPS.length](code));
      if(back.tables.length !== 1 || back.bad.length || back.tables[0] !== table){ mailOff.push('season ' + k + ' does not come back as it left'); break; }
      const cut = D(code.slice(0, -30)), wrong = D(code.replace(/.(?=.{40}$)/, function(c){ return c === '1' ? '2' : '1'; }));
      if(cut.tables.length || cut.bad.length !== 1 || wrong.tables.length || wrong.bad.length !== 1){ mailOff.push('season ' + k + ', cut or changed on the way, is not refused'); break; }
      room.push([code, table]); mailed++;
    }
    const all = D(room.map(function(r){ return 'From: a team\n' + r[0].replace(/.{1,60}/g, '$&\r\n') + '\nbye\n'; }).join('\n'));
    if(!mailOff.length && all.tables.join('|') !== room.map(function(r){ return r[1]; }).join('|')) mailOff.push('the mails of a whole room, pasted together, do not all come back');
  }catch(err){ mailOff.push('could not play a season through both files: ' + err.message); }
}

const drifted = [], missing = [];
for(const name of SHARED){
  const a = pull(deck, name, 'simulate.html'), b = pull(play, name, 'play.html');
  if(a.missing || b.missing){ missing.push([a, b].filter(x => x.missing)); continue; }
  if(a.code !== b.code) drifted.push(name);
}

for(const pair of missing) for(const m of pair) console.log('MISSING  ' + m.name + ' in ' + m.file);
for(const name of drifted) console.log('DRIFTED  ' + name);

for(const e of unrounded)
  console.log('UNROUNDED  ' + e[0] + ' does not round the fixed cost up to the nearest 10 000');

for(const line of seasonOff) console.log('SEASON  ' + line);
for(const line of phoneOff) console.log('PHONE  ' + line);
for(const line of mailOff) console.log('E-MAIL  ' + line);

if(!drifted.length && !missing.length && !unrounded.length && !seasonOff.length && !phoneOff.length && !mailOff.length){
  console.log('OK  ' + SHARED.length + ' shared functions, identical in both files');
  console.log('OK  ' + ENGINES.length + ' engines apply the same fixed-cost rule');
  console.log('OK  the big screen plays the game\'s season, bag by bag and boutique by boutique');
  console.log('OK  the phone page plays the game\'s season week by week, on the squares of the big screen, in its colours and its words');
  console.log('OK  a season sent by e-mail comes back to the debrief as the game exports it (' + mailed + ' seasons, five ways to spoil a text)');
  process.exit(0);
}
if(drifted.length || missing.length)
  console.log('\nThe two copies of the engine disagree. Fix the odd one out, or if the\n'
            + 'change is deliberate, make it in both files.');
if(mailOff.length)
  console.log('\nA season travels by e-mail as a code: index.html writes it (seasonCode), summary.html\n'
            + 'reads it (readCodes). Change the format in both files together.');
if(phoneOff.length)
  console.log('\nThe phone page (fastforward.html) plays the game\'s own weeks and shows the\n'
            + 'matrix of the big screen in the same colours. Change the board in index.html\n'
            + 'and fastforward.html together, the squares, their colours, the key and the\n'
            + 'words of the pool switch in simulate.html and fastforward.html together.');
if(seasonOff.length)
  console.log('\nThe fast-forward deck plays the game\'s own season so that a room can\n'
            + 'compare its result with the slides. Change the season totals in\n'
            + 'index.html (DEMAND) and simulate.html (DEMAND, FORECAST) together.');
if(unrounded.length)
  console.log('\nThe fixed cost is 45% of forecast sales rounded UP to the nearest\n'
            + '10 000, and every engine has to apply it — otherwise the same board\n'
            + 'costs different money on two pages shown in the same session.');
process.exit(1);
