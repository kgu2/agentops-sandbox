@IsTest
private class WorkingDaysTest {
    @IsTest
    static void addsWorkingDaysAcrossWeekBoundaries() {
        Date friday = Date.newInstance(2024, 2, 9);
        Date saturday = Date.newInstance(2024, 2, 10);
        Date sunday = Date.newInstance(2024, 2, 11);

        System.assertEquals(Date.newInstance(2024, 2, 12), WorkingDays.add(friday, 1));
        System.assertEquals(Date.newInstance(2024, 2, 13), WorkingDays.add(friday, 2));
        System.assertEquals(Date.newInstance(2024, 2, 12), WorkingDays.add(saturday, 1));

        System.assertEquals(friday, WorkingDays.add(friday, 0));
        System.assertEquals(saturday, WorkingDays.add(saturday, 0));
        System.assertEquals(sunday, WorkingDays.add(sunday, 0));

        System.assertEquals(null, WorkingDays.add(null, 1));
        System.assertEquals(null, WorkingDays.add(friday, -1));
        System.assertEquals(null, WorkingDays.add(friday, null));
    }

    @IsTest
    static void countsWeekdaysInclusivelyAcrossWeekBoundaries() {
        System.assertEquals(
            5,
            WorkingDays.count(Date.newInstance(2024, 2, 5), Date.newInstance(2024, 2, 9))
        );
        System.assertEquals(
            2,
            WorkingDays.count(Date.newInstance(2024, 2, 9), Date.newInstance(2024, 2, 12))
        );
        System.assertEquals(
            0,
            WorkingDays.count(Date.newInstance(2024, 2, 10), Date.newInstance(2024, 2, 11))
        );
        System.assertEquals(
            1,
            WorkingDays.count(Date.newInstance(2024, 2, 5), Date.newInstance(2024, 2, 5))
        );
        System.assertEquals(
            0,
            WorkingDays.count(Date.newInstance(2024, 2, 10), Date.newInstance(2024, 2, 10))
        );
    }

    @IsTest
    static void countsWeekdaysAcrossAnchorFromBefore() {
        System.assertEquals(
            3,
            WorkingDays.count(Date.newInstance(1999, 12, 31), Date.newInstance(2000, 1, 4))
        );
    }

    @IsTest
    static void countsLongRangesAndDoesNotExcludeHolidays() {
        System.assertEquals(
            1043,
            WorkingDays.count(Date.newInstance(2020, 1, 1), Date.newInstance(2023, 12, 31))
        );
        // Christmas is a commonly observed holiday, but weekdays are not excluded.
        System.assertEquals(
            1,
            WorkingDays.count(Date.newInstance(2024, 12, 25), Date.newInstance(2024, 12, 25))
        );
    }

    @IsTest
    static void returnsZeroForMissingOrReversedDates() {
        Date monday = Date.newInstance(2024, 2, 5);

        System.assertEquals(0, WorkingDays.count(null, monday));
        System.assertEquals(0, WorkingDays.count(monday, null));
        System.assertEquals(0, WorkingDays.count(null, null));
        System.assertEquals(0, WorkingDays.count(monday, monday.addDays(-1)));
    }
}
