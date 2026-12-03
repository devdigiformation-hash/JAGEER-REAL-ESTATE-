import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/brand.dart';
import '../../state/app_state.dart';

class AdvisoryServicesScreen extends StatefulWidget {
  final JageerAppState appState;

  const AdvisoryServicesScreen({super.key, required this.appState});

  @override
  State<AdvisoryServicesScreen> createState() => _AdvisoryServicesScreenState();
}

class _AdvisoryServicesScreenState extends State<AdvisoryServicesScreen> {
  final _titleCtrl = TextEditingController();
  final _localityCtrl = TextEditingController();
  final _priceCtrl = TextEditingController();
  final _areaCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  final _ownerNameCtrl = TextEditingController();
  final _ownerPhoneCtrl = TextEditingController();
  String _intent = 'buy';
  String _type = 'house';
  String _city = 'Lahore';
  String _unit = 'marla';
  bool _submitting = false;

  @override
  void dispose() {
    _titleCtrl.dispose();
    _localityCtrl.dispose();
    _priceCtrl.dispose();
    _areaCtrl.dispose();
    _descCtrl.dispose();
    _ownerNameCtrl.dispose();
    _ownerPhoneCtrl.dispose();
    super.dispose();
  }

  Future<void> _submitOwnerListing() async {
    if (_submitting) return;
    setState(() => _submitting = true);
    final messenger = ScaffoldMessenger.of(context);
    try {
      final msg = await widget.appState.api.submitOwnerProperty(
        token: widget.appState.session?.token,
        title: _titleCtrl.text,
        propertyType: _type,
        intent: _intent,
        city: _city,
        locality: _localityCtrl.text,
        pricePkr: int.tryParse(_priceCtrl.text) ?? 0,
        areaValue: double.tryParse(_areaCtrl.text) ?? 0,
        areaUnit: _unit,
        description: _descCtrl.text,
        ownerName: _ownerNameCtrl.text,
        ownerPhone: _ownerPhoneCtrl.text,
      );
      _titleCtrl.clear();
      _localityCtrl.clear();
      _priceCtrl.clear();
      _areaCtrl.clear();
      _descCtrl.clear();
      messenger.showSnackBar(SnackBar(content: Text(msg)));
    } catch (e) {
      messenger.showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          color: JageerBrand.deepEmerald,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Direct Advisory & Contact',
                  style: TextStyle(
                    color: Color(0xFFDFC186),
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Phone: ${JageerBrand.phoneDisplay}\nEmail: ${JageerBrand.email}\nOffice: ${JageerBrand.officeAddressNotice}',
                  style: TextStyle(color: Colors.white, fontSize: 13, height: 1.5),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    ElevatedButton.icon(
                      onPressed: () => launchUrl(
                        JageerBrand.buildWhatsAppUri(),
                        mode: LaunchMode.externalApplication,
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF1FAF54),
                        foregroundColor: Colors.white,
                      ),
                      icon: const Icon(Icons.chat, size: 18),
                      label: const Text('WhatsApp'),
                    ),
                    OutlinedButton.icon(
                      onPressed: () => launchUrl(
                        Uri.parse(JageerBrand.phoneTel),
                        mode: LaunchMode.externalApplication,
                      ),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: JageerBrand.ivory,
                        side: const BorderSide(color: JageerBrand.gold),
                      ),
                      icon: const Icon(Icons.phone, size: 18),
                      label: const Text('Call Desk'),
                    ),
                    TextButton(
                      onPressed: () => launchUrl(
                        Uri.parse(JageerBrand.developerUrl),
                        mode: LaunchMode.externalApplication,
                      ),
                      child: const Text(
                        'DigiFormation',
                        style: TextStyle(color: Color(0xFFDFC186)),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        const Text(
          'Demo Advisors',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: JageerBrand.forest,
          ),
        ),
        const SizedBox(height: 8),
        ...widget.appState.agents.map(
          (ag) => Card(
            margin: const EdgeInsets.only(bottom: 10),
            child: ListTile(
              leading: const CircleAvatar(
                backgroundColor: JageerBrand.forest,
                child: Icon(Icons.person, color: JageerBrand.gold),
              ),
              title: Text(ag.name,
                  style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text('${ag.roleTitle} · ${ag.city}'),
              trailing: Text(
                ag.isDemo ? 'DEMO' : 'ACTIVE',
                style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: JageerBrand.bronze),
              ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Sell / Submit Your Property',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: JageerBrand.forest,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Submissions enter agency moderation (pending) before appearing publicly.',
                  style: TextStyle(fontSize: 12, color: Colors.black54),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _titleCtrl,
                  decoration: const InputDecoration(labelText: 'Property Title'),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _intent,
                        decoration: const InputDecoration(labelText: 'Purpose'),
                        items: const [
                          DropdownMenuItem(value: 'buy', child: Text('Sell')),
                          DropdownMenuItem(value: 'rent', child: Text('Rent Out')),
                        ],
                        onChanged: (v) => setState(() => _intent = v ?? 'buy'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _type,
                        decoration: const InputDecoration(labelText: 'Type'),
                        items: const [
                          DropdownMenuItem(value: 'house', child: Text('House')),
                          DropdownMenuItem(value: 'apartment', child: Text('Apartment')),
                          DropdownMenuItem(value: 'plot', child: Text('Plot')),
                          DropdownMenuItem(value: 'commercial', child: Text('Commercial')),
                        ],
                        onChanged: (v) => setState(() => _type = v ?? 'house'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _city,
                        decoration: const InputDecoration(labelText: 'City'),
                        items: const ['Lahore', 'Islamabad', 'Rawalpindi', 'Karachi', 'Multan']
                            .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                            .toList(),
                        onChanged: (v) => setState(() => _city = v ?? 'Lahore'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: TextField(
                        controller: _localityCtrl,
                        decoration: const InputDecoration(labelText: 'Sector/Phase'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _priceCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Asking Price (PKR)'),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _areaCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(labelText: 'Area Size'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _unit,
                        decoration: const InputDecoration(labelText: 'Unit'),
                        items: const [
                          DropdownMenuItem(value: 'marla', child: Text('Marla')),
                          DropdownMenuItem(value: 'kanal', child: Text('Kanal')),
                          DropdownMenuItem(value: 'sqft', child: Text('sq ft')),
                        ],
                        onChanged: (v) => setState(() => _unit = v ?? 'marla'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _descCtrl,
                  maxLines: 3,
                  decoration: const InputDecoration(labelText: 'Description (20+ chars)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _ownerNameCtrl,
                  decoration: const InputDecoration(labelText: 'Owner Name'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _ownerPhoneCtrl,
                  decoration: const InputDecoration(labelText: 'Owner Phone'),
                ),
                const SizedBox(height: 14),
                ElevatedButton(
                  onPressed: _submitting ? null : _submitOwnerListing,
                  child: Text(_submitting ? 'Submitting...' : 'Submit for Moderation'),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
