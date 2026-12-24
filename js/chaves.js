/* AVI · Configuração dos certificados.
   keys: chaves PÚBLICAS usadas para verificar certificados. Só a AVI tem as chaves privadas.
   A chave "t1" é de TESTE: os certificados assinados com ela aparecem como "Certificado de teste, sem valor".
   Para ativar certificados oficiais: crie a chave na ferramenta de emissão e acrescente aqui a chave
   pública que ela mostra (kid, x, y), sem "test".
   base: endereço público da AVI usado nos links de verificação (vazio = endereço da página atual). */
window.AVI_CFG = {
  base: 'https://geremiasjosejoaomanuel.github.io/AVI/',
  whatsapp: '244945210073',
  keys: [
    { kid: 't1', test: true, x: 'OYkqo-BKxtK9yDilRTzVsIFVg6qa8K4FjZAU47ulaTk', y: 'dZBHVn3MEydbk8s0Lx492yPRmPEEIIpcMpMA19aUnpE' }
  ]
};
