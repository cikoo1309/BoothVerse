<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\License;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DesignUsageTest extends TestCase
{
    use RefreshDatabase;

    private function config(): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => 'Pub',
                'canvas' => ['width' => 1200, 'height' => 1800, 'background' => '#fff'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 100, 'y' => 200, 'width' => 1000, 'height' => 600],
                ],
            ],
        ];
    }

    public function test_completed_capture_tracks_usage_once_per_session_version(): void
    {
        $this->seed(\Database\Seeders\LicenseSeeder::class);
        $owner = User::factory()->create();
        $license = License::first();
        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Pub',
            'slug' => 'pub',
            'working_config' => $this->config(),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);
        $this->actingAs($owner)->post(route('designs.publish', $design), ['license_id' => $license->id]);
        $design->refresh();

        $payload = ['session_id' => 'sess-1', 'completed' => true, 'published_version_id' => $design->latest_published_version_id];
        $this->postJson(route('designs.usage', $design), $payload)->assertOk()->assertJson(['ok' => true]);
        $this->postJson(route('designs.usage', $design), $payload)->assertOk()->assertJson(['deduped' => true]);

        $design->refresh();
        $this->assertSame(1, $design->usage_count);
        $this->assertDatabaseCount('design_usages', 1);
    }

    public function test_incomplete_capture_is_not_tracked(): void
    {
        $owner = User::factory()->create();
        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Pub',
            'slug' => 'pub2',
            'working_config' => $this->config(),
            'schema_version' => '1.0',
            'visibility' => 'published',
        ]);

        $this->postJson(route('designs.usage', $design), ['session_id' => 'sess-2', 'completed' => false])->assertStatus(422);
        $this->assertDatabaseCount('design_usages', 0);
    }
}
