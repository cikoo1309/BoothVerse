<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            $table->index(['visibility', 'published_at'], 'designs_visibility_published_at_index');
            $table->index(['visibility', 'usage_count'], 'designs_visibility_usage_count_index');
            $table->index(['visibility', 'fork_count'], 'designs_visibility_fork_count_index');
        });

        Schema::table('design_usages', function (Blueprint $table) {
            $table->index(['design_id', 'session_id', 'published_version_id'], 'design_usages_dedupe_index');
        });
    }

    public function down(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            $table->dropIndex('designs_visibility_published_at_index');
            $table->dropIndex('designs_visibility_usage_count_index');
            $table->dropIndex('designs_visibility_fork_count_index');
        });

        Schema::table('design_usages', function (Blueprint $table) {
            $table->dropIndex('design_usages_dedupe_index');
        });
    }
};
