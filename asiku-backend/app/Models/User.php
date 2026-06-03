<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    protected $fillable = [
        'username',
        'password',
        'nama_lengkap',
        'role'
    ];

    protected $hidden = ['password'];
}