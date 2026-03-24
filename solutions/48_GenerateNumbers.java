import java.util.*;

public class Solution {
    public static List<String> generate(int n) {
        List<String> result = new ArrayList<>();
        Queue<String> queue = new LinkedList<>();
        queue.offer("5");
        queue.offer("6");
        
        for (int i = 0; i < n; i++) {
            String curr = queue.poll();
            result.add(curr);
            queue.offer(curr + "5");
            queue.offer(curr + "6");
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(generate(3));
    }
}
