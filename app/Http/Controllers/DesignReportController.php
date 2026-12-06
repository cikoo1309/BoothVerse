<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Design;
use App\Models\DesignReport;
use App\Models\ModerationAction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class DesignReportController extends Controller
{
    public function store(Request $request, Design $design)
    {
        $user = $request->user();
        if (!$user) abort(403);

        $canViewNonPublic = $design->user_id === $user->id || $user->isModerator();
        if ($design->visibility !== 'published' && !$canViewNonPublic) {
            abort(404);
        }

        $validated = $request->validate([
            'reason' => 'required|in:spam,inappropriate,copyright,other',
            'details' => 'nullable|string|max:2000',
        ]);

        $exists = DesignReport::where('design_id', $design->id)
            ->where('reporter_user_id', $user->id)
            ->whereIn('status', ['pending', 'reviewing'])
            ->exists();
        if ($exists) {
            return back()->with('error', 'You already have an open report for this design.');
        }

        DesignReport::create([
            'reporter_user_id' => $user->id,
            'design_id' => $design->id,
            'reason' => $validated['reason'],
            'details' => $validated['details'] ?? null,
            'status' => 'pending',
        ]);

        return back()->with('success', 'Report submitted. Thank you.');
    }

    public function index()
    {
        Gate::authorize('viewAny', DesignReport::class);

        $reports = DesignReport::with(['design', 'reporter', 'reviewer'])
            ->latest()
            ->paginate(30);

        return inertia('Admin/Reports', [
            'reports' => $reports,
        ]);
    }

    public function resolve(Request $request, DesignReport $report)
    {
        Gate::authorize('review', $report);
        $validated = $request->validate([
            'status' => 'required|in:resolved,dismissed,reviewing',
            'resolution_note' => 'nullable|string|max:2000',
            'hide_design' => 'boolean',
        ]);

        $before = $report->only(['status','resolution_note','reviewed_by','reviewed_at']);
        $report->update([
            'status' => $validated['status'],
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
            'resolution_note' => $validated['resolution_note'] ?? null,
        ]);

        $hidden = false;
        if (($validated['hide_design'] ?? false) && $report->design) {
            $oldVisibility = $report->design->visibility;
            $report->design->update(['visibility' => 'hidden']);
            $hidden = true;
            ModerationAction::create([
                'moderator_id' => $request->user()->id,
                'target_type' => 'design',
                'target_id' => $report->design->id,
                'action' => 'hide',
                'reason' => $validated['resolution_note'] ?: 'Hidden from report queue',
                'metadata' => ['report_id' => $report->id, 'from_visibility' => $oldVisibility],
            ]);
        }

        AuditLog::create([
            'user_id' => $request->user()->id,
            'action' => 'report.' . $validated['status'],
            'target_type' => 'design_report',
            'target_id' => $report->id,
            'old_values' => $before,
            'new_values' => ['status' => $validated['status'], 'hide_design' => $hidden],
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Report updated.');
    }
}
