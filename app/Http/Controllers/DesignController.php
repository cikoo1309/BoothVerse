<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Design;
use App\Models\DesignAsset;
use App\Models\DesignVersion;
use App\Models\License;
use App\Models\Tag;
use App\Services\DesignSchemaValidator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class DesignController extends Controller
{
    public function index(Request $request)
    {
        $query = Design::published()
            ->with(['user:id,name,username,profile_image_path', 'license', 'tags', 'latestPublishedVersion:id,design_id,design_config'])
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

        if (($slotCount = $request->input('slot_count')) !== null && $slotCount !== '') {
            $query->where('slot_count', (int) $slotCount);
        }

        if (($orientation = $request->input('orientation')) && in_array($orientation, ['portrait', 'landscape', 'square'], true)) {
            $query->where('orientation', $orientation);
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
        $designs->through(function (Design $design) {
            $design->setAttribute('preview_config', $design->latestPublishedVersion?->design_config ?? $design->working_config);
            $design->unsetRelation('latestPublishedVersion');
            $design->makeHidden(['working_config']);
            return $design;
        });
        $licenses = License::where('active', true)->get();
        $tags = Tag::all();

        $slotCountOptions = Design::published()
            ->whereNotNull('slot_count')
            ->distinct()
            ->orderBy('slot_count')
            ->pluck('slot_count')
            ->values();

        return inertia('Designs/Index', [
            'designs' => $designs,
            'licenses' => $licenses,
            'tags' => $tags,
            'slotCountOptions' => $slotCountOptions,
            'filters' => $request->only(['search', 'tag', 'license', 'sort', 'slot_count', 'orientation']),
        ]);
    }

    public function show(Design $design)
    {
        $user = auth()->user();
        $canViewNonPublic = $user && ($design->user_id === $user->id || $user->isModerator());
        if ($design->visibility !== 'published' && !$canViewNonPublic) {
            abort(404);
        }

        $design->load([
            'user:id,name,username,profile_image_path,bio',
            'license',
            'tags',
            'latestPublishedVersion',
            'forkRelationship.sourceDesign.user:id,name,username',
            'forkRelationship.originalDesign.user:id,name,username',
            'forkRelationship.originalCreator:id,name,username',
        ]);
        $design->setRelation('versions', $design->versions()->with('license')->orderByDesc('version_number')->get());

        $previewConfig = $design->latestPublishedVersion?->design_config ?? $design->working_config;

        $isOwner = $user && $design->user_id === $user->id;
        if (!$isOwner) {
            $design->makeHidden(['working_config']);
        }
        $isFavorited = $user ? $design->favoritedBy()->where('user_id', $user->id)->exists() : false;
        $canFork = $user ? Gate::forUser($user)->allows('fork', $design) : false;
        $canEdit = $user ? Gate::forUser($user)->allows('update', $design) : false;
        $canPublish = $user ? Gate::forUser($user)->allows('publish', $design) : false;

        return inertia('Designs/Show', [
            'design' => $design,
            'previewConfig' => $previewConfig,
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
        $design->load(['user:id,name,username,profile_image_path', 'license', 'latestPublishedVersion']);
        $config = $design->latestPublishedVersion?->design_config ?? $design->working_config;
        if (!$user || $design->user_id !== $user->id) {
            $design->makeHidden(['working_config']);
        }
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

        if ($this->configAssetIds($config) !== []) {
            return back()->withErrors(['config' => 'New designs cannot reference existing image assets.']);
        }

        $slug = Design::generateSlug($validated['name']);

        $design = Design::create(array_merge([
            'user_id' => auth()->id(),
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'working_config' => $config,
            'schema_version' => $config['schema_version'] ?? '1.0',
            'visibility' => 'draft',
            'license_id' => null,
        ], Design::metadataFromConfig($config)));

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

        // Slugs are stable once created so shared links keep resolving,
        // including draft autosaves from the Studio.
        $slug = $design->slug;

        $this->assertReferencedAssetsOwned($design, $config);

        $design->update(array_merge([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'working_config' => $config,
            'schema_version' => $config['schema_version'] ?? '1.0',
        ], Design::metadataFromConfig($config)));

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

        $this->assertReferencedAssetsOwned($design, $design->working_config);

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

        $design->update(array_merge([
            'working_config' => $config,
            'schema_version' => $version->schema_version ?? $design->schema_version,
        ], Design::metadataFromConfig($config)));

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

        $fork = Design::create(array_merge([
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
        ], Design::metadataFromConfig($sourceVersion->design_config ?? [])));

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

        $fork->update([
            'working_config' => $this->copyAssetsToFork($design, $fork, $sourceVersion->design_config),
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

        foreach ($design->assets as $asset) {
            Storage::disk($asset->storage_disk)->delete($asset->file_path);
        }

        $design->delete();

        return redirect()->route('dashboard')
            ->with('success', 'Design deleted successfully.');
    }

    private function validateDesignConfig(array $config): bool
    {
        return app(DesignSchemaValidator::class)->passes($config);
    }

    /**
     * @return int[]
     */
    private function configAssetIds(array $config): array
    {
        $ids = [];

        foreach (($config['design']['elements'] ?? []) as $element) {
            if (!is_array($element) || ($element['type'] ?? null) !== 'image') {
                continue;
            }

            $assetId = $element['assetId'] ?? $element['asset_id'] ?? null;
            if ($assetId !== null && (int) $assetId > 0) {
                $ids[] = (int) $assetId;
            }
        }

        return array_values(array_unique($ids));
    }

    private function assertReferencedAssetsOwned(Design $design, array $config): void
    {
        $ids = $this->configAssetIds($config);
        if ($ids === []) {
            return;
        }

        $owned = $design->assets()->whereIn('id', $ids)->pluck('id')->all();
        if (array_diff($ids, $owned) !== []) {
            throw ValidationException::withMessages([
                'config' => 'The design references an image asset that does not belong to it.',
            ]);
        }
    }

    /**
     * Copy image assets owned by the source design into the fork and remap the
     * image element references so the fork can be edited independently.
     */
    private function copyAssetsToFork(Design $source, Design $fork, array $config): array
    {
        $ids = $this->configAssetIds($config);
        if ($ids === []) {
            return $config;
        }

        $assets = DesignAsset::whereIn('id', $ids)->where('design_id', $source->id)->get();
        $map = [];

        foreach ($assets as $asset) {
            $disk = Storage::disk($asset->storage_disk);
            if (!$disk->exists($asset->file_path)) {
                continue;
            }

            $extension = pathinfo($asset->file_path, PATHINFO_EXTENSION) ?: 'bin';
            $newPath = "design-assets/{$fork->id}/" . Str::uuid() . ".{$extension}";
            $disk->copy($asset->file_path, $newPath);

            $map[$asset->id] = DesignAsset::create([
                'design_id' => $fork->id,
                'uploaded_by' => auth()->id(),
                'asset_type' => $asset->asset_type,
                'storage_disk' => $asset->storage_disk,
                'file_path' => $newPath,
                'mime_type' => $asset->mime_type,
                'file_size' => $asset->file_size,
                'width' => $asset->width,
                'height' => $asset->height,
                'checksum' => $asset->checksum,
                'license_source' => $asset->license_source,
            ]);
        }

        $elements = [];
        foreach (($config['design']['elements'] ?? []) as $element) {
            if (is_array($element) && ($element['type'] ?? null) === 'image') {
                $assetId = (int) ($element['assetId'] ?? $element['asset_id'] ?? 0);
                if (!isset($map[$assetId])) {
                    // Keep the config valid even if the source asset is missing.
                    continue;
                }

                $copy = $map[$assetId];
                $element['assetId'] = $copy->id;
                unset($element['asset_id']);
                $element['src'] = $copy->url;
            }

            $elements[] = $element;
        }

        $config['design']['elements'] = $elements;

        return $config;
    }
}