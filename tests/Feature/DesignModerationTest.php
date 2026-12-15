<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\DesignReport;
use App\Models\License;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DesignModerationTest extends TestCase
{
    use RefreshDatabase;

    private function config(string $name = 'Test Design'): array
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

    public function test_user_can_report_design(): void
    {
        $owner = User::factory()->create();
        $reporter = User::factory()->create();
        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Pub',
            'slug' => 'pub',
            'working_config' => $this->config('Pub'),
            'schema_version' => '1.0',
            'visibility' => 'published',
        ]);

        $response = $this->actingAs($reporter)->post(route('designs.report', $design), [
            'reason' => 'spam',
            'details' => 'bad',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('design_reports', ['design_id' => $design->id, 'reporter_user_id' => $reporter->id, 'status' => 'pending']);
    }

    public function test_admin_can_resolve_report_and_hide_design(): void
    {
        $owner = User::factory()->create();
        $reporter = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);
        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Pub',
            'slug' => 'pub',
            'working_config' => $this->config('Pub'),
            'schema_version' => '1.0',
            'visibility' => 'published',
        ]);
        $report = DesignReport::create([
            'reporter_user_id' => $reporter->id,
            'design_id' => $design->id,
            'reason' => 'spam',
            'status' => 'pending',
        ]);

        $response = $this->actingAs($admin)->patch(route('admin.reports.resolve', $report), [
            'status' => 'resolved',
            'hide_design' => true,
            'resolution_note' => 'done',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('design_reports', ['id' => $report->id, 'status' => 'resolved', 'reviewed_by' => $admin->id]);
        $this->assertDatabaseHas('designs', ['id' => $design->id, 'visibility' => 'hidden']);
    }

    public function test_non_owner_cannot_update_design(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $design = Design::create([
            'user_id' => $owner->id,
            'name' => 'Mine',
            'slug' => 'mine',
            'working_config' => $this->config('Mine'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);

        $response = $this->actingAs($other)->put(route('designs.update', $design), [
            'name' => 'Hacked',
            'config' => $this->config('Hacked'),
        ]);

        $response->assertForbidden();
    }

    public function test_only_moderators_can_view_admin_overview(): void
    {
        $user = User::factory()->create();
        $moderator = User::factory()->create(['role' => 'moderator']);

        $this->actingAs($user)
            ->get(route('admin.index'))
            ->assertForbidden();

        $this->actingAs($moderator)
            ->get(route('admin.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Overview')
                ->has('stats.users')
                ->has('recentReports')
                ->has('recentAuditLogs')
            );
    }
}
