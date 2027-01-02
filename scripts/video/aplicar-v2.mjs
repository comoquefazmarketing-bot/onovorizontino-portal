// Cria gerar-shorts-v2.mjs a partir do gerar-shorts.mjs atual (o original não é alterado).
import fs from 'fs';
let s = fs.readFileSync('gerar-shorts.mjs', 'utf8');
const troca = (de, para) => { if (!s.includes(de)) throw new Error('Trecho não encontrado: ' + de); s = s.replace(de, para); };
troca("import fs from 'fs';", "import fs from 'fs';\nimport { gerarAudioTTSv2, renderizarVideoV2 } from './motor-video-v2.mjs';");
troca('await gerarAudioTTS(roteiro.script_tts, mp3);', 'await gerarAudioTTSv2(roteiro.script_tts, mp3);');
troca('await renderizarVideo(completa, roteiro, mp3, mp4);', "await renderizarVideoV2(completa, roteiro, mp3, mp4, { formato: 'vertical' });");
troca('  "caption_social": "', '  "cenas": ["4 descrições curtas em inglês de ilustrações genéricas ligadas a cada trecho do roteiro (estádio, bola, gramado, torcida vista de costas, mapa, troféu, cidade do interior), sem pessoas identificáveis, sem jogadores reais, sem texto"],\n  "caption_social": "');
troca('console.log("TESTE ok: " + mp4)', 'if (process.env.SAIDA) fs.copyFileSync(mp4, process.env.SAIDA); console.log("TESTE ok: " + mp4)');
// Gemini às vezes responde 503 (modelo sobrecarregado): tenta o roteiro 3 vezes antes de pular a matéria.
troca('const roteiro = await gerarRoteiro(completa);', 'let roteiro; for (let t = 1; ; t++) { try { roteiro = await gerarRoteiro(completa); break; } catch (e) { if (t >= 3) throw e; console.log(`-> roteiro falhou (${e.message.slice(0, 80)}), nova tentativa em ${30 * t} s`); await new Promise((r) => setTimeout(r, 30000 * t)); } }');
troca('async function rodar() {', 'async function rodar() {\n  console.log(`\\n===== ${new Date().toISOString()} gerar-shorts-v2 =====`);');
fs.writeFileSync('gerar-shorts-v2.mjs', s);
console.log('gerar-shorts-v2.mjs criado');
