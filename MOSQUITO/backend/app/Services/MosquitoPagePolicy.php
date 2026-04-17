<?php

namespace App\Policies;

use App\Models\User;
use App\Models\MosquitoPage;

class MosquitoPagePolicy
{
    /**
     * Determine whether the user can update the mosquito page.
     */
    public function update(User $user, MosquitoPage $mosquitoPage): bool
    {
        return $user->id === $mosquitoPage->user_id;
    }

    /**
     * Determine whether the user can delete the mosquito page.
     */
    public function delete(User $user, MosquitoPage $mosquitoPage): bool
    {
        return $user->id === $mosquitoPage->user_id;
    }
}