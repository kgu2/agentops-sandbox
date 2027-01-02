public class NameInitials {
    public static String get(String name) {
        if (name == null || name.length() == 0) {
            return '';
        }

        String firstInitial;
        String lastInitial;
        Integer wordCount = 0;
        Boolean inWord = false;

        for (Integer index = 0; index < name.length(); index++) {
            String currentCharacter = name.substring(index, index + 1);
            if (currentCharacter == ' ') {
                inWord = false;
            } else if (!inWord) {
                if (wordCount == 0) {
                    firstInitial = currentCharacter;
                }
                lastInitial = currentCharacter;
                wordCount++;
                inWord = true;
            }
        }

        if (wordCount == 0) {
            return '';
        }

        String initials = wordCount == 1 ? firstInitial : firstInitial + lastInitial;
        return initials.toUpperCase();
    }
}
