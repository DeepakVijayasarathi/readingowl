'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { api, fmt, Card, Empty, Pill, Ring, Stat, Field } from './ui'
import { SCHEMAS } from '@/lib/schema'
import { scorePost, grade, words, readMins } from '@/lib/seoScore'
import { slugify } from '@/lib/slug'

const F = Object.fromEntries(SCHEMAS.posts.fields.map(f => [f.k, f]))
const TONE = { good: 'green', warn: 'amber', bad: 'red' }
const localDateTime = value => {
  const date = new Date(value)
  if (!value || Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export function SerpPreview({ title, url, description, site }) {
  const t = title || 'Untitled'
  return (
    <div className="serp" aria-label="Google result preview">
      <div className="serp-site"><span className="fav">{(site || 'R')[0]}</span><div><b>{site}</b><small>{url}</small></div></div>
      <h4>{t.length > 60 ? t.slice(0, 58) + '…' : t}</h4>
      <p>{description ? (description.length > 160 ? description.slice(0, 157) + '…' : description) : 'No description. Google will pick random text from the page.'}</p>
    </div>
  )
}

export function Meter({ value, min, max, label }) {
  const tone = value === 0 ? 'bad' : value < min || value > max ? 'warn' : 'good'
  return <div className="meter"><i><u className={tone} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></i><small>{value} / {max} {label}</small></div>
}

function Editor({ initial, settings, siteUrl, onClose, onSaved }) {
  const [p, setP] = useState(() => ({ ...initial, scheduledAt: localDateTime(initial.scheduledAt) }))
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const ta = useRef(null)
  const [thinking, setThinking] = useState('')
  const [titles, setTitles] = useState([])
  const slug = p.slug || slugify(p.title || '')
  const suffix = ` | ${settings.businessName}`
  const result = useMemo(() => scorePost({ ...p, slug }, suffix), [p, slug, suffix])
  const set = (k, v) => setP(x => ({ ...x, [k]: v }))
  const url = `${siteUrl.replace(/^https?:\/\//, '')}/blog/${slug}`

  function wrap(before, after = '') {
    const el = ta.current; if (!el) return
    const { selectionStart: a, selectionEnd: b, value } = el
    const sel = value.slice(a, b) || 'text'
    set('content', value.slice(0, a) + before + sel + after + value.slice(b))
    setTimeout(() => { el.focus(); el.setSelectionRange(a + before.length, a + before.length + sel.length) }, 0)
  }

  async function ai(task) {
    if (task === 'draft' && p.content?.trim() && !confirm('Replace the current article with an AI draft?')) return
    if (task === 'improve' && !confirm('Replace the article with the improved version? Read it before publishing.')) return
    setMsg(''); setThinking(task)
    try {
      const r = await api('/api/admin/ai', 'POST', { task, title: p.title, keyword: p.focusKeyword, content: p.content })
      if (task === 'titles') setTitles(r.text.split('\n').map(t => t.replace(/^[-*\d.\s"]+|"$/g, '').trim()).filter(Boolean).slice(0, 5))
      else setP(x => ({ ...x, ...(task === 'draft' || task === 'improve' ? { content: r.text } : task === 'faq' ? { contentAppendix: [x.contentAppendix, r.text].filter(Boolean).join('\n\n') } : r.fields) }))
    } catch (e) { setMsg(e.message) }
    setThinking('')
  }

  async function save(publish) {
    setMsg(''); setBusy(true)
    try {
      const { id, createdAt, updatedAt, ...data } = p
      data.published = publish ?? p.published
      data.scheduledAt = data.scheduledAt ? new Date(data.scheduledAt).toISOString() : ''
      data.slug = slug
      if (id) await api(`/api/admin/posts/${id}`, 'PUT', data); else await api('/api/admin/posts', 'POST', data)
      onSaved(); onClose()
    } catch (e) { setMsg(e.message); setBusy(false) }
  }

  const title = (p.seoTitle || p.title || '') + suffix
  const desc = p.seoDescription || p.excerpt || ''
  return (
    <div className="editor">
      <div className="adm-bar">
        <div><button className="link-btn" onClick={onClose}>← All posts</button><h2>{p.id ? 'Edit post' : 'New post'}</h2></div>
        <div className="row">
          {msg && <span className="err">{msg}</span>}
          <button className="btn small ghost" disabled={busy} onClick={() => save(false)}>Save as draft</button>
          <button className="btn small" disabled={busy} onClick={() => save(true)}>{p.scheduledAt && new Date(p.scheduledAt) > new Date() ? 'Schedule post' : p.published ? 'Update' : 'Publish now'}</button>
        </div>
      </div>
      <div className="ai-bar">
        <div><b>✦ AI writing assistant</b><small>Add a title first. Check every fact before publishing.</small></div>
        <div className="row">
          <button type="button" className="btn small" disabled={!!thinking || !p.title?.trim()} onClick={() => ai('draft')}>{thinking === 'draft' ? 'Writing…' : 'Write draft'}</button>
          {[['titles', 'Suggest titles'], ['improve', 'Improve writing'], ['faq', 'Add FAQs'], ['seo', 'Fill SEO fields']].map(([k, l]) => <button key={k} type="button" className="btn small ghost" disabled={!!thinking || !(k === 'improve' ? p.content?.trim() : p.title?.trim())} onClick={() => ai(k)}>{thinking === k ? 'Thinking…' : l}</button>)}
        </div>
        {titles.length > 0 && <div className="ai-picks">{titles.map(t => <button type="button" key={t} onClick={() => { set('title', t); setTitles([]) }}>{t}</button>)}</div>}
      </div>
      <div className="editor-grid">
        <div className="adm-form">
          <Field f={F.title} value={p.title} onChange={v => set('title', v)} />
          <Field f={F.slug} value={p.slug} onChange={v => set('slug', v)} hint={<small className="hint">URL: /blog/{slug}</small>} />
          <div className="two"><Field f={F.category} value={p.category} onChange={v => set('category', v)} /><Field f={F.date} value={p.date} onChange={v => set('date', v)} /></div>
          <Field f={F.scheduledAt} value={p.scheduledAt} onChange={v => set('scheduledAt', v)} hint={<small className="hint">Leave empty to publish immediately. The time uses your local timezone.</small>} />
          <Field f={F.coverImage} value={p.coverImage} onChange={v => set('coverImage', v)} />
          <Field f={F.excerpt} value={p.excerpt} onChange={v => set('excerpt', v)} />
          <div className="fld">
            <label htmlFor="f_content">Article content *</label>
            <div className="toolbar" role="toolbar" aria-label="Formatting">
              <button type="button" onClick={() => wrap('## ')}>H2</button><button type="button" onClick={() => wrap('### ')}>H3</button>
              <button type="button" onClick={() => wrap('**', '**')}><b>B</b></button><button type="button" onClick={() => wrap('- ')}>• List</button>
              <button type="button" onClick={() => wrap('[', '](/classes)')}>Link</button>
              <span>{words(p.content)} words · {readMins(p.content)} min read</span>
            </div>
            <textarea id="f_content" ref={ta} rows={22} value={p.content || ''} onChange={e => set('content', e.target.value)} />
          </div>
          <Field f={F.contentAppendix} value={p.contentAppendix} onChange={v => set('contentAppendix', v)} hint={<small className="hint">Use ## sections and ### questions. Questions ending in ? automatically receive FAQ schema.</small>} />
        </div>
        <aside className="seo-panel">
          <Card title="SEO analysis" action={<Ring value={result.score} />}>
            <Field f={F.focusKeyword} value={p.focusKeyword} onChange={v => set('focusKeyword', v)} hint={<small className="hint">e.g. “phonics games for kids”</small>} />
            <h5>Search preview</h5>
            <SerpPreview title={title} url={url} description={desc} site={settings.businessName} />
            <Field f={F.seoTitle} value={p.seoTitle} onChange={v => set('seoTitle', v)} hint={<Meter value={title.length} min={30} max={60} label="chars incl. site name" />} />
            <Field f={F.seoDescription} value={p.seoDescription} onChange={v => set('seoDescription', v)} hint={<Meter value={desc.length} min={90} max={160} label="chars" />} />
            <h5>Checklist</h5>
            <ul className="ck-list">{result.checks.map((c, i) => <li key={i} className={c.level}><span aria-hidden>{c.level === 'good' ? '✓' : c.level === 'warn' ? '!' : '✕'}</span><div>{c.label}{c.level !== 'good' && <small>{c.tip}</small>}</div></li>)}</ul>
            <h5>Advanced</h5>
            <Field f={F.canonical} value={p.canonical} onChange={v => set('canonical', v)} />
            <Field f={F.noindex} value={p.noindex} onChange={v => set('noindex', v)} />
            <h5>Social share preview</h5>
            <div className="og">{p.coverImage ? <img src={p.coverImage} alt="" /> : <div className="og-none">No cover image</div>}<div><small>{siteUrl.replace(/^https?:\/\//, '')}</small><b>{title || 'Untitled'}</b></div></div>
          </Card>
        </aside>
      </div>
    </div>
  )
}

export default function Blog({ posts, settings, siteUrl, reload, analytics, preset, clearPreset }) {
  const views = useMemo(() => Object.fromEntries((analytics?.pages || []).map(p => [p.k, p.views])), [analytics])
  const [editing, setEditing] = useState(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [cat, setCat] = useState('all')
  const [sort, setSort] = useState('date')
  const suffix = ` | ${settings.businessName}`
  const scored = useMemo(() => posts.map(p => ({ ...p, _s: scorePost(p, suffix) })), [posts, suffix])
  const cats = useMemo(() => [...new Set(posts.map(p => p.category).filter(Boolean))].sort(), [posts])
  const scheduled = posts.filter(p => p.published && p.scheduledAt && new Date(p.scheduledAt) > new Date()).length
  const pub = posts.filter(p => p.published).length - scheduled
  const avg = scored.length ? Math.round(scored.reduce((a, p) => a + p._s.score, 0) / scored.length) : 0
  const weak = scored.filter(p => p._s.score < 55).length
  const totalWords = scored.reduce((a, p) => a + p._s.wc, 0)
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase()
    const r = scored.filter(p => (status === 'all' || (status === 'published') === !!p.published) && (cat === 'all' || p.category === cat) && (!n || `${p.title} ${p.slug} ${p.focusKeyword || ''}`.toLowerCase().includes(n)))
    return r.sort(sort === 'seo' ? (a, b) => a._s.score - b._s.score : sort === 'words' ? (a, b) => b._s.wc - a._s.wc : (a, b) => (b.updatedAt || b.date || '').localeCompare(a.updatedAt || a.date || ''))
  }, [scored, q, status, cat, sort])

  useEffect(() => { if (preset) { setEditing({ ...blank(), ...preset }); clearPreset() } }) // eslint-disable-line
  const blank = () => ({ title: '', slug: '', category: 'Phonics Tips', date: new Date().toISOString().slice(0, 10), scheduledAt: '', coverImage: '', excerpt: '', content: '', contentAppendix: '', seoTitle: '', seoDescription: '', focusKeyword: '', canonical: '', noindex: false, published: false })
  async function del(p) { if (confirm(`Delete "${p.title}"? This cannot be undone.`)) { await api(`/api/admin/posts/${p.id}`, 'DELETE'); reload() } }
  async function toggle(p) { const { id, createdAt, updatedAt, _s, ...d } = p; await api(`/api/admin/posts/${id}`, 'PUT', { ...d, published: !p.published }); reload() }

  if (editing) return <Editor initial={editing} settings={settings} siteUrl={siteUrl} onClose={() => setEditing(null)} onSaved={reload} />
  return (
    <div>
      <div className="adm-bar"><div /><button className="btn small" onClick={() => setEditing(blank())}>+ New post</button></div>
      <div className="stats">
        <Stat label="Total posts" value={posts.length} sub={`${totalWords.toLocaleString()} words written`} />
        <Stat label="Published" value={pub} sub={`${scheduled} scheduled · ${posts.length - pub - scheduled} drafts`} />
        <Stat label="Average SEO score" value={avg} tone={grade(avg) === 'good' ? '' : 'hot'} sub="out of 100" />
        <Stat label="Need SEO work" value={weak} tone={weak ? 'hot' : ''} sub="score under 55" />
      </div>
      <Card title="Recommended publishing rhythm">
        <div className="schedule-guide"><div><b>Weekly</b><span>Publish one detailed search guide</span></div><div><b>Every 2 weeks</b><span>Publish one short activity post</span></div><div><b>Monthly</b><span>Refresh one older article and its links</span></div></div>
      </Card>
      <Card title="Blog posts">
        <div className="filters">
          <input type="search" placeholder="Search title, slug or keyword…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search posts" />
          <select value={status} onChange={e => setStatus(e.target.value)} aria-label="Status"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></select>
          <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category"><option value="all">All categories</option>{cats.map(c => <option key={c}>{c}</option>)}</select>
          <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort"><option value="date">Newest first</option><option value="seo">Lowest SEO score</option><option value="words">Longest</option></select>
        </div>
        {!posts.length ? <Empty>No posts yet. Click “New post” to write your first one.</Empty> : !rows.length ? <Empty>No posts match.</Empty> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Post</th><th>Status</th><th>Words</th><th>Views 30d</th><th>SEO</th><th>Keyword</th><th>Updated</th><th /></tr></thead>
            <tbody>{rows.map(p => (
              <tr key={p.id}>
                <td><button className="link-btn" onClick={() => setEditing({ ...blank(), ...p })}><b>{p.title}</b></button><small>/blog/{p.slug} · {p.category}</small></td>
                <td><Pill tone={p.published ? (p.scheduledAt && new Date(p.scheduledAt) > new Date() ? 'amber' : 'green') : 'gray'}>{p.published ? (p.scheduledAt && new Date(p.scheduledAt) > new Date() ? 'scheduled' : 'published') : 'draft'}</Pill>{p.noindex && <Pill tone="amber">noindex</Pill>}</td>
                <td>{p._s.wc}</td>
                <td>{analytics ? (views[`/blog/${p.slug}`] || 0) : '—'}</td>
                <td><Pill tone={TONE[grade(p._s.score)]}>{p._s.score}</Pill></td>
                <td>{p.focusKeyword || <small className="late">not set</small>}</td>
                <td>{fmt(p.updatedAt || p.date)}</td>
                <td className="acts">
                  <button className="btn small ghost" onClick={() => setEditing({ ...blank(), ...p })}>Edit</button>
                  {p.published && <a className="btn small ghost" href={`/blog/${p.slug}`} target="_blank" rel="noreferrer">View</a>}
                  <button className="btn small ghost" onClick={() => toggle(p)}>{p.published ? 'Unpublish' : 'Publish'}</button>
                  <button className="btn small danger" onClick={() => del(p)}>Delete</button>
                </td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Card>
    </div>
  )
}
