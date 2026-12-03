import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/brand.dart';
import '../../state/app_state.dart';

class AdminScreen extends StatelessWidget {
  final JageerAppState appState;

  const AdminScreen({super.key, required this.appState});

  @override
  Widget build(BuildContext context) {
    final session = appState.session;
    final overview = appState.adminOverview;

    if (session == null || !session.isStaff) {
      return const Center(
        child: Text('Agency Operations access is restricted to staff roles.'),
      );
    }

    if (appState.loadingAdmin && overview == null) {
      return const Center(child: CircularProgressIndicator());
    }

    if (overview == null) {
      return Center(
        child: ElevatedButton(
          onPressed: appState.loadAdminData,
          child: const Text('Load Agency Operations'),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: appState.loadAdminData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          GridView.count(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisCount: 2,
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.7,
            children: [
              _KpiTile(
                label: 'Published',
                value: '${overview.kpis['activeListings'] ?? 0}',
              ),
              _KpiTile(
                label: 'Pending Review',
                value: '${overview.kpis['pendingModeration'] ?? 0}',
              ),
              _KpiTile(
                label: 'New Leads',
                value: '${overview.kpis['newLeads'] ?? 0}',
              ),
              _KpiTile(
                label: 'Visits',
                value: '${overview.kpis['scheduledVisits'] ?? 0}',
              ),
            ],
          ),
          const SizedBox(height: 14),
          Card(
            color: JageerBrand.ivoryAlt,
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Operational Exports (Same Live Backend)',
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      color: JageerBrand.forest,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    children: ['csv', 'xlsx', 'pdf']
                        .map(
                          (fmt) => ActionChip(
                            label: Text('Export ${fmt.toUpperCase()}'),
                            onPressed: () {
                              final url = Uri.parse(
                                '${appState.api.baseUrl}/admin/reports',
                              );
                              launchUrl(url,
                                  mode: LaunchMode.externalApplication);
                            },
                          ),
                        )
                        .toList(),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Properties Moderation',
            style: TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.w700,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 8),
          ...overview.properties.take(8).map(
                (p) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    title: Text('${p.listingCode} · ${p.title}',
                        maxLines: 1, overflow: TextOverflow.ellipsis),
                    subtitle: Text('${p.city} · Status: ${p.status.toUpperCase()}'),
                    trailing: p.status != 'published'
                        ? TextButton(
                            onPressed: () async {
                              await appState.api.updatePropertyStatus(
                                session.token,
                                p.id,
                                'published',
                              );
                              await appState.loadAdminData();
                            },
                            child: const Text('Publish'),
                          )
                        : TextButton(
                            onPressed: () async {
                              await appState.api.updatePropertyStatus(
                                session.token,
                                p.id,
                                'reserved',
                              );
                              await appState.loadAdminData();
                            },
                            child: const Text('Reserve'),
                          ),
                  ),
                ),
              ),
          const SizedBox(height: 16),
          const Text(
            'Recent Leads',
            style: TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.w700,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 8),
          ...overview.enquiries.take(6).map(
                (e) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    title: Text('${e.referenceCode} · ${e.customerName}'),
                    subtitle: Text(e.subject),
                    trailing: DropdownButton<String>(
                      value: e.leadStatus,
                      underline: const SizedBox.shrink(),
                      items: const [
                        'new',
                        'contacted',
                        'qualified',
                        'viewing_scheduled',
                        'negotiation',
                        'closed',
                        'lost',
                      ]
                          .map((st) => DropdownMenuItem(
                                value: st,
                                child: Text(st, style: const TextStyle(fontSize: 11)),
                              ))
                          .toList(),
                      onChanged: (next) async {
                        if (next == null) return;
                        await appState.api.updateLeadStatus(
                          session.token,
                          e.id,
                          leadStatus: next,
                        );
                        await appState.loadAdminData();
                      },
                    ),
                  ),
                ),
              ),
          const SizedBox(height: 16),
          const Text(
            'Viewing Requests',
            style: TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.w700,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 8),
          ...overview.visits.take(6).map(
                (v) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    title: Text('${v.referenceCode} · ${v.visitorName}'),
                    subtitle: Text('${v.slotKey} · ${v.status.toUpperCase()}'),
                    trailing: v.status == 'requested'
                        ? TextButton(
                            onPressed: () async {
                              final messenger = ScaffoldMessenger.of(context);
                              try {
                                await appState.api.updateVisitStatus(
                                  session.token,
                                  v.id,
                                  'confirmed',
                                );
                                await appState.loadAdminData();
                              } catch (e) {
                                messenger.showSnackBar(
                                  SnackBar(content: Text(e.toString())),
                                );
                              }
                            },
                            child: const Text('Confirm'),
                          )
                        : null,
                  ),
                ),
              ),
        ],
      ),
    );
  }
}

class _KpiTile extends StatelessWidget {
  final String label;
  final String value;
  const _KpiTile({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              label.toUpperCase(),
              style: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: JageerBrand.bronze,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              value,
              style: const TextStyle(
                fontSize: 26,
                fontWeight: FontWeight.w800,
                color: JageerBrand.forest,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
