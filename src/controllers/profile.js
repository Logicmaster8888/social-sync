const express = require('express');
const localStore = require('../storage/localStore');
const { sanitizeText, sanitizeUrl, sanitizeScopedCss } = require('../utils/socialSyncSanitize');

function createProfileRouter(existingApp) {
  const router = existingApp || express.Router();

  router.post('/updateStatus', async (req, res) => {
    const status = sanitizeText((req.body && req.body.status) || '', 280);
    localStore.saveProfileState({ tagline: status });
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      return res.json({ ok: true, status });
    }
    return res.redirect((req.body && typeof req.body.returnTo === 'string' && req.body.returnTo.startsWith('/')) ? req.body.returnTo : '/profile');
  });

  router.post('/editProfile/updateProfile', (req, res) => {
    const b = req.body || {};
    const top8 = Array.from({ length: 8 }, (_, slot) => ({
      slot: slot + 1,
      name: sanitizeText(b[`top8_name_${slot}`] || `Member ${slot + 1}`, 80),
      avatar: sanitizeUrl(b[`top8_avatar_${slot}`] || '') || '/images/default-avatar.png',
    }));
    const resetTheme = b.resetClassicTheme === '1' || b.resetClassicTheme === 'on';
    localStore.saveProfileState({
      displayName: sanitizeText(b.displayName || 'SocialSync Member', 100),
      tagline: sanitizeText(b.tagline || '', 180),
      mood: sanitizeText(b.mood || '', 60),
      customUrl: sanitizeText(b.customUrl || '', 120),
      songTitle: sanitizeText(b.songTitle || '', 140),
      songUrl: sanitizeUrl(b.songUrl || ''),
      bio: sanitizeText(b.bio || '', 1500),
      meetBio: sanitizeText(b.meetBio || '', 1000),
      interests: {
        general: sanitizeText(b.interest_general || '', 240),
        music: sanitizeText(b.interest_music || '', 240),
        movies: sanitizeText(b.interest_movies || '', 240),
        books: sanitizeText(b.interest_books || '', 240),
        heroes: sanitizeText(b.interest_heroes || '', 240),
      },
      top8,
      customCss: resetTheme ? '' : sanitizeScopedCss(b.customCss || ''),
    });
    return res.redirect((req.body && typeof req.body.returnTo === 'string' && req.body.returnTo.startsWith('/')) ? req.body.returnTo : '/profile');
  });

  router.get('/profile', (req, res) => {
    const profile = localStore.getProfileState();
    const comments = localStore.getComments();
    const scopedCss = sanitizeScopedCss(profile.customCss);
    return res.render('profile', {
      profile,
      comments,
      scopedCss,
      activeUser: (req.session && req.session.user) || null,
    });
  });

  router.post('/comments', (req, res) => {
    const b = req.body || {};
    const body = sanitizeText(b.body || '', 800);
    if (!body) return res.redirect((req.body && typeof req.body.returnTo === 'string' && req.body.returnTo.startsWith('/')) ? req.body.returnTo : '/profile');
    const author = sanitizeText(
      b.author || (req.session && req.session.user && req.session.user.username) || 'Guest',
      80
    );
    localStore.addComment({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      author,
      body,
      createdAt: new Date().toISOString(),
    });
    return res.redirect((req.body && typeof req.body.returnTo === 'string' && req.body.returnTo.startsWith('/')) ? req.body.returnTo : '/profile');
  });

  return router;
}

function registerSocialSyncProfileRoutes(app) {
  app.get('/edit-profile', (req, res) => {
    const store = require('../storage/localStore');
    const userId = (req.session && req.session.userId) || null;
    const profile = store.getProfile ? store.getProfile(userId) : (store.profile || {});
    const scopedCss = typeof sanitizeScopedCss === 'function' ? sanitizeScopedCss(profile.customCss) : '';
    return res.render('edit-profile', { profile, scopedCss, activeUser: req.user || null, saved: req.query.saved === '1' });
  });
  return createProfileRouter(app);
}

module.exports = createProfileRouter;
module.exports.createProfileRouter = createProfileRouter;
module.exports.registerSocialSyncProfileRoutes = registerSocialSyncProfileRoutes;
