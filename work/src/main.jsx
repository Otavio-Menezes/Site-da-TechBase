import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Bolt, Clapperboard, Layers3, Menu, Move3D, Radio, X } from 'lucide-react';
import './style.css';

const photos = [
  { src: './assets/plenaria.webp', alt: 'Plenária principal com painéis de LED e telas suspensas.' },
  { src: './assets/palco.webp', alt: 'Palco de shows do Festival Parental.' },
  { src: './assets/techbase.webp', alt: 'Registro da produção técnica do Festival Parental.' },
  { src: './assets/palco.webp', alt: 'Outro ângulo do palco de shows do Festival Parental.' },
];
const services = [
  { icon: Layers3, title: 'Produção técnica', text: 'Planejamento, visita técnica, definição de estrutura, cronograma de montagem e coordenação de fornecedores.' },
  { icon: AudioLines, title: 'Audiovisual', text: 'Sonorização, iluminação, painéis de LED e projeção dimensionados para o espaço, o público e a programação.' },
  { icon: Radio, title: 'Operação ao vivo', text: 'Coordenação de palco e house técnica, ensaios, operação de conteúdo, transmissão ao vivo e soluções de tradução conforme o projeto.' },
  { icon: Bolt, title: 'Distribuição elétrica', text: 'Planejamento de carga e coordenação da distribuição de energia para palcos, painéis de LED, iluminação e áreas técnicas.' },
];
const process = [
  ['01', 'Entendemos o evento', 'Alinhamos formato, programação, local, público e necessidades com a sua equipe.'],
  ['02', 'Planejamos e coordenamos', 'Definimos o escopo técnico, alinhamos fornecedores e montamos o cronograma de montagem, testes e ensaios.'],
  ['03', 'Assumimos a operação', 'Coordenamos as equipes técnicas no local, acompanhamos a programação e organizamos a desmontagem.'],
];

function useDepthMotion() {
  const frame = useRef(0);
  const motionFrame = useRef(0);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduced) return;
    const parallaxLayers = [...document.querySelectorAll('[data-parallax]')];
    const hero = document.querySelector('.hero');
    let activeCard = null;
    let orientationBase = null;
    let pendingMotion = null;
    const update = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        for (const layer of parallaxLayers) {
          const rect = layer.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > innerHeight + 120) continue;
          const offset = rect.top + rect.height / 2 - innerHeight / 2;
          const depth = Math.max(-26, Math.min(26, offset * -0.035));
          layer.style.setProperty('--parallax-y', `${depth.toFixed(1)}px`);
        }
      });
    };
    const pointer = (event) => {
      if (finePointer) {
        const card = event.target instanceof Element ? event.target.closest('.tilt-card') : null;
        if (activeCard && activeCard !== card) {
          activeCard.style.removeProperty('--mouse-tilt-x');
          activeCard.style.removeProperty('--mouse-tilt-y');
        }
        activeCard = card;
        if (card) {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty('--mouse-tilt-x', `${(x * 12).toFixed(2)}deg`);
          card.style.setProperty('--mouse-tilt-y', `${(-y * 10).toFixed(2)}deg`);
        }
      }
      if (hero && (finePointer || event.pointerType === 'touch')) {
        const rect = hero.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
        const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
        pendingMotion = { x, y };
        cancelAnimationFrame(motionFrame.current);
        motionFrame.current = requestAnimationFrame(() => applyHeroMotion(pendingMotion.x, pendingMotion.y));
      }
    };
    const clamp = value => Math.max(-1, Math.min(1, value));
    function applyHeroMotion(x, y) {
      if (!hero) return;
      hero.style.setProperty('--hero-mouse-x', `${(x * 18).toFixed(1)}px`);
      hero.style.setProperty('--hero-mouse-y', `${(y * 13).toFixed(1)}px`);
      hero.style.setProperty('--hero-stage-x', `${(-x * 13).toFixed(1)}px`);
      hero.style.setProperty('--hero-stage-y', `${(-y * 9).toFixed(1)}px`);
      hero.style.setProperty('--hero-rotate-x', `${(y * 4).toFixed(2)}deg`);
      hero.style.setProperty('--hero-rotate-y', `${(-x * 5).toFixed(2)}deg`);
    }
    const orientation = event => {
      if (event.beta == null || event.gamma == null) return;
      if (!orientationBase) orientationBase = { beta: event.beta, gamma: event.gamma };
      const x = clamp((event.gamma - orientationBase.gamma) / 24);
      const y = clamp((event.beta - orientationBase.beta) / 24);
      cancelAnimationFrame(motionFrame.current);
      motionFrame.current = requestAnimationFrame(() => applyHeroMotion(x, y));
    };
    const resetHeroMotion = () => { if (finePointer) applyHeroMotion(0, 0); };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update, { passive: true });
    addEventListener('pointermove', pointer, { passive: true });
    addEventListener('deviceorientation', orientation, { passive: true });
    hero?.addEventListener('pointerleave', resetHeroMotion);
    update();
    return () => { cancelAnimationFrame(frame.current); cancelAnimationFrame(motionFrame.current); removeEventListener('scroll', update); removeEventListener('resize', update); removeEventListener('pointermove', pointer); removeEventListener('deviceorientation', orientation); hero?.removeEventListener('pointerleave', resetHeroMotion); };
  }, []);
}

function Eyebrow({ children }) { return <p className="eyebrow">{children}</p>; }
function ArrowLink({ href, children, className = '' }) { return <a className={`arrow-link ${className}`} href={href}>{children}<ArrowRight size={17} aria-hidden="true" /></a>; }

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('inicio');
  useEffect(() => {
    const ids = ['inicio', 'solucoes', 'projetos', 'processo', 'contato'];
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { threshold: [0.25, 0.55] });
    ids.map(id => document.getElementById(id)).filter(Boolean).forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return <header className="site-header">
    <div className="wrap header-inner">
      <a className="brand" href="#inicio" aria-label="TechBase Production, início"><img src="./assets/techbase.webp" alt="TechBase Production" /></a>
      <button className="menu-toggle" type="button" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? 'navigation is-open' : 'navigation'} aria-label="Navegação principal">
        {[
          ['inicio', 'Início'], ['solucoes', 'Soluções'], ['projetos', 'Projetos'], ['processo', 'Como trabalhamos'], ['contato', 'Contato'],
        ].map(([id, label], index) => <a key={id} className={`nav-link${active === id ? ' is-active' : ''}`} href={`#${id}`} onClick={() => setOpen(false)}><span>{String(index + 1).padStart(2, '0')}</span>{label}</a>)}
        <a className="button button-small" href="#contato" onClick={() => setOpen(false)}>Solicitar proposta <ArrowRight size={16} /></a>
      </nav>
    </div>
  </header>;
}

function Hero() {
  const [motionPrompt, setMotionPrompt] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(false);
  useEffect(() => {
    setMotionPrompt(typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function');
  }, []);
  async function enableDeviceMotion() {
    try {
      const result = await DeviceOrientationEvent.requestPermission();
      setMotionEnabled(result === 'granted');
    } catch { setMotionEnabled(false); }
  }
  return <>
    <section className="hero" id="inicio">
      <div className="hero-photo depth-photo" data-parallax><img src="./assets/palco.webp" alt="Palco e estrutura audiovisual em um evento TechBase" fetchPriority="high" /></div>
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-stage" data-parallax aria-hidden="true"><div className="hero-stage-orbit" /><div className="hero-stage-frame" /><figure><img src="./assets/plenaria.webp" alt="" /><figcaption><span>FESTIVAL PARENTAL 2026</span><b>PRODUÇÃO EM CAMADAS · 01/04</b></figcaption></figure><span className="hero-stage-stamp">TB<span>/</span>26</span></div>
      <div className="wrap hero-content">
        <div className="hero-copy"><Eyebrow>Produção técnica de eventos</Eyebrow><h1>Seu evento.<br /><span>Nossa entrega.</span></h1>
          <p>A TechBase assume a produção técnica do seu evento, do planejamento à desmontagem. Coordenamos equipe, fornecedores e infraestrutura em um só ponto de contato para você focar no público e na programação.</p>
          <div className="hero-actions"><a className="button" href="#contato">Pedir orçamento <ArrowRight size={18} /></a><a className="quiet-link" href="#projetos">Veja nossa entrega <ArrowDown size={16} /></a></div>
        </div>
        <div className="hero-index"><span>01 / 05</span><i /></div>
      </div>
      {motionPrompt && !motionEnabled && <button className="motion-control" type="button" onClick={enableDeviceMotion}><Move3D size={15} />Ativar movimento do aparelho</button>}
      {(!motionPrompt || motionEnabled) && <span className="motion-hint"><Move3D size={14} /> Incline o aparelho para explorar</span>}
      <div className="wrap hero-caption"><span>Festival Parental 2026</span><span>Transamerica Expo Center · São Paulo</span></div>
    </section>
    <div className="formats"><div className="wrap formats-inner">{['Congressos', 'Eventos corporativos', 'Feiras e ativações', 'Shows'].map(item => <span key={item}>{item}</span>)}</div></div>
  </>;
}

function Solutions() {
  return <section className="section solutions" id="solucoes"><div className="wrap">
    <div className="section-heading"><div><Eyebrow>Soluções</Eyebrow><h2>A estrutura e a equipe<br />que seu evento precisa.</h2></div><p>Atendemos agências, produtoras e empresas que precisam de uma operação técnica completa ou de profissionais e serviços para um projeto já em andamento.</p></div>
    <div className="engagement-grid">
      <article className="engagement tilt-card"><span className="card-number">01 / PRODUÇÃO</span><h3>Produção técnica completa</h3><p>Assumimos a parte técnica do projeto. Planejamos a montagem, integramos fornecedores e coordenamos equipes, ensaios, operação e desmontagem.</p><ArrowLink href="#contato">Pedir proposta completa</ArrowLink><span className="engagement-orbit" aria-hidden="true" /></article>
      <article className="engagement engagement-alt tilt-card"><span className="card-number">02 / EQUIPE</span><h3>Equipe e serviços pontuais</h3><p>Já tem estrutura ou fornecedor? Reforce sua operação com produtores técnicos, coordenadores, operadores de áudio, vídeo e luz, ou contrate um serviço específico.</p><ArrowLink href="#contato">Pedir equipe ou serviço</ArrowLink><span className="engagement-orbit" aria-hidden="true" /></article>
    </div>
    <div className="service-grid">{services.map(({ icon: Icon, title, text }, index) => <article className="service tilt-card" key={title}><div className="service-top"><span>0{index + 1}</span><Icon size={21} strokeWidth={1.5} /></div><div><h3>{title}</h3><p>{text}</p></div><span className="service-edge" aria-hidden="true" /></article>)}</div>
  </div></section>;
}

function Project({ onGallery }) {
  return <section className="project section" id="projetos"><div className="wrap">
    <div className="section-label"><Eyebrow>Projeto em destaque</Eyebrow><span>01 — 04 AMBIENTES</span></div>
    <div className="project-grid">
      <button className="project-image tilt-card" onClick={onGallery} type="button" aria-label="Abrir galeria do Festival Parental 2026"><span className="image-grid" aria-hidden="true" /><img className="depth-photo" data-parallax src="./assets/plenaria.webp" alt="Vista da plenária do Festival Parental com painel de LED e telas suspensas" /><span className="image-caption">Transamerica Expo Center <b>·</b> São Paulo</span><span className="image-action">Ver galeria <ArrowRight size={17} /></span></button>
      <div className="project-copy"><Eyebrow>Transamerica Expo Center · São Paulo</Eyebrow><h2>Festival<br /><span>Parental 2026.</span></h2><p>A TechBase conduziu a produção técnica de quatro ambientes, incluindo plenária principal, salas de conteúdo e palco de shows. A produção geral ficou com Jandira e a JASS Produções, responsáveis por estandes, mobiliário, credenciamento, equipe de apoio e alimentação.</p>
        <dl className="stats">{[['Quase 3 mil', 'pessoas no festival'], ['4', 'dias de evento'], ['30+', 'profissionais na entrega']].map(([value, label]) => <div className="stat tilt-card" key={label}><dt>{value}</dt><dd>{label}</dd></div>)}</dl>
      </div>
    </div>
  </div></section>;
}

function Process() {
  return <section className="section process" id="processo"><div className="wrap">
    <div className="section-heading process-heading"><div><Eyebrow>Como trabalhamos</Eyebrow><h2>Do briefing à desmontagem.</h2></div><p>Uma sequência clara, uma equipe alinhada e controle técnico de ponta a ponta.</p></div>
    <ol className="steps">{process.map(([number, title, text]) => <li className="step tilt-card" key={number}><span className="step-number">{number}</span><div className="step-body"><span className="step-marker" /><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
  </div></section>;
}

function Contact() {
  const [sent, setSent] = useState(false);
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const fields = [['nome', 'Nome'], ['empresa', 'Empresa'], ['data', 'Data prevista'], ['cidade', 'Cidade'], ['tipo', 'Tipo de contratação'], ['publico', 'Público estimado'], ['detalhes', 'Sobre o evento']];
    const lines = ['Olá! Gostaria de conversar sobre a produção técnica de um evento.'];
    fields.forEach(([key, label]) => { const value = String(data.get(key) || '').trim(); if (value) lines.push(`${label}: ${value}`); });
    window.open(`https://wa.me/5511961627242?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    setSent(true);
  }
  return <section className="contact section" id="contato"><div className="wrap contact-grid">
    <div className="contact-copy"><Eyebrow>Solicite uma proposta</Eyebrow><h2>Vamos falar do seu<br />próximo evento?</h2><p>Conte o que você já tem definido. A partir dessas informações, conversamos sobre o escopo e a estrutura para o seu evento.</p><span className="service-area">Atendimento em todo o Brasil</span>
      <address><a href="https://wa.me/5511961627242" target="_blank" rel="noreferrer"><span>WhatsApp</span><b>(11) 96162-7242</b><ArrowRight size={18} /></a><a href="mailto:thiago@techbasepro.com.br"><span>E-mail</span><b>thiago@techbasepro.com.br</b><ArrowUpRight size={18} /></a></address>
    </div>
    <form className="briefing tilt-card" onSubmit={submit}><div className="form-heading"><div><span>UM PRIMEIRO PASSO</span><h3>Vamos conversar<span>.</span></h3></div><Clapperboard size={22} /></div>
      <div className="fields"><label>Seu nome<input name="nome" autoComplete="name" placeholder="Como podemos chamar você?" required /></label><label>Empresa<input name="empresa" autoComplete="organization" placeholder="Nome da empresa" /></label><label>Data prevista<input name="data" type="date" /></label><label>Cidade do evento<input name="cidade" autoComplete="address-level2" placeholder="Cidade / estado" /></label><label>Tipo de contratação<select name="tipo" defaultValue=""><option value="">Selecione se já souber</option><option>Produção técnica completa</option><option>Equipe ou serviço pontual</option></select></label><label>Público estimado<input name="publico" type="number" min="0" placeholder="Ex.: 1200" /></label></div>
      <label className="details-field">Conte sobre o evento<textarea name="detalhes" rows="3" placeholder="Formato do evento e o que você precisa na parte técnica." /></label>
      <button className="button submit-button" type="submit">{sent ? 'Briefing preparado' : 'Abrir conversa no WhatsApp'} <ArrowRight size={18} /></button><p className="form-help">Abrimos o WhatsApp com o briefing preenchido para você revisar e enviar.</p>
    </form>
  </div></section>;
}

function Gallery({ index, setIndex, close }) {
  useEffect(() => { const key = e => { if (e.key === 'ArrowRight') setIndex(n => (n + 1) % photos.length); if (e.key === 'ArrowLeft') setIndex(n => (n + photos.length - 1) % photos.length); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [setIndex]);
  return <div className="gallery-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) close(); }}><div className="gallery-dialog" role="dialog" aria-modal="true" aria-label="Galeria Festival Parental 2026"><div className="gallery-title"><span>TECHBASE / FESTIVAL PARENTAL 2026</span><button onClick={close} aria-label="Fechar galeria"><X /></button></div><img src={photos[index].src} alt={photos[index].alt} /><div className="gallery-controls"><p>{photos[index].alt}</p><div><button onClick={() => setIndex(n => (n + photos.length - 1) % photos.length)} aria-label="Foto anterior"><ArrowLeft /></button><span>{String(index + 1).padStart(2, '0')} / 04</span><button onClick={() => setIndex(n => (n + 1) % photos.length)} aria-label="Próxima foto"><ArrowRight /></button></div></div></div></div>;
}

function App() {
  useDepthMotion();
  const [gallery, setGallery] = useState(false);
  const [photo, setPhoto] = useState(0);
  return <div className="app-shell min-h-screen"><div className="ambient ambient-one" /><div className="ambient ambient-two" /><a className="skip-link" href="#principal">Ir para o conteúdo</a><Header /><main id="principal" className="relative"><Hero /><Solutions /><Project onGallery={() => { setPhoto(0); setGallery(true); }} /><Process /><Contact /></main>
    <footer className="footer"><div className="wrap footer-inner"><a className="brand" href="#inicio" aria-label="Voltar para o início"><img src="./assets/techbase.webp" alt="TechBase Production" /></a><small>© 2026 TechBase Production</small><a className="back-top" href="#inicio">Voltar ao topo <span>↑</span></a></div></footer>
    {gallery && <Gallery index={photo} setIndex={setPhoto} close={() => setGallery(false)} />}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
