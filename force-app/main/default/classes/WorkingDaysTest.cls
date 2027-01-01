@IsTest
private class WorkingDaysTest {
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
