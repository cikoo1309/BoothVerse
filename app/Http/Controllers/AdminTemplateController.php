<?php

namespace App\Http\Controllers;

use App\Models\DesignTemplate;
use App\Services\DesignSchemaValidator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AdminTemplateController extends Controller
{
    public function index()
    {
        Gate::authorize('manageTemplates');

        return Inertia::render('Admin/Templates', [
            'templates' => DesignTemplate::ordered()->get(),
        ]);
    }

    public function store(Request $request)
    {
        Gate::authorize('manageTemplates');

        $validated = $this->validateTemplate($request);
        $config = $this->validatedConfig($validated);

        if ($config === null) {
            return back()->withErrors(['config' => 'Invalid design configuration.']);
        }

        if ($this->containsImageAssets($config)) {
            return back()->withErrors(['config' => 'Templates cannot reference image assets yet.']);
        }

        DesignTemplate::create([
            'name' => $validated['name'],
            'slug' => $this->uniqueSlug($validated['slug'] ?? $validated['name']),
            'category' => $validated['category'] ?? null,
            'description' => $validated['description'] ?? null,
            'config' => $config,
            'sort_order' => $validated['sort_order'] ?? 0,
            'active' => $validated['active'] ?? true,
        ]);

        return back()->with('success', 'Template created.');
    }

    public function update(Request $request, DesignTemplate $template)
    {
        Gate::authorize('manageTemplates');

        $validated = $this->validateTemplate($request, $template);
        $config = $this->validatedConfig($validated);

        if ($config === null) {
            return back()->withErrors(['config' => 'Invalid design configuration.']);
        }

        if ($this->containsImageAssets($config)) {
            return back()->withErrors(['config' => 'Templates cannot reference image assets yet.']);
        }

        $template->update([
            'name' => $validated['name'],
            'slug' => $this->uniqueSlug($validated['slug'] ?? $validated['name'], $template->id),
            'category' => $validated['category'] ?? null,
            'description' => $validated['description'] ?? null,
            'config' => $config,
            'sort_order' => $validated['sort_order'] ?? 0,
            'active' => $validated['active'] ?? true,
        ]);

        return back()->with('success', 'Template updated.');
    }

    public function destroy(DesignTemplate $template)
    {
        Gate::authorize('manageTemplates');

        $template->delete();

        return back()->with('success', 'Template deleted.');
    }

    private function validateTemplate(Request $request, ?DesignTemplate $template = null): array
    {
        return $request->validate([
            'name' => 'required|string|max:255',
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('design_templates', 'slug')->ignore($template?->id),
            ],
            'category' => 'nullable|string|max:120',
            'description' => 'nullable|string|max:1000',
            'config' => 'required|array',
            'sort_order' => 'nullable|integer|min:0|max:10000',
            'active' => 'nullable|boolean',
        ]);
    }

    private function validatedConfig(array $validated): ?array
    {
        $config = $validated['config'];
        if (is_string($config)) {
            $decoded = json_decode($config, true);
            $config = is_array($decoded) ? $decoded : null;
        }

        if (!is_array($config) || !app(DesignSchemaValidator::class)->passes($config)) {
            return null;
        }

        return $config;
    }

    private function containsImageAssets(array $config): bool
    {
        foreach (($config['design']['elements'] ?? []) as $element) {
            if (is_array($element) && ($element['type'] ?? null) === 'image') {
                return true;
            }
        }

        return false;
    }

    private function uniqueSlug(string $source, ?int $ignoreId = null): string    {
        $base = Str::slug($source) ?: 'template';
        $slug = $base;
        $suffix = 2;

        while (
            DesignTemplate::where('slug', $slug)
                ->when($ignoreId, fn ($query) => $query->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }
}
