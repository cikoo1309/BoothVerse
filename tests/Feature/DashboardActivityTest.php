<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardActivityTest extends TestCase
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

    public function test_dashboard_activity_is_scoped_grouped_and_sorted(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        $published = Design::create([
            'user_id' => $user->id,
            'name' => 'Published',
            'slug' => 'published',
            'working_config' => $this->config('Published'),
            'visibility' => 'published',
            'published_at' => now()->subDay(),
            'usage_count' => 7,
            'fork_count' => 3,
        ]);

        DB::table('designs')->where('id', $published->id)->update(['created_at' => now()->subDays(10), 'updated_at' => now()->subDay()]);

        $draft = Design::create([
            'user_id' => $user->id,
            'name' => 'Draft',
            'slug' => 'draft',
            'working_config' => $this->config('Draft'),
            'visibility' => 'draft',
        ]);

        DB::table('designs')->where('id', $draft->id)->update(['created_at' => now()->subDays(8), 'updated_at' => now()]);

        $hidden = Design::create([
            'user_id' => $user->id,
            'name' => 'Hidden',
            'slug' => 'hidden',
            'working_config' => $this->config('Hidden'),
            'visibility' => 'hidden',
        ]);

        DB::table('designs')->where('id', $hidden->id)->update(['created_at' => now()->subDays(7), 'updated_at' => now()->subHour()]);

        $fork = Design::create([
            'user_id' => $user->id,
            'name' => 'Fork',
            'slug' => 'fork',
            'working_config' => $this->config('Fork'),
            'visibility' => 'draft',
            'parent_design_id' => $published->id,
            'source_design_id' => $published->id,
        ]);

        DB::table('designs')->where('id', $fork->id)->update(['updated_at' => now()->subMinutes(30)]);
        Design::create([
            'user_id' => $other->id,
            'name' => 'Foreign',
            'slug' => 'foreign',
            'working_config' => $this->config('Foreign'),
            'visibility' => 'published',
            'published_at' => now(),
        ]);
        $trashed = Design::create([
            'user_id' => $user->id,
            'name' => 'Trashed',
            'slug' => 'trashed',
            'working_config' => $this->config('Trashed'),
            'visibility' => 'published',
            'published_at' => now(),
            'usage_count' => 99,
        ]);
        $trashed->delete();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('stats.designs', 4)
                ->where('stats.published', 1)
                ->where('stats.drafts', 2)
                ->where('stats.forks', 1)
                ->where('stats.forksReceived', 3)
                ->where('stats.validUses', 7)
                ->where('activity.published.0.slug', 'published')
                ->where('activity.drafts.0.slug', 'draft')
                ->where('activity.recentlyEdited.0.slug', 'draft')
                ->where('activity.recentlyEdited.1.slug', 'fork')
                ->where('activity.recentlyEdited.2.slug', 'hidden')
                ->missing('activity.recentlyEdited.*.working_config')
                ->has('activity.recentlyEdited', 4)
                ->etc()
            );

        $this->get(route('dashboard.designs'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Designs')
                ->where('groups.published.0.slug', 'published')
                ->where('groups.drafts.0.slug', 'draft')
                ->where('groups.recentlyEdited.0.slug', 'draft')
                ->has('groups.recentlyEdited', 4)
                ->has('groups.drafts', 2)
            );
    }

    public function test_guest_cannot_view_dashboard_activity(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->get(route('dashboard.designs'))->assertRedirect(route('login'));
    }
}
