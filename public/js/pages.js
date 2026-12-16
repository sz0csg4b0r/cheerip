/* ==========================================================
   Oldalankénti logika (body[data-page] alapján)
   ========================================================== */
(function () {
  'use strict';

  const { $, $$, esc, avatar, toast, toastError } = UI;

  function redirectToLogin() {
    const next = encodeURIComponent(location.pathname + location.search);
    location.href = `/login?next=${next}`;
  }

  function showFormError(form, err) {
    const box = $('.form-error', form);
    if (!box) return toastError(err);
    box.textContent = err.message;
    box.hidden = false;
  }

  async function fillDictionarySelects(root) {
    const selects = $$('select[data-dictionary]', root);
    await Promise.all(selects.map(async (select) => {
      const { items } = await Api.get(`/dictionaries/${select.dataset.dictionary}`, { limit: 200 });
      select.insertAdjacentHTML('beforeend',
        items.map((i) => `<option value="${i.id}">${esc(i.name)}</option>`).join(''));
    }));
  }

  // ------------------------------------------------------------------
  const pages = {};

  /** Főoldal: usernek személyes, vendégnek globális feed. */
  pages.feed = function () {
    const list = new UI.PagedList({
      container: $('#feed'),
      button: $('#load-more'),
      fetchPage: (cursor) => Api.get('/feed', { cursor, limit: 20 }),
      render: UI.renderFeedItem,
      empty: Api.isLoggedIn()
        ? 'Még üres a főoldalad. <a href="/search">Keress ismerősöket</a>, vagy írd meg az első postodat!'
        : 'Még nincs egyetlen post sem.',
    });
    list.reload().catch(toastError);

    if (Api.isLoggedIn()) {
      const composer = UI.setupComposer($('#composer'), {
        async onSubmit(fd) {
          await Api.postForm('/posts', fd);
          composer.reset();
          toast('Post közzétéve.');
          await list.reload();
        },
      });
    }
  };

  /** Saját postok és repostok. */
  pages.me = function () {
    const list = new UI.PagedList({
      container: $('#feed'),
      button: $('#load-more'),
      fetchPage: (cursor) => Api.get('/me/posts', { cursor, limit: 20 }),
      render: UI.renderFeedItem,
      empty: 'Még nincs postod. Írd meg az elsőt fent!',
    });
    list.reload().catch(toastError);

    const composer = UI.setupComposer($('#composer'), {
      async onSubmit(fd) {
        await Api.postForm('/posts', fd);
        composer.reset();
        toast('Post közzétéve.');
        await list.reload();
      },
    });
  };

  /** Egy post részletei, szerkesztés, törlés, kommentek. */
  pages.post = function () {
    const postId = Number($('[data-post-id]').dataset.postId);
    const container = $('#post-container');
    const editForm = $('#edit-form');
    let post = null;

    async function loadPost() {
      try {
        post = await Api.get(`/posts/${postId}`);
        container.innerHTML = UI.renderPost(post, { detail: true });
        document.title = `${post.author.displayName}: ${post.text || 'Kép'} · Cheerip`;
      } catch (err) {
        container.innerHTML = `<div class="card note">${esc(err.status === 404 ? 'Ez a post nem létezik vagy törölték.' : err.message)}</div>`;
        $$('#comment-form, .section-title, #comments').forEach((el) => (el.hidden = true));
        throw err;
      }
    }

    const editor = UI.setupComposer(editForm, {
      async onSubmit(fd) {
        await Api.putForm(`/posts/${postId}`, fd);
        editForm.hidden = true;
        container.hidden = false;
        toast('Post frissítve.');
        await loadPost();
      },
    });
    $('[data-cancel]', editForm).addEventListener('click', () => {
      editForm.hidden = true;
      container.hidden = false;
    });

    container.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'edit') {
        editor.reset({ type: post.type, text: post.text, imageUrl: post.imageUrl });
        container.hidden = true;
        editForm.hidden = false;
        $('textarea', editForm).focus();
      }
      if (btn.dataset.action === 'delete-post') {
        if (!UI.confirmClick(btn, 'Biztosan törlöd?')) return;
        try {
          await Api.del(`/posts/${postId}`);
          toast('Post törölve.');
          setTimeout(() => (location.href = '/me'), 600);
        } catch (err) {
          toastError(err);
        }
      }
    });

    // Kommentek
    const comments = new UI.PagedList({
      container: $('#comments'),
      button: $('#load-more-comments'),
      fetchPage: (cursor) => Api.get(`/posts/${postId}/comments`, { cursor, limit: 20 }),
      render: (c) => UI.renderComment(c, post ? post.author.id : null),
    });

    $('#comments').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action="delete-comment"]');
      if (!btn) return;
      if (!UI.confirmClick(btn, 'Törlöd?')) return;
      const row = btn.closest('[data-comment-id]');
      try {
        await Api.del(`/comments/${row.dataset.commentId}`);
        row.remove();
        toast('Komment törölve.');
        loadPost().catch(() => {});
      } catch (err) {
        toastError(err);
      }
    });

    const commentForm = $('#comment-form');
    UI.bindCounter(commentForm);
    commentForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const textarea = $('textarea', commentForm);
      const text = textarea.value.trim();
      if (!text) return;
      const btn = $('button[type="submit"]', commentForm);
      btn.disabled = true;
      try {
        await Api.post(`/posts/${postId}/comments`, { text });
        textarea.value = '';
        textarea.dispatchEvent(new Event('input'));
        // Időrendben növekvő lista: újratöltjük, az új komment a végére kerül.
        await comments.reload();
        // Ha a lista több oldalas, a végéig lapozunk.
        while (comments.cursor) await comments.loadMore();
        loadPost().catch(() => {});
      } catch (err) {
        toastError(err);
      } finally {
        btn.disabled = false;
      }
    });

    loadPost()
      .then(() => comments.reload())
      .catch(() => {});
  };

  /** Adatlap + követés + a user postjai (csak követőnek). */
  pages.profile = function () {
    const username = $('[data-username]').dataset.username;
    const box = $('#profile');
    const note = $('#profile-posts-note');
    const feed = $('#feed');
    const moreBtn = $('#load-more');
    let profile = null;

    const LEVELS = { PRIMARY: 'Általános iskola', SECONDARY: 'Középiskola', UNIVERSITY: 'Egyetem', OTHER: 'Egyéb' };
    const years = (from, to) => `${from}–${to || 'jelenleg'}`;

    function renderProfile(p) {
      const me = Api.getUser();
      let followBtn = '';
      if (me && !p.isMe) {
        followBtn = p.isFollowing
          ? '<button type="button" class="btn btn--ghost is-following" data-action="unfollow">✓ Követed</button>'
          : '<button type="button" class="btn btn--primary" data-action="follow">Követés</button>';
      } else if (p.isMe) {
        followBtn = '<a class="btn btn--ghost" href="/settings">Profil szerkesztése</a>';
      }

      const facts = [];
      if (p.city) facts.push(`<li><span class="icon">📍</span>${esc(p.city.name)}</li>`);
      if (p.birthYear) facts.push(`<li><span class="icon">🎂</span>${p.birthYear}</li>`);
      if (p.website) facts.push(`<li><span class="icon">🔗</span><a href="${esc(p.website)}" target="_blank" rel="noopener nofollow">${esc(p.website)}</a></li>`);
      p.works.forEach((w) => facts.push(
        `<li><span class="icon">💼</span><span>${w.position ? `${esc(w.position)} · ` : ''}${esc(w.company ? w.company.name : '')} <span class="muted">(${years(w.fromYear, w.toYear)})</span></span></li>`));
      p.educations.forEach((e) => facts.push(
        `<li><span class="icon">🎓</span><span>${esc(e.school ? e.school.name : '')} <span class="muted">· ${LEVELS[e.level] || e.level} (${years(e.fromYear, e.toYear)})</span></span></li>`));

      box.innerHTML = `
        <div class="profile__head">
          ${avatar(p, 'lg')}
          <div class="profile__names">
            <h1>${esc(p.displayName)}</h1>
            <span class="muted">@${esc(p.username)}</span>
          </div>
          ${followBtn}
        </div>
        ${p.bio ? `<p class="profile__bio">${esc(p.bio)}</p>` : ''}
        <div class="profile__stats">
          <span><strong>${p.postCount}</strong> post</span>
          <span><strong data-followers>${p.followerCount}</strong> követő</span>
          <span><strong>${p.followingCount}</strong> követett</span>
        </div>
        ${facts.length ? `<ul class="profile__facts">${facts.join('')}</ul>` : ''}
        ${p.interests.length ? `<div class="profile__interests chips">${p.interests.map((i) => `<span class="tag">${esc(i.name)}</span>`).join('')}</div>` : ''}`;
      document.title = `${p.displayName} (@${p.username}) · Cheerip`;
    }

    function loadPosts() {
      feed.innerHTML = '';
      moreBtn.hidden = true;
      note.hidden = true;

      if (!Api.isLoggedIn()) {
        note.innerHTML = `<a href="/login">Lépj be</a>, és kövesd ${esc(profile.displayName)} felhasználót, hogy lásd a postjait.`;
        note.hidden = false;
        return;
      }
      if (!profile.isMe && !profile.isFollowing) {
        note.textContent = `Kövesd ${profile.displayName} felhasználót, hogy lásd a postjait és repostjait.`;
        note.hidden = false;
        return;
      }
      const list = new UI.PagedList({
        container: feed,
        button: moreBtn,
        fetchPage: (cursor) => Api.get(`/users/${encodeURIComponent(username)}/posts`, { cursor, limit: 20 }),
        render: UI.renderFeedItem,
        empty: 'Még nincs egyetlen postja sem.',
      });
      list.reload().catch(toastError);
    }

    async function load() {
      try {
        profile = await Api.get(`/users/${encodeURIComponent(username)}`);
        renderProfile(profile);
        loadPosts();
      } catch (err) {
        box.innerHTML = `<p class="muted">${esc(err.status === 404 ? 'Nincs ilyen felhasználó.' : err.message)}</p>`;
      }
    }

    box.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action="follow"], [data-action="unfollow"]');
      if (!btn) return;
      btn.disabled = true;
      try {
        if (btn.dataset.action === 'follow') {
          await Api.post(`/users/${profile.id}/follow`);
          toast(`Mostantól követed: ${profile.displayName}`);
        } else {
          await Api.del(`/users/${profile.id}/follow`);
          toast('Követés megszüntetve.');
        }
        await load();
      } catch (err) {
        toastError(err);
        btn.disabled = false;
      }
    });

    load();
  };

  /** Ismerőskeresés. */
  pages.search = function () {
    const form = $('#search-form');
    const results = $('#results');

    function renderUser(u) {
      return `
        <div class="card user-row" data-user-id="${u.id}">
          <a href="/u/${encodeURIComponent(u.username)}">${avatar(u)}</a>
          <div class="user-row__info">
            <a class="post__name" href="/u/${encodeURIComponent(u.username)}">${esc(u.displayName)}</a>
            <span class="post__user">@${esc(u.username)}${u.city ? ` · ${esc(u.city.name)}` : ''}</span>
            ${u.bio ? `<p class="user-row__bio">${esc(u.bio)}</p>` : ''}
          </div>
          ${u.isFollowing
            ? '<button type="button" class="btn btn--ghost btn--sm is-following" data-action="unfollow">✓ Követed</button>'
            : '<button type="button" class="btn btn--primary btn--sm" data-action="follow">Követés</button>'}
        </div>`;
    }

    async function search() {
      const params = Object.fromEntries(new FormData(form).entries());
      results.innerHTML = '<div class="skeleton"></div>';
      try {
        const { items } = await Api.get('/users/search', { ...params, limit: 50 });
        results.innerHTML = items.length
          ? items.map(renderUser).join('')
          : '<div class="card note">Nincs találat ezekkel a feltételekkel.</div>';
      } catch (err) {
        results.innerHTML = '';
        toastError(err);
      }
    }

    results.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const row = btn.closest('[data-user-id]');
      const id = row.dataset.userId;
      btn.disabled = true;
      try {
        if (btn.dataset.action === 'follow') {
          await Api.post(`/users/${id}/follow`);
          btn.outerHTML = '<button type="button" class="btn btn--ghost btn--sm is-following" data-action="unfollow">✓ Követed</button>';
        } else {
          await Api.del(`/users/${id}/follow`);
          btn.outerHTML = '<button type="button" class="btn btn--primary btn--sm" data-action="follow">Követés</button>';
        }
      } catch (err) {
        toastError(err);
        btn.disabled = false;
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      search();
    });
    form.addEventListener('reset', () => setTimeout(search, 0));

    fillDictionarySelects(form).catch(toastError);
    search();
  };

  /** Saját profil szerkesztése. */
  pages.settings = async function () {
    const form = $('#settings-form');
    const me = Api.getUser();
    $('#view-profile').href = `/u/${encodeURIComponent(me.username)}`;

    try {
      const [profile, interests] = await Promise.all([
        Api.get(`/users/${encodeURIComponent(me.username)}`),
        Api.get('/dictionaries/interests', { limit: 200 }),
        fillDictionarySelects(form),
      ]);
      const mine = new Set(profile.interests.map((i) => i.id));
      $('#interest-list').innerHTML = interests.items.map((i) => `
        <label class="chip"><input type="checkbox" name="interestIds" value="${i.id}" ${mine.has(i.id) ? 'checked' : ''}> ${esc(i.name)}</label>`).join('');

      form.displayName.value = profile.displayName;
      form.bio.value = profile.bio || '';
      form.cityId.value = profile.city ? profile.city.id : '';
      form.birthYear.value = profile.birthYear || '';
      form.website.value = profile.website || '';
      form.avatarUrl.value = profile.avatarUrl || '';
    } catch (err) {
      toastError(err);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      $('.form-error', form).hidden = true;
      const body = {
        displayName: form.displayName.value,
        bio: form.bio.value,
        cityId: form.cityId.value || null,
        birthYear: form.birthYear.value || null,
        website: form.website.value,
        avatarUrl: form.avatarUrl.value,
        interestIds: $$('input[name="interestIds"]:checked', form).map((c) => Number(c.value)),
      };
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      try {
        const updated = await Api.put('/me', body);
        Api.setSession(Api.getToken(), {
          id: updated.id, username: updated.username,
          displayName: updated.displayName, avatarUrl: updated.avatarUrl,
        });
        UI.applyAuthState();
        toast('Profil mentve.');
      } catch (err) {
        showFormError(form, err);
      } finally {
        btn.disabled = false;
      }
    });
  };

  /** Belépés. */
  pages.login = function () {
    if (Api.isLoggedIn()) return (location.href = '/');
    const form = $('#login-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      $('.form-error', form).hidden = true;
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      try {
        const { token, user } = await Api.post('/auth/login', {
          email: form.email.value,
          password: form.password.value,
        });
        Api.setSession(token, user);
        const next = new URLSearchParams(location.search).get('next');
        location.href = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
      } catch (err) {
        showFormError(form, err);
        btn.disabled = false;
      }
    });
  };

  /** Regisztráció. */
  pages.register = function () {
    if (Api.isLoggedIn()) return (location.href = '/');
    const form = $('#register-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      $('.form-error', form).hidden = true;
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      try {
        const { token, user } = await Api.post('/auth/register', {
          username: form.username.value,
          displayName: form.displayName.value,
          email: form.email.value,
          password: form.password.value,
        });
        Api.setSession(token, user);
        location.href = '/settings';
      } catch (err) {
        showFormError(form, err);
        btn.disabled = false;
      }
    });
  };

  // ------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    UI.applyAuthState();

    $('#logout-btn')?.addEventListener('click', () => {
      Api.clearSession();
      location.href = '/';
    });

    if ($('[data-require-auth]') && !Api.isLoggedIn()) return redirectToLogin();

    const init = pages[document.body.dataset.page];
    if (init) init();
  });
})();
