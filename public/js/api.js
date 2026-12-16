/* ==========================================================
   API kliens: JWT kezelés (localStorage) + fetch wrapper
   ========================================================== */
(function () {
  'use strict';

  const TOKEN_KEY = 'cheerip.token';
  const USER_KEY = 'cheerip.user';

  function decodePayload(token) {
    try {
      const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(part));
    } catch (e) {
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  /** Érvényes token vagy null (a lejártat eldobja). */
  function getToken() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const payload = decodePayload(token);
    if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) {
      clearSession();
      return null;
    }
    return token;
  }

  function getUser() {
    if (!getToken()) return null;
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch (e) {
      return null;
    }
  }

  function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  class ApiError extends Error {
    constructor(status, error) {
      super((error && error.message) || 'Hiba történt.');
      this.status = status;
      this.code = error && error.code;
      this.details = error && error.details;
    }
  }

  /**
   * request('GET', '/feed', { query: { limit: 20 } })
   * request('POST', '/posts', { form: formData })
   * request('POST', '/posts/1/comments', { body: { text } })
   */
  async function request(method, path, opts = {}) {
    const headers = {};
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    let url = `/api${path}`;
    if (opts.query) {
      const params = new URLSearchParams();
      Object.entries(opts.query).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') params.append(k, v);
      });
      const qs = params.toString();
      if (qs) url += `?${qs}`;
    }

    let body;
    if (opts.form) {
      body = opts.form; // a böngésző állítja a multipart boundary-t
    } else if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opts.body);
    }

    let res;
    try {
      res = await fetch(url, { method, headers, body });
    } catch (e) {
      throw new ApiError(0, { code: 'NETWORK', message: 'Nem sikerült elérni a szervert.' });
    }

    if (res.status === 204) return null;
    let data = null;
    try {
      data = await res.json();
    } catch (e) {
      /* nem JSON válasz */
    }

    if (!res.ok) {
      // Lejárt/hibás token: kijelentkeztetjük a klienst.
      if (res.status === 401 && token) clearSession();
      throw new ApiError(res.status, data && data.error);
    }
    return data;
  }

  window.Api = {
    getToken,
    getUser,
    setSession,
    clearSession,
    isLoggedIn: () => Boolean(getToken()),
    ApiError,
    get: (path, query) => request('GET', path, { query }),
    post: (path, body) => request('POST', path, { body }),
    put: (path, body) => request('PUT', path, { body }),
    del: (path) => request('DELETE', path),
    postForm: (path, form) => request('POST', path, { form }),
    putForm: (path, form) => request('PUT', path, { form }),
  };
})();
