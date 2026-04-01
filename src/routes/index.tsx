import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef, useEffect, useCallback, type DragEvent } from 'react'
import '@/styles/dumundo.css'

export const Route = createFileRoute('/')({
  component: DumundoPortfolio,
})

/* ──────────────────────────────────────────────────────
   Data
────────────────────────────────────────────────────── */

interface Beat {
  id: number
  name: string
  bpm: number
  genre: string
  price: string
  mood: string
}

const BEATS: Beat[] = [
  { id: 1, name: 'Noite de Chuva', bpm: 90, genre: 'Trap', price: 'R$ 49', mood: 'dark' },
  { id: 2, name: 'Favela Gold', bpm: 128, genre: 'Funk', price: 'R$ 39', mood: 'energético' },
  { id: 3, name: 'Alma Sertaneja', bpm: 76, genre: 'Sertanejo', price: 'R$ 59', mood: 'melancólico' },
  { id: 4, name: 'Rua 404', bpm: 144, genre: 'Trap', price: 'R$ 49', mood: 'agressivo' },
  { id: 5, name: 'Verão Tropical', bpm: 100, genre: 'Afrobeat', price: 'R$ 79', mood: 'alegre' },
  { id: 6, name: 'Madrugada SP', bpm: 85, genre: 'R&B', price: 'R$ 69', mood: 'suave' },
  { id: 7, name: 'Ritmo Baiano', bpm: 112, genre: 'Funk', price: 'R$ 39', mood: 'animado' },
  { id: 8, name: 'Escuridão Club', bpm: 138, genre: 'Drill', price: 'R$ 89', mood: 'pesado' },
  { id: 9, name: 'Porto Seguro', bpm: 95, genre: 'Afrobeat', price: 'R$ 59', mood: 'suave' },
  { id: 10, name: 'Concreto Cinza', bpm: 72, genre: 'R&B', price: 'R$ 69', mood: 'melancólico' },
]

const GENRES = ['Todos', 'Trap', 'Funk', 'Drill', 'R&B', 'Afrobeat', 'Sertanejo']

const ALBUMS = [
  { id: 1, title: 'SOMBRAS', year: '2024', tracks: 12, gradient: 'linear-gradient(135deg,#1a0a2e,#3d1a6e)', emoji: '🌑' },
  { id: 2, title: 'OURO PRETO', year: '2023', tracks: 8, gradient: 'linear-gradient(135deg,#1a0800,#5c2800)', emoji: '🔥' },
  { id: 3, title: 'RAÍZES', year: '2023', tracks: 15, gradient: 'linear-gradient(135deg,#0a1a00,#1e4000)', emoji: '🌿' },
  { id: 4, title: 'CEMENTO', year: '2022', tracks: 10, gradient: 'linear-gradient(135deg,#0d0d0d,#2a2a2a)', emoji: '🏙️' },
  { id: 5, title: 'AURORA', year: '2022', tracks: 7, gradient: 'linear-gradient(135deg,#001a2e,#00396b)', emoji: '🌊' },
  { id: 6, title: 'PRIMEIRO', year: '2021', tracks: 6, gradient: 'linear-gradient(135deg,#1a0a0a,#4a1010)', emoji: '🎵' },
]

const EVENTOS = [
  { day: '12', month: 'Mai', name: 'Noite de Beats – Showcase', venue: 'Club Void', city: 'São Paulo, SP' },
  { day: '20', month: 'Mai', name: 'Funk Carioca Festival', venue: 'Lapa Music Hall', city: 'Rio de Janeiro, RJ' },
  { day: '03', month: 'Jun', name: 'Produtores em Cena', venue: 'Studio SP', city: 'São Paulo, SP' },
  { day: '14', month: 'Jun', name: 'Afrobeats Summer Jam', venue: 'Arena Norte', city: 'Salvador, BA' },
  { day: '28', month: 'Jun', name: 'Underground Sessions', venue: 'Casa Amarela', city: 'Belo Horizonte, MG' },
]

/* ──────────────────────────────────────────────────────
   Types
────────────────────────────────────────────────────── */

interface UploadFile {
  id: string
  name: string
  size: string
  progress: number
  status: 'pending' | 'uploading' | 'done' | 'error'
}

interface Toast {
  id: string
  message: string
  exiting?: boolean
}

/* ──────────────────────────────────────────────────────
   Main Component
────────────────────────────────────────────────────── */

function DumundoPortfolio() {
  // Nav
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTab, setModalTab] = useState<'login' | 'register'>('login')

  // Beats
  const [activeFilter, setActiveFilter] = useState('Todos')
  const [sortBy, setSortBy] = useState<'num' | 'bpm' | 'price'>('num')

  // Player
  const [currentBeat, setCurrentBeat] = useState<Beat | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [volume, setVolume] = useState(75)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Favorites & Cart
  const [favorites, setFavorites] = useState<Set<number>>(new Set())
  const [cart, setCart] = useState<Set<number>>(new Set())

  // Upload
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Toast
  const [toasts, setToasts] = useState<Toast[]>([])

  // Contact form
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })

  /* ── Toast helper ── */
  const showToast = useCallback((message: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(t => [...t, { id, message }])
    setTimeout(() => {
      setToasts(t => t.map(x => x.id === id ? { ...x, exiting: true } : x))
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 320)
    }, 3000)
  }, [])

  /* ── Player logic ── */
  useEffect(() => {
    if (isPlaying) {
      progressRef.current = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            setIsPlaying(false)
            return 0
          }
          return p + 0.4
        })
      }, 200)
    } else {
      if (progressRef.current) clearInterval(progressRef.current)
    }
    return () => { if (progressRef.current) clearInterval(progressRef.current) }
  }, [isPlaying])

  const playBeat = (beat: Beat) => {
    if (currentBeat?.id === beat.id) {
      setIsPlaying(p => !p)
    } else {
      setCurrentBeat(beat)
      setProgress(0)
      setIsPlaying(true)
      showToast(`▶ Tocando: ${beat.name}`)
    }
  }

  const handlePrev = () => {
    if (!currentBeat) return
    const filtered = filteredBeats
    const idx = filtered.findIndex(b => b.id === currentBeat.id)
    if (idx > 0) playBeat(filtered[idx - 1])
  }

  const handleNext = () => {
    if (!currentBeat) return
    const filtered = filteredBeats
    const idx = filtered.findIndex(b => b.id === currentBeat.id)
    if (idx < filtered.length - 1) playBeat(filtered[idx + 1])
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = ((e.clientX - rect.left) / rect.width) * 100
    setProgress(Math.max(0, Math.min(100, pct)))
  }

  /* ── Filtered / sorted beats ── */
  const filteredBeats = BEATS
    .filter(b => activeFilter === 'Todos' || b.genre === activeFilter)
    .sort((a, b) => {
      if (sortBy === 'bpm') return a.bpm - b.bpm
      if (sortBy === 'price') return parseInt(a.price.replace(/\D/g, '')) - parseInt(b.price.replace(/\D/g, ''))
      return a.id - b.id
    })

  /* ── Favorites / Cart ── */
  const toggleFavorite = (id: number, name: string) => {
    setFavorites(f => {
      const n = new Set(f)
      if (n.has(id)) { n.delete(id); showToast(`Removido dos favoritos`) }
      else { n.add(id); showToast(`♥ ${name} adicionado aos favoritos`) }
      return n
    })
  }

  const toggleCart = (id: number, name: string) => {
    setCart(c => {
      const n = new Set(c)
      if (n.has(id)) { n.delete(id); showToast(`Removido do carrinho`) }
      else { n.add(id); showToast(`🛒 ${name} adicionado ao carrinho`) }
      return n
    })
  }

  /* ── Upload logic ── */
  const simulateUpload = (file: File) => {
    const id = Math.random().toString(36).slice(2)
    const sizeKb = (file.size / 1024)
    const sizeStr = sizeKb > 1024 ? `${(sizeKb/1024).toFixed(1)} MB` : `${Math.round(sizeKb)} KB`
    const newFile: UploadFile = { id, name: file.name, size: sizeStr, progress: 0, status: 'uploading' }
    setUploadFiles(f => [...f, newFile])
    let p = 0
    const iv = setInterval(() => {
      p += Math.random() * 18 + 5
      if (p >= 100) {
        p = 100
        clearInterval(iv)
        setUploadFiles(f => f.map(x => x.id === id ? { ...x, progress: 100, status: 'done' } : x))
        showToast(`✓ ${file.name} enviado!`)
      } else {
        setUploadFiles(f => f.map(x => x.id === id ? { ...x, progress: Math.round(p) } : x))
      }
    }, 180)
  }

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach(simulateUpload)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files)
  }

  /* ── Contact form ── */
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    showToast('✓ Mensagem enviada! Retornarei em breve.')
    setFormData({ name: '', email: '', subject: '', message: '' })
  }

  /* ── Format time ── */
  const formatTime = (pct: number, totalSecs = 210) => {
    const s = Math.round((pct / 100) * totalSecs)
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }

  /* ── Open modal ── */
  const openModal = (tab: 'login' | 'register') => {
    setModalTab(tab)
    setModalOpen(true)
  }

  return (
    <>
      {/* ── Navigation ── */}
      <nav className="d-nav">
        <a href="#hero" className="d-nav-logo">DUMUNDO</a>
        <ul className="d-nav-links">
          {[['Beats','#beats'],['Discografia','#discografia'],['Eventos','#eventos'],['Upload','#upload'],['Contato','#contato']].map(([label, href]) => (
            <li key={label}><a href={href}>{label}</a></li>
          ))}
        </ul>
        <div className="d-nav-actions">
          <button className="d-btn d-btn-ghost" onClick={() => openModal('login')}>Entrar</button>
          <button className="d-btn d-btn-gold" onClick={() => openModal('register')}>Cadastrar</button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section id="hero" className="d-hero">
        <div className="d-hero-bg" />
        <p className="d-hero-eyebrow">Beatmaker · Produtor Musical · Brasil</p>
        <h1 className="d-hero-title d-display">
          DU<span>MUN</span>DO
        </h1>
        <p className="d-hero-subtitle">
          Beats exclusivos feitos pra elevar seu som. Do trap ao funk, do R&B ao afrobeat — o mundo é o palco.
        </p>
        <div className="d-hero-ctas">
          <a href="#beats" className="d-btn d-btn-gold" style={{fontSize:'0.9rem',padding:'12px 28px'}}>
            Explorar Beats
          </a>
          <a href="#discografia" className="d-btn d-btn-ghost" style={{fontSize:'0.9rem',padding:'12px 28px'}}>
            Ver Discografia
          </a>
        </div>
        <div className="d-hero-stats">
          {[['1.2K+','Beats Vendidos'],['300+','Artistas'],['8M+','Plays'],['4','Anos Produzindo']].map(([val, label]) => (
            <div key={label}>
              <div className="d-stat-value d-display">{val}</div>
              <div className="d-stat-label">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Beats Catalog ── */}
      <section id="beats" style={{background:'var(--surface)', padding:'100px 0'}}>
        <div className="d-section" style={{paddingTop:0,paddingBottom:0}}>
          <div className="d-section-header">
            <h2 className="d-section-title d-display">BEATS <span>CATALOG</span></h2>
            <div className="d-section-divider" />
            <select
              className="d-select"
              style={{width:'auto',padding:'8px 16px',fontSize:'0.75rem'}}
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
            >
              <option value="num">Ordem padrão</option>
              <option value="bpm">Ordenar por BPM</option>
              <option value="price">Ordenar por Preço</option>
            </select>
          </div>

          {/* Filters */}
          <div className="d-beats-filters">
            {GENRES.map(g => (
              <button
                key={g}
                className={`d-filter-btn${activeFilter === g ? ' active' : ''}`}
                onClick={() => setActiveFilter(g)}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Header row */}
          <div className="d-beats-header">
            <span className="d-beats-col">#</span>
            <span className="d-beats-col">Nome</span>
            <span className="d-beats-col">BPM</span>
            <span className="d-beats-col">Gênero</span>
            <span className="d-beats-col">Preço</span>
            <span className="d-beats-col" style={{textAlign:'right'}}>Ações</span>
          </div>

          {/* Beat rows */}
          <div>
            {filteredBeats.map((beat, i) => {
              const playing = currentBeat?.id === beat.id && isPlaying
              return (
                <div
                  key={beat.id}
                  className={`d-beat-row${currentBeat?.id === beat.id ? ' playing' : ''}`}
                  onClick={() => playBeat(beat)}
                >
                  <div className="d-beat-num">
                    {playing ? (
                      <div className="d-eq">
                        <span style={{height:'4px'}}/>
                        <span style={{height:'8px'}}/>
                        <span style={{height:'4px'}}/>
                      </div>
                    ) : (
                      <span>{String(i + 1).padStart(2, '0')}</span>
                    )}
                  </div>
                  <div className="d-beat-name">{beat.name}</div>
                  <div className="d-beat-bpm">{beat.bpm}</div>
                  <div><span className="d-beat-genre">{beat.genre}</span></div>
                  <div className="d-beat-price">{beat.price}</div>
                  <div className="d-beat-actions" onClick={e => e.stopPropagation()}>
                    <button
                      className={`d-icon-btn${favorites.has(beat.id) ? ' active' : ''}`}
                      title="Favoritar"
                      onClick={() => toggleFavorite(beat.id, beat.name)}
                    >♥</button>
                    <button
                      className={`d-icon-btn${cart.has(beat.id) ? ' active' : ''}`}
                      title="Adicionar ao carrinho"
                      onClick={() => toggleCart(beat.id, beat.name)}
                    >🛒</button>
                    <button
                      className="d-icon-btn"
                      title="Reproduzir"
                      onClick={() => playBeat(beat)}
                      style={{background: playing ? 'var(--gold)' : undefined, color: playing ? 'var(--black)' : undefined}}
                    >{playing ? '⏸' : '▶'}</button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing">
        <div className="d-section">
          <div className="d-section-header">
            <h2 className="d-section-title d-display">PLANOS & <span>LICENÇAS</span></h2>
          </div>
          <div className="d-pricing-grid">
            {[
              {
                name: 'Basic',
                desc: 'Para artistas independentes',
                price: '49',
                features: ['MP3 de alta qualidade','Uso não comercial','1 lançamento','Distribuição limitada','Sem stems'],
                featured: false,
              },
              {
                name: 'Pro',
                desc: 'Para quem quer crescer',
                price: '149',
                features: ['WAV sem compressão','Uso comercial completo','Lançamentos ilimitados','Distribuição global','Stems inclusos'],
                featured: true,
              },
              {
                name: 'Exclusivo',
                desc: 'O beat é só seu',
                price: '599',
                features: ['Stems completos','Transferência total de direitos','Beat retirado do catálogo','Suporte prioritário','Contrato personalizado'],
                featured: false,
              },
            ].map(plan => (
              <div key={plan.name} className={`d-pricing-card${plan.featured ? ' featured' : ''}`}>
                {plan.featured && <div className="d-ribbon">Mais Popular</div>}
                <div className="d-plan-name d-display">{plan.name}</div>
                <div className="d-plan-desc">{plan.desc}</div>
                <div className="d-plan-price d-display">
                  <sup>R$</sup>{plan.price}
                </div>
                <ul className="d-plan-features">
                  {plan.features.map(f => (
                    <li key={f}>
                      <span className="d-check">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className={`d-btn ${plan.featured ? 'd-btn-gold' : 'd-btn-outline'}`}
                  style={{width:'100%', justifyContent:'center'}}
                  onClick={() => showToast(`Selecionou plano ${plan.name}`)}
                >
                  Escolher {plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Discografia ── */}
      <section id="discografia" style={{background:'var(--surface)'}}>
        <div className="d-section">
          <div className="d-section-header">
            <h2 className="d-section-title d-display">DISCO<span>GRAFIA</span></h2>
            <div className="d-section-divider" />
          </div>
          <div className="d-disco-grid">
            {ALBUMS.map(album => (
              <div
                key={album.id}
                className="d-album-card"
                onClick={() => showToast(`Abrindo ${album.title}...`)}
              >
                <div
                  className="d-album-cover"
                  style={{background: album.gradient}}
                >
                  <span style={{fontSize:'4rem',opacity:0.6}}>{album.emoji}</span>
                </div>
                <div className="d-album-overlay">
                  <div className="d-album-title d-display">{album.title}</div>
                  <div className="d-album-year">{album.year}</div>
                  <div className="d-album-tracks">{album.tracks} faixas</div>
                  <button
                    className="d-btn d-btn-gold"
                    style={{marginTop:'12px', justifyContent:'center'}}
                    onClick={e => { e.stopPropagation(); showToast(`Reproduzindo ${album.title}`) }}
                  >
                    ▶ Ouvir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Eventos ── */}
      <section id="eventos">
        <div className="d-section">
          <div className="d-section-header">
            <h2 className="d-section-title d-display">EVEN<span>TOS</span></h2>
            <div className="d-section-divider" />
          </div>
          <div className="d-eventos-list">
            {EVENTOS.map((ev, i) => (
              <div key={i} className="d-evento-row">
                <div className="d-evento-date-box">
                  <div className="d-evento-day d-display">{ev.day}</div>
                  <div className="d-evento-month">{ev.month} 2025</div>
                </div>
                <div>
                  <div className="d-evento-name">{ev.name}</div>
                  <div className="d-evento-venue">{ev.venue}</div>
                  <div className="d-evento-city">{ev.city}</div>
                </div>
                <button
                  className="d-btn d-btn-outline"
                  onClick={() => showToast(`Redirecionando para ingressos – ${ev.name}`)}
                >
                  Ingressos
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Upload ── */}
      <section id="upload" style={{background:'var(--surface)'}}>
        <div className="d-section">
          <div className="d-section-header">
            <h2 className="d-section-title d-display">ENVIAR <span>DEMO</span></h2>
          </div>
          <p style={{color:'var(--text-muted)',marginBottom:'32px',fontSize:'0.9rem'}}>
            Tem um beat pra mostrar? Envie sua demo aqui. Aceitamos MP3, WAV e AIFF (máx. 50MB por arquivo).
          </p>

          {/* Drop zone */}
          <div
            className={`d-upload-zone${isDragOver ? ' drag-over' : ''}`}
            onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="d-upload-icon">📂</div>
            <div className="d-upload-title d-display">
              {isDragOver ? 'SOLTE AQUI' : 'ARRASTE & SOLTE'}
            </div>
            <p className="d-upload-hint">ou clique para selecionar arquivos</p>
            <p className="d-upload-hint" style={{marginTop:'8px',fontSize:'0.7rem'}}>
              MP3 · WAV · AIFF · Máx 50MB
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".mp3,.wav,.aiff,.aif"
            style={{display:'none'}}
            onChange={e => { if (e.target.files?.length) handleFiles(e.target.files); e.target.value = '' }}
          />

          {/* File list */}
          {uploadFiles.length > 0 && (
            <div className="d-file-list">
              {uploadFiles.map(f => (
                <div key={f.id} className="d-file-item">
                  <div className="d-file-name">🎵 {f.name}</div>
                  <div className="d-file-size">{f.size}</div>
                  <div className="d-file-progress">
                    <div className="d-file-progress-fill" style={{width:`${f.progress}%`}} />
                  </div>
                  <span className={`d-file-status ${f.status}`}>
                    {f.status === 'uploading' && `${f.progress}%`}
                    {f.status === 'done' && '✓ Enviado'}
                    {f.status === 'error' && '✗ Erro'}
                    {f.status === 'pending' && 'Aguardando'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contato">
        <div className="d-section">
          <div className="d-section-header">
            <h2 className="d-section-title d-display">CON<span>TATO</span></h2>
          </div>
          <div className="d-contact-grid">
            {/* Form */}
            <form onSubmit={handleContactSubmit}>
              <div className="d-form-group">
                <label className="d-label">Seu Nome</label>
                <input
                  className="d-input"
                  placeholder="Como te chamam?"
                  value={formData.name}
                  onChange={e => setFormData(d => ({...d, name: e.target.value}))}
                  required
                />
              </div>
              <div className="d-form-group">
                <label className="d-label">E-mail</label>
                <input
                  type="email"
                  className="d-input"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={e => setFormData(d => ({...d, email: e.target.value}))}
                  required
                />
              </div>
              <div className="d-form-group">
                <label className="d-label">Assunto</label>
                <select
                  className="d-select"
                  value={formData.subject}
                  onChange={e => setFormData(d => ({...d, subject: e.target.value}))}
                  required
                >
                  <option value="">Selecione...</option>
                  <option>Compra de beat exclusivo</option>
                  <option>Produção personalizada</option>
                  <option>Parceria / Feat</option>
                  <option>Shows e Eventos</option>
                  <option>Imprensa</option>
                  <option>Outro</option>
                </select>
              </div>
              <div className="d-form-group">
                <label className="d-label">Mensagem</label>
                <textarea
                  className="d-textarea"
                  placeholder="Conta o que você tem em mente..."
                  value={formData.message}
                  onChange={e => setFormData(d => ({...d, message: e.target.value}))}
                  required
                />
              </div>
              <button type="submit" className="d-btn d-btn-gold" style={{width:'100%',justifyContent:'center',padding:'14px'}}>
                Enviar Mensagem
              </button>
            </form>

            {/* Social */}
            <div>
              <p style={{color:'var(--text-muted)',fontSize:'0.9rem',marginBottom:'24px',lineHeight:1.7}}>
                Quer um beat personalizado, um feat ou só trocar ideia? Chega junto — a conversa começa aqui.
              </p>
              <div className="d-social-links">
                {[
                  { icon: '🎵', name: 'TikTok', handle: '@dumundo.beats' },
                  { icon: '📸', name: 'Instagram', handle: '@dumundo' },
                  { icon: '🎧', name: 'SoundCloud', handle: 'soundcloud.com/dumundo' },
                  { icon: '▶', name: 'YouTube', handle: 'youtube.com/@dumundo' },
                  { icon: '💬', name: 'WhatsApp Business', handle: '+55 11 9xxxx-xxxx' },
                ].map(s => (
                  <a
                    key={s.name}
                    href="#"
                    className="d-social-link"
                    onClick={e => { e.preventDefault(); showToast(`Abrindo ${s.name}...`) }}
                  >
                    <div className="d-social-icon">{s.icon}</div>
                    <div>
                      <div className="d-social-name">{s.name}</div>
                      <div className="d-social-handle">{s.handle}</div>
                    </div>
                    <span style={{marginLeft:'auto',color:'var(--text-muted)'}}>→</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="d-footer">
        <div className="d-footer-inner">
          <div>
            <div className="d-footer-brand-name d-display">DUMUNDO</div>
            <p className="d-footer-brand-desc">
              Beatmaker e produtor musical brasileiro. Sons que cruzam fronteiras.
            </p>
          </div>
          {[
            { title: 'Navegação', links: ['Beats', 'Discografia', 'Eventos', 'Upload', 'Contato'] },
            { title: 'Legal', links: ['Termos de Uso', 'Política de Privacidade', 'Licenças', 'LGPD'] },
            { title: 'Contato', links: ['contato@dumundo.com', 'São Paulo, Brasil', 'Booking', 'Imprensa'] },
          ].map(col => (
            <div key={col.title}>
              <div className="d-footer-col-title">{col.title}</div>
              <ul className="d-footer-links">
                {col.links.map(l => (
                  <li key={l}>
                    <a href="#" onClick={e => e.preventDefault()}>{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="d-footer-bottom">
          <span>© 2025 DUMUNDO. Todos os direitos reservados.</span>
          <span>Feito com ♥ no Brasil</span>
        </div>
      </footer>

      {/* ── Sticky Audio Player ── */}
      <div className={`d-player${currentBeat ? ' visible' : ''}`}>
        {/* Track info */}
        <div className="d-player-info">
          <div className="d-player-thumb">🎵</div>
          <div>
            <div className="d-player-track-name">{currentBeat?.name ?? '–'}</div>
            <div className="d-player-track-meta">
              {currentBeat ? `${currentBeat.genre} · ${currentBeat.bpm} BPM` : ''}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="d-player-controls">
          <div className="d-player-btns">
            <button className="d-player-btn" onClick={handlePrev} title="Anterior">⏮</button>
            <button
              className="d-player-btn d-player-play"
              onClick={() => currentBeat && setIsPlaying(p => !p)}
              title={isPlaying ? 'Pausar' : 'Reproduzir'}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button className="d-player-btn" onClick={handleNext} title="Próximo">⏭</button>
          </div>
          <div className="d-player-progress">
            <span className="d-player-time">{formatTime(progress)}</span>
            <div className="d-progress-track" onClick={handleProgressClick}>
              <div className="d-progress-fill" style={{width:`${progress}%`}} />
            </div>
            <span className="d-player-time">3:30</span>
          </div>
        </div>

        {/* Volume */}
        <div className="d-player-volume">
          <span
            className="d-volume-icon"
            onClick={() => setVolume(v => v > 0 ? 0 : 75)}
          >
            {volume === 0 ? '🔇' : volume < 40 ? '🔉' : '🔊'}
          </span>
          <input
            type="range"
            className="d-range"
            min={0}
            max={100}
            value={volume}
            style={{width:'90px'}}
            onChange={e => setVolume(Number(e.target.value))}
          />
          <span className="d-player-time" style={{width:'30px',textAlign:'right'}}>{volume}%</span>
        </div>
      </div>

      {/* ── Login/Register Modal ── */}
      <div className={`d-modal-backdrop${modalOpen ? ' open' : ''}`} onClick={e => { if (e.target === e.currentTarget) setModalOpen(false) }}>
        <div className="d-modal">
          <button className="d-modal-close" onClick={() => setModalOpen(false)}>✕</button>
          <div className="d-modal-logo d-display">DUMUNDO</div>
          <div className="d-tabs">
            <button className={`d-tab${modalTab === 'login' ? ' active' : ''}`} onClick={() => setModalTab('login')}>
              Entrar
            </button>
            <button className={`d-tab${modalTab === 'register' ? ' active' : ''}`} onClick={() => setModalTab('register')}>
              Cadastrar
            </button>
          </div>

          {modalTab === 'login' ? (
            <form onSubmit={e => { e.preventDefault(); setModalOpen(false); showToast('✓ Login realizado!') }}>
              <div className="d-form-group">
                <label className="d-label">E-mail</label>
                <input type="email" className="d-input" placeholder="seu@email.com" required />
              </div>
              <div className="d-form-group">
                <label className="d-label">Senha</label>
                <input type="password" className="d-input" placeholder="••••••••" required />
              </div>
              <a href="#" style={{display:'block',textAlign:'right',fontSize:'0.75rem',color:'var(--gold)',marginBottom:'20px',textDecoration:'none'}}
                onClick={e => e.preventDefault()}>
                Esqueceu a senha?
              </a>
              <button type="submit" className="d-btn d-btn-gold" style={{width:'100%',justifyContent:'center',padding:'14px'}}>
                Entrar
              </button>
            </form>
          ) : (
            <form onSubmit={e => { e.preventDefault(); setModalOpen(false); showToast('✓ Conta criada! Bem-vindo(a)!') }}>
              <div className="d-form-group">
                <label className="d-label">Nome Artístico</label>
                <input className="d-input" placeholder="Como você se apresenta?" required />
              </div>
              <div className="d-form-group">
                <label className="d-label">E-mail</label>
                <input type="email" className="d-input" placeholder="seu@email.com" required />
              </div>
              <div className="d-form-group">
                <label className="d-label">Senha</label>
                <input type="password" className="d-input" placeholder="Mínimo 8 caracteres" required />
              </div>
              <div className="d-form-group">
                <label className="d-label">Confirmar Senha</label>
                <input type="password" className="d-input" placeholder="Repita a senha" required />
              </div>
              <button type="submit" className="d-btn d-btn-gold" style={{width:'100%',justifyContent:'center',padding:'14px'}}>
                Criar Conta Grátis
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ── Toasts ── */}
      <div className="d-toasts">
        {toasts.map(t => (
          <div key={t.id} className={`d-toast${t.exiting ? ' exiting' : ''}`}>
            {t.message}
          </div>
        ))}
      </div>

      {/* Apply body class */}
      <BodyClassSetter />
    </>
  )
}

function BodyClassSetter() {
  useEffect(() => {
    document.body.classList.add('dumundo')
    return () => document.body.classList.remove('dumundo')
  }, [])
  return null
}
