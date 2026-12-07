<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DesignAsset extends Model
{
    use HasFactory;

    protected $fillable = [
        'design_id',
        'uploaded_by',
        'asset_type',
        'storage_disk',
        'file_path',
        'mime_type',
        'file_size',
        'width',
        'height',
        'checksum',
        'license_source',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'width' => 'integer',
        'height' => 'integer',
    ];

    public function design(): BelongsTo
    {
        return $this->belongsTo(Design::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function getUrlAttribute(): string
    {
        return "/assets/{$this->id}";
    }
}