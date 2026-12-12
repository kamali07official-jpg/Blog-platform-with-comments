if (!session.user) location.href = '/';
$('#brand').textContent = SITE_NAME; $('#hi').textContent = 'Hello, ' + (session.user?.name || '') + ' 👋';
async function load() {
  const d = await api('/dashboard');
  $('#tp').textContent = d.totals.posts; $('#tv').textContent = d.totals.views; $('#tc').textContent = d.totals.comments;
  const max = Math.max(1, ...d.posts.map(p => p.comments));
  $('#chart').innerHTML = d.posts.slice(0, 6).map(p => `<div class="bar"><span class="nm">${esc(p.title)}</span><i style="width:${p.comments / max * 45 + 2}%"></i><b>${p.comments}</b></div>`).join('') || '<p>No posts yet.</p>';
  $('#recent').innerHTML = d.recent.map(c => `<div class="cm"><b>${esc(c.author?.name)}</b> on <a href="/#/post/${c.post._id}">${esc(c.post.title)}</a><p style="margin-top:4px;font-size:.9rem">${esc(c.text)}</p></div>`).join('') || '<p>No comments yet.</p>';
  $('#tb').innerHTML = d.posts.map(p => `<tr><td><a href="/#/post/${p._id}">${esc(p.title)}</a></td><td>${p.views}</td><td>${p.comments}</td><td>${day(p.createdAt)}</td>
   <td><a class="btn sm" href="/#/write/${p._id}">Edit</a> <button class="btn dark sm" onclick="del('${p._id}')">Delete</button></td></tr>`).join('');
}
async function del(id) { if (confirm('Delete this post and its comments?')) { await api('/posts/' + id, 'DELETE'); toast('Deleted'); load(); } }
load().catch(e => toast(e.message));
