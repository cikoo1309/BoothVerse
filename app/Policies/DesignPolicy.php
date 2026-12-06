<?php

namespace App\Policies;

use App\Models\Design;
use App\Models\User;

class DesignPolicy
{
    /**
     * Determine whether the user can view any designs.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the design.
     */
    public function view(User $user, Design $design): bool
    {
        if ($design->visibility === 'published') {
            return true;
        }

        return $user->id === $design->user_id || $user->isModerator();
    }

    /**
     * Determine whether the user can create designs.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the design.
     */
    public function update(User $user, Design $design): bool
    {
        return $user->id === $design->user_id;
    }

    /**
     * Determine whether the user can delete the design.
     */
    public function delete(User $user, Design $design): bool
    {
        return $user->id === $design->user_id || $user->isAdmin();
    }

    /**
     * Determine whether the user can publish the design.
     */
    public function publish(User $user, Design $design): bool
    {
        return $user->id === $design->user_id;
    }

    /**
     * Determine whether the user can fork the design.
     */
    public function fork(User $user, Design $design): bool
    {
        if ($design->visibility !== 'published') {
            return false;
        }

        $license = $design->license;
        if (!$license) {
            return false;
        }

        if (!$design->latest_published_version_id) {
            return false;
        }

        return $license->allowsForking();
    }

    /**
     * Determine whether the user can favorite the design.
     */
    public function favorite(User $user): bool
    {
        return true;
    }
}