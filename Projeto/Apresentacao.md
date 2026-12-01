# 🏫 Facul Resolve — Site de Apresentação

<p align="center">
  <strong>Página interativa que apresenta o projeto e dá acesso ao MVP funcional.</strong>
</p>

<p align="center">
  Engenharia de Software · Análise e Projeto de Sistemas — UDF
</p>

<p align="center">
  <a href="site/index.html"><strong>🌐 Site de apresentação</strong></a>
  &nbsp;•&nbsp;
  <a href="mvp/index.html"><strong>▶ MVP</strong></a>
  &nbsp;•&nbsp;
  <a href="https://github.com/Jotagegmf/APS-4o-sem"><strong>📂 Repositório</strong></a>
</p>

---

## 📌 Sobre

O site reúne, em uma única página, tudo o que o grupo produziu na disciplina: o problema investigado, a solução proposta, os requisitos priorizados, os diagramas e o acesso ao **MVP** (primeira versão funcional do sistema).

> [!IMPORTANT]
> Este é um **protótipo acadêmico**.
> Setores, categorias, fluxos e regras são demonstrativos e dependeriam de análise e aprovação da UDF.

---

## 🧭 Seções do site

| Seção | O que mostra |
|---|---|
| **Início** | Chamada do projeto e um celular animado mostrando uma ocorrência passando de 🔴 Aberta para 🟢 Resolvida |
| **O problema** | Situações reais do dia a dia (projetor, Wi-Fi, ar-condicionado, sistema acadêmico) e suas consequências |
| **Como funciona** | Os 4 passos do fluxo: relatar → encaminhar → acompanhar → resolver |
| **Simulador** | O visitante escolhe uma categoria, vê para qual setor ela vai e avança o atendimento até a resolução |
| **Requisitos** | Quadro MoSCoW (Must, Should, Could, Won't) e as regras de negócio RN01 a RN04 |
| **Teste o MVP** | Contas de demonstração e botão para abrir o sistema funcional |
| **Documentação** | Diagramas UML e Lean Canvas com ampliação ao clicar, além de links para o MoSCoW e a ficha de elicitação |
| **Equipe** | Integrantes do grupo com link para o GitHub de cada um |

---

## 🎮 Simulador

O simulador reproduz o fluxo principal do sistema sem precisar de login:

1. Escolha uma das 7 categorias de problema;
2. veja o setor responsável escolhido automaticamente (**RF03**);
3. clique em **Avançar atendimento** para acompanhar o histórico (**RF04**);
4. observe o bloqueio quando se tenta resolver sem registrar a solução (**RN04**);
5. a ocorrência termina como 🟢 **Resolvida**, com a solução registrada (**RF05**).

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| **HTML5** | Estrutura das páginas |
| **CSS3** | Layout responsivo, animações e tema visual |
| **JavaScript** | Simulador, animações, galeria e o MVP |
| **localStorage** | Armazenamento dos dados do MVP no navegador |

Não há dependências nem etapa de build: os arquivos abrem direto no navegador.

### ♿ Acessibilidade e compatibilidade

- Layout responsivo, a partir de 320 px de largura (atende ao **RQ05**);
- menu adaptado para celular;
- respeita a preferência `prefers-reduced-motion`, desligando as animações;
- imagens com texto alternativo.

---

## 🚀 Como publicar (GitHub Pages)

1. No repositório, acesse **Settings → Pages**;
2. em **Source**, escolha **Deploy from a branch**;
3. selecione a branch **main** e a pasta **/ (root)**;
4. salve. Em alguns minutos o site fica disponível em:

```text
https://jotagegmf.github.io/APS-4o-sem/Projeto/site/
```

---

## 🗂️ Estrutura

```text
Projeto/
├── site/          # site de apresentação
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── mvp/           # sistema funcional (MVP)
├── docs/          # diagramas UML e Lean Canvas
├── Docs_Requisitos/
├── MoSCoW.md
└── Apresentacao.md
```

---

## 👥 Equipe

[João Gabriel](https://github.com/Jotagegmf) ·
[João Victor](https://github.com/joaovictorcode7) ·
[Luan Reis](https://github.com/r31s) ·
[Lucca Cavalcante](https://github.com/Lucca143)
