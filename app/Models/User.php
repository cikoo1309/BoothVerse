<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'role',
        'profile_image_path',
        'bio',
        'status',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => 'string',
            'status' => 'string',
        ];
    }

    /**
     * Get the designs owned by this user.
     */
    public function designs()
    {
        return $this->hasMany(Design::class);
    }

    /**
     * Get the design versions published by this user.
     */
    public function publishedVersions()
    {
        return $this->hasMany(DesignVersion::class, 'published_by');
    }

    /**
     * Get the forks created by this user.
     */
    public function forks()
    {
        return $this->hasMany(DesignFork::class, 'created_by');
    }

    /**
     * Get the designs favorited by this user.
     */
    public function favorites()
    {
        return $this->belongsToMany(Design::class, 'design_favorites')->withTimestamps();
    }

    /**
     * Get the assets uploaded by this user.
     */
    public function assets()
    {
        return $this->hasMany(DesignAsset::class, 'uploaded_by');
    }

    /**
     * Get the reports submitted by this user.
     */
    public function reports()
    {
        return $this->hasMany(DesignReport::class, 'reporter_user_id');
    }

    /**
     * Get the moderation actions performed by this user.
     */
    public function moderationActions()
    {
        return $this->hasMany(ModerationAction::class, 'moderator_id');
    }

    /**
     * Get the audit logs for this user.
     */
    public function auditLogs()
    {
        return $this->hasMany(AuditLog::class);
    }

    /**
     * Check if the user has a specific role.
     */
    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    /**
     * Check if the user is an admin.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Check if the user is a moderator.
     */
    public function isModerator(): bool
    {
        return in_array($this->role, ['moderator', 'admin']);
    }
}
