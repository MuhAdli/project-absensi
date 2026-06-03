<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    protected $fillable = [
        'nip_guru',
        'nama_guru',
        'kode_kelas',
        'unique_code',
        'tanggal',
        'jam_masuk',
        'status'
    ];
}

