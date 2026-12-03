import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/brand.dart';
import '../../state/app_state.dart';
import 'listings_screen.dart';
import 'book_visit_screen.dart';
import 'account_screen.dart';
import 'admin_screen.dart';

class HomeShell extends StatefulWidget {
  final JageerAppState appState;

  const HomeShell({super.key, required this.appState});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tabIndex = 0;

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: widget.appState,
      builder: (context, _) {
        final isStaff = widget.appState.session?.isStaff == true;
        final pages = <Widget>[
          ListingsScreen(appState: widget.appState),
          AdvisoryServicesScreen(appState: widget.appState),
          AccountScreen(appState: widget.appState),
          if (isStaff) AdminScreen(appState: widget.appState),
        ];

        final clampedIndex = _tabIndex >= pages.length ? 0 : _tabIndex;

        return Scaffold(
          appBar: AppBar(
            title: const Text(
              JageerBrand.appName,
              style: TextStyle(fontWeight: FontWeight.w800),
            ),
            actions: [
              IconButton(
                tooltip: 'Chat on WhatsApp',
                icon: const Icon(Icons.chat_bubble_outline,
                    color: Color(0xFF1FAF54)),
                onPressed: () => launchUrl(
                  JageerBrand.buildWhatsAppUri(),
                  mode: LaunchMode.externalApplication,
                ),
              ),
            ],
          ),
          body: SafeArea(child: pages[clampedIndex]),
          bottomNavigationBar: NavigationBar(
            selectedIndex: clampedIndex,
            backgroundColor: Colors.white,
            indicatorColor: JageerBrand.gold.withValues(alpha: 0.25),
            onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
            destinations: [
              const NavigationDestination(
                icon: Icon(Icons.home_work_outlined),
                selectedIcon: Icon(Icons.home_work, color: JageerBrand.forest),
                label: 'Explore',
              ),
              const NavigationDestination(
                icon: Icon(Icons.support_agent_outlined),
                selectedIcon:
                    Icon(Icons.support_agent, color: JageerBrand.forest),
                label: 'Advisory',
              ),
              const NavigationDestination(
                icon: Icon(Icons.person_outline),
                selectedIcon: Icon(Icons.person, color: JageerBrand.forest),
                label: 'Account',
              ),
              if (isStaff)
                const NavigationDestination(
                  icon: Icon(Icons.admin_panel_settings_outlined),
                  selectedIcon: Icon(Icons.admin_panel_settings,
                      color: JageerBrand.forest),
                  label: 'Admin',
                ),
            ],
          ),
        );
      },
    );
  }
}
