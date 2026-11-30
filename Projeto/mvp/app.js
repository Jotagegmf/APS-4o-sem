// Facul Resolve — MVP
// Implementa os requisitos "Must" do MoSCoW: RF01 a RF05, com as regras RN02, RN03 e RN04.
// Dados persistidos no localStorage (protótipo acadêmico, sem servidor).

'use strict';

// ---------- Configuração ----------

const SETORES = {
  ti: 'TI',
  infra: 'Infraestrutura',
  secretaria: 'Secretaria Acadêmica',
  coordenacao: 'Coordenação',
};

// RF03: cada categoria é encaminhada automaticamente a um setor
const CATEGORIAS = [
  { id: 'equipamento', nome: 'Equipamento de sala (projetor, computador)', setor: 'ti' },
  { id: 'internet', nome: 'Internet / Wi-Fi', setor: 'ti' },
  { id: 'sistema', nome: 'Sistema acadêmico', setor: 'ti' },
  { id: 'estrutura', nome: 'Estrutura física (ar-condicionado, iluminação, mobiliário)', setor: 'infra' },
  { id: 'limpeza', nome: 'Limpeza / animais em sala', setor: 'infra' },
  { id: 'documentos', nome: 'Documentos e matrícula', setor: 'secretaria' },
  { id: 'aulas', nome: 'Aulas e professores (falta, horário)', setor: 'coordenacao' },
];

const STATUS = {
  aberta: '🔴 Aberta',
  em_andamento: '🟡 Em andamento',
  resolvida: '🟢 Resolvida',
};

const SENHA_DEMO = '123456';
const USUARIOS_DEMO = [
  { email: 'estudante@udf.edu.br', nome: 'Ana (Estudante)', perfil: 'estudante' },
  { email: 'professor@udf.edu.br', nome: 'Prof. Carlos', perfil: 'professor' },
  { email: 'ti@udf.edu.br', nome: 'Setor de TI', perfil: 'setor', setor: 'ti' },
  { email: 'infra@udf.edu.br', nome: 'Setor de Infraestrutura', perfil: 'setor', setor: 'infra' },
  { email: 'secretaria@udf.edu.br', nome: 'Secretaria Acadêmica', perfil: 'setor', setor: 'secretaria' },
  { email: 'coordenacao@udf.edu.br', nome: 'Coordenação', perfil: 'setor', setor: 'coordenacao' },
  { email: 'admin@udf.edu.br', nome: 'Administração', perfil: 'admin' },
];

// ---------- Armazenamento ----------

const db = {
  ler(chave, padrao) {
    try { return JSON.parse(localStorage.getItem('fr_' + chave)) ?? padrao; }
    catch { return padrao; }
  },
  gravar(chave, valor) { localStorage.setItem('fr_' + chave, JSON.stringify(valor)); },
};

// RQ02: senhas nunca são guardadas em texto puro (hash SHA-256)
async function hash(texto) {
  const dados = new TextEncoder().encode(texto);
  const buf = await crypto.subtle.digest('SHA-256', dados);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function inicializarUsuarios() {
  if (db.ler('usuarios', null)) return;
  const h = await hash(SENHA_DEMO);
  db.gravar('usuarios', USUARIOS_DEMO.map(u => ({ ...u, senhaHash: h })));
}

const ocorrencias = {
  todas: () => db.ler('ocorrencias', []),
  salvar: lista => db.gravar('ocorrencias', lista),
  proximoId() {
    const n = db.ler('seq', 0) + 1;
    db.gravar('seq', n);
    return n;
  },
};

// ---------- Utilidades ----------

const $ = sel => document.querySelector(sel);
const agora = () => new Date().toISOString();
const fmtData = iso => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const nomeCategoria = id => CATEGORIAS.find(c => c.id === id)?.nome ?? id;

function esc(texto) {
  const d = document.createElement('div');
  d.textContent = texto ?? '';
  return d.innerHTML;
}

function lerImagem(arquivo) {
  return new Promise((resolve, reject) => {
    if (!arquivo) return resolve(null);
    const img = new Image();
    const leitor = new FileReader();
    leitor.onload = () => { img.src = leitor.result; };
    leitor.onerror = reject;
    img.onload = () => {
      // reduz a foto para caber no localStorage
      const max = 800;
      const escala = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = img.width * escala;
      canvas.height = img.height * escala;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = reject;
    leitor.readAsDataURL(arquivo);
  });
}

// ---------- Sessão (RF01) ----------

let usuario = null;

function usuarioDaSessao() {
  const email = sessionStorage.getItem('fr_sessao');
  return db.ler('usuarios', []).find(u => u.email === email) ?? null;
}

async function entrar(email, senha) {
  const h = await hash(senha);
  const u = db.ler('usuarios', []).find(x => x.email === email.trim().toLowerCase() && x.senhaHash === h);
  if (!u) return false;
  sessionStorage.setItem('fr_sessao', u.email);
  return true;
}

function sair() {
  sessionStorage.removeItem('fr_sessao');
  usuario = null;
  $('#filtro-status').value = '';
  render();
}

const ehSolicitante = u => u && (u.perfil === 'estudante' || u.perfil === 'professor');
const ehAtendente = u => u && (u.perfil === 'setor' || u.perfil === 'admin');

// ---------- Regras de negócio ----------

// RF02 + RF03 + RN02
function criarOcorrencia({ categoria, local, descricao, foto }) {
  const cat = CATEGORIAS.find(c => c.id === categoria);
  if (!cat || !local.trim() || !descricao.trim()) {
    throw new Error('Categoria, local e descrição são obrigatórios.');
  }
  const oc = {
    id: ocorrencias.proximoId(),
    categoria: cat.id,
    setor: cat.setor,
    local: local.trim(),
    descricao: descricao.trim(),
    foto,
    status: 'aberta',
    autor: usuario.email,
    autorNome: usuario.nome,
    criadaEm: agora(),
    solucao: null,
    naoLida: false,
    historico: [{ data: agora(), status: 'aberta', por: usuario.nome, texto: `Ocorrência aberta e encaminhada para ${SETORES[cat.setor]}.` }],
  };
  const lista = ocorrencias.todas();
  lista.push(oc);
  ocorrencias.salvar(lista);
  return oc;
}

// RF05 + RN03 + RN04
function atualizarOcorrencia(id, novoStatus, comentario) {
  if (!ehAtendente(usuario)) throw new Error('Apenas setores e administração podem alterar o status.');
  const lista = ocorrencias.todas();
  const oc = lista.find(o => o.id === id);
  if (!oc) throw new Error('Ocorrência não encontrada.');
  if (usuario.perfil === 'setor' && oc.setor !== usuario.setor) {
    throw new Error('Esta ocorrência pertence a outro setor.');
  }
  if (novoStatus === 'resolvida' && !comentario.trim()) {
    throw new Error('Para marcar como resolvida, descreva a solução aplicada.');
  }
  if (novoStatus === oc.status && !comentario.trim()) {
    throw new Error('Altere o status ou escreva um comentário.');
  }
  oc.status = novoStatus;
  if (novoStatus === 'resolvida') oc.solucao = comentario.trim();
  oc.naoLida = true; // RF06 (simplificado): avisa o autor na próxima visita
  oc.historico.push({ data: agora(), status: novoStatus, por: usuario.nome, texto: comentario.trim() || `Status alterado para ${STATUS[novoStatus]}.` });
  ocorrencias.salvar(lista);
}

// ---------- Interface ----------

function render() {
  usuario = usuarioDaSessao();
  $('#tela-login').classList.toggle('oculto', !!usuario);
  $('#usuario-info').classList.toggle('oculto', !usuario);
  $('#tela-solicitante').classList.toggle('oculto', !ehSolicitante(usuario));
  $('#tela-setor').classList.toggle('oculto', !ehAtendente(usuario));
  if (!usuario) return;
  $('#usuario-nome').textContent = usuario.nome;
  if (ehSolicitante(usuario)) renderMinhas();
  if (ehAtendente(usuario)) renderPainel();
}

function cartaoOcorrencia(oc, mostrarAutor) {
  return `
    <article class="item ${oc.status}" data-id="${oc.id}">
      <h3>#${oc.id} · ${esc(nomeCategoria(oc.categoria))}</h3>
      <p><span class="status ${oc.status}">${STATUS[oc.status]}</span> · ${esc(oc.local)}</p>
      <p>${esc(oc.descricao.slice(0, 120))}${oc.descricao.length > 120 ? '…' : ''}</p>
      <p><small>Setor: ${SETORES[oc.setor]}${mostrarAutor ? ' · Aberta por ' + esc(oc.autorNome) : ''} · ${fmtData(oc.criadaEm)}</small></p>
      ${!mostrarAutor && oc.naoLida ? '<p class="novo">● Nova atualização</p>' : ''}
    </article>`;
}

function renderMinhas() {
  const minhas = ocorrencias.todas().filter(o => o.autor === usuario.email).reverse();
  const naoLidas = minhas.filter(o => o.naoLida).length;
  const badge = $('#badge-notif');
  badge.textContent = naoLidas;
  badge.classList.toggle('oculto', naoLidas === 0);
  $('#lista-minhas').innerHTML = minhas.length
    ? minhas.map(o => cartaoOcorrencia(o, false)).join('')
    : '<p class="vazio">Você ainda não abriu nenhuma ocorrência.</p>';
}

function renderPainel() {
  const filtro = $('#filtro-status').value;
  $('#titulo-painel').textContent = usuario.perfil === 'admin'
    ? 'Painel da administração (todos os setores)'
    : `Painel — ${SETORES[usuario.setor]}`;
  const lista = ocorrencias.todas()
    .filter(o => usuario.perfil === 'admin' || o.setor === usuario.setor)
    .filter(o => !filtro || o.status === filtro)
    .reverse();
  $('#lista-setor').innerHTML = lista.length
    ? lista.map(o => cartaoOcorrencia(o, true)).join('')
    : '<p class="vazio">Nenhuma ocorrência encontrada.</p>';
}

let ocAberta = null;

function abrirDetalhe(id) {
  const lista = ocorrencias.todas();
  const oc = lista.find(o => o.id === id);
  if (!oc) return;
  ocAberta = id;

  if (oc.autor === usuario.email && oc.naoLida) {
    oc.naoLida = false;
    ocorrencias.salvar(lista);
  }

  $('#detalhe-conteudo').innerHTML = `
    <h2>Ocorrência #${oc.id}</h2>
    <p><span class="status ${oc.status}">${STATUS[oc.status]}</span></p>
    <p><strong>Categoria:</strong> ${esc(nomeCategoria(oc.categoria))}</p>
    <p><strong>Setor responsável:</strong> ${SETORES[oc.setor]}</p>
    <p><strong>Local:</strong> ${esc(oc.local)}</p>
    <p><strong>Descrição:</strong> ${esc(oc.descricao)}</p>
    <p><strong>Aberta por:</strong> ${esc(oc.autorNome)} em ${fmtData(oc.criadaEm)}</p>
    ${oc.solucao ? `<p><strong>Solução aplicada:</strong> ${esc(oc.solucao)}</p>` : ''}
    ${oc.foto ? `<img src="${oc.foto}" alt="Foto da ocorrência">` : ''}
    <h3>Histórico</h3>
    <ul class="historico">
      ${oc.historico.map(h => `<li><strong>${STATUS[h.status]}</strong> — ${esc(h.texto)}<br><small>${esc(h.por)} · ${fmtData(h.data)}</small></li>`).join('')}
    </ul>`;

  const podeAtualizar = ehAtendente(usuario) && (usuario.perfil === 'admin' || oc.setor === usuario.setor);
  $('#form-atualizar').classList.toggle('oculto', !podeAtualizar);
  $('#upd-status').value = oc.status;
  $('#upd-comentario').value = '';
  $('#upd-erro').classList.add('oculto');
  $('#modal-detalhe').showModal();
}

// ---------- Eventos ----------

function configurarEventos() {
  // Login
  $('#lista-contas-demo').innerHTML = USUARIOS_DEMO
    .map(u => `<li data-email="${u.email}"><code>${u.email}</code> — ${u.nome}</li>`).join('');
  $('#lista-contas-demo').addEventListener('click', e => {
    const li = e.target.closest('li');
    if (!li) return;
    $('#login-email').value = li.dataset.email;
    $('#login-senha').value = SENHA_DEMO;
  });

  $('#form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const ok = await entrar($('#login-email').value, $('#login-senha').value);
    $('#login-erro').classList.toggle('oculto', ok);
    if (ok) { $('#form-login').reset(); render(); }
  });
  $('#btn-sair').addEventListener('click', sair);

  // Abas
  document.querySelectorAll('.aba').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.aba').forEach(b => b.classList.toggle('ativa', b === btn));
    $('#aba-nova').classList.toggle('oculto', btn.dataset.aba !== 'nova');
    $('#aba-minhas').classList.toggle('oculto', btn.dataset.aba !== 'minhas');
    if (btn.dataset.aba === 'minhas') renderMinhas();
  }));

  // Nova ocorrência
  $('#oc-categoria').innerHTML = '<option value="">Selecione…</option>' +
    CATEGORIAS.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
  $('#oc-categoria').addEventListener('change', e => {
    const cat = CATEGORIAS.find(c => c.id === e.target.value);
    $('#oc-setor-preview').textContent = cat ? `Será encaminhada para: ${SETORES[cat.setor]}` : '';
  });

  $('#form-ocorrencia').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const foto = await lerImagem($('#oc-foto').files[0]);
      const oc = criarOcorrencia({
        categoria: $('#oc-categoria').value,
        local: $('#oc-local').value,
        descricao: $('#oc-descricao').value,
        foto,
      });
      e.target.reset();
      $('#oc-setor-preview').textContent = '';
      const msg = $('#oc-sucesso');
      msg.textContent = `Ocorrência #${oc.id} registrada e encaminhada para ${SETORES[oc.setor]}.`;
      msg.classList.remove('oculto');
      setTimeout(() => msg.classList.add('oculto'), 5000);
      renderMinhas();
    } catch (err) {
      alert(err.name === 'QuotaExceededError' ? 'Foto muito grande para salvar. Tente outra imagem.' : err.message);
    }
  });

  // Listas -> detalhe
  ['#lista-minhas', '#lista-setor'].forEach(sel => $(sel).addEventListener('click', e => {
    const item = e.target.closest('.item');
    if (item) abrirDetalhe(Number(item.dataset.id));
  }));
  $('#filtro-status').addEventListener('change', renderPainel);

  // Atualizar ocorrência
  $('#form-atualizar').addEventListener('submit', e => {
    e.preventDefault();
    try {
      atualizarOcorrencia(ocAberta, $('#upd-status').value, $('#upd-comentario').value);
      abrirDetalhe(ocAberta);
      renderPainel();
    } catch (err) {
      $('#upd-erro').textContent = err.message;
      $('#upd-erro').classList.remove('oculto');
    }
  });

  $('#btn-fechar-modal').addEventListener('click', () => {
    $('#modal-detalhe').close();
    render();
  });
}

// ---------- Início ----------

inicializarUsuarios().then(() => {
  configurarEventos();
  render();
});
