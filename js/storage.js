const GAME_KEY = "game2048-state";
const LEADERS_KEY = "game2048-leaders";

function saveGameState(state) {
  localStorage.setItem(GAME_KEY, JSON.stringify(state));
}

function loadGameState() {
  const data = localStorage.getItem(GAME_KEY);
  if (data === null) {
    return null;
  }
  return JSON.parse(data);
}

function getLeaders() {
  const data = localStorage.getItem(LEADERS_KEY);
  if (data === null) {
    return [];
  }
  return JSON.parse(data);
}

function addLeader(name, score) {
  const leaders = getLeaders();
  leaders.push({
    name: name,
    score: score,
    date: new Date().toLocaleDateString("ru-RU")
  });
  leaders.sort(function (a, b) {
    return b.score - a.score;
  });
  const topLeaders = leaders.slice(0, 10);
  localStorage.setItem(LEADERS_KEY, JSON.stringify(topLeaders));
}
