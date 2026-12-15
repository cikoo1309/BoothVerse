<?php

namespace Tests\Feature;

use App\Models\Design;
use App\Models\License;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CatalogFiltersTest extends TestCase
{
    use RefreshDatabase;

    private function makeDesign(User $owner, string $name, array $config, array $attrs = []): Design
    {
        return Design::create(array_merge([
            'user_id' => $owner->id,
            'name' => $name,
            'slug' => Design::generateSlug($name),
            'working_config' => $config,
            'schema_version' => '1.0',
            'visibility' => 'published',
            'published_at' => now(),
        ], Design::metadataFromConfig($config), $attrs));
    }

    public function test_catalog_filters_by_slot_count_orientation_and_license(): void
    {
        $this->seed(\Database\Seeders\LicenseSeeder::class);
        $owner = User::factory()->create();
        $cc0 = License::where('identifier', 'cc0')->firstOrFail();
        $ccby = License::where('identifier', 'by')->firstOrFail();

        $four = [
            'schema_version' => '1.0',
            'design' => ['name' => 'Four', 'canvas' => ['width' => 600, 'height' => 1800, 'background' => '#fff'], 'elements' => [
                ['id'=>'s1','type'=>'photo_slot','x'=>0,'y'=>0,'width'=>100,'height'=>100],
                ['id'=>'s2','type'=>'photo_slot','x'=>0,'y'=>100,'width'=>100,'height'=>100],
                ['id'=>'s3','type'=>'photo_slot','x'=>0,'y'=>200,'width'=>100,'height'=>100],
                ['id'=>'s4','type'=>'photo_slot','x'=>0,'y'=>300,'width'=>100,'height'=>100],
            ]],
        ];
        $one = [
            'schema_version' => '1.0',
            'design' => ['name' => 'One', 'canvas' => ['width' => 1200, 'height' => 1200, 'background' => '#fff'], 'elements' => [
                ['id'=>'s1','type'=>'photo_slot','x'=>0,'y'=>0,'width'=>100,'height'=>100],
            ]],
        ];

        $this->makeDesign($owner, 'Strip Four', $four, ['license_id' => $cc0->id]);
        $this->makeDesign($owner, 'Square One', $one, ['license_id' => $ccby->id]);

        $this->get(route('designs.index', ['slot_count' => 4, 'orientation' => 'portrait', 'license' => 'cc0']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Designs/Index')
                ->has('designs.data', 1)
                ->where('designs.data.0.name', 'Strip Four')
            );
    }

    public function test_static_info_pages_render(): void
    {
        foreach (['terms', 'privacy', 'licensing', 'help'] as $route) {
            $this->get(route($route))->assertOk()->assertInertia(fn (Assert $page) => $page->component('Static/InfoPage')->has('title'));
        }
    }
}
