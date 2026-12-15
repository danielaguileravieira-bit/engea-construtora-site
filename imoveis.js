const imoveis = [
  {
    nome: "Residência Contemporânea", cidade: "Campinas/SP", condominio: "Condomínio de alto padrão", area: 420, suites: 4, destaque: "Piscina privativa", valor: 3850000,
    caracteristicas: ["Piscina privativa", "4 vagas", "Arquitetura contemporânea", "Integração entre ambientes internos e externos"]
  },
  {
    nome: "Residência Horizonte", cidade: "Valinhos/SP", condominio: "Condomínio fechado", area: 310, suites: 3, destaque: "Espaço gourmet", valor: 2490000,
    caracteristicas: ["Espaço gourmet", "4 vagas", "Arquitetura térrea contemporânea", "Paisagismo integrado"]
  },
  {
    nome: "Residência Reserva", cidade: "Vinhedo/SP", condominio: "Condomínio fechado", area: 480, suites: 4, destaque: "Vista panorâmica", valor: 4750000,
    caracteristicas: ["Piscina", "Vista panorâmica", "Integração com a natureza", "Acabamentos de alto padrão"]
  },
  {
    nome: "Residência Essenza", cidade: "Paulínia/SP", condominio: "Condomínio fechado", area: 280, suites: 3, destaque: "Área gourmet", valor: 1890000,
    caracteristicas: ["Área gourmet", "4 vagas", "Fachada contemporânea", "Pé-direito elevado"]
  },
  {
    nome: "Residência Signature", cidade: "Indaiatuba/SP", condominio: "Condomínio fechado", area: 350, suites: 4, destaque: "Piscina aquecida", valor: 2980000,
    caracteristicas: ["Piscina aquecida", "4 vagas", "Arquitetura minimalista", "Acabamentos sofisticados"]
  }
].map((imovel, index) => ({ ...imovel, imagem: `assets/residencia-${String(index + 1).padStart(2, "0")}.jpg` }));
