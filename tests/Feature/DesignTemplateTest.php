<?php

namespace Tests\Feature;

use App\Models\DesignTemplate;
use App\Models\User;
use App\Services\DesignSchemaValidator;
use Database\Seeders\DesignTemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DesignTemplateTest extends TestCase
{
    use RefreshDatabase;

    private function config(string $name = 'Template Design'): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => $name,
                'canvas' => ['width' => 600, 'height' => 1800, 'background' => '#FFFFFF'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 40, 'y' => 120, 'width' => 520, 'height' => 330],
                ],
            ],
        ];
    }

    public function test_seeder_loads_valid_official_templates(): void
    {
        $this->seed(DesignTemplateSeeder::class);

        $templates = DesignTemplate::all();
        $this->assertCount(5, $templates);

        $validator = app(DesignSchemaValidator::class);
        foreach ($templates as $template) {
            $this->assertTrue($validator->passes($template->config), "Template {$template->slug} is invalid.");
            $this->assertTrue($template->active);
        }
    }

    public function test_studio_create_receives_only_active_templates(): void
    {
        $user = User::factory()->create();

        DesignTemplate::create([
            'name' => 'Visible',
            'slug' => 'visible',
            'category' => 'Classic',
            'config' => $this->config('Visible'),
            'sort_order' => 1,
            'active' => true,
        ]);
        DesignTemplate::create([
            'name' => 'Hidden',
            'slug' => 'hidden',
            'config' => $this->config('Hidden'),
            'sort_order' => 2,
            'active' => false,
        ]);

        $response = $this->actingAs($user)->get(route('studio.create'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Studio/Create')
            ->has('templates', 1)
            ->where('templates.0.slug', 'visible'));
    }

    public function test_admin_can_create_update_and_delete_template(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)->post(route('admin.templates.store'), [
            'name' => 'Summer Booth',
            'category' => 'Seasonal',
            'description' => 'Warm summer template.',
            'config' => $this->config('Summer Booth'),
            'sort_order' => 3,
            'active' => true,
        ])->assertRedirect();

        $template = DesignTemplate::where('slug', 'summer-booth')->firstOrFail();
        $this->assertSame('Summer Booth', $template->name);

        $this->actingAs($admin)->patch(route('admin.templates.update', $template), [
            'name' => 'Summer Booth v2',
            'config' => $this->config('Summer Booth v2'),
            'active' => false,
        ])->assertRedirect();

        $template->refresh();
        $this->assertSame('Summer Booth v2', $template->name);
        $this->assertFalse($template->active);

        $this->actingAs($admin)->delete(route('admin.templates.destroy', $template))->assertRedirect();
        $this->assertDatabaseMissing('design_templates', ['id' => $template->id]);
    }

    public function test_admin_store_rejects_invalid_config(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $invalid = $this->config();
        $invalid['design']['elements'] = [
            ['id' => 'text-1', 'type' => 'text', 'text' => 'No photo slot', 'x' => 0, 'y' => 0, 'width' => 100, 'height' => 50],
        ];

        $this->actingAs($admin)->post(route('admin.templates.store'), [
            'name' => 'Broken',
            'config' => $invalid,
        ])->assertSessionHasErrors('config');

        $this->assertDatabaseMissing('design_templates', ['slug' => 'broken']);
    }

    public function test_non_admin_cannot_manage_templates(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get(route('admin.templates.index'))->assertForbidden();
        $this->actingAs($user)->post(route('admin.templates.store'), [
            'name' => 'Nope',
            'config' => $this->config('Nope'),
        ])->assertForbidden();

        $this->assertDatabaseCount('design_templates', 0);
    }
}
