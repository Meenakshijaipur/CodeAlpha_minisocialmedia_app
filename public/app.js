const API = '/api';
let token = localStorage.getItem('ms_token') || null;
let currentUser = localStorage.getItem('ms_user') ? JSON.parse(localStorage.getItem('ms_user')) : null;

function setAuth(t, user) {
  token = t;
  currentUser = user;
  if (t) {
    localStorage.setItem('ms_token', t);
    localStorage.setItem('ms_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('ms_token');
    localStorage.removeItem('ms_user');
  }
  renderAuthArea();
  renderCreatePost();
}

function authHeaders() {
  return token ? { 'Authorization': 'Bearer ' + token } : {};
}

/* Render header auth area */
function renderAuthArea() {
  const el = document.getElementById('auth-area');
  el.innerHTML = '';
  if (!token) {
    const loginForm = document.createElement('div');
    loginForm.className = 'controls';
    loginForm.innerHTML = `
      <input id="username" class="auth-input" placeholder="username"/>
      <input id="password" type="password" class="auth-input" placeholder="password"/>
      <button id="login-btn">Login</button>
      <button id="signup-btn">Sign up</button>
    `;
    el.appendChild(loginForm);
    document.getElementById('login-btn').onclick = login;
    document.getElementById('signup-btn').onclick = signup;
  } else {
    const wrap = document.createElement('div');
    wrap.className = 'controls';
    wrap.innerHTML = `
      <span class="small">Logged in as <strong>${currentUser.displayName || currentUser.username}</strong></span>
      <button id="logout-btn">Logout</button>
    `;
    el.appendChild(wrap);
    document.getElementById('logout-btn').onclick = () => setAuth(null, null);
  }
}

async function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  if (!username || !password) return alert('provide credentials');
  const res = await fetch(API + '/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (res.ok) {
    setAuth(data.token, data.user);
    loadTimeline();
  } else {
    alert(data.error || 'login failed');
  }
}

async function signup() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  if (!username || !password) return alert('provide credentials');
  const res = await fetch(API + '/auth/signup', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, displayName: username })
  });
  const data = await res.json();
  if (res.ok) {
    setAuth(data.token, data.user);
    loadTimeline();
  } else {
    alert(data.error || 'signup failed');
  }
}

/* Create post area */
function renderCreatePost() {
  const el = document.getElementById('create-post');
  if (token) {
    el.classList.remove('hidden');
    document.getElementById('create-post-btn').onclick = createPost;
  } else {
    el.classList.add('hidden');
  }
}

async function createPost() {
  const content = document.getElementById('post-content').value.trim();
  if (!content) return alert('Write something first');
  const res = await fetch(API + '/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ content })
  });
  if (res.ok) {
    document.getElementById('post-content').value = '';
    loadTimeline();
  } else {
    const data = await res.json();
    alert(data.error || 'failed to post');
  }
}

/* Load timeline */
async function loadTimeline() {
  const res = await fetch(API + '/posts');
  const posts = await res.json();
  const container = document.getElementById('posts');
  container.innerHTML = '';
  posts.forEach(p => container.appendChild(renderPost(p)));
}

/* Render single post element */
function renderPost(p) {
  const div = document.createElement('div');
  div.className = 'post card';
  const user = p.User;
  const createdAt = new Date(p.createdAt).toLocaleString();

  const commentsHtml = (p.comments || []).map(c =>
    `<div class="comment"><strong>user ${c.userId}</strong>: ${escapeHtml(c.content)} <span class="small">· ${new Date(c.createdAt).toLocaleString()}</span></div>`
  ).join('');

  div.innerHTML = `
    <div class="meta">
      <div><strong>${user.displayName || user.username}</strong> <span class="small">@${user.username}</span></div>
      <div class="small">${createdAt}</div>
    </div>
    <div class="content">${escapeHtml(p.content)}</div>
    <div class="actions">
      <button class="like-btn">${p.likesCount || 0} ❤️</button>
      <button class="comment-toggle-btn">Comment</button>
      <button class="view-profile-btn">Profile</button>
    </div>
    <div class="comment-area hidden" style="margin-top:8px;">
      <input class="comment-input auth-input" placeholder="Write a comment"/>
      <button class="comment-send-btn">Send</button>
      <div class="comments-list">${commentsHtml}</div>
    </div>
  `;

  const likeBtn = div.querySelector('.like-btn');
  const commentToggle = div.querySelector('.comment-toggle-btn');
  const viewProfileBtn = div.querySelector('.view-profile-btn');
  const commentArea = div.querySelector('.comment-area');
  const commentSend = div.querySelector('.comment-send-btn');

  if (!token) {
    likeBtn.onclick = () => alert('Login to like');
    commentSend.onclick = () => alert('Login to comment');
  } else {
    likeBtn.onclick = async () => {
      const r = await fetch(API + '/posts/' + p.id + '/like', { method: 'POST', headers: {...authHeaders()} });
      if (r.ok) {
        const d = await r.json();
        likeBtn.innerText = `${d.likesCount} ❤️`;
      }
    };
    commentSend.onclick = async () => {
      const input = div.querySelector('.comment-input');
      const content = input.value.trim();
      if (!content) return;
      const r = await fetch(API + '/posts/' + p.id + '/comments', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ content })
      });
      if (r.ok) {
        input.value = '';
        loadTimeline();
      } else {
        const d = await r.json();
        alert(d.error || 'failed');
      }
    };
  }

  commentToggle.onclick = () => commentArea.classList.toggle('hidden');

  viewProfileBtn.onclick = () => showProfile(user.username);

  return div;
}

/* Show profile */
async function showProfile(username) {
  const res = await fetch(API + '/users/' + username);
  if (!res.ok) return alert('user not found');
  const data = await res.json();
  const pc = document.getElementById('profile-card');
  pc.classList.remove('hidden');
  const info = document.getElementById('profile-info');
  info.innerHTML = `
    <div><strong>${data.user.displayName || data.user.username}</strong> <span class="small">@${data.user.username}</span></div>
    <div class="small">${data.user.bio}</div>
    <div class="small">Followers: ${data.followersCount} · Following: ${data.followingCount} · Posts: ${data.postsCount}</div>
  `;

  const followBtn = document.getElementById('follow-btn');
  // Determine if current user follows this profile
  if (!token || currentUser.id === data.user.id) {
    followBtn.classList.add('hidden');
  } else {
    followBtn.classList.remove('hidden');
    followBtn.onclick = async () => {
      const r = await fetch(API + '/users/' + username + '/follow', { method: 'POST', headers: {...authHeaders()} });
      if (r.ok) {
        const d = await r.json();
        followBtn.innerText = d.following ? 'Unfollow' : 'Follow';
        showProfile(username);
      }
    };

    // Try to detect current follow state by fetching followers list or using follow endpoint; we do a quick fetch of followers:
    const fol = await fetch(API + '/users/' + username + '/followers');
    if (fol.ok) {
      const dd = await fol.json();
      const isFollowing = dd.followers.some(f => f.id === currentUser.id);
      followBtn.innerText = isFollowing ? 'Unfollow' : 'Follow';
    } else {
      followBtn.innerText = 'Follow';
    }
  }
}

/* Utility */
function escapeHtml(s) {
  if (!s) return '';
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

async function init() {
  renderAuthArea();
  renderCreatePost();
  await loadTimeline();
}

init();
