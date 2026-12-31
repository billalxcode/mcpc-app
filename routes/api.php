<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ContestController;
use App\Http\Controllers\Api\V1\CourseController;
use App\Http\Controllers\Api\V1\LeaderboardController;
use App\Http\Controllers\Api\V1\ProblemController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\SubmissionController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/token', [AuthController::class, 'token'])->middleware('throttle:10,1');

    Route::get('/languages', [ProblemController::class, 'languages']);
    Route::get('/problems', [ProblemController::class, 'index']);
    Route::get('/problems/{problem:slug}', [ProblemController::class, 'show']);
    Route::get('/submissions', [SubmissionController::class, 'index']);
    Route::get('/submissions/{submission}', [SubmissionController::class, 'show']);
    Route::get('/contests', [ContestController::class, 'index']);
    Route::get('/contests/{contest:slug}', [ContestController::class, 'show']);
    Route::get('/contests/{contest:slug}/scoreboard', [ContestController::class, 'scoreboard']);
    Route::get('/courses', [CourseController::class, 'index']);
    Route::get('/courses/{course:slug}', [CourseController::class, 'show']);
    Route::get('/leaderboard', [LeaderboardController::class, 'index']);
    Route::get('/users/{user:username}', [UserController::class, 'show']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/me', [ProfileController::class, 'show']);
        Route::patch('/profile', [ProfileController::class, 'update']);
        Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar']);
        Route::delete('/profile/avatar', [ProfileController::class, 'destroyAvatar']);

        Route::post('/problems/{problem:slug}/run', [ProblemController::class, 'run'])->middleware('throttle:30,1');
        Route::post('/problems/{problem:slug}/submit', [SubmissionController::class, 'store'])->middleware('throttle:20,1');
        Route::post('/submissions/{submission}/rejudge', [SubmissionController::class, 'rejudge']);

        Route::post('/contests/{contest:slug}/register', [ContestController::class, 'register']);
        Route::post('/contests/{contest:slug}/virtual', [ContestController::class, 'startVirtual']);
        Route::post('/contests/{contest:slug}/clarifications', [ContestController::class, 'storeClarification']);
        Route::patch('/contests/{contest:slug}/clarifications/{clarification}', [ContestController::class, 'answerClarification']);

        Route::post('/courses/{course:slug}/run', [CourseController::class, 'runCode'])->middleware('throttle:30,1');
        Route::post('/courses/{course:slug}/items/{item}/complete', [CourseController::class, 'completeReading']);
        Route::post('/courses/{course:slug}/items/{item}/start', [CourseController::class, 'startAttempt']);
        Route::post('/courses/{course:slug}/items/{item}/attempt', [CourseController::class, 'submitAttempt']);
    });
});
