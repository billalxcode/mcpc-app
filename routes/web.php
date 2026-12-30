<?php

use App\Http\Controllers\Admin\ParticipantVerificationController;
use App\Http\Controllers\Admin\ProblemController as AdminProblemController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\ProblemController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SubmissionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

Route::get('/problems', [ProblemController::class, 'index'])->name('problems.index');
Route::get('/problems/{problem:slug}', [ProblemController::class, 'show'])->name('problems.show');
Route::get('/submissions', [SubmissionController::class, 'index'])->name('submissions.index');
Route::get('/submissions/{submission}', [SubmissionController::class, 'show'])->name('submissions.show');

Route::post('/problems/{problem:slug}/submit', [SubmissionController::class, 'store'])
    ->middleware('auth')
    ->name('submissions.store');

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
});

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/participants', [ParticipantVerificationController::class, 'index'])
            ->name('participants.index');
        Route::patch('/participants/{user}/verify-majalengka', [ParticipantVerificationController::class, 'toggleMajalengkaVerification'])
            ->name('participants.verify-majalengka');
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

        Route::post('/problems/{problem}/subtasks', [AdminProblemController::class, 'storeSubtask'])
            ->name('problems.subtasks.store');
        Route::delete('/problems/{problem}/subtasks/{subtask}', [AdminProblemController::class, 'destroySubtask'])
            ->name('problems.subtasks.destroy');

        Route::post('/problems/{problem}/test-cases', [AdminProblemController::class, 'storeTestCase'])
            ->name('problems.test-cases.store');
        Route::delete('/problems/{problem}/test-cases/{testCase}', [AdminProblemController::class, 'destroyTestCase'])
            ->name('problems.test-cases.destroy');
    });
