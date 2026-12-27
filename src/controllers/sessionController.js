const router = require('express').Router();
const bcrypt = require('bcryptjs');
const localStore = require('../storage/localStore');

router.get('/new', (req, res) => {
  res.render('sessions/new.ejs', { currentUser: req.session?.currentUser || null, error: null });
});

router.post('/', async (req, res) => {
  try {
    const identifier = (req.body.username || req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    const foundUser = localStore.getUsers().find(
      (u) => (u.username && u.username.toLowerCase() === identifier) || (u.email && u.email.toLowerCase() === identifier)
    );
    if (!foundUser || !foundUser.passwordHash) return res.status(401).send('User not found');
    if (!(await bcrypt.compare(password, foundUser.passwordHash))) return res.status(401).send('Password does not match');

    if (req.session) {
      req.session.currentUser = { id: foundUser.id, username: foundUser.username, email: foundUser.email };
    }
    return res.redirect('/');
  } catch (err) {
    console.error('[sessionController POST /]', err);
    return res.status(500).send('Login failed');
  }
});

function destroySession(req, res) {
  if (!req.session) return res.redirect('/');
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
}

router.delete('/', destroySession);
router.post('/logout', destroySession);

module.exports = router;
