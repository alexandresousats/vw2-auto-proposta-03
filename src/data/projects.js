// Projetos de exemplo usados só quando o CMS ainda não tem projetos cadastrados.
// Os mesmos exemplos são criados no banco pelo DemoProjectsSeeder (cms-laravel).
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`

export const projects = [
  { id: 1, slug: 'clinica-vitalis', name: 'Clínica Vitalis', category: 'Identidade Visual, Social Media', image: img('photo-1519494026892-80bbd2d6fd0d') },
  { id: 2, slug: 'casa-aurora', name: 'Casa Aurora', category: 'Social Media, Tráfego Pago', image: img('photo-1441986300917-64674bd600d8') },
  { id: 3, slug: 'noir-parfum', name: 'Noir Parfum', category: 'Identidade Visual', image: img('photo-1618005182384-a83a8bd57fbe') },
  { id: 4, slug: 'novatech', name: 'NovaTech', category: 'Sites, Tráfego Pago', image: img('photo-1460925895917-afdab827c52f') },
  { id: 5, slug: 'clean-glow', name: 'Clean & Glow', category: 'Identidade Visual, Audiovisual', image: img('photo-1602143407151-7111542de6e8') },
  { id: 6, slug: 'atlas-imoveis', name: 'Atlas Imóveis', category: 'Sites, Tráfego Pago', image: img('photo-1560518883-ce09059eeffa') },
  { id: 7, slug: 'aurora-skincare', name: 'Aurora Skincare', category: 'Audiovisual, Social Media', image: img('photo-1614850523296-d8c1af93d400') },
  { id: 8, slug: 'violet-studio', name: 'Violet Studio', category: 'Identidade Visual', image: img('photo-1618004912476-29818d81ae2e') },
  { id: 9, slug: 'concrete-form', name: 'Concrete Form', category: 'Sites', image: img('photo-1497366216548-37526070297c') },
]
