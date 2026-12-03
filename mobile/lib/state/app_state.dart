import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../data/api_client.dart';
import '../data/models.dart';

class JageerAppState extends ChangeNotifier {
  final JageerApiClient api;

  JageerAppState({JageerApiClient? apiClient})
      : api = apiClient ?? JageerApiClient();

  UserSession? session;
  List<PropertyItem> properties = [];
  List<AgentProfile> agents = [];
  List<String> savedIds = [];
  List<EnquiryItem> myEnquiries = [];
  List<VisitItem> myVisits = [];
  AdminOverview? adminOverview;

  String searchQuery = '';
  String selectedCity = '';
  String selectedIntent = '';
  String selectedType = '';

  bool loadingProperties = false;
  bool loadingAccount = false;
  bool loadingAdmin = false;
  String? errorMessage;

  Future<void> initialize() async {
    final prefs = await SharedPreferences.getInstance();
    final savedToken = prefs.getString('jageer_token');
    savedIds = prefs.getStringList('jageer_local_favorites') ?? [];

    if (savedToken != null && savedToken.isNotEmpty) {
      session = await api.verifyToken(savedToken);
      if (session == null) {
        await prefs.remove('jageer_token');
      }
    }

    await Future.wait([
      loadProperties(),
      loadAgents(),
    ]);

    if (session != null) {
      await loadAccountData();
      if (session!.isStaff) {
        await loadAdminData();
      }
    }
  }

  Future<void> loadProperties() async {
    loadingProperties = true;
    errorMessage = null;
    notifyListeners();
    try {
      properties = await api.fetchProperties(
        q: searchQuery,
        city: selectedCity,
        intent: selectedIntent,
        type: selectedType,
      );
    } catch (e) {
      errorMessage = e.toString();
    } finally {
      loadingProperties = false;
      notifyListeners();
    }
  }

  Future<void> loadAgents() async {
    try {
      agents = await api.fetchAgents();
      notifyListeners();
    } catch (_) {
      // keep silent if offline
    }
  }

  Future<void> login(String email, String password) async {
    final user = await api.login(email, password);
    session = user;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('jageer_token', user.token);
    notifyListeners();
    await loadAccountData();
    if (user.isStaff) {
      await loadAdminData();
    }
  }

  Future<void> register({
    required String name,
    required String phone,
    required String email,
    required String password,
  }) async {
    final user = await api.register(
      name: name,
      phone: phone,
      email: email,
      password: password,
    );
    session = user;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('jageer_token', user.token);
    notifyListeners();
    await loadAccountData();
  }

  Future<void> logout() async {
    session = null;
    myEnquiries = [];
    myVisits = [];
    adminOverview = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('jageer_token');
    savedIds = prefs.getStringList('jageer_local_favorites') ?? [];
    notifyListeners();
  }

  Future<void> loadAccountData() async {
    final s = session;
    if (s == null) return;
    loadingAccount = true;
    notifyListeners();
    try {
      final results = await Future.wait([
        api.fetchSavedIds(s.token),
        api.fetchMyEnquiries(s.token),
        api.fetchMyVisits(s.token),
      ]);
      savedIds = results[0] as List<String>;
      myEnquiries = results[1] as List<EnquiryItem>;
      myVisits = results[2] as List<VisitItem>;
    } finally {
      loadingAccount = false;
      notifyListeners();
    }
  }

  Future<void> loadAdminData() async {
    final s = session;
    if (s == null || !s.isStaff) return;
    loadingAdmin = true;
    notifyListeners();
    try {
      adminOverview = await api.fetchAdminOverview(s.token);
    } finally {
      loadingAdmin = false;
      notifyListeners();
    }
  }

  Future<bool> toggleFavorite(String propertyId) async {
    final s = session;
    if (s != null) {
      final isNowSaved = await api.toggleSavedProperty(s.token, propertyId);
      if (isNowSaved && !savedIds.contains(propertyId)) {
        savedIds = [...savedIds, propertyId];
      } else if (!isNowSaved) {
        savedIds = savedIds.where((id) => id != propertyId).toList();
      }
      notifyListeners();
      return isNowSaved;
    }

    final prefs = await SharedPreferences.getInstance();
    final exists = savedIds.contains(propertyId);
    savedIds = exists
        ? savedIds.where((id) => id != propertyId).toList()
        : [...savedIds, propertyId];
    await prefs.setStringList('jageer_local_favorites', savedIds);
    notifyListeners();
    return !exists;
  }
}
