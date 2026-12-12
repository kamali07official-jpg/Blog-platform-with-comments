const app = $('#app'); let reg = false;
$('#brand').textContent = SITE_NAME;
const paras = t => esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
const chips = t => (t || []).map(x => `<span class="tag" onclick="event.preventDefault();event.stopPropagation();feed('','${esc(x)}')">#${esc(x)}</span>`).join('');
function header() {
  const u = session.user; $('#auth').textContent = u ? 'Logout (' + u.name.split(' ')[0] + ')' : 'Login';
  $('#wr').style.display = $('#db').style.display = u ? '' : 'none';
}
async function feed(search = '', tag = '') {
  const posts = await api('/posts?' + new URLSearchParams({ search, tag }));
  app.innerHTML = `<div class="hero"><h1>Stories, ideas &amp;<br><em>conversations.</em></h1><p>Read posts, join the discussion, or publish your own.</p>
   <input id="s" placeholder="Search posts..." value="${esc(search)}">${tag ? `<span class="tag" onclick="feed()">#${esc(tag)} ✕</span>` : ''}</div>` +
    (posts.map(p => `<a class="post" href="#/post/${p._id}"><div>${chips(p.tags)}</div><h2>${esc(p.title)}</h2><p style="color:var(--mut)">${esc(p.content)}…</p>
     <div class="meta"><span>✍️ ${esc(p.author?.name || 'Unknown')}</span><span>${day(p.createdAt)}</span><span>👁 ${p.views}</span><span>💬 ${p.comments}</span></div></a>`).join('') || '<p>No posts yet.</p>');
  const s = $('#s'); let t; s.oninput = () => { clearTimeout(t); t = setTimeout(() => feed(s.value, tag).then(() => { $('#s').focus(); $('#s').setSelectionRange(99, 99); }), 300); };
}
async function view(id) {
  const { post: p, comments } = await api('/posts/' + id), u = session.user, mine = u && (u.id === p.author?._id || u.role === 'admin');
  app.innerHTML = `<div class="art"><a class="btn ghost sm" href="#/">← Back</a><h1>${esc(p.title)}</h1><div>${chips(p.tags)}</div>
   <div class="meta"><span>✍️ ${esc(p.author?.name)}</span><span>${day(p.createdAt)}</span><span>👁 ${p.views}</span></div>
   ${mine ? `<div style="margin-top:14px"><a class="btn sm" href="#/write/${p._id}">Edit</a> <button class="btn dark sm" onclick="del('${p._id}')">Delete</button></div>` : ''}
   ${paras(p.content)}</div><hr style="border:1px dashed var(--line);margin:30px 0"><h2>💬 Comments (${comments.length})</h2>
   ${comments.map(c => `<div class="cm"><b>${esc(c.author?.name)}</b> <small>${day(c.createdAt)}</small>${u && (u.id === c.author?._id || mine) ? ` <a onclick="delC('${c._id}','${p._id}')" style="color:var(--acc)">delete</a>` : ''}<p style="font-size:1rem;margin:6px 0 0">${esc(c.text)}</p></div>`).join('')}
   <textarea id="ct" rows="3" placeholder="${u ? 'Add a comment...' : 'Login to comment'}"></textarea><button class="btn" id="cb">Post Comment</button>`;
  $('#cb').onclick = async () => { if (!u) return $('#modal').classList.add('open'); try { await api(`/posts/${id}/comments`, 'POST', { text: $('#ct').value }); view(id); } catch (e) { toast(e.message); } };
}
async function del(id) { if (confirm('Delete this post?')) { await api('/posts/' + id, 'DELETE'); toast('Post deleted'); location.hash = '#/'; } }
async function delC(c, p) { await api('/comments/' + c, 'DELETE'); view(p); }
async function write(id) {
  if (!session.user) { $('#modal').classList.add('open'); return location.hash = '#/'; }
  const p = id ? (await api('/posts/' + id)).post : {};
  app.innerHTML = `<h1>${id ? 'Edit post' : 'Write a new post'}</h1><input id="t" placeholder="Title" value="${esc(p.title)}"><input id="g" placeholder="Tags (comma separated)" value="${esc((p.tags || []).join(', '))}">
   <textarea id="c" rows="14" placeholder="Tell your story... (blank line = new paragraph)">${esc(p.content)}</textarea><button class="btn" id="pub">${id ? 'Save changes' : 'Publish'}</button>`;
  $('#pub').onclick = async () => {
    try { const b = { title: $('#t').value, content: $('#c').value, tags: $('#g').value.split(',') };
      const r = await api(id ? '/posts/' + id : '/posts', id ? 'PUT' : 'POST', b); toast('Saved'); location.hash = '#/post/' + r._id; } catch (e) { toast(e.message); }
  };
}
function route() { const [, a, id] = (location.hash.slice(1) || '/').split('/'); (a === 'post' ? view(id) : a === 'write' ? write(id) : feed()).catch(e => toast(e.message)); window.scrollTo(0, 0); }
$('#auth').onclick = () => { if (session.user) { session.clear(); header(); toast('Logged out'); route(); } else $('#modal').classList.add('open'); };
$('#modal').onclick = e => { if (e.target.id === 'modal') $('#modal').classList.remove('open'); };
$('#sw').onclick = () => { reg = !reg; $('#nm').style.display = reg ? '' : 'none'; $('#mt').textContent = $('#go').textContent = reg ? 'Register' : 'Login'; $('#sw').textContent = reg ? 'Have an account? Login' : 'New here? Create an account'; };
$('#go').onclick = async () => {
  try { const d = await api(reg ? '/auth/register' : '/auth/login', 'POST', { name: $('#nm').value, email: $('#em').value, password: $('#pw').value });
    session.set(d.token, d.user); $('#modal').classList.remove('open'); header(); toast('Welcome, ' + d.user.name); route(); } catch (e) { toast(e.message); }
};
window.onhashchange = route; header(); route();
