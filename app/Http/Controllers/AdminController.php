<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Design;
use App\Models\DesignReport;
use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function index()
    {
        Gate::authorize('viewAny', DesignReport::class);

        return Inertia::render('Admin/Overview', [
            'stats' => [
                'users' => User::count(),
                'designs' => Design::count(),
                'published_designs' => Design::where('visibility', 'published')->count(),
                'pending_reports' => DesignReport::whereIn('status', ['pending', 'reviewing'])->count(),
            ],
            'recentReports' => DesignReport::with(['design:id,name,slug', 'reporter:id,name,username'])
                ->latest()->limit(8)->get(),
            'recentAuditLogs' => AuditLog::with('user:id,name,username')->latest()->limit(8)->get(),
            'canManageUsers' => auth()->user()->isAdmin(),
        ]);
    }
}
