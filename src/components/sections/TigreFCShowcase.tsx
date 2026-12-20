'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CarrosselCards from '@/components/tigre-fc/pre-temporada/CarrosselCards';

const ESCALACAO_IMG = '/tigre-fc/novorizontino-furia.webp';
const LOGO_TIGRE    = '/img/tigre-fc-logo-128.webp';

export default function TigreFCShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible]   = useState(false);
  const [count,   setCount]     = useState(0);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let n = 0;
    const iv = setInterval(() => { n++; setCount(n); if (n >= 10) clearInterval(iv); }, 100);
    return () => clearInterval(iv);
  }, [visible]);

  return (
    <section ref={ref} style={{ position:'relative', overflow:'hidden', background:'#030303' }}>

      <style>{`
        @keyframes sc-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes sc-glow    { 0%,100%{opacity:.5} 50%{opacity:1} }
        @keyframes sc-up      { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes sc-card-in { from{opacity:0;transform:scale(.9) rotateY(-12deg)} to{opacity:1;transform:scale(1) rotateY(0)} }
        @keyframes sc-float   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes sc-dot     { 0%,100%{opacity:1} 50%{opacity:.2} }
        @keyframes sc-shine   { 0%,74%{transform:translateX(-130%)} 90%,100%{transform:translateX(130%)} }
        @keyframes sc-badge   { 0%,100%{box-shadow:0 0 0 0 rgba(245,196,0,0)} 50%{box-shadow:0 0 0 6px rgba(245,196,0,.2)} }
        .sc-step:hover { background:rgba(245,196,0,.08)!important; border-color:rgba(245,196,0,.3)!important; }
        .sc-step { transition:all .2s; }
        .sc-btn:hover { transform:translateY(-2px); box-shadow:0 0 36px rgba(245,196,0,.5)!important; }
        .sc-btn { transition:all .2s; }
        .sc-dot-btn:hover { background:#F5C400!important; transform:scale(1.2); }
        .sc-dot-btn { transition:all .2s; }
        .sc-nav:hover { background:rgba(245,196,0,.15)!important; color:#F5C400!important; }
        .sc-nav { transition:all .2s; }
      `}</style>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <div style={{ position:'relative', minHeight:640 }}>

        {/* Fundo escuro base */}
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 130% 90% at 60% 55%, #0a1a0a 0%, #040d04 45%, #030303 100%)' }} />
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 60% 70% at 50% 50%, transparent 30%, #030303 100%)' }} />

        <div className="sc-hero-grid" style={{ position:'relative', zIndex:2, maxWidth:1240, margin:'0 auto', padding:'48px 24px 56px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:40, alignItems:'center' }}>

          {/* ── COLUNA ESQUERDA ─────────────────────────────────────────── */}
          <div style={{ opacity:visible?1:0, animation:visible?'sc-up .7s ease both':'none' }}>

            {/* Badge */}
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(245,196,0,.07)', border:'1px solid rgba(245,196,0,.2)', borderRadius:8, padding:'5px 14px', marginBottom:20 }}>
              <img src={LOGO_TIGRE} style={{ width:16, height:16, objectFit:'contain' }} alt="" />
              <span style={{ fontSize:9, fontWeight:900, color:'#F5C400', textTransform:'uppercase', letterSpacing:3 }}>TIGRE FC · TEMPORADA 2027</span>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#4ade80', animation:'sc-dot 1.2s ease infinite' }} />
            </div>

            {/* Headline */}
            <h2 style={{ fontSize:'clamp(44px,6.5vw,76px)', fontWeight:900, fontStyle:'italic', textTransform:'uppercase', lineHeight:.9, margin:'0 0 6px', letterSpacing:-2 }}>
              <span style={{ display:'block', color:'#fff' }}>VOCÊ</span>{' '}
              <span style={{ display:'block', color:'#fff' }}>COMANDA</span>{' '}
              <span style={{ display:'block', background:'linear-gradient(90deg,#F5C400,#fff8a0,#F5C400)', backgroundSize:'200% auto', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', animation:'sc-shimmer 2.5s linear infinite' }}>O TIGRE</span>
            </h2>

            <p style={{ fontSize:13, color:'#777', lineHeight:1.8, margin:'22px 0 30px', maxWidth:440 }}>
              Torcer não é suficiente. <strong style={{ color:'#fff' }}>Escale seus 11, escolha seu capitão e aposte no herói</strong> — dispute rodada a rodada com a torcida do campeão da Série B. Em 2027, o jogo continua no Paulistão e na Série A.
            </p>

            {/* Steps */}
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:32 }}>
              {[
                { n:'01', l:'MONTE SUA ESCALAÇÃO', s:'Escolha os 11 entre os jogadores do FURIA Novorizontino', c:'#F5C400' },
                { n:'02', l:'MARQUE PONTOS',        s:'Gols, assistências, capitão e herói valem pontos',  c:'#60a5fa' },
                { n:'03', l:'SUBA NO RANKING',      s:'Dispute rodada a rodada com os melhores torcedores', c:'#4ade80' },
              ].map((s,i) => (
                <div key={i} className="sc-step" style={{ display:'flex', gap:14, alignItems:'center', padding:'10px 12px', borderRadius:10, border:'1px solid transparent', opacity:visible?1:0, animation:visible?`sc-up .6s ease ${300+i*100}ms both`:'none' }}>
                  <div style={{ width:32, height:32, borderRadius:8, background:`${s.c}12`, border:`1px solid ${s.c}35`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <span style={{ fontSize:9, fontWeight:900, color:s.c }}>{s.n}</span>
                  </div>
                  <div>
                    <div style={{ fontSize:11, fontWeight:900, color:'#fff', textTransform:'uppercase', letterSpacing:1 }}>{s.l}</div>
                    <div style={{ fontSize:11, color:'#555', marginTop:2 }}>{s.s}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:28 }}>
              <Link href="/tigre-fc" className="sc-btn" style={{ display:'inline-flex', alignItems:'center', gap:8, background:'linear-gradient(135deg,#F5C400,#d4a800)', color:'#111', fontWeight:900, fontSize:12, padding:'14px 28px', borderRadius:10, textDecoration:'none', textTransform:'uppercase', letterSpacing:2, boxShadow:'0 0 28px rgba(245,196,0,.3)' }}>
                ⚡ MONTAR TIME DOS SONHOS
              </Link>
              <Link href="/tigre-fc#mercado" className="sc-btn" style={{ display:'inline-flex', alignItems:'center', gap:8, background:'transparent', color:'#F5C400', fontWeight:900, fontSize:12, padding:'14px 24px', borderRadius:10, textDecoration:'none', textTransform:'uppercase', letterSpacing:2, border:'1px solid rgba(245,196,0,.25)' }}>
                🗳️ PEDIR REFORÇO
              </Link>
            </div>

            {/* Social proof */}
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ display:'flex' }}>
                {['#F5C400','#60a5fa','#4ade80','#f87171'].map((c,i) => (
                  <div key={i} style={{ width:28, height:28, borderRadius:'50%', background:`${c}25`, border:`2px solid ${c}`, marginLeft:i>0?-8:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12 }}>🐯</div>
                ))}
              </div>
              <span style={{ fontSize:12, color:'#555' }}><strong style={{ color:'#fff' }}>Pré-temporada aberta</strong> · monte o seu e compartilhe</span>
            </div>
          </div>

          {/* ── COLUNA DIREITA ───────────────────────────────────────────── */}
          <div className="sc-direita" style={{ position:'relative', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:20, minWidth:0, opacity:visible?1:0, animation:visible?'sc-up .8s ease .2s both':'none' }}>

            {/* Imagem da escalação */}
            <div className="sc-escalacao" style={{ position:'relative', width:'62%', maxWidth:380, flexShrink:0 }}>
              <img
                src={ESCALACAO_IMG}
                alt="Escalação Tigre FC 4-2-3-1"
                style={{ width:'100%', height:'auto', objectFit:'contain', filter:'drop-shadow(0 0 40px rgba(74,222,128,.15))' }}
              />
              {/* Glow verde sob a imagem */}
              <div style={{ position:'absolute', bottom:-20, left:'10%', right:'10%', height:40, background:'radial-gradient(ellipse, rgba(74,222,128,.2), transparent 70%)', filter:'blur(10px)' }} />
            </div>

            {/* Cards do elenco girando, como a vitrine de um game */}
            <div style={{ width:'100%' }}>
              <CarrosselCards />
            </div>
          </div>
        </div>
      </div>

      {/* ── STATS BAR ──────────────────────────────────────────────────────── */}
      <div style={{ background:'#070707', borderTop:'1px solid #111', borderBottom:'1px solid #111' }}>
        <div className="sc-stats" style={{ maxWidth:1240, margin:'0 auto', padding:'18px 24px', display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:0 }}>
          {[
            { v:'🏆',   l:'Campeão Série B 2026',  c:'#F5C400' },
            { v:'A',    l:'Série A 2027',          c:'#60a5fa' },
            { v:'JAN',  l:'Nova temporada no Paulistão', c:'#4ade80' },
            { v:'GRÁTIS', l:'Para jogar',          c:'#f87171' },
          ].map((s,i) => (
            <div key={i} style={{ textAlign:'center', padding:'10px 0', borderRight:i<3?'1px solid #111':'none' }}>
              <div style={{ fontSize:26, fontWeight:900, color:s.c, lineHeight:1, fontStyle:'italic' }}>{s.v}</div>
              <div style={{ fontSize:9, color:'#444', fontWeight:700, textTransform:'uppercase', letterSpacing:1.5, marginTop:4 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width:768px) {
          .sc-hero-grid { grid-template-columns:1fr!important; }
          .sc-stats      { grid-template-columns:repeat(2,1fr)!important; row-gap:16px!important; }
          .sc-escalacao  { width:80%!important; max-width:340px; }
        }
      `}</style>
    </section>
  );
}
