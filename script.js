const CHAVE = 'diario-de-bordo:entradas';
const CHAVE_TEMA = 'diario-de-bordo:tema';

const formulario = document.querySelector('#formulario');
const campoTitulo = document.querySelector('#titulo');
const campoDescricao = document.querySelector('#descricao');
const campoData = document.querySelector('#data');
const lista = document.querySelector('#lista');
const vazio = document.querySelector('#vazio');
const botaoTema = document.querySelector('#tema');
const botaoInstalar = document.querySelector('#instalar');

// Persistência
function carregar() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || [];
  } catch {
    return [];
  }
}

function salvar() {
  localStorage.setItem(CHAVE, JSON.stringify(entradas));
}

let entradas = carregar();

// CRUD
function formatarData(data) {
  return data.split('-').reverse().join('/');
}

function criarItem(entrada) {
  const item = document.createElement('li');
  item.className = 'cartao';

  const titulo = document.createElement('h3');
  titulo.textContent = entrada.titulo;

  const data = document.createElement('small');
  data.textContent = formatarData(entrada.data);

  const descricao = document.createElement('p');
  descricao.textContent = entrada.descricao;

  const remover = document.createElement('button');
  remover.type = 'button';
  remover.textContent = 'Remover';
  remover.addEventListener('click', () => {
    entradas = entradas.filter((outra) => outra.id !== entrada.id);
    salvar();
    listar();
  });

  item.append(titulo, data, descricao, remover);
  return item;
}

function listar() {
  const ordenadas = [...entradas].sort((a, b) => b.data.localeCompare(a.data));
  lista.replaceChildren(...ordenadas.map(criarItem));
  vazio.hidden = entradas.length > 0;
}

function dataDeHoje() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const titulo = campoTitulo.value.trim();
  const descricao = campoDescricao.value.trim();
  if (!titulo || !descricao || !campoData.value) return;

  entradas.push({ id: String(Date.now()), titulo, descricao, data: campoData.value });
  salvar();
  listar();

  formulario.reset();
  campoData.value = dataDeHoje();
  campoTitulo.focus();
});

// Modo claro/escuro
function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  botaoTema.textContent = tema === 'escuro' ? 'Modo claro' : 'Modo escuro';
}

botaoTema.addEventListener('click', () => {
  const novo = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
  localStorage.setItem(CHAVE_TEMA, novo);
  aplicarTema(novo);
});

// Instalação
let convite = null;

window.addEventListener('beforeinstallprompt', (evento) => {
  evento.preventDefault();
  convite = evento;
  botaoInstalar.hidden = false;
});

botaoInstalar.addEventListener('click', async () => {
  if (!convite) return;
  convite.prompt();
  await convite.userChoice;
  convite = null;
  botaoInstalar.hidden = true;
});

window.addEventListener('appinstalled', () => {
  botaoInstalar.hidden = true;
});

// Service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js');
}

aplicarTema(localStorage.getItem(CHAVE_TEMA) || 'claro');
campoData.value = dataDeHoje();
listar();