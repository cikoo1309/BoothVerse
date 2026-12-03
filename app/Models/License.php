<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class License extends Model
{
    use HasFactory;

    protected $fillable = [
        'identifier',
        'name',
        'version',
        'official_url',
        'allows_commercial',
        'allows_modification',
        'allows_redistribution',
        'requires_attribution',
        'requires_share_alike',
        'active',
    ];

    protected $casts = [
        'allows_commercial' => 'boolean',
        'allows_modification' => 'boolean',
        'allows_redistribution' => 'boolean',
        'requires_attribution' => 'boolean',
        'requires_share_alike' => 'boolean',
        'active' => 'boolean',
    ];

    public function designs()
    {
        return $this->hasMany(Design::class);
    }

    public function designVersions()
    {
        return $this->hasMany(DesignVersion::class);
    }

    /**
     * Check if this license allows forking.
     */
    public function allowsForking(): bool
    {
        return $this->allows_modification && $this->allows_redistribution;
    }

    /**
     * Check if this license allows commercial use.
     */
    public function allowsCommercial(): bool
    {
        return $this->allows_commercial;
    }

    /**
     * Check if attribution is required.
     */
    public function requiresAttribution(): bool
    {
        return $this->requires_attribution;
    }

    /**
     * Check if share-alike is required.
     */
    public function requiresShareAlike(): bool
    {
        return $this->requires_share_alike;
    }
}