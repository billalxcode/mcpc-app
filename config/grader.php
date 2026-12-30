<?php

return [
    'driver' => env('GRADER_DRIVER', 'mcpcbox'),

    'mcpcbox' => [
        'url' => rtrim((string) env('MCPCBOX_URL', 'http://localhost:2359'), '/'),
        'secret' => env('MCPCBOX_SECRET'),
    ],

    'judge0' => [
        'url' => rtrim((string) env('JUDGE0_URL', 'http://localhost:2358'), '/'),
        'api_key' => env('JUDGE0_API_KEY'),
        'poll_interval_ms' => (int) env('JUDGE0_POLL_INTERVAL_MS', 500),
        'max_poll_attempts' => (int) env('JUDGE0_MAX_POLL_ATTEMPTS', 30),
    ],

    'languages' => [
        'cpp20' => [
            'name' => 'C++20 (GCC)',
            'judge0_id' => (int) env('JUDGE0_CPP20_ID', 54),
        ],
        'cpp17' => [
            'name' => 'C++17 (GCC)',
            'judge0_id' => (int) env('JUDGE0_CPP17_ID', 54),
        ],
        'c11' => [
            'name' => 'C11 (GCC)',
            'judge0_id' => (int) env('JUDGE0_C11_ID', 50),
        ],
        'python3' => [
            'name' => 'Python 3',
            'judge0_id' => (int) env('JUDGE0_PYTHON3_ID', 71),
        ],
    ],
];
