<?php

use App\Enums\Verdict;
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
        Schema::create('submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('problem_id')->constrained('problems')->cascadeOnDelete();
            $table->foreignId('contest_id')->nullable()->constrained('contests')->nullOnDelete();
            $table->string('language_code')->default('cpp20');
            $table->longText('source_code');
            $table->string('verdict')->default(Verdict::Pending->value);
            $table->unsignedInteger('score')->default(0);
            $table->unsignedInteger('max_time_ms')->nullable();
            $table->unsignedInteger('max_memory_kb')->nullable();
            $table->text('compile_output')->nullable();
            $table->timestamp('judged_at')->nullable();
            $table->timestamps();

            $table->index(['problem_id', 'user_id']);
            $table->index(['contest_id', 'user_id']);
        });

        Schema::create('submission_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('submission_id')->constrained('submissions')->cascadeOnDelete();
            $table->foreignId('test_case_id')->constrained('problem_test_cases')->cascadeOnDelete();
            $table->string('verdict');
            $table->unsignedInteger('time_ms')->nullable();
            $table->unsignedInteger('memory_kb')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('submission_results');
        Schema::dropIfExists('submissions');
    }
};
