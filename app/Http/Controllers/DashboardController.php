<?php

namespace App\Http\Controllers;

use App\Models\Design;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    private const ACTIVITY_FIELDS = [
        'id', 'name', 'slug', 'visibility', 'updated_at', 'published_at',
        'usage_count', 'fork_count', 'parent_design_id',
    ];

    public function index(Request $request)
    {
        $user = $request->user();
        $owned = $user->designs();
        $published = $user->designs()->published();
        $drafts = $user->designs()->drafts();

        return Inertia::render('Dashboard', [
            'stats' => [
                'designs' => (clone $owned)->count(),
                'published' => (clone $published)->count(),
                'drafts' => (clone $drafts)->count(),
                'forks' => (clone $owned)->whereNotNull('parent_design_id')->count(),
                'forksReceived' => (clone $owned)->sum('fork_count'),
                'validUses' => (clone $owned)->sum('usage_count'),
                'favorites' => $user->favorites()->count(),
            ],
            'activity' => [
                'published' => (clone $published)->latest('published_at')->limit(8)->get(self::ACTIVITY_FIELDS),
                'drafts' => (clone $drafts)->latest('updated_at')->limit(8)->get(self::ACTIVITY_FIELDS),
                'recentlyEdited' => (clone $owned)->latest('updated_at')->limit(8)->get(self::ACTIVITY_FIELDS),
            ],
            'myDesigns' => (clone $owned)->latest('updated_at')->limit(8)->get(self::ACTIVITY_FIELDS),
            'myFavorites' => $user->favorites()
                ->with('user:id,username,name')
                ->where('designs.visibility', 'published')
                ->latest('design_favorites.created_at')
                ->limit(6)
                ->get(['designs.id', 'designs.name', 'designs.slug', 'designs.visibility', 'designs.user_id']),
        ]);
    }

    public function designs(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Dashboard/Designs', [
            'designs' => $user->designs()->latest('updated_at')->get(self::ACTIVITY_FIELDS),
            'groups' => [
                'published' => $user->designs()->published()->latest('published_at')->get(self::ACTIVITY_FIELDS),
                'drafts' => $user->designs()->drafts()->latest('updated_at')->get(self::ACTIVITY_FIELDS),
                'recentlyEdited' => $user->designs()->latest('updated_at')->get(self::ACTIVITY_FIELDS),
            ],
        ]);
    }

    public function forks(Request $request)
    {
        $forks = $request->user()->designs()
            ->whereNotNull('parent_design_id')
            ->with(['source:id,name,slug,user_id', 'source.user:id,name,username'])
            ->latest()
            ->get(['id', 'name', 'slug', 'visibility', 'updated_at', 'parent_design_id', 'source_design_id']);

        return Inertia::render('Dashboard/Forks', ['forks' => $forks]);
    }

    public function favorites(Request $request)
    {
        $favorites = $request->user()->favorites()
            ->with('user:id,username,name')
            ->where('designs.visibility', 'published')
            ->latest('design_favorites.created_at')
            ->get(['designs.id', 'designs.name', 'designs.slug', 'designs.visibility', 'designs.user_id', 'designs.usage_count', 'designs.fork_count']);

        return Inertia::render('Dashboard/Favorites', ['favorites' => $favorites]);
    }

    public function versions(Request $request, Design $design)
    {
        abort_unless($design->user_id === $request->user()->id || $request->user()->isModerator(), 403);
        $design->load(['versions' => fn ($q) => $q->orderByDesc('version_number'), 'versions.license']);

        return Inertia::render('Dashboard/Versions', [
            'design' => $design->only(['id', 'name', 'slug', 'visibility', 'latest_published_version_id']),
            'versions' => $design->versions,
        ]);
    }
}
