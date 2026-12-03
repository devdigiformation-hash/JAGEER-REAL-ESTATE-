class UserSession {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String role;
  final String token;

  const UserSession({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    required this.role,
    required this.token,
  });

  bool get isStaff =>
      role == 'super_admin' || role == 'agency_admin' || role == 'agent';

  factory UserSession.fromJson(Map<String, dynamic> json, String token) {
    return UserSession(
      id: (json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      phone: (json['phone'] ?? '').toString(),
      role: (json['role'] ?? 'customer').toString(),
      token: token,
    );
  }
}

class PropertyItem {
  final String id;
  final String listingCode;
  final String slug;
  final String title;
  final String propertyType;
  final String intent;
  final String status;
  final String description;
  final String city;
  final String locality;
  final int pricePkr;
  final String? rentalPeriod;
  final bool isNegotiable;
  final double areaValue;
  final String areaUnit;
  final int bedrooms;
  final int bathrooms;
  final int parkingSpaces;
  final String furnishing;
  final List<String> utilities;
  final List<String> amenities;
  final List<String> gallery;
  final String verificationStatus;
  final bool isDemo;

  const PropertyItem({
    required this.id,
    required this.listingCode,
    required this.slug,
    required this.title,
    required this.propertyType,
    required this.intent,
    required this.status,
    required this.description,
    required this.city,
    required this.locality,
    required this.pricePkr,
    required this.rentalPeriod,
    required this.isNegotiable,
    required this.areaValue,
    required this.areaUnit,
    required this.bedrooms,
    required this.bathrooms,
    required this.parkingSpaces,
    required this.furnishing,
    required this.utilities,
    required this.amenities,
    required this.gallery,
    required this.verificationStatus,
    required this.isDemo,
  });

  factory PropertyItem.fromJson(Map<String, dynamic> json) {
    return PropertyItem(
      id: (json['id'] ?? '').toString(),
      listingCode: (json['listingCode'] ?? '').toString(),
      slug: (json['slug'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      propertyType: (json['propertyType'] ?? 'house').toString(),
      intent: (json['intent'] ?? 'buy').toString(),
      status: (json['status'] ?? 'published').toString(),
      description: (json['description'] ?? '').toString(),
      city: (json['city'] ?? '').toString(),
      locality: (json['locality'] ?? '').toString(),
      pricePkr: (json['pricePkr'] as num?)?.toInt() ?? 0,
      rentalPeriod: json['rentalPeriod']?.toString(),
      isNegotiable: json['isNegotiable'] == true,
      areaValue: (json['areaValue'] as num?)?.toDouble() ?? 0,
      areaUnit: (json['areaUnit'] ?? 'marla').toString(),
      bedrooms: (json['bedrooms'] as num?)?.toInt() ?? 0,
      bathrooms: (json['bathrooms'] as num?)?.toInt() ?? 0,
      parkingSpaces: (json['parkingSpaces'] as num?)?.toInt() ?? 0,
      furnishing: (json['furnishing'] ?? 'unfurnished').toString(),
      utilities: (json['utilities'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      amenities: (json['amenities'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      gallery: (json['gallery'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      verificationStatus: (json['verificationStatus'] ?? 'demo').toString(),
      isDemo: json['isDemo'] != false,
    );
  }
}

class EnquiryItem {
  final String id;
  final String referenceCode;
  final String customerName;
  final String customerEmail;
  final String customerPhone;
  final String subject;
  final String message;
  final String leadStatus;
  final String source;
  final String createdAt;

  const EnquiryItem({
    required this.id,
    required this.referenceCode,
    required this.customerName,
    required this.customerEmail,
    required this.customerPhone,
    required this.subject,
    required this.message,
    required this.leadStatus,
    required this.source,
    required this.createdAt,
  });

  factory EnquiryItem.fromJson(Map<String, dynamic> json) {
    return EnquiryItem(
      id: (json['id'] ?? '').toString(),
      referenceCode: (json['referenceCode'] ?? '').toString(),
      customerName: (json['customerName'] ?? '').toString(),
      customerEmail: (json['customerEmail'] ?? '').toString(),
      customerPhone: (json['customerPhone'] ?? '').toString(),
      subject: (json['subject'] ?? '').toString(),
      message: (json['message'] ?? '').toString(),
      leadStatus: (json['leadStatus'] ?? 'new').toString(),
      source: (json['source'] ?? 'web').toString(),
      createdAt: (json['createdAt'] ?? '').toString(),
    );
  }
}

class VisitItem {
  final String id;
  final String referenceCode;
  final String propertyId;
  final String visitorName;
  final String visitorPhone;
  final String scheduledAt;
  final String slotKey;
  final String status;

  const VisitItem({
    required this.id,
    required this.referenceCode,
    required this.propertyId,
    required this.visitorName,
    required this.visitorPhone,
    required this.scheduledAt,
    required this.slotKey,
    required this.status,
  });

  factory VisitItem.fromJson(Map<String, dynamic> json) {
    return VisitItem(
      id: (json['id'] ?? '').toString(),
      referenceCode: (json['referenceCode'] ?? '').toString(),
      propertyId: (json['propertyId'] ?? '').toString(),
      visitorName: (json['visitorName'] ?? '').toString(),
      visitorPhone: (json['visitorPhone'] ?? '').toString(),
      scheduledAt: (json['scheduledAt'] ?? '').toString(),
      slotKey: (json['slotKey'] ?? '').toString(),
      status: (json['status'] ?? 'requested').toString(),
    );
  }
}

class AgentProfile {
  final String id;
  final String name;
  final String roleTitle;
  final String city;
  final String phone;
  final String email;
  final bool isDemo;

  const AgentProfile({
    required this.id,
    required this.name,
    required this.roleTitle,
    required this.city,
    required this.phone,
    required this.email,
    required this.isDemo,
  });

  factory AgentProfile.fromJson(Map<String, dynamic> json) {
    return AgentProfile(
      id: (json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      roleTitle: (json['roleTitle'] ?? '').toString(),
      city: (json['city'] ?? '').toString(),
      phone: (json['phone'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      isDemo: json['isDemo'] != false,
    );
  }
}

class AdminOverview {
  final Map<String, dynamic> kpis;
  final List<PropertyItem> properties;
  final List<EnquiryItem> enquiries;
  final List<VisitItem> visits;
  final List<AgentProfile> agents;

  const AdminOverview({
    required this.kpis,
    required this.properties,
    required this.enquiries,
    required this.visits,
    required this.agents,
  });
}
