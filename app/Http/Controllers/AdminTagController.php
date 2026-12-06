<?php

namespace App\Http\Controllers;

use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class AdminTagController extends Controller
{
    public function index()
    {
        Gate::authorize('manageTags');
        return inertia('Admin/Tags', [
            'tags' => Tag::withCount('designs')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request)
    {
        Gate::authorize('manageTags');
        $validated = $request->validate([
            'name' => 'required|string|max:50|unique:tags,name',
        ]);
        $slug = Str::slug($validated['name']);
        $base = $slug ?: 'tag';
        $n = 1;
        while (Tag::where('slug', $slug)->exists()) { $slug = $base.'-'.$n++; }
        Tag::create(['name' => $validated['name'], 'slug' => $slug]);
        return back()->with('success', 'Tag created.');
    }

    public function destroy(Tag $tag)
    {
        Gate::authorize('manageTags');
        $tag->delete();
        return back()->with('success', 'Tag deleted.');
    }
}
