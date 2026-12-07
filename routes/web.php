<?php

use App\Http\Controllers\AdminTagController;
use App\Http\Controllers\AdminTemplateController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\DesignAssetController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\CreatorController;
use App\Http\Controllers\DesignController;
use App\Http\Controllers\DesignReportController;
use App\Http\Controllers\ProfileController;
use App\Models\Design;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    $user = auth()->user();
    return Inertia::render('Dashboard', [
        'myDesigns' => $user->designs()->latest()->limit(100)->get(['id','name','slug','visibility','updated_at','published_at','fork_count','usage_count']),
        'myFavorites' => $user->favorites()
            ->with('user:id,username,name')
            ->where('designs.visibility', 'published')
            ->latest('design_favorites.created_at')
            ->limit(100)
            ->get(['designs.id','designs.name','designs.slug','designs.visibility','designs.user_id']),
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

// Design routes
Route::get('/designs', [DesignController::class, 'index'])->name('designs.index');
Route::get('/designs/{design:slug}', [DesignController::class, 'show'])->name('designs.show');
Route::get('/designs/{design:slug}/use', [DesignController::class, 'use'])->name('capture.show');
Route::get('/assets/{asset}', [DesignAssetController::class, 'show'])->name('assets.show');
Route::post('/designs/{design:slug}/usage', [DesignController::class, 'trackUsage'])->middleware('throttle:60,1')->name('designs.usage');
Route::get('/creators/{user:username}', [CreatorController::class, 'show'])->name('creators.show');

Route::middleware('auth')->group(function () {
    Route::post('/designs', [DesignController::class, 'store'])->name('designs.store');
    Route::put('/designs/{design:slug}', [DesignController::class, 'update'])->name('designs.update');
    Route::post('/designs/{design:slug}/publish', [DesignController::class, 'publish'])->name('designs.publish');
    Route::post('/designs/{design:slug}/unpublish', [DesignController::class, 'unpublish'])->name('designs.unpublish');
    Route::post('/designs/{design:slug}/versions/{version}/restore', [DesignController::class, 'restoreVersion'])->name('designs.versions.restore');
    Route::post('/designs/{design:slug}/fork', [DesignController::class, 'fork'])->name('designs.fork');
    Route::post('/designs/{design:slug}/favorite', [DesignController::class, 'favorite'])->name('designs.favorite');
    Route::post('/designs/{design:slug}/report', [DesignReportController::class, 'store'])->middleware('throttle:10,1')->name('designs.report');
    Route::post('/designs/{design:slug}/assets', [DesignAssetController::class, 'store'])->name('designs.assets.store');
    Route::delete('/designs/{design:slug}/assets/{asset}', [DesignAssetController::class, 'destroy'])->name('designs.assets.destroy');
    Route::delete('/designs/{design:slug}', [DesignController::class, 'destroy'])->name('designs.destroy');

    Route::get('/admin/reports', [DesignReportController::class, 'index'])->name('admin.reports.index');
    Route::patch('/admin/reports/{report}', [DesignReportController::class, 'resolve'])->name('admin.reports.resolve');
    Route::get('/admin/audit-logs', [AuditLogController::class, 'index'])->name('admin.audit-logs.index');
    Route::get('/admin/tags', [AdminTagController::class, 'index'])->name('admin.tags.index');
    Route::post('/admin/tags', [AdminTagController::class, 'store'])->name('admin.tags.store');
    Route::delete('/admin/tags/{tag}', [AdminTagController::class, 'destroy'])->name('admin.tags.destroy');
    Route::get('/admin/templates', [AdminTemplateController::class, 'index'])->name('admin.templates.index');
    Route::post('/admin/templates', [AdminTemplateController::class, 'store'])->name('admin.templates.store');
    Route::patch('/admin/templates/{template}', [AdminTemplateController::class, 'update'])->name('admin.templates.update');
    Route::delete('/admin/templates/{template}', [AdminTemplateController::class, 'destroy'])->name('admin.templates.destroy');
    Route::get('/admin/users', [AdminUserController::class, 'index'])->name('admin.users.index');
    Route::patch('/admin/users/{user}', [AdminUserController::class, 'update'])->name('admin.users.update');

    Route::get('/studio/new', function () {
        $templates = \App\Models\DesignTemplate::active()
            ->ordered()
            ->get(['id', 'name', 'slug', 'category', 'description', 'config']);

        return inertia('Studio/Create', [
            'templates' => $templates,
        ]);
    })->name('studio.create');

    Route::get('/studio/{design:slug}/edit', function (Design $design) {
        if ($design->user_id !== auth()->id()) {
            abort(403);
        }
        return inertia('Studio/Edit', [
            'design' => $design->load(['versions', 'license', 'tags']),
            'licenses' => \App\Models\License::where('active', true)->get(),
            'tags' => \App\Models\Tag::orderBy('name')->get(),
        ]);
    })->name('studio.edit');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
