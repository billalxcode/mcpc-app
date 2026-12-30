<?php

use App\Models\Submission;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (string) $user->id === (string) $id;
});

Broadcast::channel('submissions.{submissionId}', function ($user, $submissionId) {
    $submission = Submission::find($submissionId);

    if (! $submission) {
        return false;
    }

    return $submission->user_id === $user->id || $user->isSetterOrAdmin();
});
