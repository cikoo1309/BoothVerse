<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\DesignAsset;
use App\Models\License;
use App\Models\User;
use App\Services\DesignSchemaValidator;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DesignAssetTest extends TestCase
{
    use RefreshDatabase;

    private function config(string $name = 'Asset Design', array $elements = []): array
    {
        return [
            'schema_version' => '1.0',
            'design' => [
                'name' => $name,
                'canvas' => ['width' => 600, 'height' => 1800, 'background' => '#FFFFFF'],
                'elements' => array_merge([
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 40, 'y' => 120, 'width' => 520, 'height' => 330],
                ], $elements),
            ],
        ];
    }

    private function design(User $owner, array $config = []): Design
    {
        return Design::create([
            'user_id' => $owner->id,
            'name' => 'Asset Design',
            'slug' => 'asset-design-' . uniqid(),
            'working_config' => $config ?: $this->config(),
            'schema_version' => '1.0',
            'visibility' => 'draft',
        ]);
    }

    private function upload(User $owner, Design $design, string $name = 'art.png'): DesignAsset
    {
        $this->actingAs($owner)->postJson(route('designs.assets.store', $design), [
            'file' => UploadedFile::fake()->image($name, 200, 100),
        ])->assertCreated();

        return $design->assets()->latest('id')->firstOrFail();
    }

    public function test_owner_can_upload_image_asset(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $design = $this->design($owner);

        $response = $this->actingAs($owner)->postJson(route('designs.assets.store', $design), [
            'file' => UploadedFile::fake()->image('art.png', 200, 100),
        ]);

        $response->assertCreated()
            ->assertJsonPath('asset.width', 200)
            ->assertJsonPath('asset.height', 100)
            ->assertJsonPath('asset.mime_type', 'image/png');

        $asset = $design->assets()->firstOrFail();
        $this->assertSame('/assets/' . $asset->id, $asset->url);
        $this->assertSame($owner->id, $asset->uploaded_by);
        Storage::disk('local')->assertExists($asset->file_path);
    }

    public function test_non_owner_cannot_upload_or_delete(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $design = $this->design($owner);
        $asset = $this->upload($owner, $design);

        $this->actingAs($other)->postJson(route('designs.assets.store', $design), [
            'file' => UploadedFile::fake()->image('x.png', 10, 10),
        ])->assertForbidden();

        $this->actingAs($other)
            ->delete(route('designs.assets.destroy', [$design, $asset]))
            ->assertForbidden();
    }

    public function test_invalid_upload_is_rejected(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $design = $this->design($owner);

        $this->actingAs($owner)->postJson(route('designs.assets.store', $design), [
            'file' => UploadedFile::fake()->create('doc.pdf', 100, 'application/pdf'),
        ])->assertJsonValidationErrors('file');

        $this->assertDatabaseCount('design_assets', 0);
    }

    public function test_asset_access_respects_visibility(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $design = $this->design($owner);

        Storage::disk('local')->put('design-assets/test.png', 'fake-bytes');
        $asset = DesignAsset::create([
            'design_id' => $design->id,
            'uploaded_by' => $owner->id,
            'asset_type' => 'image',
            'storage_disk' => 'local',
            'file_path' => 'design-assets/test.png',
            'mime_type' => 'image/png',
            'file_size' => 10,
            'width' => 1,
            'height' => 1,
        ]);

        $this->get(route('assets.show', $asset))->assertNotFound();
        $this->actingAs($owner)->get(route('assets.show', $asset))->assertOk();
    }

    public function test_guest_can_view_published_design_asset(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $design = $this->design($owner);
        $design->update(['visibility' => 'published']);

        Storage::disk('local')->put('design-assets/published.png', 'fake-bytes');
        $asset = DesignAsset::create([
            'design_id' => $design->id,
            'uploaded_by' => $owner->id,
            'asset_type' => 'image',
            'storage_disk' => 'local',
            'file_path' => 'design-assets/published.png',
            'mime_type' => 'image/png',
            'file_size' => 10,
            'width' => 1,
            'height' => 1,
        ]);

        $this->get(route('assets.show', $asset))->assertOk();
    }

    public function test_update_allows_owned_asset_but_rejects_foreign_asset(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $design = $this->design($owner);
        $asset = $this->upload($owner, $design);

        $image = [
            'id' => 'img-1',
            'type' => 'image',
            'assetId' => $asset->id,
            'src' => $asset->url,
            'x' => 40,
            'y' => 500,
            'width' => 200,
            'height' => 100,
        ];

        $this->actingAs($owner)->put(route('designs.update', $design), [
            'name' => $design->name,
            'config' => $this->config($design->name, [$image]),
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertSame($asset->id, $design->fresh()->working_config['design']['elements'][1]['assetId']);

        $otherDesign = $this->design(User::factory()->create());
        $otherOwner = $otherDesign->user;
        $foreign = $this->upload($otherOwner, $otherDesign, 'other.png');

        $image['assetId'] = $foreign->id;
        $image['src'] = $foreign->url;

        $this->actingAs($owner)->put(route('designs.update', $design), [
            'name' => $design->name,
            'config' => $this->config($design->name, [$image]),
        ])->assertSessionHasErrors('config');
    }

    public function test_asset_cannot_be_deleted_while_referenced(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $design = $this->design($owner);
        $asset = $this->upload($owner, $design);

        $design->update([
            'working_config' => $this->config($design->name, [[
                'id' => 'img-1',
                'type' => 'image',
                'assetId' => $asset->id,
                'src' => $asset->url,
                'x' => 40,
                'y' => 500,
                'width' => 200,
                'height' => 100,
            ]]),
        ]);

        $this->actingAs($owner)
            ->delete(route('designs.assets.destroy', [$design, $asset]))
            ->assertSessionHasErrors('asset');

        $this->assertDatabaseHas('design_assets', ['id' => $asset->id]);

        $design->update(['working_config' => $this->config($design->name)]);

        $this->actingAs($owner)
            ->delete(route('designs.assets.destroy', [$design, $asset]))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('design_assets', ['id' => $asset->id]);
        Storage::disk('local')->assertMissing($asset->file_path);
    }

    public function test_fork_copies_assets_and_remaps_references(): void
    {
        Storage::fake('local');
        $this->seed(\Database\Seeders\LicenseSeeder::class);

        $owner = User::factory()->create();
        $design = $this->design($owner);
        $asset = $this->upload($owner, $design);

        $design->update([
            'working_config' => $this->config($design->name, [[
                'id' => 'img-1',
                'type' => 'image',
                'assetId' => $asset->id,
                'src' => $asset->url,
                'x' => 40,
                'y' => 500,
                'width' => 200,
                'height' => 100,
            ]]),
        ]);

        $license = License::where('allows_modification', true)->where('allows_redistribution', true)->firstOrFail();

        $this->actingAs($owner)->post(route('designs.publish', $design), [
            'license_id' => $license->id,
        ])->assertRedirect();

        $forker = User::factory()->create();
        $this->actingAs($forker)->post(route('designs.fork', $design))->assertRedirect();

        $fork = Design::where('user_id', $forker->id)->latest('id')->firstOrFail();
        $copied = $fork->assets()->firstOrFail();

        $this->assertNotSame($asset->id, $copied->id);
        $this->assertSame($asset->checksum, $copied->checksum);
        Storage::disk('local')->assertExists($copied->file_path);

        $element = $fork->working_config['design']['elements'][1];
        $this->assertSame($copied->id, $element['assetId']);
        $this->assertSame($copied->url, $element['src']);
    }

    public function test_validator_requires_managed_asset_reference_for_images(): void
    {
        $validator = app(DesignSchemaValidator::class);

        $missing = $this->config('X', [[
            'id' => 'img-1', 'type' => 'image', 'x' => 0, 'y' => 0, 'width' => 100, 'height' => 100,
        ]]);
        $this->assertFalse($validator->passes($missing));

        $badSrc = $this->config('X', [[
            'id' => 'img-1', 'type' => 'image', 'assetId' => 5, 'src' => '/assets/6', 'x' => 0, 'y' => 0, 'width' => 100, 'height' => 100,
        ]]);
        $this->assertFalse($validator->passes($badSrc));

        $valid = $this->config('X', [[
            'id' => 'img-1', 'type' => 'image', 'assetId' => 5, 'src' => '/assets/5', 'x' => 0, 'y' => 0, 'width' => 100, 'height' => 100,
        ]]);
        $this->assertTrue($validator->passes($valid));
    }
}
