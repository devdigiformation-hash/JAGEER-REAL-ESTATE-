import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/brand.dart';
import '../../core/formatters.dart';
import '../../data/models.dart';
import '../../state/app_state.dart';

class PropertyDetailScreen extends StatefulWidget {
  final JageerAppState appState;
  final PropertyItem property;

  const PropertyDetailScreen({
    super.key,
    required this.appState,
    required this.property,
  });

  @override
  State<PropertyDetailScreen> createState() => _PropertyDetailScreenState();
}

class _PropertyDetailScreenState extends State<PropertyDetailScreen> {
  Future<void> _openWhatsApp() async {
    final primary = JageerBrand.buildWhatsAppUri(
      listingTitle: widget.property.title,
      listingCode: widget.property.listingCode,
      city: widget.property.city,
    );
    final launched =
        await launchUrl(primary, mode: LaunchMode.externalApplication);
    if (!launched) {
      final fallback = JageerBrand.buildWhatsAppUri(
        listingTitle: widget.property.title,
        listingCode: widget.property.listingCode,
        city: widget.property.city,
        useFallbackPhone: true,
      );
      await launchUrl(fallback, mode: LaunchMode.externalApplication);
    }
  }

  Future<void> _showVisitSheet() async {
    final nameCtrl =
        TextEditingController(text: widget.appState.session?.name ?? '');
    final phoneCtrl =
        TextEditingController(text: widget.appState.session?.phone ?? '');
    final emailCtrl =
        TextEditingController(text: widget.appState.session?.email ?? '');
    final notesCtrl = TextEditingController();
    DateTime pickedDate = DateTime.now().add(const Duration(days: 2));
    int pickedHour = 14;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Padding(
              padding: EdgeInsets.fromLTRB(
                16,
                20,
                16,
                MediaQuery.of(ctx).viewInsets.bottom + 20,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Book Viewing — ${widget.property.listingCode}',
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: JageerBrand.forest,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            icon: const Icon(Icons.calendar_today, size: 16),
                            label: Text(
                              '${pickedDate.year}-${pickedDate.month.toString().padLeft(2, '0')}-${pickedDate.day.toString().padLeft(2, '0')}',
                            ),
                            onPressed: () async {
                              final res = await showDatePicker(
                                context: ctx,
                                initialDate: pickedDate,
                                firstDate: DateTime.now()
                                    .add(const Duration(days: 1)),
                                lastDate: DateTime.now()
                                    .add(const Duration(days: 90)),
                              );
                              if (res != null) {
                                setModalState(() => pickedDate = res);
                              }
                            },
                          ),
                        ),
                        const SizedBox(width: 10),
                        DropdownButton<int>(
                          value: pickedHour,
                          items: const [10, 11, 12, 14, 15, 16, 17]
                              .map((h) => DropdownMenuItem(
                                    value: h,
                                    child: Text('$h:00'),
                                  ))
                              .toList(),
                          onChanged: (v) {
                            if (v != null) setModalState(() => pickedHour = v);
                          },
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(labelText: 'Full Name'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: phoneCtrl,
                      decoration: const InputDecoration(labelText: 'Mobile'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: emailCtrl,
                      decoration: const InputDecoration(labelText: 'Email'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: notesCtrl,
                      decoration: const InputDecoration(labelText: 'Notes'),
                    ),
                    const SizedBox(height: 14),
                    ElevatedButton(
                      onPressed: () async {
                        final messenger = ScaffoldMessenger.of(context);
                        final nav = Navigator.of(ctx);
                        try {
                          final slot = DateTime(
                            pickedDate.year,
                            pickedDate.month,
                            pickedDate.day,
                            pickedHour,
                          );
                          final msg = await widget.appState.api.bookVisit(
                            token: widget.appState.session?.token,
                            propertyId: widget.property.id,
                            name: nameCtrl.text,
                            phone: phoneCtrl.text,
                            email: emailCtrl.text,
                            scheduledAt: slot,
                            notes: notesCtrl.text,
                          );
                          nav.pop();
                          messenger.showSnackBar(SnackBar(content: Text(msg)));
                        } catch (e) {
                          messenger.showSnackBar(
                            SnackBar(content: Text(e.toString())),
                          );
                        }
                      },
                      child: const Text('Request Viewing Slot'),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  Future<void> _showEnquirySheet() async {
    final nameCtrl =
        TextEditingController(text: widget.appState.session?.name ?? '');
    final phoneCtrl =
        TextEditingController(text: widget.appState.session?.phone ?? '');
    final emailCtrl =
        TextEditingController(text: widget.appState.session?.email ?? '');
    final msgCtrl = TextEditingController(
      text:
          'Please share viewing timing and documentation checklist for ${widget.property.listingCode}.',
    );

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) {
        return Padding(
          padding: EdgeInsets.fromLTRB(
            16,
            20,
            16,
            MediaQuery.of(ctx).viewInsets.bottom + 20,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'Enquire — ${widget.property.listingCode}',
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: JageerBrand.forest,
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: nameCtrl,
                  decoration: const InputDecoration(labelText: 'Full Name'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: phoneCtrl,
                  decoration: const InputDecoration(labelText: 'Phone / WhatsApp'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: emailCtrl,
                  decoration: const InputDecoration(labelText: 'Email'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: msgCtrl,
                  maxLines: 3,
                  decoration: const InputDecoration(labelText: 'Message'),
                ),
                const SizedBox(height: 14),
                ElevatedButton(
                  onPressed: () async {
                    final messenger = ScaffoldMessenger.of(context);
                    final nav = Navigator.of(ctx);
                    try {
                      final msg = await widget.appState.api.submitEnquiry(
                        token: widget.appState.session?.token,
                        propertyId: widget.property.id,
                        name: nameCtrl.text,
                        email: emailCtrl.text,
                        phone: phoneCtrl.text,
                        subject:
                            'Mobile Enquiry: ${widget.property.listingCode}',
                        message: msgCtrl.text,
                      );
                      nav.pop();
                      messenger.showSnackBar(SnackBar(content: Text(msg)));
                    } catch (e) {
                      messenger.showSnackBar(
                        SnackBar(content: Text(e.toString())),
                      );
                    }
                  },
                  child: const Text('Send Enquiry'),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final p = widget.property;
    final isSaved = widget.appState.savedIds.contains(p.id);
    final imgUrl = p.gallery.isNotEmpty && !p.gallery.first.endsWith('.svg')
        ? widget.appState.api.resolveMediaUrl(p.gallery.first)
        : null;

    return Scaffold(
      appBar: AppBar(
        title: Text(p.listingCode),
        actions: [
          IconButton(
            tooltip: isSaved ? 'Remove Favorite' : 'Save Favorite',
            icon: Icon(
              isSaved ? Icons.favorite : Icons.favorite_border,
              color: JageerBrand.gold,
            ),
            onPressed: () async {
              final nowSaved = await widget.appState.toggleFavorite(p.id);
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(
                      nowSaved ? 'Saved to favorites' : 'Removed from favorites',
                    ),
                  ),
                );
              }
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(20),
            child: imgUrl != null
                ? Image.network(
                    imgUrl,
                    height: 220,
                    width: double.infinity,
                    fit: BoxFit.cover,
                  )
                : Container(
                    height: 180,
                    color: JageerBrand.forest,
                    child: const Center(
                      child: Icon(Icons.home_work_outlined,
                          size: 48, color: JageerBrand.gold),
                    ),
                  ),
          ),
          const SizedBox(height: 14),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: [
              Chip(
                label: Text(
                  p.isDemo ? 'Demo Listing / Illustrative' : p.status.toUpperCase(),
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                ),
              ),
              Chip(
                label: Text(
                  p.intent == 'buy' ? 'For Sale' : 'For Rent',
                  style: const TextStyle(fontSize: 11),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            p.title,
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            '${p.locality}, ${p.city}',
            style: const TextStyle(color: Colors.black54, fontSize: 14),
          ),
          const SizedBox(height: 12),
          Text(
            formatPkr(p.pricePkr, rentalPeriod: p.rentalPeriod),
            style: const TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.w900,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _SpecBox(
                    label: 'Area',
                    value: formatArea(p.areaValue, p.areaUnit),
                  ),
                  _SpecBox(
                    label: 'Beds',
                    value: p.bedrooms > 0 ? '${p.bedrooms}' : 'N/A',
                  ),
                  _SpecBox(
                    label: 'Baths',
                    value: p.bathrooms > 0 ? '${p.bathrooms}' : 'N/A',
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Description',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w700,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            p.description,
            style: const TextStyle(fontSize: 14, height: 1.5),
          ),
          if (p.amenities.isNotEmpty) ...[
            const SizedBox(height: 16),
            const Text(
              'Features & Amenities',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: JageerBrand.forest,
              ),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: p.amenities
                  .map((a) => Chip(
                        label: Text(a, style: const TextStyle(fontSize: 12)),
                        backgroundColor: Colors.white,
                      ))
                  .toList(),
            ),
          ],
          const SizedBox(height: 20),
          ElevatedButton.icon(
            onPressed: _openWhatsApp,
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF1FAF54),
              foregroundColor: Colors.white,
            ),
            icon: const Icon(Icons.chat),
            label: Text('WhatsApp About ${p.listingCode}'),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: _showVisitSheet,
                  icon: const Icon(Icons.calendar_month),
                  label: const Text('Book Viewing'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: _showEnquirySheet,
                  icon: const Icon(Icons.mail_outline),
                  label: const Text('Enquire'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _SpecBox extends StatelessWidget {
  final String label;
  final String value;
  const _SpecBox({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(
          label.toUpperCase(),
          style: const TextStyle(
              fontSize: 10, fontWeight: FontWeight.w700, color: JageerBrand.bronze),
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: const TextStyle(
              fontSize: 14, fontWeight: FontWeight.w700, color: JageerBrand.forest),
        ),
      ],
    );
  }
}
