import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../api/api_service.dart';

class AuthProvider extends ChangeNotifier {
  Map<String, dynamic>? _user;
  bool _isLoading = false;
  String? _error;

  Map<String, dynamic>? get user => _user;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<bool> login(String username, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    final response = await ApiService.login(username, password);

    if (response['user'] != null) {
      _user = response['user'];
      
      // Simpan ke SharedPreferences
      final prefs = await SharedPreferences.getInstance();
      prefs.setInt('user_id', _user!['id']);
      prefs.setString('username', _user!['username']);
      prefs.setString('nama_lengkap', _user!['nama_lengkap']);
      prefs.setString('role', _user!['role']);
      
      _isLoading = false;
      notifyListeners();
      return true;
    } else {
      _error = response['message'] ?? 'Login gagal';
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
    _user = null;
    notifyListeners();
  }

  Future<void> checkSession() async {
    final prefs = await SharedPreferences.getInstance();
    final username = prefs.getString('username');
    final namaLengkap = prefs.getString('nama_lengkap');
    final role = prefs.getString('role');
    final id = prefs.getInt('user_id');

    if (username != null) {
      _user = {
        'id': id,
        'username': username,
        'nama_lengkap': namaLengkap,
        'role': role,
      };
      notifyListeners();
    }
  }
}