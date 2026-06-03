import 'package:dio/dio.dart';

class ApiService {
  // GANTI KE IP LAPTOP KAMU ( untuk emulator: 10.0.2.2 )
  static const String baseUrl = 'http://localhost:8000/api';

  static final Dio _dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {'Content-Type': 'application/json'},
    ),
  );

  // LOGIN
  static Future<Map<String, dynamic>> login(String username, String password) async {
    try {
      final response = await _dio.post('/login', data: {
        'username': username,
        'password': password,
      });
      return response.data;
    } catch (e) {
      return {'message': 'Error: $e'};
    }
  }

  // GENERATE CODE (KELAS)
  static Future<Map<String, dynamic>> generateCode(String username) async {
    try {
      final response = await _dio.post('/generate-code', data: {
        'username': username,
      });
      return response.data;
    } catch (e) {
      return {'message': 'Error: $e'};
    }
  }

  // GURU VERIFIKASI
  static Future<Map<String, dynamic>> guruVerifikasi({
    required String nipGuru,
    required String namaGuru,
    required String kodeKelas,
    required String uniqueCode,
  }) async {
    try {
      final response = await _dio.post('/guru-verifikasi', data: {
        'nip_guru': nipGuru,
        'nama_guru': namaGuru,
        'kode_kelas': kodeKelas,
        'unique_code': uniqueCode,
      });
      return response.data;
    } catch (e) {
      return {'message': 'Error: $e'};
    }
  }

  // KELAS KONFIRMASI
  static Future<Map<String, dynamic>> kelasKonfirmasi({
    required String kodeKelas,
    required String konfirmasi,
  }) async {
    try {
      final response = await _dio.post('/kelas-konfirmasi', data: {
        'kode_kelas': kodeKelas,
        'konfirmasi': konfirmasi,
      });
      return response.data;
    } catch (e) {
      return {'message': 'Error: $e'};
    }
  }

  // GET STATUS
  static Future<Map<String, dynamic>> getStatus(String username) async {
    try {
      final response = await _dio.get('/get-status', queryParameters: {
        'username': username,
      });
      return response.data;
    } catch (e) {
      return {'message': 'Error: $e'};
    }
  }

  // RIWAYAT
  static Future<Map<String, dynamic>> getHistory({
    required String username,
    required String role,
  }) async {
    try {
      final response = await _dio.get('/history', queryParameters: {
        'username': username,
        'role': role,
      });
      return response.data;
    } catch (e) {
      return {'message': 'Error: $e'};
    }
  }
}