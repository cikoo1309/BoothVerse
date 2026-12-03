<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DesignVersion extends Model
{
    use HasFactory;

    protected $fillable = [
        'design_id',
        'version_number',
        'design_config',
        'schema_version',
        'preview_path',
        'change_description',
        'license_id',
        'published_by',
        'published_at',
    ];

    protected $casts = [
        'design_config' => 'array',
        'version_number' => 'integer',
        'published_at' => 'datetime',
    ];

    public function design(): BelongsTo
    {
        return $this->belongsTo(Design::class);
    }

    public function license(): BelongsTo
    {
        return $this->belongsTo(License::class);
    }

    public function publishedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'published_by');
    }

    /**
     * Get the next version number for a design.
     */
    public static function nextVersionNumber(int $designId): int
    {
        $last = self::where('design_id', $designId)->max('version_number');
        return $last ? $last + 1 : 1;
    }
}