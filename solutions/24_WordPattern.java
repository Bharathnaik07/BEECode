import java.util.*;

public class Solution {
    public static boolean wordPattern(String pattern, String words) {
        String[] wordArray = words.split(" ");
        if (pattern.length() != wordArray.length) return false;
        Map<Character, String> charToWord = new HashMap<>();
        Set<String> usedWords = new HashSet<>();
        for (int i = 0; i < pattern.length(); i++) {
            char c = pattern.charAt(i);
            if (charToWord.containsKey(c)) {
                if (!charToWord.get(c).equals(wordArray[i])) {
                    return false;
                }
            } else {
                if (usedWords.contains(wordArray[i])) {
                    return false;
                }
                charToWord.put(c, wordArray[i]);
                usedWords.add(wordArray[i]);
            }
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(wordPattern("abba", "dog cat cat dog"));
    }
}
