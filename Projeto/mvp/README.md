# 🏫 Facul Resolve — MVP

Primeira versão funcional do **Facul Resolve**, com os requisitos classificados como **Must** no [MoSCoW](../MoSCoW.md).

## ▶️ Como usar

Abra o arquivo `index.html` no navegador. Não precisa instalar nada.

Também dá para publicar no **GitHub Pages**: *Settings → Pages → Deploy from a branch → main* e acessar `/Projeto/mvp/`.

### Contas de demonstração (senha `123456`)

| Perfil | E-mail |
|---|---|
| Estudante | `estudante@udf.edu.br` |
| Professor | `professor@udf.edu.br` |
| Setor de TI | `ti@udf.edu.br` |
| Setor de Infraestrutura | `infra@udf.edu.br` |
| Secretaria Acadêmica | `secretaria@udf.edu.br` |
| Coordenação | `coordenacao@udf.edu.br` |
| Administração | `admin@udf.edu.br` |

Na tela de login, clique numa conta da lista para preencher automaticamente.

## ✅ Requisitos atendidos

| ID | Requisito | Como foi implementado |
|---|---|---|
| RF01 | Autenticação por perfil | Login com e-mail e senha; cada perfil vê apenas a sua área |
| RF02 | Abrir ocorrência | Formulário com categoria, local, descrição e foto opcional |
| RF03 | Encaminhamento automático | Cada categoria está ligada a um setor (ex.: Internet → TI) |
| RF04 | Consultar status e histórico | Aba "Minhas ocorrências" com linha do tempo de cada uma |
| RF05 | Setor atualiza status e solução | Painel do setor com filtro por status e formulário de atualização |
| RF06 *(Should, simplificado)* | Notificação | Aviso "Nova atualização" e contador quando o setor altera a ocorrência |
| RN02 | Categoria e local obrigatórios | Validação no formulário e no código |
| RN03 | Só setor/admin altera status | Estudantes e professores não veem o formulário; setor só altera as do próprio setor |
| RN04 | Resolvida exige solução | Não é possível marcar como resolvida sem descrever a solução |
| RQ02 *(parcial)* | Senhas protegidas | Senhas guardadas como hash SHA-256 |
| RQ05 | Telas a partir de 360 px | Layout responsivo |

## ⚠️ Limitações do MVP

- Os dados ficam salvos **só no navegador** (`localStorage`). Outra pessoa, em outro computador, não vê as mesmas ocorrências.
- As contas são fixas, de demonstração. Não há cadastro nem integração com o login da UDF.
- Ficaram para as próximas versões: mural de comunicados (RF07), relatórios (RF08) e mensagens (RF09).

## 🗂️ Arquivos

```text
mvp/
├── index.html   # estrutura das telas
├── styles.css   # visual
└── app.js       # regras de negócio e armazenamento
```

Para apagar os dados de teste, abra o console do navegador (F12) e rode `localStorage.clear()`.
