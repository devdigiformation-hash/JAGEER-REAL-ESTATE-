import 'package:flutter/material.dart';
import '../../core/brand.dart';
import '../../core/formatters.dart';
import '../../data/models.dart';
import '../../state/app_state.dart';
import 'property_detail_screen.dart';

class ListingsScreen extends StatefulWidget {
  final JageerAppState appState;

  const ListingsScreen({super.key, required this.appState});

  @override
  State<ListingsScreen> createState() => _ListingsScreenState();
}

class _ListingsScreenState extends State<ListingsScreen> {
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final state = widget.appState;
    return RefreshIndicator(
      onRefresh: state.loadProperties,
      child: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: JageerBrand.forest,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 10, vertical: 6),
                              decoration: BoxDecoration(
                                color: JageerBrand.ivory,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Image.asset(
                                'assets/brand/jageer-logo-mark.png',
                                height: 30,
                              ),
                            ),
                            const Spacer(),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: JageerBrand.gold.withValues(alpha: 0.2),
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(
                                    color:
                                        JageerBrand.gold.withValues(alpha: 0.6)),
                              ),
                              child: const Text(
                                'Concept Portfolio',
                                style: TextStyle(
                                  color: Color(0xFFDFC186),
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          'Pakistani Property Advisory',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 20,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          JageerBrand.conceptNotice,
                          style: TextStyle(
                            color: JageerBrand.ivory.withValues(alpha: 0.8),
                            fontSize: 11,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _searchCtrl,
                    textInputAction: TextInputAction.search,
                    onSubmitted: (val) {
                      state.searchQuery = val;
                      state.loadProperties();
                    },
                    decoration: InputDecoration(
                      hintText: 'Search city, sector, or JGR code...',
                      prefixIcon: const Icon(Icons.search),
                      suffixIcon: IconButton(
                        icon: const Icon(Icons.arrow_forward),
                        onPressed: () {
                          state.searchQuery = _searchCtrl.text;
                          state.loadProperties();
                        },
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        _FilterPill(
                          label: 'All',
                          selected: state.selectedIntent.isEmpty &&
                              state.selectedType.isEmpty,
                          onTap: () {
                            state.selectedIntent = '';
                            state.selectedType = '';
                            state.selectedCity = '';
                            _searchCtrl.clear();
                            state.searchQuery = '';
                            state.loadProperties();
                          },
                        ),
                        _FilterPill(
                          label: 'Buy',
                          selected: state.selectedIntent == 'buy',
                          onTap: () {
                            state.selectedIntent =
                                state.selectedIntent == 'buy' ? '' : 'buy';
                            state.loadProperties();
                          },
                        ),
                        _FilterPill(
                          label: 'Rent',
                          selected: state.selectedIntent == 'rent',
                          onTap: () {
                            state.selectedIntent =
                                state.selectedIntent == 'rent' ? '' : 'rent';
                            state.loadProperties();
                          },
                        ),
                        _FilterPill(
                          label: 'Houses',
                          selected: state.selectedType == 'house',
                          onTap: () {
                            state.selectedType =
                                state.selectedType == 'house' ? '' : 'house';
                            state.loadProperties();
                          },
                        ),
                        _FilterPill(
                          label: 'Plots',
                          selected: state.selectedType == 'plot',
                          onTap: () {
                            state.selectedType =
                                state.selectedType == 'plot' ? '' : 'plot';
                            state.loadProperties();
                          },
                        ),
                        _FilterPill(
                          label: 'Commercial',
                          selected: state.selectedType == 'office' ||
                              state.selectedType == 'commercial',
                          onTap: () {
                            state.selectedType =
                                state.selectedType == 'commercial'
                                    ? ''
                                    : 'commercial';
                            state.loadProperties();
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (state.loadingProperties)
            const SliverFillRemaining(
              child: Center(child: CircularProgressIndicator()),
            )
          else if (state.errorMessage != null)
            SliverFillRemaining(
              child: Center(
                child: Padding(
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.wifi_off, size: 40, color: JageerBrand.bronze),
                      const SizedBox(height: 12),
                      Text(
                        state.errorMessage!,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 12),
                      ElevatedButton(
                        onPressed: state.loadProperties,
                        child: const Text('Retry'),
                      ),
                    ],
                  ),
                ),
              ),
            )
          else if (state.properties.isEmpty)
            const SliverFillRemaining(
              child: Center(
                child: Text('No matching properties found.'),
              ),
            )
          else
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
              sliver: SliverList.separated(
                itemCount: state.properties.length,
                separatorBuilder: (_, _) => const SizedBox(height: 14),
                itemBuilder: (context, idx) {
                  final prop = state.properties[idx];
                  return _PropertyCardTile(
                    property: prop,
                    imageUrl: prop.gallery.isNotEmpty
                        ? state.api.resolveMediaUrl(prop.gallery.first)
                        : null,
                    isSaved: state.savedIds.contains(prop.id),
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute<void>(
                          builder: (_) => PropertyDetailScreen(
                            appState: state,
                            property: prop,
                          ),
                        ),
                      );
                    },
                  );
                },
              ),
            ),
        ],
      ),
    );
  }
}

class _FilterPill extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _FilterPill({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ChoiceChip(
        label: Text(label),
        selected: selected,
        onSelected: (_) => onTap(),
        selectedColor: JageerBrand.forest,
        labelStyle: TextStyle(
          color: selected ? JageerBrand.ivory : JageerBrand.forest,
          fontWeight: FontWeight.w600,
          fontSize: 12,
        ),
        backgroundColor: Colors.white,
      ),
    );
  }
}

class _PropertyCardTile extends StatelessWidget {
  final PropertyItem property;
  final String? imageUrl;
  final bool isSaved;
  final VoidCallback onTap;

  const _PropertyCardTile({
    required this.property,
    required this.imageUrl,
    required this.isSaved,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                if (imageUrl != null && !imageUrl!.endsWith('.svg'))
                  Image.network(
                    imageUrl!,
                    height: 185,
                    width: double.infinity,
                    fit: BoxFit.cover,
                    errorBuilder: (_, _, _) => Container(
                      height: 185,
                      color: JageerBrand.forest,
                      child: const Center(
                        child: Icon(Icons.home_work, color: JageerBrand.gold, size: 42),
                      ),
                    ),
                  )
                else
                  Container(
                    height: 165,
                    width: double.infinity,
                    color: JageerBrand.forest,
                    child: Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.landscape_outlined,
                              color: JageerBrand.gold, size: 42),
                          const SizedBox(height: 6),
                          Text(
                            '${property.propertyType.toUpperCase()} · ${formatArea(property.areaValue, property.areaUnit)}',
                            style: const TextStyle(
                              color: JageerBrand.ivory,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                Positioned(
                  top: 10,
                  left: 10,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: JageerBrand.forest.withValues(alpha: 0.92),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      property.intent == 'buy' ? 'FOR SALE' : 'FOR RENT',
                      style: const TextStyle(
                        color: JageerBrand.ivory,
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ),
                Positioned(
                  bottom: 10,
                  right: 10,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: JageerBrand.deepEmerald.withValues(alpha: 0.9),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      property.isDemo
                          ? 'Demo Listing / Illustrative'
                          : property.status.toUpperCase(),
                      style: const TextStyle(
                        color: Color(0xFFDFC186),
                        fontSize: 10,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text(
                        '${property.listingCode} · ${formatArea(property.areaValue, property.areaUnit)}',
                        style: const TextStyle(
                          color: JageerBrand.bronze,
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const Spacer(),
                      if (isSaved)
                        const Icon(Icons.favorite,
                            color: JageerBrand.gold, size: 18),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    property.title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: JageerBrand.charcoal,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const Icon(Icons.location_on_outlined,
                          size: 14, color: JageerBrand.bronze),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          '${property.locality}, ${property.city}',
                          style: const TextStyle(
                              fontSize: 12, color: Colors.black54),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    formatPkr(property.pricePkr,
                        rentalPeriod: property.rentalPeriod),
                    style: const TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w800,
                      color: JageerBrand.forest,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
