<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\DesignUsage;
use App\Models\License;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CaptureVerticalSliceTest extends TestCase
{
    use RefreshDatabase;

    private function config(string $name = 'Booth'): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => $name,
                'canvas' => ['width' => 600, 'height' => 1800, 'background' => '#FFFFFF'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 40, 'y' => 120, 'width' => 520, 'height' => 330],
                    ['id' => 'slot-2', 'type' => 'photo_slot', 'x' => 40, 'y' => 470, 'width' => 520, 'height' => 330],
                    ['id' => 'title', 'type' => 'text', 'x' => 40, 'y' => 40, 'width' => 520, 'height' => 50, 'text' => 'OPEN BOOTH', 'fontSize' => 28, 'align' => 'center', 'color' => '#252525'],
                ],
            ],
        ];
    }

    private function publish(User $owner): Design
    {
        $this->seed(\Database\Seeders\LicenseSeeder::class);
        $license = License::first();

        $this->actingAs($owner)->post(route('designs.store'), [
            'name' => 'Booth',
            'config' => $this->config(),
        ]);
        $design = Design::where('name', 'Booth')->firstOrFail();

        $this->actingAs($owner)->post(route('designs.publish', $design), ['license_id' => $license->id]);

        return $design->fresh();
    }

    public function test_full_vertical_slice_create_publish_capture_and_track_usage(): void
    {
        $owner = User::factory()->create();
        $design = $this->publish($owner);

        $this->assertSame('published', $design->visibility);
        $this->assertNotNull($design->latest_published_version_id);

        $this->actingAs(User::factory()->create())
            ->get(route('capture.show', $design->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Capture/Show')
                ->where('config.design.name', 'Booth')
                ->has('config.design.elements', 3)
                ->missing('design.working_config')
                ->missing('design.user.email')
            );

        $payload = [
            'published_version_id' => $design->latest_published_version_id,
            'session_id' => 'session-abc',
            'completed' => true,
        ];

        $this->postJson(route('designs.usage', $design->slug), $payload)
            ->assertOk()
            ->assertJson(['ok' => true]);

        $this->postJson(route('designs.usage', $design->slug), $payload)
            ->assertOk()
            ->assertJson(['ok' => true, 'deduped' => true]);

        $this->assertSame(1, DesignUsage::where('design_id', $design->id)->count());
        $this->assertSame(1, $design->fresh()->usage_count);
        $this->assertDatabaseHas('design_usages', [
            'design_id' => $design->id,
            'session_id' => 'session-abc',
            'published_version_id' => $design->latest_published_version_id,
        ]);
    }

    public function test_usage_tracking_rejects_incomplete_or_invalid_version(): void
    {
        $owner = User::factory()->create();
        $design = $this->publish($owner);

        $this->postJson(route('designs.usage', $design->slug), [
            'session_id' => 'session-abc',
            'completed' => false,
        ])->assertStatus(422);

        $this->postJson(route('designs.usage', $design->slug), [
            'published_version_id' => 999999,
            'session_id' => 'session-abc',
            'completed' => true,
        ])->assertStatus(422);

        $this->assertSame(0, DesignUsage::count());
    }
}
