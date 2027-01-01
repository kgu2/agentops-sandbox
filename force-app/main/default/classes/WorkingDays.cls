public class WorkingDays {
    public static Integer count(Date firstDay, Date lastDay) {
        if (firstDay == null || lastDay == null || lastDay < firstDay) {
            return 0;
        }

        Integer totalDays = firstDay.daysBetween(lastDay) + 1;
        Integer fullWeeks = totalDays / 7;
        Integer remainingDays = Math.mod(totalDays, 7);
        Integer weekdays = fullWeeks * 5;

        // 2000-01-03 was a Monday. Normalize the offset for dates before the anchor.
        Integer startOffset = Math.mod(firstDay.daysBetween(Date.newInstance(2000, 1, 3)), 7);
        startOffset = Math.mod(startOffset + 7, 7);

        for (Integer day = 0; day < remainingDays; day++) {
            if (Math.mod(startOffset + day, 7) < 5) {
                weekdays++;
            }
        }

        return weekdays;
    }
}
