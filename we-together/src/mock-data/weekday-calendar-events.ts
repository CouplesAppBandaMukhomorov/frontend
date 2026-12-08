export type MockEvent = { titleKey: string; start: number; end: number; tone: 'pink' | 'blue' | 'yellow'; descriptionKey?: string; google?: boolean; creatorRole?: 'creator' | 'invitee'; repeat?: string; notification?: string };

export const WEEKDAY_EVENTS: MockEvent[][] = [
  [
    { titleKey: 'breakfastTogether', start: 9 * 60, end: 9 * 60 + 40, tone: 'yellow', google: true },
    { titleKey: 'morningTasks', start: 9 * 60 + 10, end: 10 * 60 + 10, tone: 'pink' },
    { titleKey: 'call', start: 11 * 60, end: 11 * 60 + 25, tone: 'pink' },
    { titleKey: 'plansTogether', start: 12 * 60 + 30, end: 14 * 60, tone: 'yellow' },
    { titleKey: 'buyGroceries', start: 13 * 60, end: 13 * 60 + 40, tone: 'pink' },
    { titleKey: 'walk', start: 18 * 60, end: 19 * 60, tone: 'blue', descriptionKey: 'meetAtPark', creatorRole: 'invitee' },
    { titleKey: 'eveningAtHome', start: 18 * 60 + 10, end: 20 * 60, tone: 'yellow' },
  ],
  [
    { titleKey: 'tripToCenterTogether', start: 9 * 60, end: 9 * 60 + 40, tone: 'blue', descriptionKey: 'tripToCenterDetails', repeat: 'weekly', notification: '1day' },
    { titleKey: 'teachingMath', start: 10 * 60 + 15, end: 12 * 60 + 30, tone: 'pink', descriptionKey: 'teachingMathDetails', google: true },
    { titleKey: 'workMeeting', start: 10 * 60 + 30, end: 11 * 60 + 40, tone: 'yellow' },
    { titleKey: 'lunch', start: 13 * 60, end: 13 * 60 + 30, tone: 'yellow', google: true },
    { titleKey: 'pickUpParcel', start: 13 * 60 + 25, end: 13 * 60 + 50, tone: 'pink' },
    { titleKey: 'dateAtRestaurant', start: 20 * 60, end: 21 * 60, tone: 'blue', descriptionKey: 'tableForTwo' },
  ],
  [
    { titleKey: 'morningRoutine', start: 9 * 60 + 15, end: 9 * 60 + 35, tone: 'pink' },
    { titleKey: 'classAtNvk', start: 10 * 60 + 30, end: 12 * 60, tone: 'yellow' },
    { titleKey: 'lunch', start: 13 * 60, end: 13 * 60 + 40, tone: 'pink' },
    { titleKey: 'helpMom', start: 17 * 60 + 40, end: 18 * 60 + 25, tone: 'pink' },
  ],
  [
    { titleKey: 'tripToCenter', start: 9 * 60, end: 10 * 60, tone: 'blue', descriptionKey: 'getDocuments' },
    { titleKey: 'workMeeting', start: 10 * 60, end: 12 * 60 + 15, tone: 'pink' },
    { titleKey: 'walkWithSasha', start: 10 * 60 + 10, end: 11 * 60 + 30, tone: 'yellow' },
    { titleKey: 'dinner', start: 18 * 60, end: 19 * 60, tone: 'pink', descriptionKey: 'groceriesOnTheWay' },
  ],
  [
    { titleKey: 'breakfast', start: 9 * 60, end: 9 * 60 + 30, tone: 'yellow' },
    { titleKey: 'teachingMath', start: 10 * 60 + 15, end: 12 * 60 + 30, tone: 'pink', descriptionKey: 'prepareMaterials' },
    { titleKey: 'lunch', start: 13 * 60, end: 13 * 60 + 40, tone: 'yellow' },
    { titleKey: 'dateAtRestaurant', start: 20 * 60, end: 21 * 60, tone: 'blue' },
  ],
  [
    { titleKey: 'tripOutOfTown', start: 10 * 60, end: 14 * 60, tone: 'blue', descriptionKey: 'takeWaterAndCamera' },
    { titleKey: 'buyFlowers', start: 12 * 60, end: 12 * 60 + 20, tone: 'pink' },
    { titleKey: 'dinner', start: 19 * 60, end: 20 * 60, tone: 'yellow' },
  ],
  [
    { titleKey: 'lateBreakfast', start: 10 * 60, end: 11 * 60, tone: 'yellow' },
    { titleKey: 'walkInPark', start: 12 * 60, end: 13 * 60 + 30, tone: 'pink', descriptionKey: 'meetAtEntrance' },
    { titleKey: 'movie', start: 18 * 60 + 30, end: 20 * 60, tone: 'blue' },
  ],
];

