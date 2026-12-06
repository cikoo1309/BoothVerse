<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\License;

class LicenseSeeder extends Seeder
{
    public function run(): void
    {
        $licenses = [
            [
                'identifier' => 'cc0',
                'name' => 'CC0 1.0 Universal',
                'version' => '1.0',
                'official_url' => 'https://creativecommons.org/publicdomain/zero/1.0/',
                'allows_commercial' => true,
                'allows_modification' => true,
                'allows_redistribution' => true,
                'requires_attribution' => false,
                'requires_share_alike' => false,
                'active' => true,
            ],
            [
                'identifier' => 'by',
                'name' => 'Creative Commons Attribution 4.0 International',
                'version' => '4.0',
                'official_url' => 'https://creativecommons.org/licenses/by/4.0/',
                'allows_commercial' => true,
                'allows_modification' => true,
                'allows_redistribution' => true,
                'requires_attribution' => true,
                'requires_share_alike' => false,
                'active' => true,
            ],
            [
                'identifier' => 'by-sa',
                'name' => 'Creative Commons Attribution-ShareAlike 4.0 International',
                'version' => '4.0',
                'official_url' => 'https://creativecommons.org/licenses/by-sa/4.0/',
                'allows_commercial' => true,
                'allows_modification' => true,
                'allows_redistribution' => true,
                'requires_attribution' => true,
                'requires_share_alike' => true,
                'active' => true,
            ],
            [
                'identifier' => 'by-nc',
                'name' => 'Creative Commons Attribution-NonCommercial 4.0 International',
                'version' => '4.0',
                'official_url' => 'https://creativecommons.org/licenses/by-nc/4.0/',
                'allows_commercial' => false,
                'allows_modification' => true,
                'allows_redistribution' => true,
                'requires_attribution' => true,
                'requires_share_alike' => false,
                'active' => true,
            ],
        ];

        foreach ($licenses as $license) {
            License::create($license);
        }
    }
}