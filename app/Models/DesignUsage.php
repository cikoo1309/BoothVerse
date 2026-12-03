<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DesignUsage extends Model
{
    use HasFactory;

    protected $fillable = [
        'design_id',
        'published_version_id',
        'session_id',
        'completed_at',
    ];

    protected $casts = [
        'completed_at' => 'datetime',
    ];

    public function design(): BelongsTo
    {
        return $this->belongsTo(Design::class);
    }

    public function publishedVersion(): BelongsTo
    {
        return $this->belongsTo(DesignVersion::class, 'published_version_id');
    }
}