import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'
import './styles.css'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  typographer: true,
})

const starter = {
  subreddit: 'msp',
  title: 'A practical approach to improving MSP security',
  body: `I've been thinking about how we make security improvements practical for smaller IT teams.

A few things that have worked well:

- Start with the controls you can consistently maintain.
- Make sure someone owns patch visibility.
- Test backups instead of assuming they're working.
- Document the exceptions, not just the happy path.

What's one improvement you've made that had an outsized impact?`,
  flair: 'Discussion',
  kind: 'text',
  url: '',
  mediaUrl: '',
}

function App() {
  const [draft, setDraft] = useState(() => {
    try {
      return { ...starter, ...JSON.parse(localStorage.getItem('reddit-preview-draft') || '{}') }
    } catch {
      return starter
    }
  })
  const [mode, setMode] = useState('new')
  const [copied, setCopied] = useState(false)
  const [showFormatting, setShowFormatting] = useState(false)

  useEffect(() => {
    localStorage.setItem('reddit-preview-draft', JSON.stringify(draft))
  }, [draft])

  const html = useMemo(() => DOMPurify.sanitize(md.render(draft.body || '')), [draft.body])
  const set = (key, value) => setDraft(current => ({ ...current, [key]: value }))
  const markdown = `${draft.title}\n\n${draft.body}${draft.kind === 'link' && draft.url ? `\n\n${draft.url}` : ''}`

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
      alert('Clipboard access is unavailable. You can select and copy the post text manually.')
    }
  }

  function insert(text) {
    set('body', draft.body ? `${draft.body}\n${text}` : text)
  }

  function resetDraft() {
    if (confirm('Reset the editor to the example post?')) setDraft(starter)
  }

  const titleLength = draft.title.length
  const subreddit = (draft.subreddit || 'yoursubreddit').replace(/^r\//, '')

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="https://foundry81.com" aria-label="Reddit Preview home">
			<img className="brand-img" alt="FOUNDRY81" src="f81-logo-standard.png" />
        </a>
        <div className="topbar-right">
          <span className="local-label"><span className="local-dot" /> Saved locally</span>
          <button className="quiet-button" onClick={resetDraft}>Reset draft</button>
        </div>
      </header>

      <main className="main">
        <section className="intro">
          <div>
            <p className="eyebrow">EDITORIAL WORKSPACE</p>
            <h1>Posture</h1>
            <p className="subhead">Draft a Reddit post and check how it reads across Reddit's familiar layouts.</p>
          </div>
          <div className="intro-note"><span className="spark">✳</span><span>No Reddit account or API connection required.</span></div>
        </section>

        <div className="workspace">
          <section className="editor-panel panel">
            <div className="panel-heading">
              <div><span className="step">01</span><h2>Compose</h2></div>
              <span className="autosave">Autosaved</span>
            </div>

            <label className="field-label" htmlFor="subreddit">SUBREDDIT</label>
            <div className="subreddit-input"><span>r/</span><input id="subreddit" value={subreddit} onChange={e => set('subreddit', e.target.value.replace(/^r\//, ''))} placeholder="yoursubreddit" /></div>

            <label className="field-label" htmlFor="title">POST TITLE <span className={titleLength > 300 ? 'count over' : 'count'}>{titleLength}/300</span></label>
            <input id="title" className="text-input title-input" value={draft.title} maxLength={300} onChange={e => set('title', e.target.value)} placeholder="Give your post a clear title" />

            <div className="label-row">
              <label className="field-label" htmlFor="kind">POST TYPE</label>
              <label className="field-label" htmlFor="flair">FLAIR <span className="optional">OPTIONAL</span></label>
            </div>
            <div className="two-fields">
              <select id="kind" value={draft.kind} onChange={e => set('kind', e.target.value)}>
                <option value="text">Text</option><option value="link">Link</option><option value="image">Image</option><option value="video">Video</option>
              </select>
              <input id="flair" className="text-input" value={draft.flair} onChange={e => set('flair', e.target.value)} placeholder="e.g. Discussion" />
            </div>

            {draft.kind === 'link' && <><label className="field-label" htmlFor="url">DESTINATION URL</label><input id="url" className="text-input" value={draft.url} onChange={e => set('url', e.target.value)} placeholder="https://example.com/article" /></>}
            {(draft.kind === 'image' || draft.kind === 'video') && <><label className="field-label" htmlFor="media">MEDIA URL <span className="optional">PREVIEW ONLY</span></label><input id="media" className="text-input" value={draft.mediaUrl} onChange={e => set('mediaUrl', e.target.value)} placeholder="https://example.com/image.jpg" /></>}

            <div className="body-label-row">
              <label className="field-label" htmlFor="body">POST BODY <span className="optional">MARKDOWN SUPPORTED</span></label>
              <button className="format-toggle" onClick={() => setShowFormatting(v => !v)}>{showFormatting ? 'Hide' : 'Formatting'} tips</button>
            </div>
            {showFormatting && <div className="format-tips"><b>Markdown quick reference</b><span>**bold** · *italic* · [link](https://…) · &gt; quote · - list item · `code`</span></div>}
            <textarea id="body" value={draft.body} onChange={e => set('body', e.target.value)} placeholder="Write your post. Markdown is supported..." spellCheck="true" />
            <div className="editor-footer"><span>{draft.body.length.toLocaleString()} characters</span><span>Draft stays in this browser</span></div>

            <div className="editor-actions">
              <button className="primary-button" onClick={copyMarkdown}>{copied ? '✓ Copied' : 'Copy post text'}</button>
              <span className="privacy-note">Nothing is published or sent to Reddit.</span>
            </div>
          </section>

          <section className="preview-panel">
            <div className="panel-heading preview-heading">
              <div><span className="step">02</span><h2>Preview</h2></div>
              <div className="mode-switch" role="group" aria-label="Preview layout">
                <button className={mode === 'new' ? 'active' : ''} onClick={() => setMode('new')}>New Reddit</button>
                <button className={mode === 'old' ? 'active' : ''} onClick={() => setMode('old')}>Old Reddit</button>
                <button className={mode === 'mobile' ? 'active' : ''} onClick={() => setMode('mobile')}>Mobile</button>
              </div>
            </div>
            <div className={`preview-stage mode-${mode}`}>
              {mode === 'old' ? (
                <article className="old-post">
                  <div className="old-votes"><span>▲</span><b>•</b><span>▼</span></div>
                  <div className="old-content">
                    <div className="old-title">{draft.title || 'Your post title'}</div>
                    <div className="old-meta">submitted just now by <b>u/you</b> to <b>r/{subreddit}</b></div>
                    {draft.flair && <span className="old-flair">{draft.flair}</span>}
                    {draft.kind === 'link' && draft.url && <p><a href={draft.url} target="_blank" rel="noreferrer">{draft.url}</a></p>}
                    {draft.kind === 'image' && <MediaPreview url={draft.mediaUrl} />}
                    {draft.kind === 'video' && <MediaPreview url={draft.mediaUrl} video />}
                    <div className="old-body" dangerouslySetInnerHTML={{ __html: html }} />
                    <div className="old-actions">2 comments&nbsp;&nbsp; share&nbsp;&nbsp; save&nbsp;&nbsp; hide&nbsp;&nbsp; report</div>
                  </div>
                </article>
              ) : (
                <article className="reddit-post">
                  <div className="post-topline">
                    <div className="subreddit-avatar">r/</div>
                    <div className="post-community"><b>r/{subreddit}</b><span>· Posted by u/you · just now</span></div>
                    <button className="join-button">Join</button>
                    <button className="more-button" aria-label="More options">•••</button>
                  </div>
                  <div className="post-main">
                    <div className="post-title">{draft.title || 'Your post title'}</div>
                    {draft.flair && <span className="post-flair">{draft.flair}</span>}
                    {draft.kind === 'link' && draft.url && <div className="link-preview"><span className="link-icon">↗</span><span>{draft.url}</span></div>}
                    {draft.kind === 'image' && <MediaPreview url={draft.mediaUrl} />}
                    {draft.kind === 'video' && <MediaPreview url={draft.mediaUrl} video />}
                    {draft.kind === 'text' && <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />}
                    {draft.kind !== 'text' && draft.body && <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />}
                  </div>
                  <div className="post-actions">
                    <div className="vote-pill"><span>↑</span><b>Vote</b><span>↓</span></div>
                    <div className="action-pill"><span>▢</span> Comments</div>
                    <div className="action-pill"><span>↗</span> Share</div>
                  </div>
                </article>
              )}
            </div>
            <div className="preview-disclaimer"><span>ⓘ</span> Approximation for editorial review. Reddit's interface and subreddit rules can change.</div>
          </section>
        </div>

        <footer className="footer"><span>POSTURE <span className="footer-dot">/</span> A FOUNDRY81 WORLD WIDE INTERNETS SERVICE &middot; BUILT WITH OPENAI GPT-6</span><span>Local-first · No publishing · No tracking</span></footer>
      </main>
    </div>
  )
}

function MediaPreview({ url, video = false }) {
  if (!url) return <div className="media-placeholder">{video ? 'Video preview appears here when a valid URL is provided.' : 'Image preview appears here when a valid URL is provided.'}</div>
  if (video) return <div className="media-placeholder">▶ Video link: {url}</div>
  return <div className="media-frame"><img src={url} alt="Post attachment preview" onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('media-error') }} /><span className="media-error-text">Image could not be loaded. Check the URL.</span></div>
}

createRoot(document.getElementById('root')).render(<App />)
