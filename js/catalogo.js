/* AVI · Catálogo mundial de cursos abertos.
   Cada curso foi confirmado na fonte oficial (endereço, docente, ano e licença) em 2026-12-23.
   A AVI não copia os materiais: aponta para o site oficial e acrescenta um guia de estudo em português. */
(function () {
'use strict';
function en() { return window.KLG === 'en'; }
function L(p, e) { return en() ? e : p; }
function T(a) { return a ? (en() ? a[1] : a[0]) : ''; }
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

var UNI = {
  mit: { n: 'MIT', f: 'Massachusetts Institute of Technology', site: 'MIT OpenCourseWare' },
  harvard: { n: 'Harvard', f: 'Harvard University', site: 'CS50 · Harvard OpenCourseWare' },
  stanford: { n: 'Stanford', f: 'Stanford University', site: 'Stanford Engineering Everywhere' },
  oxford: { n: 'Oxford', f: 'University of Oxford', site: 'Oxford Podcasts' },
  yale: { n: 'Yale', f: 'Yale University', site: 'Open Yale Courses' },
  cambridge: { n: 'Cambridge', f: 'University of Cambridge', site: 'University of Cambridge' }
};
var LIC = {
  nc4: { n: 'CC BY-NC-SA 4.0', u: 'https://creativecommons.org/licenses/by-nc-sa/4.0/' },
  nc3: { n: 'CC BY-NC-SA 3.0', u: 'https://creativecommons.org/licenses/by-nc-sa/3.0/' },
  nc2uk: { n: 'CC BY-NC-SA 2.0 UK', u: 'https://creativecommons.org/licenses/by-nc-sa/2.0/uk/' },
  site: { n: ['Gratuito · termos do site', 'Free · site terms'] }
};
var AREA = {
  comp: ['Computação e IA', 'Computing and AI'],
  mat: ['Matemática', 'Mathematics'],
  cien: ['Física e Química', 'Physics and Chemistry'],
  eco: ['Economia e Finanças', 'Economics and Finance'],
  hum: ['Humanidades e Sociais', 'Humanities and Social Sciences']
};
var NIV = [null, ['Iniciação', 'Beginner'], ['Intermédio', 'Intermediate'], ['Avançado', 'Advanced']];
var MAT = {
  v: ['Aulas em vídeo', 'Video lectures'], a: ['Aulas gravadas', 'Recorded lectures'], n: ['Notas e diapositivos', 'Notes and slides'],
  e: ['Exercícios', 'Exercises'], s: ['Soluções', 'Solutions'], x: ['Exames', 'Exams'], i: ['Problemas interativos', 'Interactive problems'], c: ['Certificado gratuito da própria universidade', 'Free certificate from the university itself']
};

var C = [
  { id: 'cs50p', u: 'harvard', cod: 'CS50P', t: "CS50's Introduction to Programming with Python", pt: 'Introdução à Programação com Python', prof: 'David J. Malan', ano: '', a: 'comp', nv: 1, m: 'vnec', lic: 'nc4', url: 'https://cs50.harvard.edu/python/',
    r: ['Python do zero: funções, condições, ciclos, exceções, testes, bibliotecas, ficheiros, expressões regulares e programação orientada a objetos, em 10 semanas de matéria.', 'Python from scratch: functions, conditionals, loops, exceptions, tests, libraries, files, regular expressions and object-oriented programming, in 10 weeks of material.'],
    pre: ['Nenhum. É o passo natural depois do curso de Python da AVI.', 'None. It is the natural next step after the AVI Python course.'],
    d: ['Os problemas são corrigidos automaticamente. Com pelo menos 70% em cada problema e no projeto final obtém o certificado gratuito do CS50.', 'Problems are graded automatically. With at least 70% on each problem and the final project you get the free CS50 certificate.'] },
  { id: 'cs50x', u: 'harvard', cod: 'CS50x', t: "CS50's Introduction to Computer Science", pt: 'Introdução à Ciência da Computação', prof: 'David J. Malan', ano: '2026', a: 'comp', nv: 1, m: 'vnec', lic: 'nc4', url: 'https://cs50.harvard.edu/x/',
    r: ['O curso de introdução à computação mais conhecido do mundo: algoritmos, C, memória, estruturas de dados, Python, SQL e desenvolvimento web.', 'The best-known introduction to computing in the world: algorithms, C, memory, data structures, Python, SQL and web development.'],
    pre: ['Nenhum, mas exige várias horas por semana.', 'None, but it takes several hours a week.'],
    d: ['Faça-o depois do CS50P se o C lhe parecer difícil: a parte de Python fica muito mais fácil.', 'Take it after CS50P if C feels hard: the Python part becomes much easier.'] },
  { id: 'mit6001', u: 'mit', cod: '6.0001', t: 'Introduction to Computer Science and Programming in Python', pt: 'Introdução à Ciência da Computação e Programação em Python', prof: 'Ana Bell · Eric Grimson · John Guttag', ano: '2016', a: 'comp', nv: 1, m: 'vnes', lic: 'nc4', url: 'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
    r: ['O primeiro curso de programação do MIT: pensamento computacional, recursão, dicionários, programação orientada a objetos e eficiência de algoritmos.', 'MIT’s first programming course: computational thinking, recursion, dictionaries, object-oriented programming and algorithm efficiency.'],
    pre: ['Bases de Python (o curso da AVI chega).', 'Python basics (the AVI course is enough).'],
    d: ['Descarregue os diapositivos e os ficheiros .py de cada aula e escreva o código ao mesmo tempo que o professor.', 'Download each lecture’s slides and .py files and type the code along with the lecturer.'] },
  { id: 'mit6006', u: 'mit', cod: '6.006', t: 'Introduction to Algorithms', pt: 'Introdução aos Algoritmos', prof: 'Erik Demaine · Jason Ku · Justin Solomon', ano: '2020', a: 'comp', nv: 2, m: 'vnesx', lic: 'nc4', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
    r: ['Modelação computacional, algoritmos e estruturas de dados: ordenação, procura, grafos, caminhos mais curtos e programação dinâmica.', 'Computational modelling, algorithms and data structures: sorting, searching, graphs, shortest paths and dynamic programming.'],
    pre: ['Programação em Python e matemática do ensino secundário.', 'Python programming and secondary-school maths.'],
    d: ['Leia as notas da aula antes do vídeo e faça os exercícios das sessões práticas: é aí que a matéria fica.', 'Read the lecture notes before the video and do the recitation problems: that is where it sticks.'] },
  { id: 'cs50ai', u: 'harvard', cod: 'CS50 AI', t: "CS50's Introduction to Artificial Intelligence with Python", pt: 'Introdução à Inteligência Artificial com Python', prof: 'David J. Malan · Brian Yu', ano: '', a: 'comp', nv: 2, m: 'vnec', lic: 'nc4', url: 'https://cs50.harvard.edu/ai/',
    r: ['Fundamentos da IA moderna com projetos em Python: procura em grafos, otimização, classificação, aprendizagem automática e modelos de linguagem.', 'Foundations of modern AI with Python projects: graph search, optimisation, classification, machine learning and language models.'],
    pre: ['CS50x ou um ano de experiência em Python.', 'CS50x or one year of Python experience.'],
    d: ['Cada semana termina num projeto real. Não salte nenhum: os seguintes usam o que aprendeu antes.', 'Each week ends in a real project. Do not skip any: later ones build on earlier ones.'] },
  { id: 'mit6034', u: 'mit', cod: '6.034', t: 'Artificial Intelligence', pt: 'Inteligência Artificial', prof: 'Patrick Henry Winston', ano: '2010', a: 'comp', nv: 2, m: 'vne', lic: 'nc4', url: 'https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/',
    r: ['As ideias clássicas da IA explicadas por um dos seus grandes professores: procura, jogos, regras, aprendizagem e representação do conhecimento.', 'The classic ideas of AI explained by one of its great teachers: search, games, rules, learning and knowledge representation.'],
    pre: ['Programação e lógica básica.', 'Programming and basic logic.'],
    d: ['Ótimo complemento teórico ao CS50 AI: veja-o para perceber o porquê de cada técnica.', 'A great theoretical companion to CS50 AI: watch it to understand why each technique works.'] },
  { id: 'cs50web', u: 'harvard', cod: 'CS50W', t: "CS50's Web Programming with Python and JavaScript", pt: 'Programação Web com Python e JavaScript', prof: 'David J. Malan · Brian Yu', ano: '', a: 'comp', nv: 2, m: 'vnec', lic: 'nc4', url: 'https://cs50.harvard.edu/web/',
    r: ['Aplicações web completas com Python, JavaScript e SQL, usando Django e React: bases de dados, segurança, escalabilidade e APIs.', 'Complete web applications with Python, JavaScript and SQL, using Django and React: databases, security, scalability and APIs.'],
    pre: ['CS50x ou experiência equivalente.', 'CS50x or equivalent experience.'],
    d: ['Os projetos dão um portefólio que pode mostrar a empregadores.', 'The projects give you a portfolio you can show employers.'] },
  { id: 'cs106a', u: 'stanford', cod: 'CS106A', t: 'Programming Methodology', pt: 'Metodologia de Programação', prof: 'Mehran Sahami', ano: '', a: 'comp', nv: 1, m: 'vne', lic: 'nc4', url: 'https://see.stanford.edu/Course/CS106A',
    r: ['Introdução à programação em Java com ênfase em boa engenharia de software: decomposição, abstração e design orientado a objetos.', 'Introduction to programming in Java with an emphasis on good software engineering: decomposition, abstraction and object-oriented design.'],
    pre: ['Nenhum.', 'None.'],
    d: ['Uma edição antiga, mas excelente para aprender a escrever código limpo. Usa Java, não Python.', 'An older edition, but excellent for learning to write clean code. It uses Java, not Python.'] },
  { id: 'cs229', u: 'stanford', cod: 'CS229', t: 'Machine Learning', pt: 'Aprendizagem Automática', prof: 'Andrew Ng', ano: '', a: 'comp', nv: 3, m: 'vnes', lic: 'nc4', url: 'https://see.stanford.edu/Course/CS229',
    r: ['O curso de aprendizagem automática de Andrew Ng: aprendizagem supervisionada e não supervisionada, teoria da aprendizagem e aprendizagem por reforço. 20 aulas com notas e 4 séries de problemas resolvidos.', 'Andrew Ng’s machine learning course: supervised and unsupervised learning, learning theory and reinforcement learning. 20 lectures with notes and 4 problem sets with solutions.'],
    pre: ['Programação, álgebra linear e probabilidades.', 'Programming, linear algebra and probability.'],
    d: ['Comece pelas notas de revisão de álgebra linear e probabilidades que o próprio curso disponibiliza. Os trabalhos usam MATLAB ou Octave (gratuito).', 'Start with the linear algebra and probability review notes the course itself provides. Assignments use MATLAB or Octave (free).'] },

  { id: 'mit1801', u: 'mit', cod: '18.01SC', t: 'Single Variable Calculus', pt: 'Cálculo de Uma Variável', prof: 'David Jerison', ano: '2010', a: 'mat', nv: 1, m: 'vnesx', lic: 'nc4', url: 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/',
    r: ['Derivadas e integrais de funções de uma variável, terminando em séries infinitas. Versão feita para estudar sozinho.', 'Derivatives and integrals of functions of one variable, ending with infinite series. A version made for self-study.'],
    pre: ['Álgebra e trigonometria do ensino secundário.', 'Secondary-school algebra and trigonometry.'],
    d: ['Siga a ordem das 5 unidades e faça os exames com solução no fim de cada uma, cronometrados.', 'Follow the 5 units in order and take the exams with solutions at the end of each one, timed.'] },
  { id: 'mit1802', u: 'mit', cod: '18.02SC', t: 'Multivariable Calculus', pt: 'Cálculo de Várias Variáveis', prof: 'Denis Auroux', ano: '2010', a: 'mat', nv: 2, m: 'vnesx', lic: 'nc4', url: 'https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/',
    r: ['Cálculo diferencial, integral e vetorial em várias variáveis: vetores e matrizes, derivadas parciais, integrais duplos, de linha, triplos e de superfície.', 'Differential, integral and vector calculus in several variables: vectors and matrices, partial derivatives, double, line, triple and surface integrals.'],
    pre: ['18.01 Cálculo de Uma Variável.', '18.01 Single Variable Calculus.'],
    d: ['Base indispensável para engenharia e física. Desenhe sempre a região antes de calcular um integral.', 'An essential base for engineering and physics. Always sketch the region before computing an integral.'] },
  { id: 'mit1806', u: 'mit', cod: '18.06', t: 'Linear Algebra', pt: 'Álgebra Linear', prof: 'Gilbert Strang', ano: '2010', a: 'mat', nv: 2, m: 'vnesx', lic: 'nc4', url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/',
    r: ['O curso de álgebra linear mais visto do mundo: sistemas de equações, espaços vetoriais, determinantes, valores próprios e matrizes definidas positivas.', 'The most watched linear algebra course in the world: systems of equations, vector spaces, determinants, eigenvalues and positive definite matrices.'],
    pre: ['Matemática do ensino secundário. Útil ter feito cálculo.', 'Secondary-school maths. Calculus helps.'],
    d: ['É a matemática por trás da IA. Faça-o antes do CS229.', 'It is the maths behind AI. Take it before CS229.'] },
  { id: 'ee261', u: 'stanford', cod: 'EE261', t: 'The Fourier Transform and its Applications', pt: 'A Transformada de Fourier e Aplicações', prof: 'Brad Osgood', ano: '', a: 'mat', nv: 3, m: 'vnesx', lic: 'nc4', url: 'https://see.stanford.edu/Course/EE261',
    r: ['Séries e transformada de Fourier para sinais contínuos e discretos, delta de Dirac e aplicações em engenharia.', 'Fourier series and transform for continuous and discrete signals, the Dirac delta and engineering applications.'],
    pre: ['Cálculo de várias variáveis e álgebra linear.', 'Multivariable calculus and linear algebra.'],
    d: ['Para engenharia eletrotécnica e telecomunicações. Use as transcrições das aulas para rever.', 'For electrical engineering and telecommunications. Use the lecture transcripts to revise.'] },
  { id: 'nrich', u: 'cambridge', cod: 'NRICH', t: 'NRICH Mathematics', pt: 'NRICH: problemas de matemática', prof: 'Faculty of Mathematics', ano: '', a: 'mat', nv: 1, m: 'i', lic: 'site', url: 'https://nrich.maths.org/',
    r: ['Milhares de problemas e atividades gratuitas de matemática da Faculdade de Matemática de Cambridge, para idades dos 3 aos 19 anos.', 'Thousands of free maths problems and activities from Cambridge’s Faculty of Mathematics, for ages 3 to 19.'],
    pre: ['Nenhum. Escolha o nível da sua idade ou turma.', 'None. Pick the level for your age or class.'],
    d: ['Ideal para professores e para preparar alunos do ensino secundário para a universidade.', 'Ideal for teachers and for preparing secondary students for university.'] },

  { id: 'isaac', u: 'cambridge', cod: 'Isaac Science', t: 'Isaac Science', pt: 'Isaac Science: física, matemática, química e biologia', prof: 'University of Cambridge', ano: '', a: 'cien', nv: 1, m: 'i', lic: 'site', url: 'https://isaacscience.org/',
    r: ['Plataforma gratuita da Universidade de Cambridge com problemas corrigidos na hora, dicas e páginas de conceitos, do ensino secundário até à universidade.', 'A free University of Cambridge platform with instantly marked problems, hints and concept pages, from secondary school to university.'],
    pre: ['Nenhum. É preciso criar uma conta gratuita para guardar o progresso.', 'None. A free account is needed to save progress.'],
    d: ['Excelente preparação para exames de acesso e para o primeiro ano de engenharia.', 'Excellent preparation for entrance exams and the first year of engineering.'] },
  { id: 'mit801', u: 'mit', cod: '8.01SC', t: 'Classical Mechanics', pt: 'Mecânica Clássica', prof: 'Deepto Chakrabarty · Peter Dourmashkin · Michelle Tomasik · Anna Frebel · Vladan Vuletic', ano: '2016', a: 'cien', nv: 1, m: 'vnes', lic: 'nc4', url: 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/',
    r: ['Física do primeiro ano do MIT: espaço, tempo, massa, força, quantidade de movimento, binário e momento angular, em 12 semanas com livro de texto online de 31 capítulos.', 'MIT first-year physics: space, time, mass, force, momentum, torque and angular momentum, in 12 weeks with a 31-chapter online textbook.'],
    pre: ['Cálculo básico (derivadas).', 'Basic calculus (derivatives).'],
    d: ['Faça 18.01 ao mesmo tempo. Resolva os problemas antes de ver os vídeos de resolução.', 'Take 18.01 at the same time. Solve the problems before watching the solution videos.'] },
  { id: 'mit3091', u: 'mit', cod: '3.091', t: 'Introduction to Solid-State Chemistry', pt: 'Introdução à Química do Estado Sólido', prof: 'Jeffrey Grossman', ano: '2018', a: 'cien', nv: 1, m: 'vnesx', lic: 'nc4', url: 'https://ocw.mit.edu/courses/3-091-introduction-to-solid-state-chemistry-fall-2018/',
    r: ['35 aulas sobre a química dos materiais: modelos atómicos, números quânticos, ligações, cristalografia, difração de raios X, defeitos, vidros, cinética, ácidos e bases e polímeros.', '35 lectures on the chemistry of materials: atomic models, quantum numbers, bonding, crystallography, X-ray diffraction, defects, glasses, kinetics, acids and bases and polymers.'],
    pre: ['Química e matemática do ensino secundário.', 'Secondary-school chemistry and maths.'],
    d: ['Muito útil para engenharia de petróleos, minas e materiais, áreas fortes em Angola.', 'Very useful for petroleum, mining and materials engineering, strong fields in Angola.'] },

  { id: 'mit1401', u: 'mit', cod: '14.01SC', t: 'Principles of Microeconomics', pt: 'Princípios de Microeconomia', prof: 'Jonathan Gruber', ano: '2011', a: 'eco', nv: 1, m: 'vnesx', lic: 'nc4', url: 'https://ocw.mit.edu/courses/14-01sc-principles-of-microeconomics-fall-2011/',
    r: ['Oferta e procura, teoria do consumidor e teoria do produtor, com o conjunto completo de aulas do professor Gruber e exames.', 'Supply and demand, consumer theory and producer theory, with Prof. Gruber’s complete set of lectures and exams.'],
    pre: ['Matemática do ensino secundário.', 'Secondary-school maths.'],
    d: ['Aplique cada conceito a um mercado angolano que conhece (combustível, táxis, câmbio): fixa muito melhor.', 'Apply each concept to an Angolan market you know (fuel, taxis, exchange rates): it sticks much better.'] },
  { id: 'econ159', u: 'yale', cod: 'ECON 159', t: 'Game Theory', pt: 'Teoria dos Jogos', prof: 'Ben Polak', ano: '2007', a: 'eco', nv: 2, m: 'vne', lic: 'nc3', url: 'https://oyc.yale.edu/economics/econ-159',
    r: ['Decisão estratégica: como pensar quando o resultado depende também das escolhas dos outros. Aplicações em economia, política e negócios.', 'Strategic decision-making: how to think when the outcome also depends on others’ choices. Applications in economics, politics and business.'],
    pre: ['Matemática do ensino secundário.', 'Secondary-school maths.'],
    d: ['Cada aula tem transcrição: leia-a para rever os exemplos com calma.', 'Each lecture has a transcript: read it to revise the examples calmly.'] },
  { id: 'mit15401', u: 'mit', cod: '15.401', t: 'Finance Theory I', pt: 'Teoria Financeira I', prof: 'Andrew Lo', ano: '2008', a: 'eco', nv: 2, m: 'vn', lic: 'nc4', url: 'https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/',
    r: ['Mercados de capitais, avaliação de ativos, obrigações, ações, orçamento de capital, seleção de carteiras, mercados eficientes e introdução aos derivados.', 'Capital markets, asset valuation, fixed-income securities, stocks, capital budgeting, portfolio selection, efficient markets and an introduction to derivatives.'],
    pre: ['Microeconomia e alguma estatística.', 'Microeconomics and some statistics.'],
    d: ['Faça os cálculos numa folha de cálculo enquanto vê as aulas.', 'Do the calculations in a spreadsheet as you watch the lectures.'] },
  { id: 'econ252', u: 'yale', cod: 'ECON 252', t: 'Financial Markets (2011)', pt: 'Mercados Financeiros', prof: 'Robert J. Shiller', ano: '2011', a: 'eco', nv: 2, m: 'vne', lic: 'nc3', url: 'https://oyc.yale.edu/economics/econ-252',
    r: ['Como funcionam os mercados financeiros, bancos, seguros e bolsas, e qual o seu papel na sociedade, com um Prémio Nobel da Economia.', 'How financial markets, banks, insurance and stock exchanges work and their role in society, taught by a Nobel laureate in economics.'],
    pre: ['Nenhum formal; ajuda ter feito microeconomia.', 'None formally; microeconomics helps.'],
    d: ['Bom para quem trabalha ou quer trabalhar na banca ou na BODIVA.', 'Good for anyone working, or wanting to work, in banking or on a stock exchange.'] },

  { id: 'genphil', u: 'oxford', cod: 'General Philosophy', t: 'General Philosophy', pt: 'Filosofia Geral', prof: 'Peter Millican', ano: '2010', a: 'hum', nv: 1, m: 'an', lic: 'nc2uk', url: 'https://podcasts.ox.ac.uk/series/general-philosophy',
    r: ['As aulas de introdução à filosofia dadas aos alunos do primeiro ano de Oxford: Hobbes, Locke, Hume, Berkeley, indução, conhecimento, identidade pessoal e livre-arbítrio, em 41 partes.', 'The introductory philosophy lectures given to Oxford first-year students: Hobbes, Locke, Hume, Berkeley, induction, knowledge, personal identity and free will, in 41 parts.'],
    pre: ['Nenhum.', 'None.'],
    d: ['Ótimo para treinar argumentação, útil em direito, ciências sociais e na escrita de trabalhos. Confirme a licença em cada episódio.', 'Great for training argument, useful in law, social sciences and essay writing. Check the licence on each episode.'] },
  { id: 'psyc110', u: 'yale', cod: 'PSYC 110', t: 'Introduction to Psychology', pt: 'Introdução à Psicologia', prof: 'Paul Bloom', ano: '2007', a: 'hum', nv: 1, m: 'vn', lic: 'nc3', url: 'https://oyc.yale.edu/introduction-psychology/psyc-110',
    r: ['O que a ciência sabe sobre a mente: perceção, memória, linguagem, emoções, desenvolvimento, personalidade e diferenças entre pessoas.', 'What science knows about the mind: perception, memory, language, emotions, development, personality and differences between people.'],
    pre: ['Nenhum.', 'None.'],
    d: ['Uma aula por dia chega para o terminar em cerca de um mês.', 'One lecture a day is enough to finish it in about a month.'] }
];

var TR = [
  { id: 'prog', t: ['Programação e Inteligência Artificial', 'Programming and Artificial Intelligence'], s: ['avi', 'cs50p', 'mit6001', 'mit6006', 'cs50ai', 'cs229'] },
  { id: 'eng', t: ['Matemática para Engenharia', 'Mathematics for Engineering'], s: ['mit1801', 'mit1802', 'mit1806', 'ee261'] },
  { id: 'eco', t: ['Economia e Finanças', 'Economics and Finance'], s: ['mit1401', 'econ159', 'mit15401', 'econ252'] },
  { id: 'cie', t: ['Ciências para Engenharia', 'Science for Engineering'], s: ['isaac', 'mit801', 'mit3091'] }
];

var KEY = 'avi:lista:v1';
var F = { q: '', a: '', u: '', n: 0, lista: false };
function lista() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
function setLista(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
function byId(id) { for (var i = 0; i < C.length; i++) if (C[i].id === id) return C[i]; return null; }
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function match(c) {
  if (F.a && c.a !== F.a) return false;
  if (F.u && c.u !== F.u) return false;
  if (F.n && c.nv !== F.n) return false;
  if (F.lista && lista().indexOf(c.id) < 0) return false;
  if (F.q) {
    var h = norm([c.cod, c.t, c.pt, c.prof, UNI[c.u].n, T(AREA[c.a]), T(c.r)].join(' '));
    return norm(F.q).split(/\s+/).filter(Boolean).every(function (w) { return h.indexOf(w) > -1; });
  }
  return true;
}
function licTag(c) {
  var l = LIC[c.lic];
  return l.u ? '<a class="cvlic" href="' + l.u + '" target="_blank" rel="noopener noreferrer" title="' + esc(L('Licença Creative Commons: uso não comercial, com atribuição e partilha nos mesmos termos', 'Creative Commons licence: non-commercial use, with attribution and share-alike')) + '">' + l.n + (c.u === 'oxford' ? L(' · por episódio', ' · per episode') : '') + '</a>' : '<span class="cvlic">' + esc(T(l.n)) + '</span>';
}
function card(c, open) {
  var on = lista().indexOf(c.id) > -1;
  return '<article class="cvk" id="cv-' + c.id + '">' +
    '<div class="cvt"><span class="cvu cvu-' + c.u + '">' + UNI[c.u].n + '</span><span class="cvcod">' + esc(c.cod) + (c.ano ? ' · ' + c.ano : '') + '</span>' +
    '<button type="button" class="cvsv" data-cvsv="' + c.id + '" aria-pressed="' + on + '" title="' + (on ? L('Tirar da minha lista', 'Remove from my list') : L('Guardar na minha lista', 'Save to my list')) + '">' + (on ? '★' : '☆') + '<span class="sr">' + (on ? L('Tirar da minha lista', 'Remove from my list') : L('Guardar na minha lista', 'Save to my list')) + '</span></button></div>' +
    '<h3>' + esc(en() ? c.t : c.pt) + '</h3>' + (en() ? '' : '<p class="cvor" lang="en">' + esc(c.t) + '</p>') +
    '<p class="cvpf">' + esc(c.prof) + '</p>' +
    '<p class="cvr">' + esc(T(c.r)) + '</p>' +
    '<ul class="cvm">' + '<li class="cvnv">' + esc(T(NIV[c.nv])) + '</li><li>' + esc(T(AREA[c.a])) + '</li>' + c.m.split('').map(function (k) { return '<li>' + esc(T(MAT[k])) + '</li>'; }).join('') + '</ul>' +
    '<details class="cvg"' + (open ? ' open' : '') + '><summary>' + L('Guia de estudo AVI', 'AVI study guide') + '</summary>' +
      '<dl><dt>' + L('Antes de começar', 'Before you start') + '</dt><dd>' + esc(T(c.pre)) + '</dd><dt>' + L('Dica da AVI', 'AVI tip') + '</dt><dd>' + esc(T(c.d)) + '</dd>' +
      '<dt>' + L('Língua', 'Language') + '</dt><dd>' + L('Inglês. Ative as legendas automáticas em português nos vídeos e use as transcrições quando existirem.', 'English. Turn on automatic subtitles in the videos and use transcripts when available.') + '</dd></dl></details>' +
    '<div class="cvf">' + licTag(c) + '<a class="cvgo" href="' + c.url + '" target="_blank" rel="noopener noreferrer">' + L('Abrir no site oficial', 'Open on the official site') + ' <span aria-hidden="true">↗</span><span class="sr"> (' + esc(UNI[c.u].site) + L(', abre noutro separador', ', opens in a new tab') + ')</span></a></div>' +
  '</article>';
}
function trilhas() {
  return '<section class="cvtr" aria-labelledby="cvtrh"><h2 id="cvtrh">' + L('Trilhas recomendadas pela AVI', 'Paths recommended by AVI') + '</h2><p class="cvsub">' + L('A ordem certa poupa meses. Cada trilha começa num curso acessível e sobe de nível.', 'The right order saves months. Each path starts with an accessible course and steps up.') + '</p><div class="cvtrg">' +
    TR.map(function (t) {
      return '<div class="cvtrk"><h3>' + esc(T(t.t)) + '</h3><ol>' + t.s.map(function (id) {
        if (id === 'avi') return '<li><a href="#avi-demo"><b>AVI</b> ' + L('Fundamentos de Programação', 'Programming Fundamentals') + '</a></li>';
        var c = byId(id); return '<li><a href="#catalogo=' + id + '"><b>' + UNI[c.u].n + '</b> ' + esc(en() ? c.t : c.pt) + '</a></li>';
      }).join('') + '</ol></div>';
    }).join('') + '</div></section>';
}
function opts(obj, cur, all) { return '<option value="">' + esc(all) + '</option>' + Object.keys(obj).map(function (k) { return '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>' + esc(obj[k].n || T(obj[k])) + '</option>'; }).join(''); }
function shell() {
  var nu = Object.keys(UNI).length;
  return '<div class="cvw">' +
    '<header class="cvh"><span class="avst">' + L('Catálogo mundial', 'World catalogue') + '</span><h1>' + L('As grandes universidades do mundo, abertas para Angola.', 'The world’s great universities, open to Angola.') + '</h1>' +
    '<p class="t">' + L('Cursos gratuitos do MIT, Harvard, Stanford, Oxford, Yale e Cambridge, escolhidos e organizados pela AVI, com um guia de estudo em português para cada um.', 'Free courses from MIT, Harvard, Stanford, Oxford, Yale and Cambridge, chosen and organised by AVI, each with a study guide.') + '</p>' +
    '<ul class="cvst"><li><b>' + C.length + '</b>' + L('cursos', 'courses') + '</li><li><b>' + nu + '</b>' + L('universidades', 'universities') + '</li><li><b>0 Kz</b>' + L('custo para estudar', 'to study') + '</li></ul></header>' +
    trilhas() +
    '<section class="cvls" aria-labelledby="cvlh"><h2 id="cvlh">' + L('Todos os cursos', 'All courses') + '</h2>' +
    '<form class="cvfl" role="search" onsubmit="return false"><label class="cvq"><span class="sr">' + L('Pesquisar', 'Search') + '</span><input type="search" id="cvq" placeholder="' + L('Pesquisar: cálculo, Python, finanças, Strang…', 'Search: calculus, Python, finance, Strang…') + '" value="' + esc(F.q) + '" autocomplete="off"></label>' +
    '<label><span class="sr">' + L('Área', 'Field') + '</span><select id="cva">' + opts(AREA, F.a, L('Todas as áreas', 'All fields')) + '</select></label>' +
    '<label><span class="sr">' + L('Universidade', 'University') + '</span><select id="cvu">' + opts(UNI, F.u, L('Todas as universidades', 'All universities')) + '</select></label>' +
    '<label><span class="sr">' + L('Nível', 'Level') + '</span><select id="cvn"><option value="0">' + L('Todos os níveis', 'All levels') + '</option>' + [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (F.n === n ? ' selected' : '') + '>' + esc(T(NIV[n])) + '</option>'; }).join('') + '</select></label>' +
    '<label class="cvck"><input type="checkbox" id="cvl"' + (F.lista ? ' checked' : '') + '> ' + L('Só a minha lista', 'My list only') + ' <span id="cvlc"></span></label></form>' +
    '<p class="cvcount" id="cvcount" role="status" aria-live="polite"></p><div class="cvg2" id="cvgrid"></div></section>' +
    '<aside class="cvnote"><h2>' + L('Transparência', 'Transparency') + '</h2><p>' + L('A AVI não é afiliada nem patrocinada por nenhuma destas universidades. Os cursos abrem no site oficial de cada uma; a AVI escreve a seleção, a ordem das trilhas e os guias de estudo. Os materiais pertencem às universidades e são distribuídos por elas sob as licenças indicadas em cada cartão: as Creative Commons BY-NC-SA permitem o uso gratuito e não comercial com atribuição. Endereços e licenças confirmados em 23 de dezembro de 2026.', 'AVI is not affiliated with or sponsored by any of these universities. Courses open on each university’s official site; AVI writes the selection, the order of the paths and the study guides. The materials belong to the universities and are distributed by them under the licences shown on each card: Creative Commons BY-NC-SA licences allow free, non-commercial use with attribution. Addresses and licences checked on 23 December 2026.') + '</p></aside>' +
  '</div>';
}
var SEC = null, openId = '';
function grid() {
  var g = document.getElementById('cvgrid'); if (!g) return;
  var r = C.filter(match);
  g.innerHTML = r.length ? r.map(function (c) { return card(c, c.id === openId); }).join('') : '<p class="cvempty">' + (F.lista && !lista().length ? L('A sua lista está vazia. Toque na estrela ☆ de um curso para o guardar.', 'Your list is empty. Tap a course’s star ☆ to save it.') : L('Nenhum curso corresponde a estes filtros.', 'No course matches these filters.')) + ' <button type="button" class="avx" data-cvclr="1">' + L('Limpar filtros', 'Clear filters') + '</button></p>';
  document.getElementById('cvcount').textContent = r.length === C.length ? L(C.length + ' cursos', C.length + ' courses') : L(r.length + ' de ' + C.length + ' cursos', r.length + ' of ' + C.length + ' courses');
  var n = lista().length; document.getElementById('cvlc').textContent = n ? '(' + n + ')' : '';
}
function bind() {
  SEC.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'cvq') F.q = t.value; else if (t.id === 'cva') F.a = t.value; else if (t.id === 'cvu') F.u = t.value; else if (t.id === 'cvn') F.n = +t.value; else if (t.id === 'cvl') F.lista = t.checked; else return;
    grid();
  });
  SEC.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cvsv]');
    if (b) { var id = b.getAttribute('data-cvsv'), a = lista(), i = a.indexOf(id); if (i > -1) a.splice(i, 1); else a.push(id); setLista(a); var k = document.getElementById('cv-' + id), op = k && k.querySelector('details').open; if (k) k.outerHTML = card(byId(id), op); grid(); var nb = document.querySelector('[data-cvsv="' + id + '"]'); if (nb) nb.focus(); return; }
    if (e.target.closest('[data-cvclr]')) { F = { q: '', a: '', u: '', n: 0, lista: false }; built = ''; show(SEC, ''); }
  });
}
var built = '', bound = false;
function show(sec, param) {
  SEC = sec;
  var k = en() ? 'en' : 'pt';
  if (built !== k) { sec.innerHTML = shell(); built = k; }
  if (!bound) { bind(); bound = true; }
  openId = param && byId(param) ? param : '';
  if (openId) { F = { q: '', a: '', u: '', n: 0, lista: false }; ['cvq', 'cva', 'cvu'].forEach(function (id) { document.getElementById(id).value = ''; }); document.getElementById('cvn').value = '0'; document.getElementById('cvl').checked = false; }
  grid();
  if (openId) setTimeout(function () { var el = document.getElementById('cv-' + openId); if (el) { el.scrollIntoView({ block: 'start' }); scrollBy(0, -90); el.classList.add('cvhl'); var h = el.querySelector('h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } }, 20);
  else scrollTo(0, 0);
}
window.AVICAT = { show: show, reset: function () { built = ''; }, data: C, unis: UNI, count: C.length };
})();
