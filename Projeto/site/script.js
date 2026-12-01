'use strict';

// Mesmas categorias e setores do MVP (Projeto/mvp/app.js)
const CATEGORIAS = [
  { nome: 'Projetor / computador', icone: '📽️', setor: 'TI', local: 'Bloco A, Sala 203' },
  { nome: 'Internet / Wi-Fi', icone: '📶', setor: 'TI', local: 'Biblioteca' },
  { nome: 'Sistema acadêmico', icone: '💻', setor: 'TI', local: 'Portal do aluno' },
  { nome: 'Estrutura física', icone: '❄️', setor: 'Infraestrutura', local: 'Bloco B, Sala 105' },
  { nome: 'Limpeza / animais', icone: '🧹', setor: 'Infraestrutura', local: 'Cantina' },
  { nome: 'Documentos e matrícula', icone: '📄', setor: 'Secretaria Acadêmica', local: 'Secretaria' },
  { nome: 'Aulas e professores', icone: '🧑‍🏫', setor: 'Coordenação', local: 'Turma D2' },
];

const ETAPAS = [
  { status: 'aberta', rotulo: '🔴 Aberta', texto: c => `Ocorrência aberta por um estudante em "${c.local}" e encaminhada para ${c.setor}.`, por: 'Estudante' },
  { status: 'em_andamento', rotulo: '🟡 Em andamento', texto: c => `${c.setor} recebeu a ocorrência e iniciou o atendimento.`, por: c => c.setor },
  { status: 'em_andamento', rotulo: '🟡 Em andamento', texto: () => 'Tentativa de marcar como resolvida sem descrever a solução foi bloqueada (RN04).', por: c => c.setor, bloqueio: true },
  { status: 'resolvida', rotulo: '🟢 Resolvida', texto: () => 'Solução aplicada registrada. O estudante foi avisado da atualização.', por: c => c.setor },
];

const $ = s => document.querySelector(s);

// ---------- Menu mobile ----------
const toggle = $('.nav-toggle');
toggle.addEventListener('click', () => {
  const aberto = $('.nav-links').classList.toggle('aberto');
  toggle.setAttribute('aria-expanded', aberto);
});
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => $('.nav-links').classList.remove('aberto')));

// ---------- Animação do celular (hero) ----------
const heroPassos = [
  { status: '🔴 Aberta', cor: 'var(--vermelho)', largura: '15%', msg: 'Encaminhada para TI' },
  { status: '🟡 Em andamento', cor: 'var(--amarelo)', largura: '60%', msg: 'TI: técnico a caminho' },
  { status: '🟢 Resolvida', cor: 'var(--verde)', largura: '100%', msg: 'Solução: roteador substituído' },
];
let heroI = 0;
function animarHero() {
  const p = heroPassos[heroI];
  $('#hero-status').textContent = p.status;
  $('#hero-msg').textContent = p.msg;
  $('#hero-barra').style.width = p.largura;
  $('#hero-barra').style.background = p.cor;
  $('#hero-card').style.borderLeftColor = p.cor;
  heroI = (heroI + 1) % heroPassos.length;
}
animarHero();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(animarHero, 2200);

// ---------- Simulador ----------
let categoria = null;
let etapa = 0;
const hora = (() => { let m = 8 * 60 + 10; return () => { m += 7 + Math.floor(Math.random() * 25); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }; })();

$('#sim-categorias').innerHTML = CATEGORIAS.map((c, i) =>
  `<button class="sim-cat" role="radio" aria-checked="false" data-i="${i}">${c.icone} ${c.nome}</button>`).join('');

function adicionarHistorico(e) {
  const li = document.createElement('li');
  li.className = e.status;
  const por = typeof e.por === 'function' ? e.por(categoria) : e.por;
  li.innerHTML = `<strong>${e.rotulo}</strong> — ${e.texto(categoria)}<small>${por} · hoje, ${hora()}</small>`;
  $('#sim-historico').appendChild(li);
}

function escolher(i) {
  categoria = CATEGORIAS[i];
  etapa = 0;
  document.querySelectorAll('.sim-cat').forEach(b => b.setAttribute('aria-checked', b.dataset.i === String(i)));
  $('#sim-setor').textContent = categoria.setor;
  const destino = $('#sim-destino');
  destino.classList.remove('ativo'); void destino.offsetWidth; destino.classList.add('ativo');
  $('#sim-historico').innerHTML = '';
  $('#sim-regra').textContent = '';
  adicionarHistorico(ETAPAS[0]);
  etapa = 1;
  $('#sim-avancar').disabled = false;
  $('#sim-avancar').textContent = 'Avançar atendimento';
}

function avancar() {
  if (!categoria || etapa >= ETAPAS.length) return;
  const e = ETAPAS[etapa];
  adicionarHistorico(e);
  $('#sim-regra').textContent = e.bloqueio ? '⚠ Regra RN04: só é possível resolver registrando a solução aplicada.' : '';
  etapa++;
  if (etapa >= ETAPAS.length) {
    $('#sim-avancar').disabled = true;
    $('#sim-avancar').textContent = 'Ocorrência resolvida ✔';
  }
}

function reiniciar() {
  categoria = null;
  etapa = 0;
  document.querySelectorAll('.sim-cat').forEach(b => b.setAttribute('aria-checked', 'false'));
  $('#sim-setor').textContent = '—';
  $('#sim-destino').classList.remove('ativo');
  $('#sim-historico').innerHTML = '<li class="vazio">Escolha uma categoria para abrir a ocorrência.</li>';
  $('#sim-regra').textContent = '';
  $('#sim-avancar').disabled = true;
  $('#sim-avancar').textContent = 'Avançar atendimento';
}

$('#sim-categorias').addEventListener('click', e => {
  const b = e.target.closest('.sim-cat');
  if (b) escolher(Number(b.dataset.i));
});
$('#sim-avancar').addEventListener('click', avancar);
$('#sim-reiniciar').addEventListener('click', reiniciar);

// ---------- Galeria ----------
const lightbox = $('#lightbox');
document.querySelectorAll('.galeria figure').forEach(f => f.addEventListener('click', () => {
  $('#lightbox-img').src = f.dataset.img;
  $('#lightbox-img').alt = f.querySelector('img').alt;
  lightbox.showModal();
}));
$('#lightbox-fechar').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });

// ---------- Revelar ao rolar ----------
const alvos = document.querySelectorAll('.card, .passos li, .moscow-col, .regra, .galeria figure, .membro');
if ('IntersectionObserver' in window) {
  const obs = new IntersectionObserver(entradas => entradas.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('visivel'); obs.unobserve(en.target); }
  }), { threshold: .12 });
  alvos.forEach(a => { a.classList.add('revelar'); obs.observe(a); });
}
