<?php

namespace App\Services\Course;

use App\Models\ChapterItem;
use App\Models\Course;
use App\Models\CourseCertificate;
use App\Models\CourseChapter;
use App\Models\User;
use Illuminate\Support\Str;

class CourseCertificateService
{
    /**
     * @param  array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>  $resolved
     */
    public function syncForUser(Course $course, ?User $user, array $resolved, int $averageScore): ?CourseCertificate
    {
        if (! $user) {
            return null;
        }
        if (! $this->isCourseCompleted($course, $resolved)) {
            return CourseCertificate::query()->where('user_id', $user->id)->where('course_id', $course->id)->first();
        }

        $cert = CourseCertificate::firstOrCreate(
            ['user_id' => $user->id, 'course_id' => $course->id],
            ['certificate_code' => $this->generateCode($course, $user), 'final_score' => $averageScore, 'issued_at' => now()],
        );
        if ($averageScore > $cert->final_score) {
            $cert->update(['final_score' => $averageScore]);
        }

        return $cert;
    }

    /**
     * @param  array<int, array{status: string, best_score: int, last_score: int, attempts_count: int, done: bool}>  $resolved
     */
    private function isCourseCompleted(Course $course, array $resolved): bool
    {
        $requiredItems = $course->chapters
            ->flatMap(fn (CourseChapter $ch) => $ch->items)
            ->filter(fn (ChapterItem $item): bool => $item->is_required);

        if ($requiredItems->isEmpty()) {
            return false;
        }

        return $requiredItems->every(fn (ChapterItem $item): bool => $resolved[$item->id]['done'] ?? false);
    }

    private function generateCode(Course $course, User $user): string
    {
        $year = now()->format('Y');
        $suffix = strtoupper(Str::random(6));

        return "MCPC-{$year}-C{$course->id}U{$user->id}-{$suffix}";
    }
}
