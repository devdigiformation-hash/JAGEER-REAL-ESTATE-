import 'package:flutter/material.dart';
import '../../core/brand.dart';
import '../../state/app_state.dart';

class AccountScreen extends StatefulWidget {
  final JageerAppState appState;

  const AccountScreen({super.key, required this.appState});

  @override
  State<AccountScreen> createState() => _AccountScreenState();
}

class _AccountScreenState extends State<AccountScreen> {
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _isRegister = false;
  bool _busy = false;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  Future<void> _submitAuth() async {
    if (_busy) return;
    setState(() => _busy = true);
    final messenger = ScaffoldMessenger.of(context);
    try {
      if (_isRegister) {
        await widget.appState.register(
          name: _nameCtrl.text,
          phone: _phoneCtrl.text,
          email: _emailCtrl.text,
          password: _passCtrl.text,
        );
      } else {
        await widget.appState.login(_emailCtrl.text, _passCtrl.text);
      }
    } catch (e) {
      messenger.showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.appState.session;
    if (s == null) {
      return ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    _isRegister ? 'Create Customer Account' : 'Sign In to Jageer',
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w800,
                      color: JageerBrand.forest,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'Connects to live backend (${widget.appState.api.baseUrl}). Saved locally: ${widget.appState.savedIds.length} properties.',
                    style: const TextStyle(fontSize: 12, color: Colors.black54),
                  ),
                  const SizedBox(height: 14),
                  if (_isRegister) ...[
                    TextField(
                      controller: _nameCtrl,
                      decoration: const InputDecoration(labelText: 'Full Name'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _phoneCtrl,
                      decoration: const InputDecoration(labelText: 'Mobile Phone'),
                    ),
                    const SizedBox(height: 10),
                  ],
                  TextField(
                    controller: _emailCtrl,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(labelText: 'Email Address'),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _passCtrl,
                    obscureText: true,
                    decoration: const InputDecoration(labelText: 'Password'),
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _busy ? null : _submitAuth,
                    child: Text(
                      _busy
                          ? 'Connecting...'
                          : _isRegister
                              ? 'Create Account'
                              : 'Sign In',
                    ),
                  ),
                  TextButton(
                    onPressed: () => setState(() => _isRegister = !_isRegister),
                    child: Text(
                      _isRegister
                          ? 'Already have an account? Sign In'
                          : 'New customer? Register here',
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      );
    }

    return RefreshIndicator(
      onRefresh: widget.appState.loadAccountData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: JageerBrand.forest,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          s.name,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${s.email} · ${s.role.toUpperCase()}',
                          style: const TextStyle(
                            color: Color(0xFFDFC186),
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
                  OutlinedButton(
                    onPressed: widget.appState.logout,
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      side: const BorderSide(color: Colors.white38),
                    ),
                    child: const Text('Sign Out'),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'My Enquiries (${widget.appState.myEnquiries.length})',
            style: const TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.w700,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 8),
          if (widget.appState.myEnquiries.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(14),
                child: Text('No enquiries recorded under your account yet.'),
              ),
            )
          else
            ...widget.appState.myEnquiries.map(
              (e) => Card(
                margin: const EdgeInsets.only(bottom: 8),
                child: ListTile(
                  title: Text(e.subject,
                      style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: Text('${e.referenceCode} · ${e.message}'),
                  trailing: Chip(
                    label: Text(
                      e.leadStatus.toUpperCase(),
                      style: const TextStyle(fontSize: 10),
                    ),
                  ),
                ),
              ),
            ),
          const SizedBox(height: 16),
          Text(
            'My Scheduled Viewings (${widget.appState.myVisits.length})',
            style: const TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.w700,
              color: JageerBrand.forest,
            ),
          ),
          const SizedBox(height: 8),
          if (widget.appState.myVisits.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(14),
                child: Text('No scheduled viewing requests yet.'),
              ),
            )
          else
            ...widget.appState.myVisits.map(
              (v) => Card(
                margin: const EdgeInsets.only(bottom: 8),
                child: ListTile(
                  title: Text(v.referenceCode,
                      style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: Text('Slot: ${v.slotKey}'),
                  trailing: Chip(
                    label: Text(
                      v.status.toUpperCase(),
                      style: const TextStyle(fontSize: 10),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
