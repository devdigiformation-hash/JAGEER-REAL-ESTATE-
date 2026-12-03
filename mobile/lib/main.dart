import 'package:flutter/material.dart';
import 'core/brand.dart';
import 'state/app_state.dart';
import 'ui/screens/home_shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  final appState = JageerAppState();
  appState.initialize();
  runApp(JageerApp(appState: appState));
}

class JageerApp extends StatelessWidget {
  final JageerAppState appState;

  const JageerApp({super.key, required this.appState});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: JageerBrand.appName,
      debugShowCheckedModeBanner: false,
      theme: JageerBrand.buildTheme(),
      home: HomeShell(appState: appState),
    );
  }
}
