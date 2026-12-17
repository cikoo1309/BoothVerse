<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;

class CreatorController extends Controller
{
    public function show(User $user)
    {
        $published = $user->designs()->published();

        $designs = (clone $published)
            ->with(['license', 'tags', 'latestPublishedVersion:id,design_id,design_config'])
            ->latest('published_at')
            ->paginate(12);

        $forkedDesigns = (clone $published)
            ->whereNotNull('parent_design_id')
            ->with([
                'license',
                'tags',
                'latestPublishedVersion:id,design_id,design_config',
                'source:id,name,slug,user_id',
                'source.user:id,name,username',
            ])
            ->latest('published_at')
            ->paginate(6);

        $transform = function ($design) {
            $design->setAttribute('preview_config', $design->latestPublishedVersion?->design_config ?? $design->working_config);
            $design->unsetRelation('latestPublishedVersion');
            $design->makeHidden(['working_config']);

            return $design;
        };

        $designs->through($transform);
        $forkedDesigns->through($transform);

        return Inertia::render('Creators/Show', [
            'creator' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'bio' => $user->bio,
                'profile_image_path' => $user->profile_image_path,
            ],
            'totals' => [
                'publishedDesigns' => (clone $published)->count(),
                'validUses' => (clone $published)->sum('usage_count'),
                'forksReceived' => (clone $published)->sum('fork_count'),
                'forkedDesigns' => (clone $published)->whereNotNull('parent_design_id')->count(),
            ],
            'designs' => $designs,
            'forkedDesigns' => $forkedDesigns,
        ]);
    }
}
