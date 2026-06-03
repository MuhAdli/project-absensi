<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->string('nip_guru');
            $table->string('nama_guru');
            $table->string('kode_kelas');
            $table->string('unique_code')->nullable(); // Kode unik dari kelas
            $table->date('tanggal');
            $table->time('jam_masuk');
            $table->string('status')->default('Menunggu'); // Menunggu, Hadir, Tidak Hadir
            $table->timestamps();
       });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
