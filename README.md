# Painel de Acessibilidade para Repositórios Digitais Institucionais

O **Painel de Acessibilidade** é uma solução desenvolvida para ampliar os recursos de acessibilidade em repositórios institucionais e aplicações web, permitindo que os usuários personalizem a interface de acordo com suas necessidades de navegação e leitura.

Este projeto foi desenvolvido como **Produto Educacional** do Programa de Pós-Graduação em Educação Profissional e Tecnológica (**ProfEPT**), do **Instituto Federal de Goiás (IFG)**, como resultado da dissertação:

> **Acessibilidade Digital em Repositórios Institucionais: avaliação do Repositório Digital Institucional do Instituto Federal de Goiás (ReDi) e proposição de melhorias**

---

# Funcionalidades

O painel disponibiliza recursos voltados à melhoria da experiência de navegação e acessibilidade, entre eles:

- Aumento do tamanho da fonte
- Ajuste do espaçamento entre linhas
- Modos de alto contraste
- Escala de cinza
- Ajuste de saturação
- Destaque de links
- Destaque de títulos
- Cursor ampliado
- Guia de leitura
- Máscara de leitura
- Lupa
- Persistência das configurações do usuário
- Restauração das configurações padrão

---

# Estrutura do Projeto

```
.
├── index.html
├── css/
│   └── accessibility.css
└── js/
    └── accessibility.js
```

| Arquivo | Descrição |
|---------|-----------|
| **index.html** | Estrutura HTML do painel e exemplo de utilização. |
| **css/accessibility.css** | Estilos do painel e das funcionalidades visuais. |
| **js/accessibility.js** | Implementação das funcionalidades e gerenciamento das preferências do usuário. |

---

# Tecnologias Utilizadas

- HTML5
- CSS3
- JavaScript (ES6)
- Local Storage

---

# Instalação

1. Copie os arquivos do projeto para sua aplicação.

2. Inclua o arquivo CSS:

```html
<link rel="stylesheet" href="css/accessibility.css">
```

3. Inclua o arquivo JavaScript antes do fechamento da tag `<body>`:

```html
<script src="js/accessibility.js"></script>
```

4. Insira o código HTML do painel na página desejada.

5. Personalize os seletores CSS e JavaScript, caso seja necessário adaptá-los à estrutura da aplicação.

---

# Compatibilidade

O painel foi desenvolvido para aplicações web baseadas em HTML, CSS e JavaScript.

Sua arquitetura permite integração com diferentes sistemas, incluindo:

- Repositórios Institucionais DSpace
- Portais institucionais
- Sistemas acadêmicos
- Ambientes Virtuais de Aprendizagem
- Sistemas web em geral

---

# Repositório Digital Institucional do IFG

A primeira implementação do painel foi realizada no **Repositório Digital Institucional do Instituto Federal de Goiás (ReDi)**, desenvolvido sobre a plataforma **DSpace 5.7 (JSPUI)**.

Sua arquitetura modular permite reutilização em outros sistemas mediante pequenas adaptações.

---

# Objetivo

O painel foi concebido para complementar as práticas de acessibilidade implementadas no desenvolvimento de sistemas, oferecendo aos usuários mecanismos de personalização da interface que contribuam para uma navegação mais confortável, inclusiva e acessível.

Importante destacar que o painel **não substitui** a adoção das diretrizes da **Web Content Accessibility Guidelines (WCAG 2.1)** durante o desenvolvimento das aplicações, devendo ser utilizado como um recurso complementar às boas práticas de acessibilidade digital.

---

# Autor

**Leonardo Souza da Silva**

Programa de Pós-Graduação em Educação Profissional e Tecnológica – ProfEPT

Instituto Federal de Goiás (IFG)

---

# Orientação

**Profa. Dra. Cláudia Helena dos Santos Araújo**

---

# Como citar este projeto

SOUZA DA SILVA, Leonardo. **Painel de Acessibilidade para Repositórios Digitais Institucionais**. Produto Educacional do Programa de Pós-Graduação em Educação Profissional e Tecnológica (ProfEPT). Instituto Federal de Goiás, 2026.

---

# Licença

Este projeto está licenciado sob a licença **MIT**.

Consulte o arquivo **LICENSE** para mais informações.