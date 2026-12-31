<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('course_chapters', function (Blueprint $table) {
            $table->boolean('require_previous_chapter')->default(false)->after('order');
        });

        Schema::table('chapter_items', function (Blueprint $table) {
            $table->boolean('is_required')->default(true)->after('order');
            $table->unsignedTinyInteger('passing_score')->nullable()->after('is_required');
            $table->unsignedSmallInteger('min_correct')->nullable()->after('passing_score');
            $table->boolean('allow_retake')->default(true)->after('min_correct');
            $table->unsignedSmallInteger('max_attempts')->nullable()->after('allow_retake');
            $table->unsignedSmallInteger('time_limit_minutes')->nullable()->after('max_attempts');
        });

        Schema::create('chapter_item_prerequisites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chapter_item_id')->constrained('chapter_items')->cascadeOnDelete();
            $table->foreignId('required_item_id')->constrained('chapter_items')->cascadeOnDelete();
            $table->unsignedTinyInteger('min_score')->nullable();
            $table->timestamps();
            $table->unique(['chapter_item_id', 'required_item_id'], 'item_prereq_unique');
        });

        Schema::create('assessment_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chapter_item_id')->constrained('chapter_items')->cascadeOnDelete();
            $table->longText('question_md');
            $table->longText('explanation_md')->nullable();
            $table->unsignedSmallInteger('points')->default(1);
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();
        });

        Schema::create('assessment_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')->constrained('assessment_questions')->cascadeOnDelete();
            $table->text('label');
            $table->boolean('is_correct')->default(false);
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();
        });

        Schema::create('user_item_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('chapter_item_id')->constrained('chapter_items')->cascadeOnDelete();
            $table->string('status')->default('not_started');
            $table->unsignedTinyInteger('best_score')->default(0);
            $table->unsignedTinyInteger('last_score')->default(0);
            $table->unsignedInteger('attempts_count')->default(0);
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('passed_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'chapter_item_id'], 'user_item_progress_unique');
        });

        Schema::create('assessment_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('chapter_item_id')->constrained('chapter_items')->cascadeOnDelete();
            $table->unsignedInteger('attempt_number')->default(1);
            $table->unsignedTinyInteger('score')->default(0);
            $table->unsignedSmallInteger('correct_count')->default(0);
            $table->unsignedSmallInteger('wrong_count')->default(0);
            $table->unsignedSmallInteger('total_questions')->default(0);
            $table->boolean('is_passed')->default(false);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });

        Schema::create('assessment_attempt_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attempt_id')->constrained('assessment_attempts')->cascadeOnDelete();
            $table->foreignId('question_id')->constrained('assessment_questions')->cascadeOnDelete();
            $table->foreignId('selected_option_id')->nullable()->constrained('assessment_options')->nullOnDelete();
            $table->boolean('is_correct')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assessment_attempt_answers');
        Schema::dropIfExists('assessment_attempts');
        Schema::dropIfExists('user_item_progress');
        Schema::dropIfExists('assessment_options');
        Schema::dropIfExists('assessment_questions');
        Schema::dropIfExists('chapter_item_prerequisites');

        Schema::table('chapter_items', function (Blueprint $table) {
            $table->dropColumn([
                'is_required', 'passing_score', 'min_correct',
                'allow_retake', 'max_attempts', 'time_limit_minutes',
            ]);
        });

        Schema::table('course_chapters', function (Blueprint $table) {
            $table->dropColumn('require_previous_chapter');
        });
    }
};
