<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AdminTagController;
use App\Http\Controllers\AdminTemplateController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\DesignAssetController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\CreatorController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DesignController;
use App\Http\Controllers\DesignReportController;
use App\Http\Controllers\ProfileController;
use App\Models\Design;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $base = Design::published()
        ->with(['user:id,name,username', 'license', 'latestPublishedVersion:id,design_id,design_config'])
        ->select(['id','user_id','name','slug','description','license_id','usage_count','fork_count','published_at','updated_at','working_config','latest_published_version_id']);

    $map = fn ($design) => tap($design, function ($d) {
        $d->setAttribute('preview_config', $d->latestPublishedVersion?->design_config ?? $d->working_config);
        $d->unsetRelation('latestPublishedVersion');
        $d->makeHidden(['working_config']);
    });

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'featuredDesigns' => (clone $base)->orderByDesc('fork_count')->orderByDesc('usage_count')->latest('published_at')->limit(4)->get()->map($map)->values(),
        'popularDesigns' => (clone $base)->orderByDesc('usage_count')->latest('published_at')->limit(4)->get()->map($map)->values(),
        'recentDesigns' => (clone $base)->latest('published_at')->limit(4)->get()->map($map)->values(),
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/designs', [DashboardController::class, 'designs'])->name('dashboard.designs');
    Route::get('/dashboard/forks', [DashboardController::class, 'forks'])->name('dashboard.forks');
    Route::get('/dashboard/favorites', [DashboardController::class, 'favorites'])->name('dashboard.favorites');
    Route::get('/dashboard/designs/{design:slug}/versions', [DashboardController::class, 'versions'])->name('dashboard.designs.versions');
    Route::get('/settings/account', [ProfileController::class, 'editAccount'])->name('settings.account');
    Route::get('/settings/profile', [ProfileController::class, 'editProfile'])->name('settings.profile');
    Route::get('/settings/security', [ProfileController::class, 'editSecurity'])->name('settings.security');
});

// Design routes
Route::get('/designs', [DesignController::class, 'index'])->name('designs.index');
Route::get('/designs/{design:slug}', [DesignController::class, 'show'])->name('designs.show');
Route::get('/designs/{design:slug}/use', [DesignController::class, 'use'])->name('capture.show');
Route::get('/capture/{design:slug}', [DesignController::class, 'use'])->name('capture.setup');
Route::get('/assets/{asset}', [DesignAssetController::class, 'show'])->name('assets.show');
Route::post('/designs/{design:slug}/usage', [DesignController::class, 'trackUsage'])->middleware('throttle:60,1')->name('designs.usage');
Route::get('/creators/{user:username}', [CreatorController::class, 'show'])->name('creators.show');

Route::get('/terms', fn () => Inertia::render('Static/InfoPage', [
    'title' => 'Terms',
    'intro' => 'Open Booth is a community platform for creating and using photobooth designs. Use it responsibly and only with rights you hold.',
    'sections' => [
        ['heading' => 'Your content', 'body' => ['You keep responsibility for designs and assets you upload. Only publish content you have the right to share.', 'Do not upload unlawful, infringing, or harmful material.']],
        ['heading' => 'Design licenses', 'body' => ['Published designs include a license selected by the creator. Forking and reuse must follow that license and any asset licenses.', 'Attribution must be preserved when a license or source requires it.']],
        ['heading' => 'Moderation', 'body' => ['Reports may be reviewed by moderators. Designs that violate policy may be hidden or restricted.', 'Accounts may be suspended for abuse, spam, or rights violations.']],
    ],
]))->name('terms');

Route::get('/privacy', fn () => Inertia::render('Static/InfoPage', [
    'title' => 'Privacy',
    'intro' => 'Open Booth is designed to keep capture local by default.',
    'sections' => [
        ['heading' => 'Camera capture', 'body' => ['Camera access is requested only after you start capture. Photos are processed in your browser and are not uploaded automatically.', 'Downloaded exports are created locally on your device.']],
        ['heading' => 'Account data', 'body' => ['When you create an account, we store the information you provide such as name, username, email, and profile details.', 'Design drafts, published versions, favorites, reports, and audit/moderation records are stored as needed to operate the service.']],
        ['heading' => 'Deletion', 'body' => ['You can delete your account from settings. Your login and personal profile details are removed, and private drafts are archived so they are not publicly visible.', 'Published designs, version snapshots, and fork attribution are retained under an anonymized creator record to honor license obligations.']],
    ],
]))->name('privacy');

Route::get('/licensing', fn () => Inertia::render('Static/InfoPage', [
    'title' => 'Licensing Guide',
    'intro' => 'Open Booth separates application code, design configurations, and uploaded assets. Each can have different rights.',
    'sections' => [
        ['heading' => 'Design configuration license', 'body' => ['Creators choose a license when publishing a design. The license controls reuse, modification, redistribution, and attribution requirements.', 'Forks keep source attribution and must respect the source license terms.']],
        ['heading' => 'Assets and fonts', 'body' => ['Uploaded images must be assets you have rights to use and share. Fonts and third-party decorations must have compatible licenses.', 'If rights are unclear, do not publish or redistribute the asset.']],
        ['heading' => 'Supported licenses', 'body' => ['The platform currently offers verified Creative Commons options in the license registry. Check the official license URL shown on each design for the full legal text.']],
    ],
]))->name('licensing');

Route::get('/help', fn () => Inertia::render('Static/InfoPage', [
    'title' => 'Help',
    'intro' => 'Quick guidance for the main Open Booth flow: Create, Customize, Publish, Discover, Fork, Capture, Export.',
    'sections' => [
        ['heading' => 'Create and publish', 'body' => ['Choose a template in Create Design, edit it in Studio, then save a draft. When ready, publish to create an immutable version snapshot.', 'Publishing requires a license and a valid design configuration.']],
        ['heading' => 'Capture and export', 'body' => ['Open a published design and click Use This Design. Allow camera access only when prompted, capture each slot, then download PNG or JPEG.', 'If no camera is available, check browser permissions and use a secure context (HTTPS or localhost).']],
        ['heading' => 'Forking and reports', 'body' => ['Fork creates your own editable copy while keeping attribution to the source. You cannot fork designs whose license does not allow it.', 'Use Report Design for spam, inappropriate content, or rights issues.']],
    ],
]))->name('help');

Route::middleware('auth')->group(function () {
    Route::get('/admin', [AdminController::class, 'index'])->name('admin.index');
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
            'licenses' => App\Models\License::where('active', true)->get(),
            'tags' => App\Models\Tag::orderBy('name')->get(),
        ]);
    })->name('studio.edit');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
