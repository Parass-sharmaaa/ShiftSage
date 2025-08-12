export enum DayValue {
  Sun = 1,
  Mon = 2,
  Tue = 3,
  Wed = 4,
  Thu = 5,
  Fri = 6,
  Sat = 7,
}

export enum DayLabel {
  Sun = 'Sun',
  Mon = 'Mon',
  Tue = 'Tue',
  Wed = 'Wed',
  Thu = 'Thu',
  Fri = 'Fri',
  Sat = 'Sat',
}

export enum DayShortLabel {
  Sun = 'Su',
  Mon = 'M',
  Tue = 'Tu',
  Wed = 'W',
  Thu = 'Th',
  Fri = 'F',
  Sat = 'Sa',
}

export const DAYS: Array<{
  shortLabel: DayShortLabel;
  fullLabel: DayLabel;
  value: DayValue;
}> = [
  { shortLabel: DayShortLabel.Sun, fullLabel: DayLabel.Sun, value: DayValue.Sun },
  { shortLabel: DayShortLabel.Mon, fullLabel: DayLabel.Mon, value: DayValue.Mon },
  { shortLabel: DayShortLabel.Tue, fullLabel: DayLabel.Tue, value: DayValue.Tue },
  { shortLabel: DayShortLabel.Wed, fullLabel: DayLabel.Wed, value: DayValue.Wed },
  { shortLabel: DayShortLabel.Thu, fullLabel: DayLabel.Thu, value: DayValue.Thu },
  { shortLabel: DayShortLabel.Fri, fullLabel: DayLabel.Fri, value: DayValue.Fri },
  { shortLabel: DayShortLabel.Sat, fullLabel: DayLabel.Sat, value: DayValue.Sat },
]; 