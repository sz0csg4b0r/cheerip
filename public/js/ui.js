/* ==========================================================
   UI segédek: renderelés, toast, composer, lapozott lista
   ========================================================== */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const rtf = new Intl.RelativeTimeFormat('hu', { numeric: 'auto' });
  const dtf = new Intl.DateTimeFormat('hu', { dateStyle: 'medium', timeStyle: 'short' });

  function timeAgo(iso) {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    const abs = Math.abs(diff);
    if (abs < 45) return 'most';
    if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
    if (abs < 86400 * 7) return rtf.format(Math.round(diff / 86400), 'day');
    return dtf.format(new Date(iso));
  }

  const AVATAR_COLORS = ['#f2542d', '#1f9d6b', '#3d6fe0', '#9b51e0', '#e0a100', '#d6336c', '#0f8b8d', '#6c5ce7'];

  function avatar(user, size = '') {
    if (!user) return '';
    const cls = `avatar ${size ? `avatar--${size}` : ''}`;
    if (user.avatarUrl) {
      return `<img class="${cls}" src="${esc(user.avatarUrl)}" alt="">`;
    }
    const name = user.displayName || user.username || '?';
    const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
    let hash = 0;
    for (const ch of user.username || name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const color = AVATAR_COLORS[hash % AVATAR_COLORS.length];
    return `<span class="${cls}" style="background:${color}" aria-hidden="true">${esc(initials)}</span>`;
  }

  // ---------- Toast ----------
  let toastTimer;
  function toast(message, isError = false) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', isError);
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 3500);
  }
  const toastError = (err) => toast(err.message || 'Hiba történt.', true);

  // ---------- Bejelentkezési állapot ----------
  function applyAuthState() {
    const user = Api.getUser();
    document.body.classList.toggle('is-auth', Boolean(user));
    $$('[data-auth="in"]').forEach((el) => (el.hidden = !user));
    $$('[data-auth="out"]').forEach((el) => (el.hidden = Boolean(user)));
    const me = $('#nav-profile');
    if (me && user) {
      me.textContent = user.displayName;
      me.href = `/u/${encodeURIComponent(user.username)}`;
    }
  }

  // ---------- Post kártya ----------
  /**
   * renderPost(post, { repostedBy, detail })
   *   detail: a post részletező oldalán (szerkesztés/törlés gombok)
   */
  function renderPost(post, opts = {}) {
    const me = Api.getUser();
    const isOwn = me && post.author && post.author.id === me.id;
    const profileUrl = `/u/${encodeURIComponent(post.author.username)}`;
    const postUrl = `/posts/${post.id}`;

    const repostLine = opts.repostedBy
      ? `<div class="post__repost">🔁 <a href="/u/${encodeURIComponent(opts.repostedBy.username)}">${esc(opts.repostedBy.displayName)}</a> repostolta</div>`
      : '';

    const image = post.type === 'IMAGE' && post.imageUrl
      ? `<a href="${postUrl}"><img class="post__image" src="${esc(post.imageUrl)}" alt="${esc(post.text || 'Kép')}" loading="lazy"></a>`
      : '';

    let repostBtn = '';
    if (me && !isOwn) {
      repostBtn = `<button type="button" class="action ${post.repostedByMe ? 'is-active' : ''}" data-action="repost"
        title="${post.repostedByMe ? 'Repost visszavonása' : 'Repost'}">🔁 <span data-repost-count>${post.repostCount}</span></button>`;
    } else {
      repostBtn = `<span class="action" title="Repostok">🔁 ${post.repostCount}</span>`;
    }

    const ownerActions = opts.detail && isOwn
      ? `<button type="button" class="action" data-action="edit">✏️ Szerkesztés</button>
         <button type="button" class="action action--danger" data-action="delete-post">🗑️ Törlés</button>`
      : '';

    return `
      <article class="card post" data-post-id="${post.id}" data-author-id="${post.author.id}">
        ${repostLine}
        <div class="post__head">
          <a href="${profileUrl}">${avatar(post.author)}</a>
          <div class="post__body">
            <div class="post__meta">
              <a class="post__name" href="${profileUrl}">${esc(post.author.displayName)}</a>
              <span class="post__user">@${esc(post.author.username)}</span>
              <a class="post__time" href="${postUrl}" title="${esc(dtf.format(new Date(post.createdAt)))}">${esc(timeAgo(post.createdAt))}</a>
              ${post.editedAt ? '<span class="edited">(szerkesztve)</span>' : ''}
            </div>
            ${post.text ? `<p class="post__text">${esc(post.text)}</p>` : ''}
            ${image}
            <div class="post__actions">
              <a class="action" href="${postUrl}" title="Kommentek">💬 ${post.commentCount}</a>
              ${repostBtn}
              ${ownerActions}
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderFeedItem(item) {
    return renderPost(item.post, { repostedBy: item.kind === 'REPOST' ? item.repostedBy : null });
  }

  function renderComment(comment, postAuthorId) {
    const me = Api.getUser();
    const canDelete = me && (comment.author.id === me.id || postAuthorId === me.id);
    const profileUrl = `/u/${encodeURIComponent(comment.author.username)}`;
    return `
      <div class="comment" data-comment-id="${comment.id}">
        <a href="${profileUrl}">${avatar(comment.author)}</a>
        <div class="comment__body">
          <div class="post__meta">
            <a class="post__name" href="${profileUrl}">${esc(comment.author.displayName)}</a>
            <span class="post__time" title="${esc(dtf.format(new Date(comment.createdAt)))}">${esc(timeAgo(comment.createdAt))}</span>
            ${canDelete ? '<button type="button" class="action action--danger" data-action="delete-comment" title="Törlés">🗑️</button>' : ''}
          </div>
          <p class="comment__text">${esc(comment.text)}</p>
        </div>
      </div>`;
  }

  // ---------- Kétlépcsős megerősítés (natív dialógus helyett) ----------
  function confirmClick(button, label = 'Biztosan?') {
    if (button.classList.contains('is-armed')) return true;
    const original = button.innerHTML;
    button.classList.add('is-armed');
    button.textContent = label;
    setTimeout(() => {
      button.classList.remove('is-armed');
      button.innerHTML = original;
    }, 3500);
    return false;
  }

  // ---------- Karakterszámláló ----------
  function bindCounter(form) {
    const textarea = $('textarea[name="text"]', form);
    const counter = $('[data-counter]', form);
    if (!textarea || !counter) return () => {};
    const update = () => {
      counter.textContent = textarea.value.length;
      counter.parentElement.classList.toggle('is-over', textarea.value.length > 280);
    };
    textarea.addEventListener('input', update);
    update();
    return update;
  }

  // ---------- Composer (új post / szerkesztés) ----------
  /**
   * setupComposer(form, { onSubmit(formData) -> Promise, initial })
   * initial: { type, text, imageUrl } – szerkesztésnél
   */
  function setupComposer(form, { onSubmit }) {
    const imageBox = $('.composer__image', form);
    const fileInput = $('input[type="file"]', form);
    const preview = $('.composer__preview', form);
    const textarea = $('textarea[name="text"]', form);
    const submitBtn = $('button[type="submit"]', form);
    const updateCounter = bindCounter(form);
    let existingImageUrl = null;

    const currentType = () => $('input[name="type"]:checked', form).value;

    function syncType() {
      const isImage = currentType() === 'IMAGE';
      imageBox.hidden = !isImage;
      textarea.placeholder = isImage ? 'Képaláírás (nem kötelező)' : 'Mi újság?';
      if (isImage && !fileInput.files.length && existingImageUrl) {
        preview.src = existingImageUrl;
        preview.hidden = false;
      }
    }

    $$('input[name="type"]', form).forEach((r) => r.addEventListener('change', syncType));

    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) {
        preview.hidden = !existingImageUrl;
        if (existingImageUrl) preview.src = existingImageUrl;
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast('A kép legfeljebb 5 MB lehet.', true);
        fileInput.value = '';
        return;
      }
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    });

    function reset(initial = null) {
      form.reset();
      existingImageUrl = initial && initial.imageUrl ? initial.imageUrl : null;
      if (initial) {
        $(`input[name="type"][value="${initial.type}"]`, form).checked = true;
        textarea.value = initial.text || '';
      }
      preview.hidden = true;
      preview.removeAttribute('src');
      syncType();
      updateCounter();
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const type = currentType();
      const text = textarea.value.trim();
      if (type === 'TEXT' && !text) return toast('Írj valamit a posthoz!', true);
      if (text.length > 280) return toast('A szöveg legfeljebb 280 karakter lehet.', true);
      if (type === 'IMAGE' && !fileInput.files.length && !existingImageUrl) {
        return toast('Válassz ki egy képet!', true);
      }

      const fd = new FormData();
      fd.append('type', type);
      fd.append('text', text);
      if (type === 'IMAGE' && fileInput.files[0]) fd.append('image', fileInput.files[0]);

      submitBtn.disabled = true;
      try {
        await onSubmit(fd);
      } catch (err) {
        toastError(err);
      } finally {
        submitBtn.disabled = false;
      }
    });

    syncType();
    return { reset };
  }

  // ---------- Kurzoros, "Továbbiak" gombos lista ----------
  /**
   * new PagedList({ container, button, fetchPage(cursor) -> {items,nextCursor}, render(item), empty })
   */
  class PagedList {
    constructor({ container, button, fetchPage, render, empty, append = true }) {
      Object.assign(this, { container, button, fetchPage, render, empty, append });
      this.cursor = null;
      this.loading = false;
      if (button) button.addEventListener('click', () => this.loadMore());
    }

    async reload() {
      this.cursor = null;
      this.container.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
      await this.loadMore(true);
    }

    async loadMore(first = false) {
      if (this.loading) return;
      this.loading = true;
      if (this.button) this.button.disabled = true;
      try {
        const page = await this.fetchPage(this.cursor);
        if (first) this.container.innerHTML = '';
        if (first && page.items.length === 0 && this.empty) {
          this.container.innerHTML = `<div class="card note">${this.empty}</div>`;
        }
        this.container.insertAdjacentHTML('beforeend', page.items.map(this.render).join(''));
        this.cursor = page.nextCursor;
        if (this.button) this.button.hidden = !page.nextCursor;
      } catch (err) {
        if (first) this.container.innerHTML = '';
        throw err;
      } finally {
        this.loading = false;
        if (this.button) this.button.disabled = false;
      }
    }
  }

  // ---------- Repost gomb (eseménydelegálás, minden oldalon) ----------
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action="repost"]');
    if (!btn) return;
    const card = btn.closest('[data-post-id]');
    const postId = card.dataset.postId;
    const active = btn.classList.contains('is-active');
    btn.disabled = true;
    try {
      if (active) await Api.del(`/posts/${postId}/repost`);
      else await Api.post(`/posts/${postId}/repost`);
      // Ugyanaz a post többször is lehet az oldalon – mindet frissítjük.
      $$(`[data-post-id="${postId}"] [data-action="repost"]`).forEach((b) => {
        b.classList.toggle('is-active', !active);
        const count = $('[data-repost-count]', b);
        count.textContent = Number(count.textContent) + (active ? -1 : 1);
      });
      toast(active ? 'Repost visszavonva.' : 'Repostoltad a postot.');
    } catch (err) {
      toastError(err);
    } finally {
      btn.disabled = false;
    }
  });

  window.UI = {
    $, $$, esc, timeAgo, avatar, toast, toastError, applyAuthState,
    renderPost, renderFeedItem, renderComment, confirmClick, bindCounter,
    setupComposer, PagedList,
  };
})();
