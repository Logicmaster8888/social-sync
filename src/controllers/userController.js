const router = require('express').Router();
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const localStore = require('../storage/localStore');

router.get('/new', (req, res) => {
  const viewName = fs.existsSync('views/users/newUser.ejs') ? 'users/newUser' : 'user/newUser';
  res.render(viewName, { currentUser: req.session?.currentUser || null, error: null });
});

router.post('/', async (req, res) => {
  try {
    const username = (req.body.username || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    if (!username || !password) return res.status(400).send('Username and password are required');

    const users = localStore.getUsers();
    const exists = users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase() || (email && u.email && u.email.toLowerCase() === email)
    );
    if (exists) return res.status(409).send('User already exists');

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = { id: crypto.randomUUID(), username, email, passwordHash, createdAt: new Date().toISOString() };
    users.push(newUser);
    localStore.saveUsers(users);

    if (req.session) req.session.currentUser = { id: newUser.id, username, email };
    return res.redirect('/');
  } catch (err) {
    console.error('[userController POST /]', err);
    return res.status(500).send('Failed to create user');
  }
});

module.exports = router;
