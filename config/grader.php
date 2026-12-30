<?php

return [
    'mcpcbox' => [
        'url' => rtrim((string) env('MCPCBOX_URL', 'http://localhost:2359'), '/'),
        'secret' => env('MCPCBOX_SECRET'),
    ],

    'languages' => [
        'cpp20' => [
            'name' => 'C++20 (GCC)',
        ],
        'cpp17' => [
            'name' => 'C++17 (GCC)',
        ],
        'c11' => [
            'name' => 'C11 (GCC)',
        ],
        'python3' => [
            'name' => 'Python 3',
        ],
    ],
];
