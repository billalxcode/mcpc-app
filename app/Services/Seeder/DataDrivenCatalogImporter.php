<?php

namespace App\Services\Seeder;

use App\Enums\ScoringType;
use App\Models\AssessmentQuestion;
use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseChapter;
use App\Models\Problem;
use App\Models\User;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class DataDrivenCatalogImporter
{
    /**
     * @return array{problems: int, courses: int}
     */
    public function import(User $author, ?string $basePath = null): array
    {
        $root = $basePath ?? database_path('data');
        $problems = $this->importProblems("{$root}/problems", $author);
        $courses = $this->importCourses("{$root}/courses", $problems);

        return ['problems' => count($problems), 'courses' => $courses];
    }

    /**
     * @return array<string, Problem>
     */
    private function importProblems(string $dir, User $author): array
    {
        if (! File::isDirectory($dir)) {
            return [];
        }
        $map = [];
        foreach (File::directories($dir) as $problemDir) {
            $problem = $this->importProblemDir($problemDir, $author);
            if ($problem !== null) {
                $map[$problem->slug] = $problem;
            }
        }

        return $map;
    }

    private function importProblemDir(string $dir, User $author): ?Problem
    {
        $metaPath = "{$dir}/problem.json";
        if (! File::exists($metaPath)) {
            return null;
        }
        /** @var array<string, mixed> $meta */
        $meta = json_decode(File::get($metaPath), true, 512, JSON_THROW_ON_ERROR);
        $statement = File::exists("{$dir}/statement.md") ? File::get("{$dir}/statement.md") : '';

        $problem = Problem::updateOrCreate(['slug' => $meta['slug']], [
            'title' => $meta['title'], 'statement_md' => trim($statement),
            'time_limit_ms' => (int) ($meta['time_limit_ms'] ?? 1000),
            'memory_limit_kb' => (int) ($meta['memory_limit_kb'] ?? 262144),
            'scoring_type' => ScoringType::from((string) ($meta['scoring_type'] ?? 'icpc')),
            'difficulty' => (string) ($meta['difficulty'] ?? 'easy'),
            'tags' => $meta['tags'] ?? [], 'is_public' => (bool) ($meta['is_public'] ?? true),
            'author_id' => $author->id,
        ]);

        if ($problem->testCases()->count() === 0) {
            $subtaskIds = $this->createSubtasks($problem, $meta['subtasks'] ?? []);
            $this->createCases($problem, $dir, $meta['cases'] ?? [], $subtaskIds);
        }

        return $problem;
    }

    /**
     * @param  array<int, array<string, mixed>>  $subtasks
     * @return array<string, int>
     */
    private function createSubtasks(Problem $problem, array $subtasks): array
    {
        $ids = [];
        foreach ($subtasks as $idx => $st) {
            $created = $problem->subtasks()->create([
                'name' => $st['name'], 'points' => (int) $st['points'], 'order' => (int) ($st['order'] ?? $idx + 1),
            ]);
            $ids[$created->name] = $created->id;
        }

        return $ids;
    }

    /**
     * @param  array<int, array<string, mixed>>  $cases
     * @param  array<string, int>  $subtaskIds
     */
    private function createCases(Problem $problem, string $dir, array $cases, array $subtaskIds): void
    {
        foreach ($cases as $idx => $caseMeta) {
            $order = (int) ($caseMeta['order'] ?? $idx + 1);
            $inFile = "{$dir}/cases/{$order}.in";
            $outFile = "{$dir}/cases/{$order}.out";
            if (! File::exists($inFile) || ! File::exists($outFile)) {
                continue;
            }
            $inPath = "test-cases/{$problem->id}/{$order}.in";
            $outPath = "test-cases/{$problem->id}/{$order}.out";
            Storage::disk('local')->put($inPath, File::get($inFile));
            Storage::disk('local')->put($outPath, File::get($outFile));
            $problem->testCases()->create([
                'subtask_id' => isset($caseMeta['subtask']) ? ($subtaskIds[$caseMeta['subtask']] ?? null) : null,
                'input_path' => $inPath, 'output_path' => $outPath,
                'is_sample' => (bool) ($caseMeta['is_sample'] ?? false), 'order' => $order,
            ]);
        }
    }

    /**
     * @param  array<string, Problem>  $problems
     */
    private function importCourses(string $dir, array $problems): int
    {
        if (! File::isDirectory($dir)) {
            return 0;
        }
        $count = 0;
        $prereqMap = [];
        foreach (File::directories($dir) as $courseDir) {
            $slug = $this->importCourseDir($courseDir, $problems, $prereqMap);
            if ($slug !== null) {
                $count++;
            }
        }
        $this->linkCoursePrerequisites($prereqMap);

        return $count;
    }

    /**
     * @param  array<string, Problem>  $problems
     * @param  array<string, string|null>  $prereqMap
     */
    private function importCourseDir(string $dir, array $problems, array &$prereqMap): ?string
    {
        $jsonPath = "{$dir}/course.json";
        if (! File::exists($jsonPath)) {
            return null;
        }
        /** @var array<string, mixed> $data */
        $data = json_decode(File::get($jsonPath), true, 512, JSON_THROW_ON_ERROR);
        $course = Course::updateOrCreate(['slug' => $data['slug']], [
            'title' => $data['title'], 'description_md' => $data['description_md'] ?? null,
            'order' => (int) ($data['order'] ?? 0), 'is_published' => (bool) ($data['is_published'] ?? true),
        ]);
        $prereqMap[$course->slug] = isset($data['prerequisite_course_slug']) ? (string) $data['prerequisite_course_slug'] : null;
        $importedSlugs = [];
        foreach ($data['chapters'] ?? [] as $idx => $chDef) {
            $importedSlugs[] = $chDef['slug'];
            $this->importChapter($course, $dir, $chDef, $idx + 1, $problems);
        }
        $course->chapters()->whereNotIn('slug', $importedSlugs)->delete();

        return $course->slug;
    }

    /**
     * @param  array<string, string|null>  $prereqMap
     */
    private function linkCoursePrerequisites(array $prereqMap): void
    {
        $idsBySlug = Course::query()->pluck('id', 'slug');
        foreach ($prereqMap as $slug => $prereqSlug) {
            $prereqId = $prereqSlug !== null ? ($idsBySlug[$prereqSlug] ?? null) : null;
            Course::query()->where('slug', $slug)->update(['prerequisite_course_id' => $prereqId]);
        }
    }

    /**
     * @param  array<string, mixed>  $chDef
     * @param  array<string, Problem>  $problems
     */
    private function importChapter(Course $course, string $courseDir, array $chDef, int $order, array $problems): void
    {
        $chapter = CourseChapter::updateOrCreate(
            ['course_id' => $course->id, 'slug' => $chDef['slug']],
            ['title' => $chDef['title'], 'order' => $order, 'require_previous_chapter' => (bool) ($chDef['require_previous_chapter'] ?? false)],
        );
        $items = $chDef['items'] ?? [];
        foreach ($items as $idx => $itemDef) {
            $this->importChapterItem($chapter, $courseDir, $itemDef, $idx + 1, $problems);
        }
        $chapter->items()->where('order', '>', count($items))->delete();
    }

    /**
     * @param  array<string, mixed>  $itemDef
     * @param  array<string, Problem>  $problems
     */
    private function importChapterItem(CourseChapter $chapter, string $courseDir, array $itemDef, int $order, array $problems): void
    {
        $content = isset($itemDef['content_file']) && File::exists("{$courseDir}/{$itemDef['content_file']}")
            ? trim(File::get("{$courseDir}/{$itemDef['content_file']}"))
            : ($itemDef['content_md'] ?? null);
        $problemSlug = $itemDef['problem_slug'] ?? null;
        $problemId = is_string($problemSlug) ? ($problems[$problemSlug]->id ?? Problem::where('slug', $problemSlug)->value('id')) : null;

        $item = $chapter->items()->updateOrCreate(['order' => $order], [
            'title' => $itemDef['title'], 'type' => $itemDef['type'], 'content_md' => $content, 'problem_id' => $problemId,
            'is_required' => (bool) ($itemDef['is_required'] ?? true), 'passing_score' => $itemDef['passing_score'] ?? null,
            'min_correct' => $itemDef['min_correct'] ?? null, 'allow_retake' => (bool) ($itemDef['allow_retake'] ?? true),
            'max_attempts' => $itemDef['max_attempts'] ?? null, 'time_limit_minutes' => $itemDef['time_limit_minutes'] ?? null,
        ]);
        if (! $item->isAssessment()) {
            $item->questions()->delete();

            return;
        }
        if (! empty($itemDef['questions'])) {
            $this->syncQuestions($item, $itemDef['questions']);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $questions
     */
    private function syncQuestions(ChapterItem $item, array $questions): void
    {
        $existing = $item->questions()->orderBy('order')->pluck('question_md')->all();
        $incoming = array_map(fn (array $q): string => (string) $q['question_md'], $questions);
        if ($existing === $incoming) {
            return;
        }
        $item->questions()->delete();
        $this->importQuestions($item, $questions);
    }

    /**
     * @param  array<int, array<string, mixed>>  $questions
     */
    private function importQuestions(ChapterItem $item, array $questions): void
    {
        foreach ($questions as $qIdx => $qDef) {
            $q = AssessmentQuestion::create([
                'chapter_item_id' => $item->id, 'question_md' => $qDef['question_md'],
                'explanation_md' => $qDef['explanation_md'] ?? null, 'points' => (int) ($qDef['points'] ?? 1), 'order' => $qIdx + 1,
            ]);
            foreach ($qDef['options'] ?? [] as $oIdx => $opt) {
                $q->options()->create(['label' => $opt['label'], 'is_correct' => (bool) $opt['is_correct'], 'order' => $oIdx + 1]);
            }
        }
    }
}
