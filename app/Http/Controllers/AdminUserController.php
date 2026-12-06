<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AdminUserController extends Controller
{
    public function index()
    {
        Gate::authorize('manageUsers');
        $users = User::query()
            ->select(['id','name','username','email','role','status','created_at'])
            ->latest()
            ->paginate(30);
        return inertia('Admin/Users', ['users' => $users]);
    }

    public function update(Request $request, User $user)
    {
        Gate::authorize('manageUsers');
        $validated = $request->validate([
            'role' => 'required|in:user,moderator,admin',
            'status' => 'required|in:active,suspended,deleted',
        ]);

        if ($request->user()->id === $user->id && $validated['role'] !== 'admin') {
            return back()->with('error', 'You cannot demote your own admin account.');
        }

        $user->update($validated);
        return back()->with('success', 'User updated.');
    }
}
