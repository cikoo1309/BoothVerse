<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Gate;

class AuditLogController extends Controller
{
    public function index()
    {
        Gate::authorize('viewAuditLogs');

        $logs = AuditLog::with('user:id,name,username')->latest()->paginate(50);
        return inertia('Admin/AuditLogs', [
            'logs' => $logs,
        ]);
    }
}
