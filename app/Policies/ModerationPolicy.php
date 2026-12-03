<?php

namespace App\Policies;

use App\Models\Design;
use App\Models\DesignReport;
use App\Models\User;

class ModerationPolicy
{
    /**
     * Determine whether the user can view any reports.
     */
    public function viewAny(User $user): bool
    {
        return $user->isModerator();
    }

    /**
     * Determine whether the user can review a report.
     */
    public function review(User $user, DesignReport $report): bool
    {
        return $user->isModerator();
    }

    /**
     * Determine whether the user can hide/unpublish a design.
     */
    public function hide(User $user, Design $design): bool
    {
        return $user->isModerator();
    }

    /**
     * Determine whether the user can restore a design.
     */
    public function restore(User $user, Design $design): bool
    {
        return $user->isModerator();
    }
}