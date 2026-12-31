<?php

return [
    'mcpcbox' => [
        'url' => rtrim((string) env('MCPCBOX_URL', 'http://localhost:2359'), '/'),
        'secret' => env('MCPCBOX_SECRET'),
    ],

    'languages' => [
        'cpp23' => [
            'name' => 'C++23 (GCC)',
        ],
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
        'pypy3' => [
            'name' => 'PyPy 3',
        ],
        'rust' => [
            'name' => 'Rust (2021)',
        ],
        'go' => [
            'name' => 'Go (1.19)',
        ],
        'java' => [
            'name' => 'Java 17 (OpenJDK)',
        ],
    ],
];
