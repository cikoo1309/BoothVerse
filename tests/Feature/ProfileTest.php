<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    private function config(string $name): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => $name,
                'canvas' => ['width' => 800, 'height' => 1200, 'background' => '#fff'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 0, 'y' => 0, 'width' => 100, 'height' => 100],
                ],
            ],
        ];
    }

    public function test_profile_page_is_displayed(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->get('/profile');

        $response->assertOk();
    }

    public function test_settings_pages_render_with_selected_section(): void
    {
        $user = User::factory()->create();

        $sections = [
            'settings.account' => 'account',
            'settings.profile' => 'profile',
            'settings.security' => 'security',
        ];

        foreach ($sections as $routeName => $section) {
            $this->actingAs($user)
                ->get(route($routeName))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Profile/Edit')
                    ->where('section', $section)
                );
        }
    }

    public function test_profile_information_can_be_updated(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/profile', [
                'name' => 'Test User',
                'email' => 'test@example.com',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $user->refresh();

        $this->assertSame('Test User', $user->name);
        $this->assertSame('test@example.com', $user->email);
        $this->assertNull($user->email_verified_at);
    }

    public function test_email_verification_status_is_unchanged_when_the_email_address_is_unchanged(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->patch('/profile', [
                'name' => 'Test User',
                'email' => $user->email,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $this->assertNotNull($user->refresh()->email_verified_at);
    }

    public function test_user_can_delete_their_account(): void
    {
        $user = User::factory()->create(['name' => 'Real Name']);

        $response = $this
            ->actingAs($user)
            ->delete('/profile', [
                'password' => 'password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/');

        $this->assertGuest();
        $deleted = $user->fresh();
        $this->assertNotNull($deleted);
        $this->assertSame('Deleted User', $deleted->name);
        $this->assertSame('deleted', $deleted->status);
        $this->assertStringStartsWith('deleted-user-' . $user->id . '-', $deleted->username);
        $this->assertNotSame('password', $deleted->password);
    }

    public function test_account_deletion_preserves_public_attribution_and_archives_drafts(): void
    {
        $user = User::factory()->create();

        $published = Design::create([
            'user_id' => $user->id,
            'name' => 'Published',
            'slug' => 'published',
            'working_config' => $this->config('Published'),
            'schema_version' => '1.0',
            'visibility' => 'published',
            'published_at' => now(),
        ]);
        $draft = Design::create([
            'user_id' => $user->id,
            'name' => 'Draft',
            'slug' => 'draft',
            'working_config' => $this->config('Draft'),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);

        $this->actingAs($user)
            ->delete('/profile', ['password' => 'password'])
            ->assertRedirect('/');

        $this->assertDatabaseHas('users', ['id' => $user->id, 'status' => 'deleted']);
        $this->assertDatabaseHas('designs', [
            'id' => $published->id,
            'user_id' => $user->id,
            'visibility' => 'published',
        ]);
        $this->assertDatabaseHas('designs', [
            'id' => $draft->id,
            'user_id' => $user->id,
            'visibility' => 'archived',
        ]);
    }

    public function test_correct_password_must_be_provided_to_delete_account(): void
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from('/profile')
            ->delete('/profile', [
                'password' => 'wrong-password',
            ]);

        $response
            ->assertSessionHasErrors('password')
            ->assertRedirect('/profile');

        $this->assertNotNull($user->fresh());
    }
}
