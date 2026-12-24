/* AVI · Dicionário académico PT→EN para transformar o tema do estudante em termos de pesquisa.
   Frases antes de palavras; o estudante pode sempre editar os termos propostos. */
(function () {
'use strict';
var D = {
  // frases
  'inteligencia artificial': 'artificial intelligence', 'aprendizagem automatica': 'machine learning', 'aprendizado de maquina': 'machine learning',
  'aprendizagem profunda': 'deep learning', 'redes neuronais': 'neural networks', 'redes neurais': 'neural networks', 'processamento de linguagem natural': 'natural language processing',
  'visao computacional': 'computer vision', 'ciencia de dados': 'data science', 'big data': 'big data', 'computacao em nuvem': 'cloud computing', 'internet das coisas': 'internet of things',
  'seguranca informatica': 'cybersecurity', 'ciberseguranca': 'cybersecurity', 'engenharia de software': 'software engineering', 'base de dados': 'database', 'bases de dados': 'databases',
  'energia solar': 'solar energy', 'energia eolica': 'wind energy', 'energias renovaveis': 'renewable energy', 'energia renovavel': 'renewable energy', 'energia hidroeletrica': 'hydropower',
  'alteracoes climaticas': 'climate change', 'mudancas climaticas': 'climate change', 'aquecimento global': 'global warming', 'gases com efeito de estufa': 'greenhouse gas emissions',
  'desenvolvimento sustentavel': 'sustainable development', 'economia circular': 'circular economy', 'gestao de residuos': 'waste management', 'qualidade da agua': 'water quality',
  'agua potavel': 'drinking water', 'saneamento basico': 'sanitation', 'seguranca alimentar': 'food security', 'agricultura familiar': 'smallholder agriculture', 'producao agricola': 'agricultural production',
  'saude publica': 'public health', 'saude materna': 'maternal health', 'saude infantil': 'child health', 'mortalidade infantil': 'child mortality', 'mortalidade materna': 'maternal mortality',
  'doencas infecciosas': 'infectious diseases', 'doencas cronicas': 'chronic diseases', 'doencas tropicais': 'tropical diseases', 'malaria': 'malaria', 'paludismo': 'malaria', 'tuberculose': 'tuberculosis',
  'vih': 'HIV', 'sida': 'AIDS', 'cuidados de saude primarios': 'primary health care', 'sistema de saude': 'health system', 'saude mental': 'mental health', 'nutricao infantil': 'child nutrition',
  'desnutricao': 'malnutrition', 'vacinacao': 'vaccination', 'ensino superior': 'higher education', 'ensino secundario': 'secondary education', 'ensino primario': 'primary education',
  'educacao a distancia': 'distance education', 'ensino a distancia': 'distance learning', 'ensino online': 'online learning', 'formacao de professores': 'teacher training',
  'abandono escolar': 'school dropout', 'qualidade do ensino': 'education quality', 'politicas publicas': 'public policy', 'politica publica': 'public policy', 'boa governacao': 'good governance',
  'administracao publica': 'public administration', 'crescimento economico': 'economic growth', 'desenvolvimento economico': 'economic development', 'investimento direto estrangeiro': 'foreign direct investment',
  'politica monetaria': 'monetary policy', 'politica fiscal': 'fiscal policy', 'taxa de cambio': 'exchange rate', 'taxa de juro': 'interest rate', 'divida publica': 'public debt',
  'mercado de trabalho': 'labor market', 'desemprego jovem': 'youth unemployment', 'setor informal': 'informal sector', 'economia informal': 'informal economy', 'micro credito': 'microfinance',
  'microcredito': 'microfinance', 'inclusao financeira': 'financial inclusion', 'pagamentos moveis': 'mobile payments', 'dinheiro movel': 'mobile money', 'pequenas e medias empresas': 'small and medium enterprises',
  'empreendedorismo': 'entrepreneurship', 'cadeia de abastecimento': 'supply chain', 'gestao de projetos': 'project management', 'recursos humanos': 'human resources', 'responsabilidade social': 'corporate social responsibility',
  'maldicao dos recursos': 'resource curse', 'recursos naturais': 'natural resources', 'industria petrolifera': 'oil industry', 'petroleo e gas': 'oil and gas', 'exploracao mineira': 'mining',
  'diamantes': 'diamonds', 'engenharia civil': 'civil engineering', 'engenharia eletrotecnica': 'electrical engineering', 'engenharia mecanica': 'mechanical engineering', 'engenharia quimica': 'chemical engineering',
  'engenharia de petroleos': 'petroleum engineering', 'ciencia dos materiais': 'materials science', 'redes eletricas': 'power grids', 'rede eletrica': 'power grid', 'mini redes': 'mini-grids',
  'eletrificacao rural': 'rural electrification', 'acesso a energia': 'energy access', 'eficiencia energetica': 'energy efficiency', 'armazenamento de energia': 'energy storage', 'veiculos eletricos': 'electric vehicles',
  'transportes publicos': 'public transport', 'planeamento urbano': 'urban planning', 'planejamento urbano': 'urban planning', 'habitacao social': 'social housing', 'crescimento urbano': 'urbanization',
  'direitos humanos': 'human rights', 'igualdade de genero': 'gender equality', 'violencia domestica': 'domestic violence', 'pobreza extrema': 'extreme poverty', 'reducao da pobreza': 'poverty reduction',
  'desigualdade social': 'social inequality', 'protecao social': 'social protection', 'migracao': 'migration', 'conflito armado': 'armed conflict', 'pos conflito': 'post-conflict', 'pos-conflito': 'post-conflict',
  'construcao da paz': 'peacebuilding', 'africa subsariana': 'sub-saharan africa', 'africa subsaariana': 'sub-saharan africa', 'paises em desenvolvimento': 'developing countries', 'paises de baixo rendimento': 'low-income countries',
  'telemedicina': 'telemedicine', 'saude digital': 'digital health', 'governo eletronico': 'e-government', 'transformacao digital': 'digital transformation', 'literacia digital': 'digital literacy',
  'telefones moveis': 'mobile phones', 'redes sociais': 'social media', 'comercio eletronico': 'e-commerce', 'blockchain': 'blockchain', 'aprendizagem colaborativa': 'collaborative learning',
  'avaliacao formativa': 'formative assessment', 'pensamento computacional': 'computational thinking', 'ensino da matematica': 'mathematics education', 'ensino das ciencias': 'science education',
  'biodiversidade': 'biodiversity', 'desflorestacao': 'deforestation', 'desmatamento': 'deforestation', 'degradacao do solo': 'land degradation', 'gestao da agua': 'water management', 'recursos hidricos': 'water resources',
  'pescas': 'fisheries', 'aquacultura': 'aquaculture', 'zonas costeiras': 'coastal zones', 'poluicao do ar': 'air pollution', 'poluicao': 'pollution', 'qualidade do ar': 'air quality',
  'revisao sistematica': 'systematic review', 'meta analise': 'meta-analysis', 'estudo de caso': 'case study', 'analise custo beneficio': 'cost-benefit analysis', 'modelacao': 'modeling', 'simulacao': 'simulation',
  // palavras
  'energia': 'energy', 'solar': 'solar', 'eolica': 'wind', 'agua': 'water', 'saude': 'health', 'educacao': 'education', 'ensino': 'teaching', 'aprendizagem': 'learning', 'escola': 'school', 'escolas': 'schools',
  'universidade': 'university', 'universidades': 'universities', 'estudantes': 'students', 'alunos': 'students', 'professores': 'teachers', 'criancas': 'children', 'jovens': 'youth', 'mulheres': 'women',
  'economia': 'economy', 'economico': 'economic', 'economica': 'economic', 'financas': 'finance', 'financeiro': 'financial', 'banca': 'banking', 'bancos': 'banks', 'inflacao': 'inflation', 'pobreza': 'poverty',
  'desigualdade': 'inequality', 'emprego': 'employment', 'desemprego': 'unemployment', 'comercio': 'trade', 'exportacoes': 'exports', 'importacoes': 'imports', 'impostos': 'taxation', 'corrupcao': 'corruption',
  'governacao': 'governance', 'democracia': 'democracy', 'eleicoes': 'elections', 'politica': 'policy', 'direito': 'law', 'justica': 'justice', 'cidades': 'cities', 'urbano': 'urban', 'rural': 'rural',
  'agricultura': 'agriculture', 'agricola': 'agricultural', 'alimentos': 'food', 'clima': 'climate', 'ambiente': 'environment', 'ambiental': 'environmental', 'florestas': 'forests', 'solo': 'soil', 'solos': 'soils',
  'petroleo': 'oil', 'gas': 'gas', 'minerais': 'minerals', 'mineracao': 'mining', 'industria': 'industry', 'industrial': 'industrial', 'transporte': 'transport', 'transportes': 'transport', 'estradas': 'roads',
  'infraestruturas': 'infrastructure', 'infraestrutura': 'infrastructure', 'construcao': 'construction', 'materiais': 'materials', 'betao': 'concrete', 'eletricidade': 'electricity', 'baterias': 'batteries',
  'tecnologia': 'technology', 'tecnologias': 'technologies', 'digital': 'digital', 'internet': 'internet', 'telemoveis': 'mobile phones', 'software': 'software', 'algoritmos': 'algorithms', 'algoritmo': 'algorithm',
  'dados': 'data', 'redes': 'networks', 'seguranca': 'security', 'privacidade': 'privacy', 'robotica': 'robotics', 'automacao': 'automation', 'sensores': 'sensors', 'satelite': 'satellite', 'imagens': 'images',
  'medicina': 'medicine', 'medico': 'medical', 'hospitais': 'hospitals', 'doencas': 'diseases', 'doenca': 'disease', 'diagnostico': 'diagnosis', 'tratamento': 'treatment', 'epidemia': 'epidemic', 'pandemia': 'pandemic',
  'covid': 'COVID-19', 'cancer': 'cancer', 'diabetes': 'diabetes', 'hipertensao': 'hypertension', 'nutricao': 'nutrition', 'gravidez': 'pregnancy', 'farmacos': 'drugs', 'medicamentos': 'medicines', 'vacinas': 'vaccines',
  'psicologia': 'psychology', 'comportamento': 'behavior', 'cultura': 'culture', 'lingua': 'language', 'linguas': 'languages', 'linguistica': 'linguistics', 'historia': 'history', 'colonial': 'colonial', 'colonialismo': 'colonialism',
  'independencia': 'independence', 'guerra': 'war', 'paz': 'peace', 'sociedade': 'society', 'social': 'social', 'familia': 'family', 'genero': 'gender', 'religiao': 'religion', 'turismo': 'tourism', 'desporto': 'sports',
  'gestao': 'management', 'empresas': 'firms', 'empresa': 'firm', 'marketing': 'marketing', 'inovacao': 'innovation', 'produtividade': 'productivity', 'competitividade': 'competitiveness', 'investimento': 'investment',
  'mercado': 'market', 'mercados': 'markets', 'precos': 'prices', 'consumo': 'consumption', 'crescimento': 'growth', 'desenvolvimento': 'development', 'sustentabilidade': 'sustainability', 'sustentavel': 'sustainable',
  'impacto': 'impact', 'impactos': 'impacts', 'efeitos': 'effects', 'avaliacao': 'evaluation', 'qualidade': 'quality', 'eficiencia': 'efficiency', 'acesso': 'access', 'adocao': 'adoption', 'riscos': 'risks', 'risco': 'risk',
  'fisica': 'physics', 'quimica': 'chemistry', 'biologia': 'biology', 'matematica': 'mathematics', 'estatistica': 'statistics', 'geologia': 'geology', 'engenharia': 'engineering', 'computacao': 'computing',
  'angola': 'Angola', 'angolano': 'Angola', 'angolana': 'Angola', 'luanda': 'Luanda', 'africa': 'Africa', 'africano': 'African', 'africana': 'African', 'mocambique': 'Mozambique', 'brasil': 'Brazil', 'portugal': 'Portugal',
  'nigeria': 'Nigeria', 'quenia': 'Kenya', 'africa do sul': 'South Africa', 'namibia': 'Namibia', 'congo': 'Congo', 'lusofonia': 'Portuguese-speaking countries', 'palop': 'Portuguese-speaking African countries'
};
var STOP = ('a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela pelos pelas para com sem sobre entre e ou que como seu sua seus suas este esta estes estas esse essa isso ' +
  'nao mais menos muito muita ao aos à às caso estudo estudos analise papel uso utilizacao influencia relacao contributo contribuicao perspetiva perspectiva desafios oportunidades factores fatores nivel periodo actual atual').split(' ');
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\- ]/g, ' ').replace(/\s+/g, ' ').trim(); }
var KEYS = Object.keys(D).sort(function (a, b) { return b.split(' ').length - a.split(' ').length || b.length - a.length; });
/* Devolve uma lista de termos em inglês (frases primeiro), sem repetições. */
function sugerir(tema) {
  var t = ' ' + norm(tema) + ' ', hits = [];
  KEYS.forEach(function (k) {
    if (k.indexOf(' ') < 0) return;
    var re = ' ' + k + ' ', p = t.indexOf(re);
    while (p > -1) { hits.push({ p: p, v: D[k] }); t = t.slice(0, p) + ' ' + new Array(re.length - 1).join('|') + ' ' + t.slice(p + re.length); p = t.indexOf(re); }
  });
  var re2 = /[a-z0-9\-]+/g, m;
  while ((m = re2.exec(t))) {
    var w = m[0];
    if (STOP.indexOf(w) > -1 || w.length < 3) continue;
    if (D[w]) hits.push({ p: m.index, v: D[w] });
    else if (/^[a-z]{4,}$/.test(w)) hits.push({ p: m.index, v: w }); // muitos termos técnicos são iguais ou quase iguais em inglês
  }
  hits.sort(function (a, b) { return a.p - b.p; });
  var seen = {};
  return hits.map(function (h) { return h.v; }).filter(function (x) { var k = x.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, 6);
}
var G = typeof window !== 'undefined' ? window : globalThis;
G.AVITERMOS = { sugerir: sugerir, size: KEYS.length };
if (typeof module !== 'undefined') module.exports = G.AVITERMOS;
})();
