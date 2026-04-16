class FinanceCardModel {
  final String title;
  final String amount;
  final String target;
  final double completion;
  final String subtitle;

  FinanceCardModel({
    required this.title,
    required this.amount,
    required this.target,
    required this.completion,
    required this.subtitle,
  });
}

class ContributionModel {
  final String description;
  final String amount;
  final String date;

  ContributionModel({
    required this.description,
    required this.amount,
    required this.date,
  });
}
