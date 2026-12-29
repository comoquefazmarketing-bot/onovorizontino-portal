'use client';
import React from 'react';
import Link from 'next/link';
import { JORNALISTA_RESPONSAVEL as JR } from '@/data/expediente';

export default function Footer() {
  return (
    <footer className="bg-black border-t-4 border-yellow-500 pt-16 pb-8 px-6 mt-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 items-start text-center md:text-left">
        <div>
          <h3 className="text-yellow-500 font-black italic text-3xl uppercase leading-none">O Novorizontino</h3>
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-2">A Voz do Tigre do Vale</p>
          <p className="text-zinc-400 text-xs mt-4 leading-relaxed">
            Jornalismo digital independente dedicado ao FURIA Novorizontino (antigo Grêmio Novorizontino). Fundado em 2021.
            <br />CNPJ 43.945.464/0001-83
          </p>
          <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-0 md:gap-y-2 mt-5">
            <Link href="/novorizontino" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Novorizontino
            </Link>
            <Link href="/novo-horizonte" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Como chegar em Novo Horizonte
            </Link>
            <Link href="/sobre" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Sobre
            </Link>
            <Link href="/expediente-portal-o-novorizontino" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Expediente
            </Link>
            <Link href="/anuncie" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Anuncie
            </Link>
            <Link href="/politica-editorial" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Política editorial
            </Link>
            <Link href="/correcoes" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Correções
            </Link>
            <Link href="/assunto" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Assuntos
            </Link>
            <Link href="/busca" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Buscar
            </Link>
            <Link href="/politica-de-privacidade" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Privacidade
            </Link>
            <Link href="/termos-de-uso" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Termos de Uso
            </Link>
            <Link href="/creditos-e-direitos-de-imagem" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest transition-colors">
              Créditos e imagens
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <p className="text-white font-black italic uppercase mb-4">Anuncie no Portal</p>
          <a
            href="https://wa.me/5517988031679"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#128C7E] text-white px-8 py-4 rounded-full font-black flex items-center gap-3 transition-all transform hover:scale-105 shadow-lg"
          >
            <span>WHATSAPP: (17) 98803-1679</span>
          </a>
          <a href="mailto:comoquefazmarketing@gmail.com" className="inline-flex min-h-11 items-center text-zinc-400 hover:text-yellow-500 text-xs md:min-h-0 md:text-[9px] font-black uppercase tracking-widest mt-4 transition-colors">
            comoquefazmarketing@gmail.com
          </a>
        </div>

        <div className="md:text-right">
          <Link href="/autor/felipe-makarios" className="text-yellow-500 font-black italic text-lg uppercase leading-none hover:text-white">Felipe Makarios</Link>
          <p className="text-zinc-500 text-[9px] font-bold uppercase tracking-widest mt-1">Jornalista responsável · Founder</p>
          <p className="text-zinc-500 text-[9px] font-bold uppercase tracking-widest mt-1">Registro Profissional MTE {JR.registro}</p>
          <p className="text-zinc-600 text-[8px] mt-4 uppercase tracking-tighter">© {new Date().getFullYear()} Portal O Novorizontino</p>
          <p className="text-zinc-700 text-[8px] uppercase tracking-tighter mt-1">Novo Horizonte, SP — Brasil</p>
        </div>
      </div>
      <p className="max-w-4xl mx-auto mt-12 pt-6 border-t border-white/5 text-center text-zinc-600 text-[10px] leading-relaxed">
        Portal independente da torcida, sem vínculo oficial com o clube ou com a FURIA. Nomes, escudos e marcas do FURIA Novorizontino, da FURIA e dos demais clubes pertencem aos seus titulares e aparecem só para fins informativos. Fotos, artes e vídeos de terceiros são creditados aos seus autores.{' '}
        <Link href="/creditos-e-direitos-de-imagem" className="text-zinc-400 underline hover:text-yellow-500">Créditos, direitos de imagem e pedidos de retirada</Link>.
      </p>
    </footer>
  );
}
