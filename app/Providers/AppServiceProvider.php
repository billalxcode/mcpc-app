<?php

namespace App\Providers;

use App\Services\Grader\GraderClientInterface;
use App\Services\Grader\McpcboxClient;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(GraderClientInterface::class, McpcboxClient::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
