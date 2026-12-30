<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('submissions', function (Blueprint $table) {
            $table->unsignedInteger('compile_time_ms')->nullable()->after('max_memory_kb');
            $table->unsignedInteger('total_eval_time_ms')->nullable()->after('compile_time_ms');
            $table->unsignedInteger('queue_wait_ms')->nullable()->after('total_eval_time_ms');
        });

        Schema::table('submission_results', function (Blueprint $table) {
            $table->unsignedInteger('cpu_time_ms')->nullable()->after('time_ms');
            $table->unsignedInteger('wall_time_ms')->nullable()->after('cpu_time_ms');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('submission_results', function (Blueprint $table) {
            $table->dropColumn(['cpu_time_ms', 'wall_time_ms']);
        });

        Schema::table('submissions', function (Blueprint $table) {
            $table->dropColumn(['compile_time_ms', 'total_eval_time_ms', 'queue_wait_ms']);
        });
    }
};
