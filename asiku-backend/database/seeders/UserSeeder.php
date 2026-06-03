<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Akun Guru
        DB::table('users')->insert([
            'username' => '198502012020121001',
            'password' => Hash::make('passwordguru'),
            'nama_lengkap' => 'Budi Santoso, S.Pd',
            'role' => 'guru',
            'created_at' => now(),
            'updated_at' => now()
        ]);

        // Akun Kelas
        DB::table('users')->insert([
            'username' => 'XII RPL 1',
            'password' => Hash::make('passwordkelas'),
            'nama_lengkap' => 'Kelas XII RPL 1',
            'role' => 'kelas',
            'created_at' => now(),
            'updated_at' => now()
        ]);

        DB::table('users')->insert([
            'username' => '198502012020121002',
            'password' => Hash::make('passwordguru'),
            'nama_lengkap' => 'Sukastrio, S.Pd',
            'role' => 'guru',
            'created_at' => now(),
            'updated_at' => now()
        ]);

        DB::table('users')->insert([
            'username' => 'XII RPL 2',
            'password' => Hash::make('passwordkelas'),
            'nama_lengkap' => 'Kelas XII RPL 2',
            'role' => 'kelas',
            'created_at' => now(),
            'updated_at' => now()
        ]);
        
        DB::table('users')->insert([
            'username' => 'admin',
            'password' => Hash::make('passwordadmin'),
            'nama_lengkap' => 'Administrator',
            'role' => 'admin',
            'created_at' => now(),
            'updated_at' => now()
        ]);
    }
}