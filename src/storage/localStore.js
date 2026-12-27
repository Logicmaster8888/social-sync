const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(process.cwd(), '.data', 'store.json');

function loadState() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (_) {}
  return { users: [], blogs: [] };
}

function saveState(state) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
}

module.exports = {
  getUsers() {
    return loadState().users;
  },
  saveUsers(users) {
    const state = loadState();
    state.users = users;
    saveState(state);
  },
  getBlogs() {
    return loadState().blogs;
  },
  saveBlogs(blogs) {
    const state = loadState();
    state.blogs = blogs;
    saveState(state);
  },
};
