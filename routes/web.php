<?php

use App\Http\Controllers\Admin\ContestController as AdminContestController;
use App\Http\Controllers\Admin\CourseController as AdminCourseController;
use App\Http\Controllers\Admin\ParticipantVerificationController;
use App\Http\Controllers\Admin\ProblemController as AdminProblemController;
use App\Http\Controllers\Admin\SponsorController as AdminSponsorController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\ContestController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LeaderboardController;
use App\Http\Controllers\ProblemController;
use App\Http\Controllers\ProblemRunController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SubmissionController;
use App\Http\Controllers\UserProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::get('/courses', [CourseController::class, 'index'])->name('courses.index');
Route::get('/courses/{course:slug}', [CourseController::class, 'show'])->name('courses.show');
Route::post('/courses/{course:slug}/run', [CourseController::class, 'runCode'])->middleware('throttle:30,1')->name('courses.run');
Route::post('/courses/{course:slug}/items/{item}/complete', [CourseController::class, 'completeReading'])->middleware('auth')->name('courses.items.complete');
Route::post('/courses/{course:slug}/items/{item}/start', [CourseController::class, 'startAttempt'])->middleware('auth')->name('courses.items.start');
Route::post('/courses/{course:slug}/items/{item}/attempt', [CourseController::class, 'submitAttempt'])->middleware('auth')->name('courses.items.attempt');
Route::get('/certificates/{certificate:certificate_code}', [CourseController::class, 'showCertificate'])->name('certificates.show');
Route::get('/leaderboard', [LeaderboardController::class, 'index'])->name('leaderboard.index');
Route::get('/users/{user:username}', [UserProfileController::class, 'show'])->name('users.show');

Route::get('/problems', [ProblemController::class, 'index'])->name('problems.index');
Route::get('/problems/{problem:slug}', [ProblemController::class, 'show'])->name('problems.show');
Route::get('/submissions', [SubmissionController::class, 'index'])->name('submissions.index');
Route::get('/submissions/{submission}', [SubmissionController::class, 'show'])->name('submissions.show');

Route::get('/contests', [ContestController::class, 'index'])->name('contests.index');
Route::get('/contests/{contest:slug}', [ContestController::class, 'show'])->name('contests.show');
Route::get('/contests/{contest:slug}/scoreboard', [ContestController::class, 'scoreboard'])->name('contests.scoreboard');
Route::get('/contests/{contest:slug}/problems/{label}', [ContestController::class, 'showProblem'])->name('contests.problems.show');

Route::post('/contests/{contest:slug}/register', [ContestController::class, 'register'])
    ->middleware('auth')
    ->name('contests.register');
Route::post('/contests/{contest:slug}/virtual', [ContestController::class, 'startVirtual'])
    ->middleware('auth')
    ->name('contests.virtual');
Route::post('/contests/{contest:slug}/clarifications', [ContestController::class, 'storeClarification'])
    ->middleware('auth')
    ->name('contests.clarifications.store');
Route::patch('/contests/{contest:slug}/clarifications/{clarification}', [ContestController::class, 'answerClarification'])
    ->middleware(['auth', 'role:admin,setter'])
    ->name('contests.clarifications.answer');

Route::post('/problems/{problem:slug}/run', ProblemRunController::class)
    ->middleware(['auth', 'throttle:submissions'])
    ->name('problems.run');
Route::post('/problems/{problem:slug}/submit', [SubmissionController::class, 'store'])
    ->middleware(['auth', 'throttle:submissions'])
    ->name('submissions.store');
Route::post('/submissions/{submission}/rejudge', [SubmissionController::class, 'rejudge'])
    ->middleware(['auth', 'role:admin,setter'])
    ->name('submissions.rejudge');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store']);
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar'])->name('profile.avatar.update');
    Route::delete('/profile/avatar', [ProfileController::class, 'destroyAvatar'])->name('profile.avatar.destroy');
});

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/participants', [ParticipantVerificationController::class, 'index'])
            ->name('participants.index');
        Route::patch('/participants/{user}/verify-majalengka', [ParticipantVerificationController::class, 'toggleMajalengkaVerification'])
            ->name('participants.verify-majalengka');

        Route::get('/sponsors', [AdminSponsorController::class, 'index'])->name('sponsors.index');
        Route::post('/sponsors', [AdminSponsorController::class, 'store'])->name('sponsors.store');
        Route::patch('/sponsors/{sponsor}/toggle', [AdminSponsorController::class, 'toggleActive'])
            ->name('sponsors.toggle');
        Route::delete('/sponsors/{sponsor}', [AdminSponsorController::class, 'destroy'])->name('sponsors.destroy');
    });

Route::middleware(['auth', 'role:admin,setter'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/problems', [AdminProblemController::class, 'index'])->name('problems.index');
        Route::get('/problems/create', [AdminProblemController::class, 'create'])->name('problems.create');
        Route::post('/problems', [AdminProblemController::class, 'store'])->name('problems.store');
        Route::get('/problems/{problem}/edit', [AdminProblemController::class, 'edit'])->name('problems.edit');
        Route::patch('/problems/{problem}', [AdminProblemController::class, 'update'])->name('problems.update');
        Route::delete('/problems/{problem}', [AdminProblemController::class, 'destroy'])->name('problems.destroy');
        Route::post('/problems/{problem}/rejudge', [AdminProblemController::class, 'rejudgeAll'])
            ->name('problems.rejudge');

        Route::post('/problems/{problem}/subtasks', [AdminProblemController::class, 'storeSubtask'])
            ->name('problems.subtasks.store');
        Route::delete('/problems/{problem}/subtasks/{subtask}', [AdminProblemController::class, 'destroySubtask'])
            ->name('problems.subtasks.destroy');

        Route::post('/problems/{problem}/test-cases', [AdminProblemController::class, 'storeTestCase'])
            ->name('problems.test-cases.store');
        Route::post('/problems/{problem}/test-cases/zip', [AdminProblemController::class, 'storeTestCasesZip'])
            ->name('problems.test-cases.zip');
        Route::delete('/problems/{problem}/test-cases/{testCase}', [AdminProblemController::class, 'destroyTestCase'])
            ->name('problems.test-cases.destroy');

        Route::get('/contests', [AdminContestController::class, 'index'])->name('contests.index');
        Route::get('/contests/create', [AdminContestController::class, 'create'])->name('contests.create');
        Route::post('/contests', [AdminContestController::class, 'store'])->name('contests.store');
        Route::get('/contests/{contest}/edit', [AdminContestController::class, 'edit'])->name('contests.edit');
        Route::patch('/contests/{contest}', [AdminContestController::class, 'update'])->name('contests.update');
        Route::delete('/contests/{contest}', [AdminContestController::class, 'destroy'])->name('contests.destroy');
        Route::post('/contests/{contest}/problems', [AdminContestController::class, 'attachProblem'])
            ->name('contests.problems.attach');
        Route::delete('/contests/{contest}/problems/{contestProblem}', [AdminContestController::class, 'detachProblem'])
            ->name('contests.problems.detach');

        Route::get('/courses', [AdminCourseController::class, 'index'])->name('courses.index');
        Route::get('/courses/create', [AdminCourseController::class, 'create'])->name('courses.create');
        Route::post('/courses', [AdminCourseController::class, 'store'])->name('courses.store');
        Route::get('/courses/{course}/edit', [AdminCourseController::class, 'edit'])->name('courses.edit');
        Route::patch('/courses/{course}', [AdminCourseController::class, 'update'])->name('courses.update');
        Route::delete('/courses/{course}', [AdminCourseController::class, 'destroy'])->name('courses.destroy');
        Route::post('/courses/{course}/chapters', [AdminCourseController::class, 'storeChapter'])
            ->name('courses.chapters.store');
        Route::patch('/courses/{course}/chapters/{chapter}', [AdminCourseController::class, 'updateChapter'])
            ->name('courses.chapters.update');
        Route::delete('/courses/{course}/chapters/{chapter}', [AdminCourseController::class, 'destroyChapter'])
            ->name('courses.chapters.destroy');
        Route::post('/courses/{course}/chapters/{chapter}/items', [AdminCourseController::class, 'storeItem'])
            ->name('courses.chapters.items.store');
        Route::delete('/courses/{course}/chapters/{chapter}/items/{item}', [AdminCourseController::class, 'destroyItem'])
            ->name('courses.chapters.items.destroy');
        Route::post('/courses/{course}/items/{item}/questions', [AdminCourseController::class, 'storeQuestion'])
            ->name('courses.items.questions.store');
        Route::delete('/courses/{course}/items/{item}/questions/{question}', [AdminCourseController::class, 'destroyQuestion'])
            ->name('courses.items.questions.destroy');
        Route::post('/courses/{course}/items/{item}/prerequisites', [AdminCourseController::class, 'storePrerequisite'])
            ->name('courses.items.prerequisites.store');
        Route::delete('/courses/{course}/items/{item}/prerequisites/{prerequisite}', [AdminCourseController::class, 'destroyPrerequisite'])
            ->name('courses.items.prerequisites.destroy');
        Route::delete('/courses/{course}/items/{item}/users/{user}/reset', [AdminCourseController::class, 'resetAttempts'])
            ->name('courses.items.reset');
    });
