<?php

namespace Database\Seeders;

use App\Models\Design;
use App\Models\DesignVersion;
use App\Models\License;
use App\Models\User;
use Illuminate\Database\Seeder;

class CaptureE2ESeeder extends Seeder
{
    public function run(): void
    {
        $user = User::updateOrCreate([
            'email' => 'e2e@example.com',
        ], [
            'username' => 'e2e-capture',
            'name' => 'E2E Capture',
            'password' => bcrypt('password'),
            'email_verified_at' => now(),
            'role' => 'user',
            'status' => 'active',
        ]);

        $license = License::where('identifier', 'cc0')->firstOrFail();

        $config = [
            'schema_version' => '1.0',
            'design' => [
                'name' => 'E2E Capture Design',
                'canvas' => ['width' => 600, 'height' => 600, 'background' => '#FFFFFF'],
                'elements' => [
                    ['id' => 'slot-1', 'type' => 'photo_slot', 'x' => 40, 'y' => 220, 'width' => 160, 'height' => 160, 'fit' => 'cover'],
                    ['id' => 'slot-2', 'type' => 'photo_slot', 'x' => 220, 'y' => 220, 'width' => 160, 'height' => 160, 'fit' => 'cover'],
                    ['id' => 'slot-3', 'type' => 'photo_slot', 'x' => 400, 'y' => 220, 'width' => 160, 'height' => 160, 'fit' => 'cover'],
                    ['id' => 'title', 'type' => 'text', 'text' => 'E2E', 'x' => 40, 'y' => 40, 'width' => 520, 'height' => 80, 'fontSize' => 48, 'align' => 'center'],
                ],
            ],
            'output' => ['safe_margin' => 20, 'background_transparent' => false, 'default_format' => 'png'],
        ];

        $design = Design::updateOrCreate([
            'slug' => 'e2e-capture-design',
        ], array_merge([
            'user_id' => $user->id,
            'name' => 'E2E Capture Design',
            'description' => 'Deterministic published design for browser tests.',
            'working_config' => $config,
            'schema_version' => '1.0',
            'visibility' => 'published',
            'license_id' => $license->id,
            'published_at' => now(),
        ], Design::metadataFromConfig($config)));

        $version = DesignVersion::updateOrCreate([
            'design_id' => $design->id,
            'version_number' => 1,
        ], [
            'design_config' => $config,
            'schema_version' => '1.0',
            'license_id' => $license->id,
            'published_by' => $user->id,
            'published_at' => now(),
            'change_description' => 'E2E fixture',
        ]);

        $design->update(['latest_published_version_id' => $version->id]);
    }
}
