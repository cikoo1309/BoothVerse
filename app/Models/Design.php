<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Design extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'parent_design_id',
        'source_design_id',
        'source_version_id',
        'latest_published_version_id',
        'name',
        'slug',
        'description',
        'working_config',
        'schema_version',
        'slot_count',
        'canvas_width',
        'canvas_height',
        'orientation',
        'preview_path',
        'visibility',
        'license_id',
        'usage_count',
        'fork_count',
        'published_at',
    ];

    protected $casts = [
        'working_config' => 'array',
        'slot_count' => 'integer',
        'canvas_width' => 'integer',
        'canvas_height' => 'integer',
        'usage_count' => 'integer',
        'fork_count' => 'integer',
        'published_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Design::class, 'parent_design_id');
    }

    public function source(): BelongsTo
    {
        return $this->belongsTo(Design::class, 'source_design_id');
    }

    public function sourceVersion(): BelongsTo
    {
        return $this->belongsTo(DesignVersion::class, 'source_version_id');
    }

    public function latestPublishedVersion(): BelongsTo
    {
        return $this->belongsTo(DesignVersion::class, 'latest_published_version_id');
    }

    public function license(): BelongsTo
    {
        return $this->belongsTo(License::class);
    }

    public function versions(): HasMany
    {
        return $this->hasMany(DesignVersion::class)->orderBy('version_number', 'desc');
    }

    public function forks(): HasMany
    {
        return $this->hasMany(DesignFork::class, 'source_design_id');
    }

    public function forkRelationship(): HasOne
    {
        return $this->hasOne(DesignFork::class, 'forked_design_id');
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(DesignFavorite::class);
    }

    public function favoritedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'design_favorites')->withTimestamps();
    }

    public function assets(): HasMany
    {
        return $this->hasMany(DesignAsset::class);
    }

    public function usages(): HasMany
    {
        return $this->hasMany(DesignUsage::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(DesignReport::class);
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'design_tag')->withTimestamps();
    }

    public function scopePublished($query)
    {
        return $query->where('visibility', 'published');
    }

    public function scopeDrafts($query)
    {
        return $query->where('visibility', 'draft');
    }

    public function scopeOwnedBy($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Generate a unique slug from the design name.
     */
    public static function generateSlug(string $name, ?int $excludeId = null): string
    {
        $slug = Str::slug($name);
        $originalSlug = $slug;
        $counter = 1;

        while (self::where('slug', $slug)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->exists()
        ) {
            $slug = $originalSlug . '-' . $counter++;
        }

        return $slug;
    }

    public static function metadataFromConfig(array $config): array
    {
        $canvas = $config['design']['canvas'] ?? [];
        $width = is_numeric($canvas['width'] ?? null) ? (int) $canvas['width'] : null;
        $height = is_numeric($canvas['height'] ?? null) ? (int) $canvas['height'] : null;
        $orientation = null;
        if ($width && $height) {
            $orientation = $width === $height ? 'square' : ($height > $width ? 'portrait' : 'landscape');
        }

        $slotCount = 0;
        foreach (($config['design']['elements'] ?? []) as $element) {
            if (is_array($element) && ($element['type'] ?? null) === 'photo_slot') {
                $slotCount++;
            }
        }

        return [
            'slot_count' => $slotCount > 0 ? $slotCount : null,
            'canvas_width' => $width,
            'canvas_height' => $height,
            'orientation' => $orientation,
        ];
    }

    public function syncMetadataFromConfig(?array $config = null): void
    {
        $this->fill(self::metadataFromConfig($config ?? $this->working_config ?? []));
    }
}