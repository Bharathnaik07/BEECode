import java.util.*;

public class Solution {
    public static String firstNonRepeat(String s) {
        Queue<Character> queue = new LinkedList<>();
        Map<Character, Integer> map = new HashMap<>();
        
        for (char c : s.toCharArray()) {
            map.put(c, map.getOrDefault(c, 0) + 1);
            queue.offer(c);
        }
        
        while (!queue.isEmpty()) {
            char c = queue.peek();
            if (map.get(c) == 1) {
                return String.valueOf(c);
            }
            queue.poll();
        }
        return "-1";
    }

    public static void main(String[] args) {
        System.out.println(firstNonRepeat("abab"));
    }
}
