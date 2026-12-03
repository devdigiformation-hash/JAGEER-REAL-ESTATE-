import 'package:flutter/material.dart';

class JageerBrand {
  static const String appName = 'Jageer Real Estate';
  static const String phoneDisplay = '0316-4467464';
  static const String phoneTel = 'tel:+923164467464';
  static const String email = 'info@digiformation.co.uk';
  static const String whatsappPrimary = 'https://wa.me/digiformationltd';
  static const String whatsappFallback = 'https://wa.me/923164467464';
  static const String developerUrl = 'https://www.digiformation.co.uk/';
  static const String secondaryUrl = 'https://digibizos.co.uk/';
  static const String officeAddressNotice = 'Address to be confirmed';
  static const String conceptNotice =
      'Concept Portfolio App — Listings and advisor profiles are illustrative unless confirmed by the agency operator.';

  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://jageer-real-estate.vercel.app',
  );

  // Sampled directly from the approved Jageer Real Estate logo
  static const Color forest = Color(0xFF113222);
  static const Color emerald = Color(0xFF123F34);
  static const Color deepEmerald = Color(0xFF0B2822);
  static const Color gold = Color(0xFFC69A51);
  static const Color bronze = Color(0xFFA6854C);
  static const Color ivory = Color(0xFFF7F5EF);
  static const Color ivoryAlt = Color(0xFFEFECE3);
  static const Color charcoal = Color(0xFF17211D);

  static ThemeData buildTheme() {
    final scheme = ColorScheme.fromSeed(
      seedColor: forest,
      primary: forest,
      secondary: gold,
      surface: ivory,
      onPrimary: ivory,
      onSecondary: deepEmerald,
      onSurface: charcoal,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: ivory,
      appBarTheme: const AppBarTheme(
        backgroundColor: ivory,
        foregroundColor: forest,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: forest.withValues(alpha: 0.12)),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: forest,
          foregroundColor: ivory,
          shape: const StadiumBorder(),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: forest.withValues(alpha: 0.2)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: forest.withValues(alpha: 0.18)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: forest, width: 1.5),
        ),
      ),
    );
  }

  static Uri buildWhatsAppUri({
    String? listingTitle,
    String? listingCode,
    String? city,
    bool useFallbackPhone = false,
  }) {
    final base = useFallbackPhone ? whatsappFallback : whatsappPrimary;
    final msg = (listingTitle != null || listingCode != null)
        ? 'Assalam-o-Alaikum Jageer Real Estate team, I would like details for '
            '${listingTitle ?? 'your listing'} (${listingCode ?? ''})'
            '${city != null ? ' in $city' : ''}.'
        : 'Assalam-o-Alaikum Jageer Real Estate team, I would like property consultation assistance.';
    return Uri.parse('$base?text=${Uri.encodeComponent(msg)}');
  }
}
