import 'package:flutter/material.dart';
import '../api/api_service.dart';

class AttendanceProvider extends ChangeNotifier {
  Map<String, dynamic>? _currentCode;
  Map<String, dynamic>? _status;
  List<dynamic> _history = [];
  bool _isLoading = false;
  String? _error;

  Map<String, dynamic>? get currentCode => _currentCode;
  Map<String, dynamic>? get status => _status;
  List<dynamic> get history => _history;
  bool get isLoading => _isLoading;
  String? get error => _error;

  // Generate Kode
  Future<Map<String, dynamic>> generateCode(String username) async {
    _isLoading = true;
    notifyListeners();

    final response = await ApiService.generateCode(username);
    
    if (response['unique_code'] != null) {
      _currentCode = response;
    }
    
    _isLoading = false;
    notifyListeners();
    return response;
  }

  // Guru Verifikasi
  Future<Map<String, dynamic>> guruVerifikasi({
    required String nipGuru,
    required String namaGuru,
    required String kodeKelas,
    required String uniqueCode,
  }) async {
    _isLoading = true;
    notifyListeners();

    final response = await ApiService.guruVerifikasi(
      nipGuru: nipGuru,
      namaGuru: namaGuru,
      kodeKelas: kodeKelas,
      uniqueCode: uniqueCode,
    );
    
    _isLoading = false;
    notifyListeners();
    return response;
  }

  // Kelas Konfirmasi
  Future<Map<String, dynamic>> kelasKonfirmasi({
    required String kodeKelas,
    required String konfirmasi,
  }) async {
    _isLoading = true;
    notifyListeners();

    final response = await ApiService.kelasKonfirmasi(
      kodeKelas: kodeKelas,
      konfirmasi: konfirmasi,
    );
    
    _isLoading = false;
    notifyListeners();
    return response;
  }

  // Get Status
  Future<void> getStatus(String username) async {
    final response = await ApiService.getStatus(username);
    _status = response;
    notifyListeners();
  }

  // Get History
  Future<void> getHistory({required String username, required String role}) async {
    _isLoading = true;
    notifyListeners();

    final response = await ApiService.getHistory(username: username, role: role);
    
    if (response['data'] != null) {
      _history = response['data'];
    }
    
    _isLoading = false;
    notifyListeners();
  }

  void clearStatus() {
    _status = null;
    notifyListeners();
  }
}