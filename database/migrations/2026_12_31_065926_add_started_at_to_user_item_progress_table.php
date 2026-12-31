<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user_item_progress', function (Blueprint $table) {
            $table->timestamp('started_at')->nullable()->after('attempts_count');
        });
    }

    public function down(): void
    {
        Schema::table('user_item_progress', function (Blueprint $table) {
            $table->dropColumn('started_at');
        });
    }
};
