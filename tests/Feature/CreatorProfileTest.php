<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CreatorProfileTest extends TestCase
{
    use RefreshDatabase;

    private function config(string $name): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => $name,
                'canvas' => ['width' => 1200, 'height' => 1800, 'background' => '#fff'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 100, 'y' => 200, 'width' => 1000, 'height' => 600],
                ],
            ],
        ];
    }

    public function test_creator_profile_shows_only_public_contribution_totals_and_forks(): void
    {
        $creator = User::factory()->create(['name' => 'Creator', 'username' => 'creator']);

        $source = Design::create([
            'user_id' => $creator->id,
            'name' => 'Source',
            'slug' => 'source',
            'working_config' => $this->config('Source'),
            'visibility' => 'published',
            'published_at' => now(),
            'usage_count' => 12,
            'fork_count' => 4,
        ]);
        $fork = Design::create([
            'user_id' => $creator->id,
            'name' => 'Fork',
            'slug' => 'fork',
            'working_config' => $this->config('Fork'),
            'visibility' => 'published',
            'published_at' => now(),
            'parent_design_id' => $source->id,
            'source_design_id' => $source->id,
            'usage_count' => 3,
            'fork_count' => 1,
        ]);
        $privateFork = Design::create([
            'user_id' => $creator->id,
            'name' => 'Private Fork',
            'slug' => 'private-fork',
            'working_config' => $this->config('Private Fork'),
            'visibility' => 'draft',
            'parent_design_id' => $source->id,
            'source_design_id' => $source->id,
        ]);
        Design::create([
            'user_id' => $creator->id,
            'name' => 'Draft',
            'slug' => 'draft',
            'working_config' => $this->config('Draft'),
            'visibility' => 'draft',
            'usage_count' => 99,
        ]);

        $this->get(route('creators.show', $creator))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Creators/Show')
                ->where('creator.username', 'creator')
                ->where('totals.publishedDesigns', 2)
                ->where('totals.validUses', 15)
                ->where('totals.forksReceived', 5)
                ->where('totals.forkedDesigns', 1)
                ->has('designs.data', 2)
                ->has('forkedDesigns.data', 1)
                ->where('forkedDesigns.data.0.slug', $fork->slug)
                ->where('forkedDesigns.data.0.source.slug', $source->slug)
                ->missing('creator.email')
                ->missing('designs.data.*.working_config')
                ->missing('forkedDesigns.data.*.working_config')
            );

        $this->assertSame('draft', $privateFork->fresh()->visibility);
    }
}
