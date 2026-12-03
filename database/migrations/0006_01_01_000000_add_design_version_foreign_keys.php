<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            $table->foreign('source_version_id')->references('id')->on('design_versions')->onDelete('set null');
            $table->foreign('latest_published_version_id')->references('id')->on('design_versions')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('designs', function (Blueprint $table) {
            $table->dropForeign(['source_version_id']);
            $table->dropForeign(['latest_published_version_id']);
        });
    }
};