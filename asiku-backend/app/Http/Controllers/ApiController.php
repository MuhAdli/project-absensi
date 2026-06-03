<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

class ApiController extends Controller
{
    // ========== LOGIN ==========
    public function login(Request $request)
    {
        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Username atau password salah'], 402);
        }

        return response()->json([
            'message' => 'Login success',
            'user'    => $user->makeHidden(['password'])
        ]);
    }

    // ========== GENERATE CODE (KELAS) ==========
    public function generateCode(Request $request)
    {
        $usernameKelas = $request->username;
        $uniqueCode    = strtoupper(Str::random(6));

        Cache::put('kode_' . $usernameKelas, $uniqueCode, now()->addMinutes(10));

        Attendance::where('kode_kelas', $usernameKelas)
            ->where('status', 'Menunggu')
            ->delete();

        return response()->json([
            'message'     => 'Kode berhasil digenerate',
            'kode_kelas'  => $usernameKelas,
            'unique_code' => $uniqueCode,
            'expired_in'  => 10
        ]);
    }

    // ========== GURU VERIFIKASI IDENTITAS ==========
    public function guruVerifikasi(Request $request)
    {
        $request->validate([
            'nip_guru'    => 'required',
            'nama_guru'   => 'required',
            'kode_kelas'  => 'required',
            'unique_code' => 'required'
        ]);

        $cachedCode = Cache::get('kode_' . $request->kode_kelas);

        if (!$cachedCode) {
            return response()->json([
                'message'  => 'Kode sudah kadaluarsa',
                'status'   => 'Gagal',
                'verified' => false
            ], 400);
        }

        if (strtoupper($request->unique_code) !== $cachedCode) {
            return response()->json([
                'message'  => 'Kode yang Diinput Salah!',
                'status'   => 'Gagal',
                'verified' => false
            ], 400);
        }

        Attendance::create([
            'nip_guru'    => $request->nip_guru,
            'nama_guru'   => $request->nama_guru,
            'kode_kelas'  => $request->kode_kelas,
            'unique_code' => $cachedCode,
            'tanggal'     => now()->toDateString(),
            'jam_masuk'   => now()->toTimeString(),
            'status'      => 'Menunggu'
        ]);

        return response()->json([
            'message'  => 'Identitas TERVERIFIKASI! Menunggu konfirmasi kehadiran dari kelas.',
            'status'   => 'Menunggu',
            'verified' => true,
            'step'     => 1,
            'guru'     => $request->nama_guru,
            'kelas'    => $request->kode_kelas,
            'catatan'  => 'Silakan hubungi kelas untuk konfirmasi kehadiran'
        ]);
    }

    // ========== KELAS KONFIRMASI KEHADIRAN ==========
    public function kelasKonfirmasi(Request $request)
    {
        $request->validate([
            'kode_kelas' => 'required',
            'konfirmasi' => 'required|in:Hadir,Tidak Hadir'
        ]);

        $attendance = Attendance::where('kode_kelas', $request->kode_kelas)
            ->where('status', 'Menunggu')
            ->latest()
            ->first();

        if (!$attendance) {
            return response()->json([
                'message' => 'Guru belum verifikasi identitas',
                'status'  => 'Gagal'
            ], 400);
        }

        $attendance->update(['status' => $request->konfirmasi]);

        return response()->json([
            'message' => 'Konfirmasi kehadiran berhasil disimpan',
            'status'  => $request->konfirmasi,
            'step'    => 2,
            'data'    => [
                'guru'           => $attendance->nama_guru,
                'kelas'          => $attendance->kode_kelas,
                'status'         => $request->konfirmasi,
                'jam_verifikasi' => now()->toTimeString()
            ]
        ]);
    }

    // ========== GET STATUS ==========
    public function getStatus(Request $request)
    {
        $attendance = Attendance::where('kode_kelas', $request->username)
            ->latest()
            ->first();

        if (!$attendance) {
            return response()->json([
                'message' => 'Belum ada aktivitas',
                'status'  => 'Belum Ada',
                'data'    => null
            ]);
        }

        return response()->json([
            'message' => 'Status ditemukan',
            'status'  => $attendance->status,
            'data'    => [
                'nip_guru'    => $attendance->nip_guru,
                'nama_guru'   => $attendance->nama_guru,
                'jam_masuk'   => $attendance->jam_masuk,
                'tanggal'     => $attendance->tanggal,
                'unique_code' => $attendance->unique_code
            ]
        ]);
    }

    // ========== RIWAYAT ==========
    public function getHistory(Request $request)
    {
        $history = $request->role == 'guru'
            ? Attendance::where('nip_guru', $request->username)->orderBy('created_at', 'desc')->get()
            : Attendance::where('kode_kelas', $request->username)->orderBy('created_at', 'desc')->get();

        return response()->json([
            'message' => 'Riwayat ditemukan',
            'total'   => $history->count(),
            'data'    => $history
        ]);
    }

    // ========== ADMIN: DASHBOARD ==========
    public function adminDashboard()
    {
        return response()->json([
            'total_guru'     => User::where('role', 'guru')->count(),
            'total_kelas'    => User::where('role', 'kelas')->count(),
            'total_users'    => User::whereIn('role', ['guru', 'kelas'])->count(),
            'total_absensi'  => Attendance::count(),
            'total_hadir'    => Attendance::where('status', 'Hadir')->count(),
            'total_menunggu' => Attendance::where('status', 'Menunggu')->count(),
        ]);
    }

    // ========== ADMIN: LIST USERS ==========
    public function adminGetUsers(Request $request)
    {
        $query = User::whereIn('role', ['guru', 'kelas']);
        if ($request->role && in_array($request->role, ['guru', 'kelas'])) {
            $query->where('role', $request->role);
        }
        return response()->json(
            $query->orderBy('created_at', 'desc')->get()->makeHidden(['password'])
        );
    }

    // ========== ADMIN: CREATE USER ==========
    public function adminCreateUser(Request $request)
    {
        $request->validate([
            'username'     => ['required', 'string', Rule::unique('users', 'username')],
            'password'     => ['required', 'string', 'min:6'],
            'nama_lengkap' => ['required', 'string'],
            'role'         => ['required', Rule::in(['guru', 'kelas'])],
        ]);

        $user = User::create([
            'username'     => $request->username,
            'password'     => Hash::make($request->password),
            'nama_lengkap' => $request->nama_lengkap,
            'role'         => $request->role,
        ]);

        return response()->json([
            'message' => 'User berhasil dibuat.',
            'user'    => $user->makeHidden(['password'])
        ], 201);
    }

    // ========== ADMIN: UPDATE USER ==========
    public function adminUpdateUser(Request $request, $id)
    {
        $user = User::whereIn('role', ['guru', 'kelas'])->findOrFail($id);

        $request->validate([
            'username'     => ['sometimes', 'string', Rule::unique('users', 'username')->ignore($id)],
            'password'     => ['nullable', 'string', 'min:6'],
            'nama_lengkap' => ['sometimes', 'string'],
            'role'         => ['sometimes', Rule::in(['guru', 'kelas'])],
        ]);

        $data = $request->only(['username', 'nama_lengkap', 'role']);
        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return response()->json([
            'message' => 'User berhasil diperbarui.',
            'user'    => $user->fresh()->makeHidden(['password'])
        ]);
    }

    // ========== ADMIN: DELETE USER ==========
    public function adminDeleteUser($id)
    {
        User::whereIn('role', ['guru', 'kelas'])->findOrFail($id)->delete();
        return response()->json(['message' => 'User berhasil dihapus.']);
    }
}