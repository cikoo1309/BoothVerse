<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;

class CreatorController extends Controller
{
    public function show(User $user)
    {
        $designs = $user->designs()
            ->published()
            ->with(['license', 'tags'])
            ->latest('published_at')
            ->paginate(12);

        return Inertia::render('Creators/Show', [
            'creator' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'bio' => $user->bio,
                'profile_image_path' => $user->profile_image_path,
            ],
            'designs' => $designs,
        ]);
    }
}
