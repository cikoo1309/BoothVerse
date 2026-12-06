<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Design;
use App\Models\DesignVersion;
use App\Models\License;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class DesignController extends Controller
{
    public function index(Request $request)
    {
        $query = Design::published()
            ->with(['user', 'license', 'tags'])
            ->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($tag = $request->input('tag')) {
            $query->whereHas('tags', function ($q) use ($tag) {
                $q->where('slug', $tag);
            });
        }

        if ($license = $request->input('license')) {
            $query->whereHas('license', function ($q) use ($license) {
                $q->where('identifier', $license);
            });
        }

        $sort = $request->input('sort', 'newest');
        switch ($sort) {
            case 'recently_updated':
                $query->latest('updated_at');
                break;
            case 'most_used':
                $query->orderByDesc('usage_count');
                break;
            case 'most_forked':
                $query->orderByDesc('fork_count');
                break;
            default:
                $query->latest();
        }

        $designs = $query->paginate(12)->withQueryString();
        $licenses = License::where('active', true)->get();
        $tags = Tag::all();

        return inertia('Designs/Index', [
            'designs' => $designs,
            'licenses' => $licenses,
            'tags' => $tags,
            'filters' => $request->only(['search', 'tag', 'license', 'sort']),
        ]);
    }

    public function show(Design $design)
    {
        $user = auth()->user();
        $canViewNonPublic = $user && ($design->user_id === $user->id || $user->isModerator());
        if ($design->visibility !== 'published' && !$canViewNonPublic) {
            abort(404);
        }

        $design->load(['user', 'license', 'tags', 'forkRelationship.sourceDesign.user', 'forkRelationship.originalDesign.user', 'forkRelationship.originalCreator']);
        $design->setRelation('versions', $design->versions()->with('license')->orderByDesc('version_number')->get());

        $isOwner = $user && $design->user_id === $user->id;
        $isFavorited = $user ? $design->favoritedBy()->where('user_id', $user->id)->exists() : false;
        $canFork = $user ? Gate::forUser($user)->allows('fork', $design) : false;
        $canEdit = $user ? Gate::forUser($user)->allows('update', $design) : false;
        $canPublish = $user ? Gate::forUser($user)->allows('publish', $design) : false;

        return inertia('Designs/Show', [
            'design' => $design,
            'isOwner' => $isOwner,
            'isFavorited' => $isFavorited,
            'canFork' => $canFork,
            'canEdit' => $canEdit,
            'canPublish' => $canPublish,
            'licenses' => License::where('active', true)->get(),
        ]);
    }

    public function use(Design $design)
    {
        $user = auth()->user();
        $canViewNonPublic = $user && ($design->user_id === $user->id || $user->isModerator());
        if ($design->visibility !== 'published' && !$canViewNonPublic) {
            abort(404);
        }
        $design->load(['user', 'license', 'latestPublishedVersion']);
        $config = $design->latestPublishedVersion?->design_config ?? $design->working_config;
        return inertia('Capture/Show', [
            'design' => $design,
            'config' => $config,
        ]);
    }

    public function trackUsage(Request $request, Design $design)
    {
        $user = auth()->user();
        $canViewNonPublic = $user && ($design->user_id === $user->id || $user->isModerator());
        if ($design->visibility !== 'published' && !$canViewNonPublic) {
            abort(404);
        }
        $validated = $request->validate([
            'published_version_id' => 'nullable|integer|exists:design_versions,id',
            'session_id' => 'required|string|max:100',
            'completed' => 'required|boolean',
        ]);

        if (!($validated['completed'] ?? false)) {
            return response()->json(['ok' => false, 'message' => 'Only completed exports are tracked.'], 422);
        }

        $versionId = $validated['published_version_id'] ?? $design->latest_published_version_id;
        if ($versionId) {
            $belongs = $design->versions()->where('id', $versionId)->exists();
            if (!$belongs) {
                return response()->json(['ok' => false, 'message' => 'Invalid version.'], 422);
            }
        }

        $exists = \App\Models\DesignUsage::where('design_id', $design->id)
            ->where('session_id', $validated['session_id'])
            ->where('published_version_id', $versionId)
            ->exists();
        if ($exists) {
            return response()->json(['ok' => true, 'deduped' => true]);
        }

        \App\Models\DesignUsage::create([
            'design_id' => $design->id,
            'published_version_id' => $versionId,
            'session_id' => $validated['session_id'],
            'completed_at' => now(),
        ]);
        $design->increment('usage_count');

        return response()->json(['ok' => true]);
    }

    public function store(Request $request)
    {
        Gate::authorize('create', Design::class);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'config' => 'required|array',
        ]);

        $config = $validated['config'];
        if (!$this->validateDesignConfig($config)) {
            return back()->withErrors(['config' => 'Invalid design configuration.']);
        }

        $slug = Design::generateSlug($validated['name']);

        $design = Design::create([
            'user_id' => auth()->id(),
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'working_config' => $config,
            'schema_version' => $config['schema_version'] ?? '1.0',
            'visibility' => 'draft',
            'license_id' => null,
        ]);

        return redirect()->route('studio.edit', $design)
            ->with('success', 'Design created successfully.');
    }

    public function update(Request $request, Design $design)
    {
        Gate::authorize('update', $design);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'config' => 'required|array',
            'tags' => 'nullable|array',
            'tags.*' => 'integer|exists:tags,id',
        ]);

        $config = $validated['config'];
        if (!$this->validateDesignConfig($config)) {
            return back()->withErrors(['config' => 'Invalid design configuration.']);
        }

        // Keep slug stable after publish to avoid breaking links.
        $slug = $design->visibility === 'published'
            ? $design->slug
            : Design::generateSlug($validated['name'], $design->id);

        $design->update([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'working_config' => $config,
            'schema_version' => $config['schema_version'] ?? '1.0',
        ]);

        if (array_key_exists('tags', $validated)) {
            $design->tags()->sync($validated['tags'] ?? []);
        }

        return back()->with('success', 'Design saved successfully.');
    }

    public function publish(Request $request, Design $design)
    {
        Gate::authorize('publish', $design);

        $validated = $request->validate([
            'license_id' => 'required|exists:licenses,id',
            'change_description' => 'nullable|string|max:500',
        ]);

        $license = License::find($validated['license_id']);

        if (!$this->validateDesignConfig($design->working_config)) {
            return back()->withErrors(['config' => 'Invalid design configuration.']);
        }

        $versionNumber = DesignVersion::nextVersionNumber($design->id);

        $version = DesignVersion::create([
            'design_id' => $design->id,
            'version_number' => $versionNumber,
            'design_config' => $design->working_config,
            'schema_version' => $design->schema_version,
            'license_id' => $license->id,
            'published_by' => auth()->id(),
            'published_at' => now(),
            'change_description' => $validated['change_description'] ?? null,
        ]);

        $design->update([
            'visibility' => 'published',
            'license_id' => $license->id,
            'latest_published_version_id' => $version->id,
            'published_at' => $design->published_at ?? now(),
        ]);

        AuditLog::create([
            'user_id' => auth()->id(),
            'action' => 'design.published',
            'target_type' => 'design',
            'target_id' => $design->id,
            'new_values' => ['version_number' => $version->version_number, 'license_id' => $license->id],
            'ip_address' => $request->ip(),
        ]);

        return redirect()->route('designs.show', $design)
            ->with('success', 'Design published successfully.');
    }

    public function unpublish(Design $design)
    {
        Gate::authorize('publish', $design);
        if ($design->visibility !== 'published') {
            return back()->with('error', 'Design is not published.');
        }
        $design->update(['visibility' => 'hidden']);
        return back()->with('success', 'Design unpublished (hidden).');
    }

    public function restoreVersion(Design $design, DesignVersion $version)
    {
        Gate::authorize('update', $design);
        if ($version->design_id !== $design->id) {
            abort(404);
        }
        $config = $version->design_config;
        if (!is_array($config) || !$this->validateDesignConfig($config)) {
            return back()->with('error', 'Cannot restore: version config is invalid.');
        }

        $design->update([
            'working_config' => $config,
            'schema_version' => $version->schema_version ?? $design->schema_version,
        ]);

        return back()->with('success', "Restored version v{$version->version_number} into draft working config.");
    }

    public function fork(Request $request, Design $design)
    {
        Gate::authorize('fork', $design);

        $sourceVersion = $design->latestPublishedVersion;
        if (!$sourceVersion) {
            return back()->withErrors(['design' => 'Design has no published version.']);
        }

        $forkName = $request->input('name', "Fork of {$design->name}");
        $slug = Design::generateSlug($forkName);

        $fork = Design::create([
            'user_id' => auth()->id(),
            'parent_design_id' => $design->id,
            'source_design_id' => $design->id,
            'source_version_id' => $sourceVersion->id,
            'name' => $forkName,
            'slug' => $slug,
            'description' => "Forked from {$design->name}",
            'working_config' => $sourceVersion->design_config,
            'schema_version' => $sourceVersion->schema_version,
            'visibility' => 'draft',
        ]);

        $lineageOriginalDesignId = $design->forkRelationship?->original_design_id ?? $design->id;
        $lineageOriginalCreatorId = $design->forkRelationship?->original_creator_id ?? $design->user_id;

        \App\Models\DesignFork::create([
            'forked_design_id' => $fork->id,
            'source_design_id' => $design->id,
            'source_version_id' => $sourceVersion->id,
            'direct_parent_design_id' => $design->id,
            'original_design_id' => $lineageOriginalDesignId,
            'original_creator_id' => $lineageOriginalCreatorId,
            'created_by' => auth()->id(),
        ]);

        $design->increment('fork_count');

        return redirect()->route('studio.edit', $fork)
            ->with('success', 'Design forked successfully.');
    }

    public function favorite(Request $request, Design $design)
    {
        Gate::authorize('favorite', Design::class);

        $user = auth()->user();
        $exists = $design->favoritedBy()->where('user_id', $user->id)->exists();

        if ($exists) {
            $design->favoritedBy()->detach($user->id);
            return back()->with('success', 'Removed from favorites.');
        }

        $design->favoritedBy()->attach($user->id);
        return back()->with('success', 'Added to favorites.');
    }

    public function destroy(Design $design)
    {
        Gate::authorize('delete', $design);

        $design->delete();

        return redirect()->route('dashboard')
            ->with('success', 'Design deleted successfully.');
    }

    private function validateDesignConfig(array $config): bool
    {
        if (($config['schema_version'] ?? null) !== '1.0') return false;
        $design = $config['design'] ?? null;
        if (!is_array($design)) return false;
        foreach (['name','canvas','elements'] as $key) {
            if (!array_key_exists($key, $design)) return false;
        }
        if (!is_string($design['name']) || trim($design['name']) === '') return false;
        if (!is_array($design['canvas'])) return false;
        $w = $design['canvas']['width'] ?? null;
        $h = $design['canvas']['height'] ?? null;
        if (!is_numeric($w) || !is_numeric($h) || (float)$w <= 0 || (float)$h <= 0) return false;
        if ((float)$w > 6000 || (float)$h > 6000) return false;
        if (!is_array($design['elements']) || count($design['elements']) < 1 || count($design['elements']) > 200) return false;

        $allowed = ['photo_slot','text','shape','image','decoration','date_label'];
        $ids = [];
        $slotCount = 0;
        foreach ($design['elements'] as $el) {
            if (!is_array($el) || !isset($el['type'], $el['id'])) return false;
            if (!is_string($el['id']) || $el['id'] === '' || isset($ids[$el['id']])) return false;
            $ids[$el['id']] = true;
            if (!in_array($el['type'], $allowed, true)) return false;
            foreach (['x','y','width','height'] as $k) {
                if (isset($el[$k]) && !is_numeric($el[$k])) return false;
            }
            if (isset($el['width']) && (float)$el['width'] < 0) return false;
            if (isset($el['height']) && (float)$el['height'] < 0) return false;
            if ($el['type'] === 'photo_slot') {
                $slotCount++;
                if (!is_numeric($el['width'] ?? null) || !is_numeric($el['height'] ?? null)) return false;
                if ((float)$el['width'] <= 0 || (float)$el['height'] <= 0) return false;
            }
            if ($el['type'] === 'text' && isset($el['text']) && !is_string($el['text'])) return false;
        }
        return $slotCount >= 1;
    }
}