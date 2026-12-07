<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            $table->index(['visibility', 'created_at'], 'designs_visibility_created_at_index');
            $table->index(['visibility', 'updated_at'], 'designs_visibility_updated_at_index');
        });
    }

    public function down(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            $table->dropIndex('designs_visibility_created_at_index');
            $table->dropIndex('designs_visibility_updated_at_index');
        });
    }
};
