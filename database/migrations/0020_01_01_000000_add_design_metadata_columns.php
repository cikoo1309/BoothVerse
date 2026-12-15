<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            if (!Schema::hasColumn('designs', 'slot_count')) {
                $table->unsignedTinyInteger('slot_count')->nullable()->after('schema_version');
            }
            if (!Schema::hasColumn('designs', 'canvas_width')) {
                $table->unsignedInteger('canvas_width')->nullable()->after('slot_count');
            }
            if (!Schema::hasColumn('designs', 'canvas_height')) {
                $table->unsignedInteger('canvas_height')->nullable()->after('canvas_width');
            }
            if (!Schema::hasColumn('designs', 'orientation')) {
                $table->string('orientation', 20)->nullable()->after('canvas_height');
            }
        });

        Schema::table('designs', function (Blueprint $table) {
            // indexes may already exist in partial runs; ignore by name check via try/catch not portable, so keep simple
        });

        try {
            Schema::table('designs', function (Blueprint $table) {
                $table->index(['visibility', 'slot_count'], 'designs_visibility_slot_count_index');
                $table->index(['visibility', 'orientation'], 'designs_visibility_orientation_index');
            });
        } catch (\Throwable $e) {
            // ignore if indexes already exist
        }

        \App\Models\Design::query()->select(['id','working_config'])->chunkById(100, function ($designs) {
            foreach ($designs as $design) {
                $config = is_array($design->working_config) ? $design->working_config : [];
                $meta = \App\Models\Design::metadataFromConfig($config);
                $design->forceFill($meta)->saveQuietly();
            }
        });
    }

    public function down(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            try { $table->dropIndex('designs_visibility_slot_count_index'); } catch (\Throwable $e) {}
            try { $table->dropIndex('designs_visibility_orientation_index'); } catch (\Throwable $e) {}
            $cols = array_filter(['slot_count','canvas_width','canvas_height','orientation'], fn ($c) => Schema::hasColumn('designs', $c));
            if ($cols) $table->dropColumn($cols);
        });
    }
};
