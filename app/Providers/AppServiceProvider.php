<?php

namespace App\Providers;

use App\Models\Design;
use App\Models\DesignReport;
use App\Models\User;
use App\Policies\AdminPolicy;
use App\Policies\DesignPolicy;
use App\Policies\ModerationPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        Gate::policy(Design::class, DesignPolicy::class);
        Gate::policy(DesignReport::class, ModerationPolicy::class);
        Gate::define('manageUsers', fn (User $user) => (new AdminPolicy)->manageUsers($user));
        Gate::define('manageTemplates', fn (User $user) => (new AdminPolicy)->manageTemplates($user));
        Gate::define('manageTags', fn (User $user) => (new AdminPolicy)->manageTags($user));
        Gate::define('viewAuditLogs', fn (User $user) => (new AdminPolicy)->viewAuditLogs($user));
    }
}
