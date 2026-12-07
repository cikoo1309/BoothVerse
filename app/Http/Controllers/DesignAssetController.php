<?php

namespace App\Http\Controllers;

use App\Models\Design;
use App\Models\DesignAsset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class DesignAssetController extends Controller
{
    public function store(Request $request, Design $design)
    {
        Gate::authorize('update', $design);

        $validated = $request->validate([
            'file' => 'required|file|max:5120|mimes:png,jpg,jpeg,webp|mimetypes:image/png,image/jpeg,image/webp',
            'asset_type' => 'nullable|in:image,decoration,background',
            'license_source' => 'nullable|string|max:1000',
        ]);

        $file = $validated['file'];
        $dimensions = @getimagesize($file->getRealPath());
        if ($dimensions === false) {
            throw ValidationException::withMessages(['file' => 'The uploaded file is not a readable image.']);
        }

        [$width, $height] = $dimensions;
        if ($width < 1 || $height < 1 || $width > 8000 || $height > 8000) {
            throw ValidationException::withMessages(['file' => 'Image dimensions are out of range.']);
        }

        $path = $file->store("design-assets/{$design->id}", 'local');

        $asset = DesignAsset::create([
            'design_id' => $design->id,
            'uploaded_by' => $request->user()->id,
            'asset_type' => $validated['asset_type'] ?? 'image',
            'storage_disk' => 'local',
            'file_path' => $path,
            'mime_type' => $file->getMimeType() ?: $file->getClientMimeType(),
            'file_size' => $file->getSize(),
            'width' => $width,
            'height' => $height,
            'checksum' => hash_file('sha256', $file->getRealPath()),
            'license_source' => $validated['license_source'] ?? null,
        ]);

        if ($request->expectsJson()) {
            return response()->json(['asset' => $this->payload($asset)], 201);
        }

        return back()->with('success', 'Image uploaded.');
    }

    public function show(Request $request, DesignAsset $asset)
    {
        $design = $asset->design;
        $user = $request->user();
        $canView = $design->visibility === 'published'
            || ($user && ($user->id === $design->user_id || $user->isModerator()));

        abort_unless($canView, 404);

        $disk = Storage::disk($asset->storage_disk);
        abort_unless($disk->exists($asset->file_path), 404);

        return $disk->response($asset->file_path, null, [
            'Content-Type' => $asset->mime_type,
            'Cache-Control' => 'private, max-age=86400',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function destroy(Request $request, Design $design, DesignAsset $asset)
    {
        Gate::authorize('update', $design);
        abort_unless($asset->design_id === $design->id, 404);

        if ($this->isReferenced($asset)) {
            return back()->withErrors([
                'asset' => 'Remove this image from the design (or publish a new version) before deleting it.',
            ]);
        }

        Storage::disk($asset->storage_disk)->delete($asset->file_path);
        $asset->delete();

        return back()->with('success', 'Image deleted.');
    }

    private function payload(DesignAsset $asset): array
    {
        return [
            'id' => $asset->id,
            'url' => $asset->url,
            'width' => $asset->width,
            'height' => $asset->height,
            'mime_type' => $asset->mime_type,
            'file_size' => $asset->file_size,
            'license_source' => $asset->license_source,
        ];
    }

    private function isReferenced(DesignAsset $asset): bool
    {
        $configs = [$asset->design->working_config];

        foreach ($asset->design->versions()->pluck('design_config') as $config) {
            $configs[] = $config;
        }

        foreach ($configs as $config) {
            if (!is_array($config)) {
                continue;
            }

            foreach (($config['design']['elements'] ?? []) as $element) {
                if (!is_array($element) || ($element['type'] ?? null) !== 'image') {
                    continue;
                }

                $assetId = $element['assetId'] ?? $element['asset_id'] ?? null;
                if ($assetId !== null && (int) $assetId === $asset->id) {
                    return true;
                }
            }
        }

        return false;
    }
}
