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
            ->with(['license', 'tags', 'latestPublishedVersion:id,design_id,design_config'])
            ->latest('published_at')
            ->paginate(12);

        $designs->through(function ($design) {
            $design->setAttribute('preview_config', $design->latestPublishedVersion?->design_config ?? $design->working_config);
            $design->unsetRelation('latestPublishedVersion');
            $design->makeHidden(['working_config']);
            return $design;
        });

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
