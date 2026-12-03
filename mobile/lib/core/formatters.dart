import 'package:intl/intl.dart';

String formatPkr(num amount, {String? rentalPeriod}) {
  if (amount <= 0) return 'PKR —';
  String label;
  if (amount >= 10000000) {
    final crore = amount / 10000000;
    label = crore == crore.roundToDouble()
        ? 'PKR ${crore.toInt()} Crore'
        : 'PKR ${crore.toStringAsFixed(2)} Crore';
  } else if (amount >= 100000) {
    final lakh = amount / 100000;
    label = lakh == lakh.roundToDouble()
        ? 'PKR ${lakh.toInt()} Lakh'
        : 'PKR ${lakh.toStringAsFixed(2)} Lakh';
  } else {
    label = 'PKR ${NumberFormat('#,##0').format(amount)}';
  }

  if (rentalPeriod == 'monthly') return '$label / month';
  if (rentalPeriod == 'yearly') return '$label / year';
  return label;
}

String formatArea(num value, String unit) {
  final clean = value == value.roundToDouble()
      ? value.toInt().toString()
      : value.toStringAsFixed(1);
  switch (unit) {
    case 'marla':
      return '$clean Marla';
    case 'kanal':
      return '$clean Kanal';
    case 'sqft':
      return '${NumberFormat('#,##0').format(value)} sq ft';
    default:
      return '$clean $unit';
  }
}
