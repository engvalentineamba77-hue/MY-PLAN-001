class EventModel {
  final String id;
  final String title;
  final String location;
  final String date;
  final String time;
  final String attendees;
  final int capacity;
  final int registered;
  final EventStatus status;
  final String tag;
  final String description;

  EventModel({
    required this.id,
    required this.title,
    required this.location,
    required this.date,
    required this.time,
    required this.attendees,
    required this.capacity,
    required this.registered,
    required this.status,
    required this.tag,
    required this.description,
  });

  double get completion => capacity > 0 ? registered / capacity : 0;

  String get statusLabel {
    switch (status) {
      case EventStatus.upcoming:
        return 'Upcoming';
      case EventStatus.ongoing:
        return 'Ongoing';
      case EventStatus.completed:
        return 'Completed';
    }
  }
}

enum EventStatus { upcoming, ongoing, completed }
