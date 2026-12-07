<?php

namespace Database\Seeders;

use App\Models\DesignTemplate;
use Illuminate\Database\Seeder;

class DesignTemplateSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/design_templates.json');
        if (!is_file($path)) {
            return;
        }

        $templates = json_decode(file_get_contents($path), true);
        if (!is_array($templates)) {
            return;
        }

        foreach (array_values($templates) as $index => $template) {
            $config = $template['config'] ?? null;
            if (!is_array($config)) {
                continue;
            }

            DesignTemplate::updateOrCreate(
                ['slug' => $template['id'] ?? $index],
                [
                    'name' => $template['name'] ?? 'Untitled Template',
                    'category' => $template['category'] ?? null,
                    'description' => $template['description'] ?? null,
                    'config' => $config,
                    'sort_order' => $index,
                    'active' => true,
                ],
            );
        }
    }
}
