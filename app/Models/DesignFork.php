<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DesignFork extends Model
{
    use HasFactory;

    protected $fillable = [
        'forked_design_id',
        'source_design_id',
        'source_version_id',
        'direct_parent_design_id',
        'original_design_id',
        'original_creator_id',
        'created_by',
    ];

    public function forkedDesign(): BelongsTo
    {
        return $this->belongsTo(Design::class, 'forked_design_id');
    }

    public function sourceDesign(): BelongsTo
    {
        return $this->belongsTo(Design::class, 'source_design_id');
    }

    public function sourceVersion(): BelongsTo
    {
        return $this->belongsTo(DesignVersion::class, 'source_version_id');
    }

    public function directParent(): BelongsTo
    {
        return $this->belongsTo(Design::class, 'direct_parent_design_id');
    }

    public function originalDesign(): BelongsTo
    {
        return $this->belongsTo(Design::class, 'original_design_id');
    }

    public function originalCreator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'original_creator_id');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the full fork lineage from this fork back to the original.
     */
    public function getLineage(): array
    {
        $lineage = [];
        $current = $this->forkedDesign;

        while ($current) {
            $lineage[] = [
                'design_id' => $current->id,
                'name' => $current->name,
                'slug' => $current->slug,
                'user_id' => $current->user_id,
            ];

            $forkRel = $current->forkRelationship;
            $current = $forkRel ? $forkRel->sourceDesign : null;
        }

        return array_reverse($lineage);
    }
}