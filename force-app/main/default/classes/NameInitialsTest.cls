@IsTest
private class NameInitialsTest {
    @IsTest
    static void returnsInitialsFromFirstAndLastWords() {
        System.assertEquals('AL', NameInitials.get('Ada Lovelace'));
        System.assertEquals('AH', NameInitials.get('ada byron hopper'));
    }

    @IsTest
    static void returnsOneUppercaseInitialForSingleWord() {
        System.assertEquals('A', NameInitials.get('Ada'));
        System.assertEquals('A', NameInitials.get('ada'));
    }

    @IsTest
    static void ignoresLeadingTrailingAndRepeatedSpaces() {
        System.assertEquals('AL', NameInitials.get('  Ada   Lovelace  '));
        System.assertEquals('A', NameInitials.get('   Ada   '));
    }

    @IsTest
    static void returnsEmptyTextForMissingOrBlankName() {
        System.assertEquals('', NameInitials.get(null));
        System.assertEquals('', NameInitials.get(''));
        System.assertEquals('', NameInitials.get('   '));
    }
}
