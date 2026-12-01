<?php

namespace Database\Seeders;

use App\Models\Project;
use Illuminate\Database\Seeder;

/**
 * Projetos de exemplo do portfólio. Edite ou apague em Projetos no admin.
 * Não sobrescreve projetos já existentes com o mesmo slug.
 */
class DemoProjectsSeeder extends Seeder
{
    public function run(): void
    {
        $img = fn (string $id) => "https://images.unsplash.com/{$id}?auto=format&fit=crop&w=1600&q=80";

        $projects = [
            ['Clínica Vitalis', 'clinica-vitalis', 'Identidade Visual, Social Media', 'Saúde', 'photo-1519494026892-80bbd2d6fd0d',
                'Nova marca e calendário de conteúdo para uma clínica que queria lotar a agenda com pacientes particulares.'],
            ['Casa Aurora', 'casa-aurora', 'Social Media, Tráfego Pago', 'Varejo', 'photo-1441986300917-64674bd600d8',
                'Gestão de Instagram e campanhas sazonais que transformaram seguidores em compradores recorrentes.'],
            ['Noir Parfum', 'noir-parfum', 'Identidade Visual', 'Perfumaria', 'photo-1618005182384-a83a8bd57fbe',
                'Identidade e embalagem para uma perfumaria autoral com posicionamento premium.'],
            ['NovaTech', 'novatech', 'Sites, Tráfego Pago', 'Software B2B', 'photo-1460925895917-afdab827c52f',
                'Site de alta conversão e mídia paga para gerar reuniões comerciais qualificadas todos os meses.'],
            ['Clean & Glow', 'clean-glow', 'Identidade Visual, Audiovisual', 'Cosméticos', 'photo-1602143407151-7111542de6e8',
                'Marca, embalagem e vídeos de lançamento para uma linha de skincare.'],
            ['Atlas Imóveis', 'atlas-imoveis', 'Sites, Tráfego Pago', 'Imobiliário', 'photo-1560518883-ce09059eeffa',
                'Páginas de captura por empreendimento e campanhas que encheram a agenda de visitas.'],
            ['Aurora Skincare', 'aurora-skincare', 'Audiovisual, Social Media', 'Cosméticos', 'photo-1614850523296-d8c1af93d400',
                'Produção de Reels e conteúdo de produto com estética editorial.'],
            ['Violet Studio', 'violet-studio', 'Identidade Visual', 'Design', 'photo-1618004912476-29818d81ae2e',
                'Rebranding completo para um estúdio criativo que queria cobrar mais pelo próprio trabalho.'],
            ['Concrete Form', 'concrete-form', 'Sites', 'Arquitetura', 'photo-1497366216548-37526070297c',
                'Site portfólio para escritório de arquitetura, com foco em pedidos de orçamento.'],
        ];

        foreach ($projects as $order => [$name, $slug, $category, $client, $image, $description]) {
            Project::query()->firstOrCreate(['slug' => $slug], [
                'name' => $name,
                'category' => $category,
                'client' => $client,
                'year' => '2026',
                'image_url' => $img($image),
                'description' => $description,
                'blocks' => [
                    ['type' => 'heading', 'data' => ['text' => 'O desafio', 'level' => 'h2']],
                    ['type' => 'text', 'data' => ['content' => $description]],
                    ['type' => 'heading', 'data' => ['text' => 'O que fizemos', 'level' => 'h2']],
                    ['type' => 'text', 'data' => ['content' => "Texto de exemplo. Substitua pela descrição real do projeto no admin, em **Projetos → {$name}**."]],
                ],
                'gallery' => [],
                'tall' => $order % 2 === 0,
                'featured' => true,
                'order' => $order,
            ]);
        }
    }
}
