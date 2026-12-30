<?php

namespace App\Providers;

use App\Services\Grader\GraderClientInterface;
use App\Services\Grader\Judge0Client;
use App\Services\Grader\McpcboxClient;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(GraderClientInterface::class, function (): GraderClientInterface {
            return match (config('grader.driver')) {
                'judge0' => new Judge0Client,
                default => new McpcboxClient,
            };
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
