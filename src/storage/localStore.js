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

const DEFAULT_TOP8 = Array.from({ length: 8 }, (_, idx) => ({
  slot: idx + 1,
  name: 'Friend ' + (idx + 1),
  avatar: '/images/top8/member-' + (idx + 1) + '.svg'
}));

module.exports = {
  defaultFame: { fameScore: 1280, badge: 'Rising Wall Legend', profileViews: 4210, endorsements: 94 },
  defaultAlbum: [
    { id: 'album-1', caption: 'Holiday Grid #1', url: '/images/top8/member-1.svg' },
    { id: 'album-2', caption: 'Holiday Grid #2', url: '/images/top8/member-4.svg' }
  ],
  defaultTop8: DEFAULT_TOP8,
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

function readRawStore() {
  const path = require('path');
  const filePath = path.join(process.cwd(), '.data', 'store.json');
  if (!fs.existsSync(filePath)) return { users: [], profile: {}, comments: [] };
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return { users: [], profile: {}, comments: [] };
  }
}
function writeRawStore(next) {
  const path = require('path');
  const dir = path.join(process.cwd(), '.data');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'store.json'), JSON.stringify(next, null, 2), 'utf8');
}
function defaultProfile() {
  return {
    displayName: 'SocialSync Member',
    tagline: 'Local-first profile & retro wall.',
    mood: 'online',
    customUrl: '/profile',
    songTitle: 'Deck the Halls (Synth Bells)',
    songUrl: '',
    bio: 'Welcome to SocialSync.',
    meetBio: 'Builders, operators, and collaborators.',
    interests: { general: '', music: 'Christmas Classics, Holiday Synth', movies: '', books: '', heroes: '' },
    top8: Array.from({ length: 8 }, (_, i) => ({
      slot: i + 1,
      name: 'Member ' + (i + 1),
      avatar: '/images/default-avatar.png',
    })),
    customCss: '',
  };
}
function getProfileState() {
  const data = readRawStore();
  const def = defaultProfile();
  return { ...def, ...(data.profile || {}), interests: { ...def.interests, ...((data.profile && data.profile.interests) || {}) } };
}
function saveProfileState(patch) {
  const data = readRawStore();
  const cur = getProfileState();
  data.profile = { ...cur, ...patch, interests: { ...cur.interests, ...((patch && patch.interests) || {}) } };
  writeRawStore(data);
  return data.profile;
}
function getComments() {
  return readRawStore().comments || [];
}
function addComment(comment) {
  const data = readRawStore();
  data.comments = Array.isArray(data.comments) ? data.comments : [];
  data.comments.unshift(comment);
  writeRawStore(data);
  return comment;
}
if (typeof module !== 'undefined' && module.exports) {
  Object.assign(module.exports, { getProfileState, saveProfileState, getComments, addComment });
}
