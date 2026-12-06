<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Tag;

class TagSeeder extends Seeder
{
    public function run(): void
    {
        $tags = [
            ['name' => 'Classic', 'slug' => 'classic'],
            ['name' => 'Minimalist', 'slug' => 'minimalist'],
            ['name' => 'Editorial', 'slug' => 'editorial'],
            ['name' => 'Retro', 'slug' => 'retro'],
            ['name' => 'Vintage', 'slug' => 'vintage'],
            ['name' => 'Pastel', 'slug' => 'pastel'],
            ['name' => 'Monochrome', 'slug' => 'monochrome'],
            ['name' => 'Celebration', 'slug' => 'celebration'],
            ['name' => 'Wedding', 'slug' => 'wedding'],
            ['name' => 'Event', 'slug' => 'event'],
            ['name' => 'Custom Layout', 'slug' => 'custom-layout'],
        ];

        foreach ($tags as $tag) {
            Tag::create($tag);
        }
    }
}