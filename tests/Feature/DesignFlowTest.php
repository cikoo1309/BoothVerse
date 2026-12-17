<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\License;
use App\Models\User;
use Database\Seeders\LicenseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DesignFlowTest extends TestCase
{
    use RefreshDatabase;

    private function seedLicenses(): void
    {
        $this->seed(LicenseSeeder::class);
    }

    private function config(string $name = 'Test Design'): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => $name,
                'canvas' => ['width' => 1200, 'height' => 1800, 'background' => '#fff'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 100, 'y' => 200, 'width' => 1000, 'height' => 600],
                    ['id' => 'title', 'type' => 'text', 'text' => $name, 'x' => 100, 'y' => 100, 'width' => 1000, 'fontSize' => 48],
                ],
            ],
        ];
    }

    public function test_user_can_create_design_draft(): void
    {
        $user = User::factory()->create();
        $response = $this->actingAs($user)->post(route('designs.store'), [
            'name' => 'My Design',
            'description' => 'desc',
            'config' => $this->config('My Design'),
        ]);

        $design = Design::first();
        $response->assertRedirect(route('studio.edit', $design));
        $this->assertDatabaseHas('designs', ['name' => 'My Design', 'visibility' => 'draft', 'user_id' => $user->id]);
    }

    public function test_owner_can_publish_design(): void
    {
        $this->seedLicenses();
        $user = User::factory()->create();
        $design = Design::create([
            'user_id' => $user->id,
            'name' => 'Pub',
            'slug' => 'pub',
            'working_config' => $this->config('Pub'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);
        $license = License::first();

        $response = $this->actingAs($user)->post(route('designs.publish', $design), [
            'license_id' => $license->id,
            'change_description' => 'v1',
        ]);

        $response->assertRedirect(route('designs.show', $design));
        $design->refresh();
        $this->assertEquals('published', $design->visibility);
        $this->assertNotNull($design->latest_published_version_id);
        $this->assertDatabaseCount('design_versions', 1);
    }

    public function test_published_design_can_be_forked(): void
    {
        $this->seedLicenses();
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $license = License::where('allows_modification', true)->where('allows_redistribution', true)->first();
        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Source',
            'slug' => 'source',
            'working_config' => $this->config('Source'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);
        $this->actingAs($owner)->post(route('designs.publish', $design), ['license_id' => $license->id]);

        $response = $this->actingAs($other)->post(route('designs.fork', $design->fresh()));
        $fork = Design::where('name', 'Fork of Source')->first();
        $this->assertNotNull($fork);
        $response->assertRedirect(route('studio.edit', $fork));
        $this->assertDatabaseHas('design_forks', ['forked_design_id' => $fork->id, 'source_design_id' => $design->id]);
    }

    public function test_guest_cannot_store_design(): void
    {
        $response = $this->post(route('designs.store'), [
            'name' => 'X',
            'config' => $this->config('X'),
        ]);
        $response->assertRedirect(route('login'));
    }

    public function test_owner_can_restore_published_version_into_working_config(): void
    {
        $this->seedLicenses();
        $user = User::factory()->create();
        $license = License::first();
        $design = Design::create([
            'user_id' => $user->id,
            'name' => 'V1',
            'slug' => 'v1',
            'working_config' => $this->config('V1'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);
        $this->actingAs($user)->post(route('designs.publish', $design), ['license_id' => $license->id]);
        $version = $design->fresh()->versions()->first();

        $this->actingAs($user)->put(route('designs.update', $design), [
            'name' => 'V2 draft',
            'config' => $this->config('V2 draft'),
        ]);
        $design->refresh();
        $this->assertSame('V2 draft', $design->working_config['design']['name']);

        $response = $this->actingAs($user)->post(route('designs.versions.restore', [$design, $version]));
        $response->assertRedirect();
        $design->refresh();
        $this->assertSame('V1', $design->working_config['design']['name']);
        $this->assertSame('published', $design->visibility);
    }

    public function test_dashboard_subpages_render_owned_designs_forks_and_favorites(): void
    {
        $this->seedLicenses();
        $owner = User::factory()->create();
        $user = User::factory()->create();
        $license = License::first();

        $source = Design::create([
            'user_id' => $owner->id,
            'name' => 'Source',
            'slug' => 'source',
            'working_config' => $this->config('Source'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);
        $this->actingAs($owner)->post(route('designs.publish', $source), ['license_id' => $license->id]);
        $source->refresh();

        $fork = Design::create([
            'user_id' => $user->id,
            'name' => 'My Fork',
            'slug' => 'my-fork',
            'working_config' => $this->config('My Fork'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
            'parent_design_id' => $source->id,
            'source_design_id' => $source->id,
        ]);
        $user->favorites()->attach($source->id);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('stats.designs', 1)
                ->where('stats.drafts', 1)
                ->where('stats.forks', 1)
                ->where('stats.favorites', 1)
                ->has('activity.drafts', 1)
                ->has('activity.recentlyEdited', 1)
                ->has('myDesigns', 1)
                ->has('myFavorites', 1)
                ->missing('activity.drafts.0.working_config')
            );

        $this->get(route('dashboard.designs'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Designs')
                ->has('designs', 1)
                ->has('groups.drafts', 1)
                ->has('groups.recentlyEdited', 1)
                ->has('groups.published', 0)
            );

        $this->get(route('dashboard.forks'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Forks')
                ->has('forks', 1)
                ->where('forks.0.source.slug', 'source')
            );

        $this->get(route('dashboard.favorites'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Dashboard/Favorites')->has('favorites', 1));

        $this->assertNotNull($fork);
    }

    public function test_owner_can_view_version_history_and_other_user_cannot(): void
    {
        $this->seedLicenses();
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Versioned',
            'slug' => 'versioned',
            'working_config' => $this->config('Versioned'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);
        $this->actingAs($owner)->post(route('designs.publish', $design), ['license_id' => License::first()->id]);

        $this->actingAs($owner)
            ->get(route('dashboard.designs.versions', $design->fresh()))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Versions')
                ->where('design.slug', 'versioned')
                ->has('versions', 1)
            );

        $this->actingAs($other)
            ->get(route('dashboard.designs.versions', $design->fresh()))
            ->assertForbidden();
    }
}
