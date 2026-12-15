<?php

namespace App\Http\Controllers;

use App\Models\Design;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Dashboard', [
            'stats' => [
                'designs' => $user->designs()->count(),
                'published' => $user->designs()->where('visibility', 'published')->count(),
                'forks' => $user->designs()->whereNotNull('parent_design_id')->count(),
                'favorites' => $user->favorites()->count(),
            ],
            'myDesigns' => $user->designs()->latest()->limit(8)->get(['id', 'name', 'slug', 'visibility', 'updated_at', 'published_at', 'fork_count', 'usage_count']),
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
        $designs = $request->user()->designs()->latest()->get(['id', 'name', 'slug', 'visibility', 'updated_at', 'published_at', 'fork_count', 'usage_count', 'parent_design_id']);
        return Inertia::render('Dashboard/Designs', ['designs' => $designs]);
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
