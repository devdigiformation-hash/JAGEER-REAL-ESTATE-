import 'package:flutter_test/flutter_test.dart';
import 'package:jageer_real_estate/core/brand.dart';
import 'package:jageer_real_estate/core/formatters.dart';
import 'package:jageer_real_estate/data/api_client.dart';
import 'package:jageer_real_estate/data/models.dart';
import 'package:jageer_real_estate/main.dart';
import 'package:jageer_real_estate/state/app_state.dart';

class _FakeApiClient extends JageerApiClient {
  _FakeApiClient() : super(baseUrl: 'https://jageer-real-estate.vercel.app');

  @override
  Future<List<PropertyItem>> fetchProperties({
    String? q,
    String? city,
    String? intent,
    String? type,
  }) async {
    return const [
      PropertyItem(
        id: 'p1',
        listingCode: 'JGR-1001',
        slug: 'demo-house',
        title: '1 Kanal Stone Residence (Demo Listing)',
        propertyType: 'house',
        intent: 'buy',
        status: 'published',
        description: 'Illustrative house.',
        city: 'Lahore',
        locality: 'DHA Phase 6',
        pricePkr: 92500000,
        rentalPeriod: null,
        isNegotiable: true,
        areaValue: 1,
        areaUnit: 'kanal',
        bedrooms: 5,
        bathrooms: 6,
        parkingSpaces: 3,
        furnishing: 'semi-furnished',
        utilities: ['Electricity'],
        amenities: ['Lawn'],
        gallery: [],
        verificationStatus: 'demo',
        isDemo: true,
      ),
    ];
  }

  @override
  Future<List<AgentProfile>> fetchAgents() async => const [];
}

void main() {
  test('PKR and Pakistani area formatters format accurately', () {
    expect(formatPkr(92500000), 'PKR 9.25 Crore');
    expect(formatPkr(420000, rentalPeriod: 'monthly'), 'PKR 4.20 Lakh / month');
    expect(formatArea(10, 'marla'), '10 Marla');
    expect(formatArea(1, 'kanal'), '1 Kanal');
  });

  test('WhatsApp builder generates branded and fallback URIs', () {
    final primary = JageerBrand.buildWhatsAppUri(
      listingTitle: '1 Kanal House',
      listingCode: 'JGR-1001',
      city: 'Lahore',
    );
    expect(primary.toString(), contains('https://wa.me/digiformationltd?text='));
    expect(primary.toString(), contains('JGR-1001'));

    final fallback = JageerBrand.buildWhatsAppUri(useFallbackPhone: true);
    expect(fallback.toString(), contains('https://wa.me/923164467464?text='));
  });

  testWidgets('JageerApp renders branded listing card and concept notice', (
    tester,
  ) async {
    final state = JageerAppState(apiClient: _FakeApiClient());
    await state.loadProperties();

    await tester.pumpWidget(JageerApp(appState: state));
    await tester.pumpAndSettle();

    expect(find.text('Jageer Real Estate'), findsOneWidget);
    expect(find.text('1 Kanal Stone Residence (Demo Listing)'), findsOneWidget);
    expect(find.text('PKR 9.25 Crore'), findsOneWidget);
  });
}
