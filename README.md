# AVI · Academia Virtual Internacional

Plataforma académica que liga Angola às grandes universidades do mundo.

**Endereço:** https://geremiasjosejoaomanuel.github.io/AVI/

## O que a plataforma tem
- **Curso "Fundamentos de Programação" (Python):** 8 lições com exercícios corrigidos automaticamente, um interpretador Python próprio que funciona sem Internet e uma avaliação final.
- **Agente de pesquisa académica** (`#pesquisa`):
  - procura só em trabalhos científicos com autores do MIT, Harvard, Stanford, Oxford, Cambridge, Yale e outras universidades à escolha, através do OpenAlex;
  - organiza as fontes em cabeça, tronco e membros (introdução, desenvolvimento e conclusão);
  - gera referências em APA 7, ABNT NBR 6023 e NP 405;
  - não tem custo por pesquisa.
- **Catálogo mundial** (`#catalogo`): 23 cursos gratuitos de 6 universidades, com licença e guia de estudo.
- **Certificados assinados digitalmente** (ECDSA P-256), com verificação em `#verificar`.
- **App instalável (PWA)** que funciona sem Internet.

## Notas
- Site estático. Basta servir esta pasta.
- A ferramenta interna de emissão de certificados e as chaves privadas **não** estão neste repositório. `js/chaves.js` contém só chaves públicas. A chave `t1` é de teste.
- Os cursos do catálogo pertencem às respetivas universidades: a AVI só aponta para eles e escreve os seus próprios guias. Não há afiliação.

Um projeto da KONEKTOS.
