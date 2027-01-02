public class WorkingDays {
    public static Date add(Date startDate, Integer workingDays) {
        if (startDate == null || workingDays == null || workingDays < 0) {
            return null;
        }
        if (workingDays == 0) {
            return startDate;
        }

        Date result = startDate;
        Integer remainingDays = workingDays;
        Date mondayAnchor = Date.newInstance(2000, 1, 3);
        Integer weekdayOffset = Math.mod(mondayAnchor.daysBetween(startDate), 7);
        weekdayOffset = Math.mod(weekdayOffset + 7, 7);

        while (remainingDays > 0) {
            result = result.addDays(1);
            weekdayOffset = Math.mod(weekdayOffset + 1, 7);
            if (weekdayOffset < 5) {
                remainingDays--;
            }
        }

        return result;
    }

    public static Integer count(Date firstDay, Date lastDay) {
        if (firstDay == null || lastDay == null || lastDay < firstDay) {
            return 0;
        }

        Integer totalDays = firstDay.daysBetween(lastDay) + 1;
        Integer fullWeeks = totalDays / 7;
        Integer remainingDays = Math.mod(totalDays, 7);
        Integer weekdays = fullWeeks * 5;

        // 2000-01-03 was a Monday. Normalize the offset for dates before the anchor.
        Integer startOffset = Math.mod(Date.newInstance(2000, 1, 3).daysBetween(firstDay), 7);
        startOffset = Math.mod(startOffset + 7, 7);

        for (Integer day = 0; day < remainingDays; day++) {
            if (Math.mod(startOffset + day, 7) < 5) {
                weekdays++;
            }
        }

        return weekdays;
    }
}
