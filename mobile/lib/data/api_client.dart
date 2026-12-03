import 'dart:convert';
import 'package:http/http.dart' as http;
import '../core/brand.dart';
import 'models.dart';

class ApiException implements Exception {
  final String message;
  final int statusCode;
  ApiException(this.message, this.statusCode);
  @override
  String toString() => message;
}

class JageerApiClient {
  final String baseUrl;
  final http.Client _http;

  JageerApiClient({String? baseUrl, http.Client? client})
      : baseUrl = (baseUrl ?? JageerBrand.apiBaseUrl).replaceAll(RegExp(r'/$'), ''),
        _http = client ?? http.Client();

  Map<String, String> _headers([String? token]) {
    final map = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (token != null && token.isNotEmpty) {
      map['Authorization'] = 'Bearer $token';
    }
    return map;
  }

  String resolveMediaUrl(String path) {
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/')) return '$baseUrl$path';
    return '$baseUrl/$path';
  }

  Future<Map<String, dynamic>> _handleJson(http.Response res) async {
    final body = res.body.isNotEmpty
        ? jsonDecode(res.body) as Map<String, dynamic>
        : <String, dynamic>{};
    if (res.statusCode >= 400) {
      throw ApiException(
        (body['error'] ?? 'Request failed (${res.statusCode})').toString(),
        res.statusCode,
      );
    }
    return body;
  }

  Future<List<PropertyItem>> fetchProperties({
    String? q,
    String? city,
    String? intent,
    String? type,
  }) async {
    final params = <String, String>{'pageSize': '24'};
    if (q != null && q.trim().isNotEmpty) params['q'] = q.trim();
    if (city != null && city.isNotEmpty) params['city'] = city;
    if (intent != null && intent.isNotEmpty) params['intent'] = intent;
    if (type != null && type.isNotEmpty) params['type'] = type;

    final uri = Uri.parse('$baseUrl/api/properties').replace(queryParameters: params);
    final res = await _http.get(uri, headers: _headers());
    final data = await _handleJson(res);
    final items = (data['items'] as List<dynamic>? ?? []);
    return items
        .map((e) => PropertyItem.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<AgentProfile>> fetchAgents() async {
    final res = await _http.get(
      Uri.parse('$baseUrl/api/agents'),
      headers: _headers(),
    );
    final data = await _handleJson(res);
    return (data['items'] as List<dynamic>? ?? [])
        .map((e) => AgentProfile.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<UserSession> login(String email, String password) async {
    final res = await _http.post(
      Uri.parse('$baseUrl/api/auth/login'),
      headers: _headers(),
      body: jsonEncode({'email': email.trim(), 'password': password}),
    );
    final data = await _handleJson(res);
    return UserSession.fromJson(
      data['user'] as Map<String, dynamic>,
      (data['token'] ?? '').toString(),
    );
  }

  Future<UserSession> register({
    required String name,
    required String phone,
    required String email,
    required String password,
  }) async {
    final res = await _http.post(
      Uri.parse('$baseUrl/api/auth/register'),
      headers: _headers(),
      body: jsonEncode({
        'name': name.trim(),
        'phone': phone.trim(),
        'email': email.trim(),
        'password': password,
      }),
    );
    final data = await _handleJson(res);
    return UserSession.fromJson(
      data['user'] as Map<String, dynamic>,
      (data['token'] ?? '').toString(),
    );
  }

  Future<UserSession?> verifyToken(String token) async {
    try {
      final res = await _http.get(
        Uri.parse('$baseUrl/api/auth/me'),
        headers: _headers(token),
      );
      if (res.statusCode != 200) return null;
      final data = jsonDecode(res.body) as Map<String, dynamic>;
      return UserSession.fromJson(data['user'] as Map<String, dynamic>, token);
    } catch (_) {
      return null;
    }
  }

  Future<String> submitEnquiry({
    String? token,
    String? propertyId,
    required String name,
    required String email,
    required String phone,
    required String subject,
    required String message,
  }) async {
    final res = await _http.post(
      Uri.parse('$baseUrl/api/enquiries'),
      headers: _headers(token),
      body: jsonEncode({
        'propertyId': propertyId,
        'customerName': name,
        'customerEmail': email,
        'customerPhone': phone,
        'subject': subject,
        'message': message,
        'source': 'mobile_app',
      }),
    );
    final data = await _handleJson(res);
    return (data['message'] ?? 'Enquiry submitted').toString();
  }

  Future<String> bookVisit({
    String? token,
    required String propertyId,
    required String name,
    required String phone,
    required String email,
    required DateTime scheduledAt,
    String? notes,
  }) async {
    final res = await _http.post(
      Uri.parse('$baseUrl/api/visits'),
      headers: _headers(token),
      body: jsonEncode({
        'propertyId': propertyId,
        'visitorName': name,
        'visitorPhone': phone,
        'visitorEmail': email,
        'scheduledAt': scheduledAt.toUtc().toIso8601String(),
        'notes': notes,
      }),
    );
    final data = await _handleJson(res);
    return (data['message'] ?? 'Viewing request recorded').toString();
  }

  Future<String> submitOwnerProperty({
    String? token,
    required String title,
    required String propertyType,
    required String intent,
    required String city,
    required String locality,
    required int pricePkr,
    required double areaValue,
    required String areaUnit,
    required String description,
    required String ownerName,
    required String ownerPhone,
  }) async {
    final res = await _http.post(
      Uri.parse('$baseUrl/api/submissions'),
      headers: _headers(token),
      body: jsonEncode({
        'title': title,
        'propertyType': propertyType,
        'intent': intent,
        'city': city,
        'locality': locality,
        'pricePkr': pricePkr,
        'areaValue': areaValue,
        'areaUnit': areaUnit,
        'description': description,
        'ownerName': ownerName,
        'ownerPhone': ownerPhone,
      }),
    );
    final data = await _handleJson(res);
    return (data['message'] ?? 'Submitted for review').toString();
  }

  Future<List<EnquiryItem>> fetchMyEnquiries(String token) async {
    final res = await _http.get(
      Uri.parse('$baseUrl/api/enquiries'),
      headers: _headers(token),
    );
    final data = await _handleJson(res);
    return (data['items'] as List<dynamic>? ?? [])
        .map((e) => EnquiryItem.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<VisitItem>> fetchMyVisits(String token) async {
    final res = await _http.get(
      Uri.parse('$baseUrl/api/visits'),
      headers: _headers(token),
    );
    final data = await _handleJson(res);
    return (data['items'] as List<dynamic>? ?? [])
        .map((e) => VisitItem.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<String>> fetchSavedIds(String token) async {
    final res = await _http.get(
      Uri.parse('$baseUrl/api/account/saved'),
      headers: _headers(token),
    );
    final data = await _handleJson(res);
    final list = (data['savedProperties'] as List<dynamic>? ?? []);
    return list
        .map((e) => ((e as Map<String, dynamic>)['property']['id'] ?? '').toString())
        .where((id) => id.isNotEmpty)
        .toList();
  }

  Future<bool> toggleSavedProperty(String token, String propertyId) async {
    final res = await _http.post(
      Uri.parse('$baseUrl/api/account/saved'),
      headers: _headers(token),
      body: jsonEncode({'propertyId': propertyId}),
    );
    final data = await _handleJson(res);
    return data['saved'] == true;
  }

  Future<AdminOverview> fetchAdminOverview(String token) async {
    final res = await _http.get(
      Uri.parse('$baseUrl/api/admin/overview'),
      headers: _headers(token),
    );
    final data = await _handleJson(res);
    return AdminOverview(
      kpis: (data['kpis'] as Map<String, dynamic>? ?? {}),
      properties: (data['properties'] as List<dynamic>? ?? [])
          .map((e) => PropertyItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      enquiries: (data['enquiries'] as List<dynamic>? ?? [])
          .map((e) => EnquiryItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      visits: (data['visits'] as List<dynamic>? ?? [])
          .map((e) => VisitItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      agents: (data['agents'] as List<dynamic>? ?? [])
          .map((e) => AgentProfile.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  Future<void> updatePropertyStatus(
    String token,
    String propertyId,
    String status,
  ) async {
    final res = await _http.patch(
      Uri.parse('$baseUrl/api/properties/$propertyId'),
      headers: _headers(token),
      body: jsonEncode({'status': status}),
    );
    await _handleJson(res);
  }

  Future<void> updateLeadStatus(
    String token,
    String enquiryId, {
    String? leadStatus,
    String? note,
  }) async {
    final res = await _http.patch(
      Uri.parse('$baseUrl/api/enquiries/$enquiryId'),
      headers: _headers(token),
      body: jsonEncode({
        'leadStatus': ?leadStatus,
        if (note != null && note.trim().isNotEmpty) 'note': note.trim(),
      }),
    );
    await _handleJson(res);
  }

  Future<void> updateVisitStatus(
    String token,
    String visitId,
    String status,
  ) async {
    final res = await _http.patch(
      Uri.parse('$baseUrl/api/visits/$visitId'),
      headers: _headers(token),
      body: jsonEncode({'status': status}),
    );
    await _handleJson(res);
  }
}
