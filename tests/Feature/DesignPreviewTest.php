<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\License;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DesignPreviewTest extends TestCase
{
    use RefreshDatabase;

    private function config(): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => 'Preview Design',
                'canvas' => ['width' => 600, 'height' => 1800, 'background' => '#FFFFFF'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 40, 'y' => 120, 'width' => 520, 'height' => 330],
                ],
            ],
        ];
    }

    private function publishedDesign(User $owner): Design
    {
        $this->seed(\Database\Seeders\LicenseSeeder::class);
        $license = License::where('allows_modification', true)->where('allows_redistribution', true)->first();

        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Preview Design',
            'slug' => 'preview-design',
            'working_config' => $this->config(),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);

        $this->actingAs($owner)->post(route('designs.publish', $design), ['license_id' => $license->id]);

        return $design->fresh();
    }

    public function test_public_index_exposes_renderable_preview_config_and_hides_working_config(): void
    {
        $owner = User::factory()->create();
        $this->publishedDesign($owner);

        $this->actingAs(User::factory()->create())
            ->get(route('designs.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Designs/Index')
                ->has('designs.data', 1)
                ->has('designs.data.0.preview_config.design.elements')
                ->missing('designs.data.0.working_config')
                ->missing('designs.data.0.user.email')
            );
    }

    public function test_public_detail_receives_preview_config(): void
    {
        $owner = User::factory()->create();
        $design = $this->publishedDesign($owner);

        $this->actingAs(User::factory()->create())
            ->get(route('designs.show', $design))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Designs/Show')
                ->where('previewConfig.design.name', 'Preview Design')
                ->missing('design.working_config')
                ->missing('design.user.email')
            );
    }

    public function test_public_pages_send_security_headers(): void
    {
        $this->get(route('designs.index'))
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    }

    public function test_owner_studio_edit_page_loads_working_config(): void
    {
        $owner = User::factory()->create();
        $design = $this->publishedDesign($owner);

        $this->actingAs($owner)
            ->get(route('studio.edit', $design))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Studio/Edit')
                ->where('design.slug', 'preview-design')
                ->has('design.working_config.design.elements')
                ->has('tags')
            );
    }

    public function test_capture_page_renders_for_published_design(): void
    {
        $owner = User::factory()->create();
        $design = $this->publishedDesign($owner);

        $this->actingAs(User::factory()->create())
            ->get(route('capture.show', $design->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Capture/Show')
                ->where('config.design.name', 'Preview Design')
                ->missing('design.working_config')
            );
    }
}
